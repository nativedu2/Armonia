// Proceso principal de Armonía para Windows.
// Sirve la interfaz por un protocolo propio seguro (app://) para que el motor de audio (AudioWorklet) funcione.
const { app, BrowserWindow, protocol, net, session, Menu, nativeTheme, shell, ipcMain } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.setAppUserModelId('com.acordes.armonia.windows');
process.on('uncaughtException', e => { try { console.error(e); } catch (x) { /* */ } });
if (!app.requestSingleInstanceLock()) app.quit();

let win;
function create() {
  nativeTheme.themeSource = 'dark';
  win = new BrowserWindow({
    width: 1480, height: 940, minWidth: 1080, minHeight: 700, show: false, backgroundColor: '#05070f',
    title: 'Armonía', icon: path.join(__dirname, 'icon.png'),
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#00000000', symbolColor: '#c5cbe8', height: 40 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' }
  });
  win.once('ready-to-show', () => { win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) { shell.openExternal(url); return { action: 'deny' }; }
    return { action: 'allow', overrideBrowserWindowOptions: { backgroundColor: '#ffffff', autoHideMenuBar: true } };
  });
  win.loadURL('app://armonia/index.html');
  win.webContents.once('did-finish-load', () => setTimeout(() => openFrom(process.argv), 900));
}
// abrir un archivo .armonia con doble clic (asociación creada por el instalador)
function openFrom(argv) {
  const f = (argv || []).slice(1).find(a => /\.armonia$/i.test(a) && fs.existsSync(a));
  if (!f || !win) return;
  try { const t = fs.readFileSync(f, 'utf8'); win.webContents.executeJavaScript('window.__openShared && window.__openShared(' + JSON.stringify(t) + ')'); } catch (e) { /* ignorar */ }
}

// ── voz con IA en segundo plano (Python + DiffSinger, lo instala resources/ia/instalar-ia.bat)
const IA_DIR = path.join(process.env.LOCALAPPDATA || app.getPath('userData'), 'Armonia', 'ia');
const IA_PY = path.join(IA_DIR, 'python', 'python.exe');
const IA_SCRIPT = path.join(IA_DIR, 'armonia_voz.py');
const IA_SRC = path.join(process.resourcesPath || __dirname, 'ia');
let iaProc = null;
const iaInstalled = () => fs.existsSync(IA_PY) && fs.existsSync(IA_SCRIPT) && fs.existsSync(path.join(IA_DIR, 'voz'));
function iaStart() {
  if (iaProc || !iaInstalled()) return !!iaProc;
  try {
    // la versión del motor que trae esta Armonía (por si se actualizó la app)
    for (const f of ['armonia_voz.py', 'g2p-es.zip']) { const a = path.join(IA_SRC, f); if (fs.existsSync(a)) fs.copyFileSync(a, path.join(IA_DIR, f)); }
  } catch (e) { /* sigue con la que hay */ }
  try { iaProc = spawn(IA_PY, [IA_SCRIPT], { cwd: IA_DIR, windowsHide: true, stdio: 'ignore' }); } catch (e) { iaProc = null; return false; }
  iaProc.on('exit', () => { iaProc = null; });
  iaProc.on('error', () => { iaProc = null; });
  return true;
}
ipcMain.handle('ia:estado', () => ({ instalada: iaInstalled(), corriendo: !!iaProc, carpeta: IA_DIR }));
ipcMain.handle('ia:arrancar', () => iaStart());
ipcMain.handle('ia:instalar', async () => {
  const bat = path.join(IA_SRC, 'instalar-ia.bat');
  if (!fs.existsSync(bat)) return false;
  // abrir el .bat como si se le hiciera doble clic (Windows lo ejecuta en su propia ventana)
  try { const err = await shell.openPath(bat); if (!err) return true; } catch (e) { /* probar de otra forma */ }
  // otra forma: la consola de Windows por su ruta completa (sin depender del PATH)
  const cmd = process.env.ComSpec || path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'cmd.exe');
  try {
    const p = spawn(cmd, ['/c', 'start', '""', '"' + bat + '"'], { cwd: IA_SRC, detached: true, stdio: 'ignore', windowsVerbatimArguments: true });
    p.on('error', () => {}); p.unref(); return true;
  } catch (e) { return false; }
});
ipcMain.handle('ia:carpeta', () => { if (fs.existsSync(IA_DIR)) shell.openPath(IA_DIR); return IA_DIR; });
app.on('will-quit', () => { if (iaProc) { try { iaProc.kill(); } catch (e) { /* */ } } });

app.whenReady().then(() => {
  if (iaInstalled()) setTimeout(iaStart, 1500);
  Menu.setApplicationMenu(null);
  const root = path.join(__dirname, 'src');
  protocol.handle('app', req => {
    const u = new URL(req.url);
    const p = path.normalize(path.join(root, decodeURIComponent(u.pathname)));
    if (!p.startsWith(root)) return new Response('no', { status: 403 });
    return net.fetch(pathToFileURL(p).toString());
  });
  // micrófono para el afinador
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(perm === 'media' || perm === 'fullscreen' || perm === 'fileSystem'));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => perm === 'media' || perm === 'fullscreen' || perm === 'fileSystem');
  create();
});
app.on('second-instance', (e, argv) => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); openFrom(argv); } });
app.on('window-all-closed', () => app.quit());
