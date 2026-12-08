// Proceso principal de Armonía para Windows.
// Sirve la interfaz por un protocolo propio seguro (app://) para que el motor de audio (AudioWorklet) funcione.
const { app, BrowserWindow, protocol, net, session, Menu, nativeTheme, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.setAppUserModelId('com.acordes.armonia.windows');
if (!app.requestSingleInstanceLock()) app.quit();

let win;
function create() {
  nativeTheme.themeSource = 'dark';
  win = new BrowserWindow({
    width: 1480, height: 940, minWidth: 1080, minHeight: 700, show: false, backgroundColor: '#05070f',
    title: 'Armonía', icon: path.join(__dirname, 'icon.png'),
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#00000000', symbolColor: '#c5cbe8', height: 40 },
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' }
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

app.whenReady().then(() => {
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
