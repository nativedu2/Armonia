#!/usr/bin/env python3
"""Empaqueta Armonía (carpeta de Electron para Windows) como MSIX para la Microsoft Store, sin necesitar Windows.

Uso:
  python3 tools/msix.py --src build/Armonia --out build/Armonia-6.9.0.0.msix --version 6.9.0.0 \
      --name "43AYE3.Armonia" --publisher "CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX" --publisher-display "43AYE3"

Los tres valores de identidad salen de Partner Center → tu app → Administración del producto → Identidad del producto.
El paquete va SIN firmar: la Microsoft Store lo firma al publicarlo.

Formato: ZIP (OPC) con [Content_Types].xml, AppxManifest.xml y AppxBlockMap.xml (hash SHA-256 por bloque de 64 KB;
cada bloque se comprime por separado con deflate + Z_FULL_FLUSH, como hace MakeAppx).
"""
import argparse, base64, hashlib, io, os, struct, sys, time, zlib, urllib.parse
from xml.sax.saxutils import escape, quoteattr

BLOCK = 65536
CT = {'exe': 'application/x-msdownload', 'dll': 'application/x-msdownload', 'png': 'image/png', 'jpg': 'image/jpeg', 'json': 'application/json',
      'html': 'text/html', 'js': 'application/x-javascript', 'css': 'text/css', 'xml': 'text/xml', 'txt': 'text/plain', 'pak': 'application/octet-stream',
      'bin': 'application/octet-stream', 'dat': 'application/octet-stream', 'asar': 'application/octet-stream', 'ico': 'image/vnd.microsoft.icon', 'pdf': 'application/pdf',
      'woff2': 'font/woff2'}
STORE_EXT = {'png', 'jpg', 'woff2', 'pdf', 'zip'}  # ya comprimidos: se guardan sin comprimir

def opc_name(rel):  # nombre de parte OPC (con / y escapado)
    return '/'.join(urllib.parse.quote(p, safe="!$&'()*+,;=@-._~") for p in rel.split('/'))

class Writer:
    def __init__(self, f):
        self.f = f; self.cd = []; self.pos = 0
    def add(self, rel, data, compress=True):
        name = (rel if rel.startswith('[') else opc_name(rel)).encode('utf-8')
        blocks = []; crc = zlib.crc32(data) & 0xffffffff
        if compress and data:
            c = zlib.compressobj(9, zlib.DEFLATED, -15); out = bytearray()
            for i in range(0, len(data), BLOCK):
                chunk = data[i:i + BLOCK]; last = i + BLOCK >= len(data)
                part = c.compress(chunk) + c.flush(zlib.Z_FINISH if last else zlib.Z_FULL_FLUSH)
                blocks.append((hashlib.sha256(chunk).digest(), len(part))); out += part
            payload = bytes(out); method = 8
        else:
            for i in range(0, len(data), BLOCK): blocks.append((hashlib.sha256(data[i:i + BLOCK]).digest(), None))
            payload = data; method = 0
        dt = time.localtime(); dtime = (dt.tm_hour << 11) | (dt.tm_min << 5) | (dt.tm_sec // 2); ddate = ((dt.tm_year - 1980) << 9) | (dt.tm_mon << 5) | dt.tm_mday
        lfh = struct.pack('<IHHHHHIIIHH', 0x04034b50, 20, 0x0800, method, dtime, ddate, crc, len(payload), len(data), len(name), 0) + name
        off = self.pos; self.f.write(lfh); self.f.write(payload); self.pos += len(lfh) + len(payload)
        self.cd.append((name, method, dtime, ddate, crc, len(payload), len(data), off))
        return {'rel': rel, 'size': len(data), 'lfh': len(lfh), 'blocks': blocks}
    def close(self):
        start = self.pos; cd = bytearray()
        for name, method, dtime, ddate, crc, csz, usz, off in self.cd:
            cd += struct.pack('<IHHHHHHIIIHHHHHII', 0x02014b50, 20, 20, 0x0800, method, dtime, ddate, crc, csz, usz, len(name), 0, 0, 0, 0, 0, off) + name
        self.f.write(cd); self.pos += len(cd); n = len(self.cd)
        # registro y localizador ZIP64 (MakeAppx los escribe siempre) + fin de directorio clásico
        z64 = self.pos
        self.f.write(struct.pack('<IQHHIIQQQQ', 0x06064b50, 44, 45, 45, 0, 0, n, n, len(cd), start))
        self.f.write(struct.pack('<IIQI', 0x07064b50, 0, z64, 1))
        self.f.write(struct.pack('<IHHHHIIH', 0x06054b50, 0, 0, min(n, 0xffff), min(n, 0xffff), len(cd), start, 0))

def manifest(a):
    return f'''<?xml version="1.0" encoding="utf-8"?>
<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
         xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
         xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
         IgnorableNamespaces="uap rescap">
  <Identity Name={quoteattr(a.name)} Publisher={quoteattr(a.publisher)} Version="{a.version}" ProcessorArchitecture="x64" />
  <Properties>
    <DisplayName>{escape(a.display)}</DisplayName>
    <PublisherDisplayName>{escape(a.publisher_display)}</PublisherDisplayName>
    <Logo>assets\\StoreLogo.png</Logo>
    <Description>{escape(a.description)}</Description>
  </Properties>
  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.17763.0" MaxVersionTested="10.0.26100.0" />
  </Dependencies>
  <Resources>
    <Resource Language="es-ES" />
  </Resources>
  <Applications>
    <Application Id="Armonia" Executable="app\\Armonia.exe" EntryPoint="Windows.FullTrustApplication">
      <uap:VisualElements DisplayName={quoteattr(a.display)} Description={quoteattr(a.description)} BackgroundColor="transparent"
          Square150x150Logo="assets\\Square150x150Logo.png" Square44x44Logo="assets\\Square44x44Logo.png">
        <uap:DefaultTile Wide310x150Logo="assets\\Wide310x150Logo.png" Square310x310Logo="assets\\Square310x310Logo.png" Square71x71Logo="assets\\Square71x71Logo.png" ShortName={quoteattr(a.display)}>
          <uap:ShowNameOnTiles><uap:ShowOn Tile="square150x150Logo" /><uap:ShowOn Tile="wide310x150Logo" /><uap:ShowOn Tile="square310x310Logo" /></uap:ShowNameOnTiles>
        </uap:DefaultTile>
        <uap:SplashScreen Image="assets\\SplashScreen.png" BackgroundColor="#05070f" />
      </uap:VisualElements>
      <Extensions>
        <uap:Extension Category="windows.fileTypeAssociation">
          <uap:FileTypeAssociation Name="armonia">
            <uap:SupportedFileTypes><uap:FileType>.armonia</uap:FileType></uap:SupportedFileTypes>
            <uap:DisplayName>Canción de Armonía</uap:DisplayName>
            <uap:Logo>assets\\Square44x44Logo.png</uap:Logo>
          </uap:FileTypeAssociation>
        </uap:Extension>
      </Extensions>
    </Application>
  </Applications>
  <Capabilities>
    <rescap:Capability Name="runFullTrust" />
    <DeviceCapability Name="microphone" />
  </Capabilities>
</Package>
'''

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--src', required=True); p.add_argument('--assets', required=True); p.add_argument('--out', required=True)
    p.add_argument('--version', required=True); p.add_argument('--name', required=True); p.add_argument('--publisher', required=True)
    p.add_argument('--publisher-display', required=True); p.add_argument('--display', default='Armonía')
    p.add_argument('--description', default='Estudio de guitarra: armonía, progresiones, compositor y editor de tablaturas.')
    a = p.parse_args()
    v = a.version.split('.')
    if len(v) != 4 or v[3] != '0': sys.exit('La versión debe tener 4 números y acabar en .0 (p. ej. 6.9.0.0)')
    files = []
    for root, _, fs in os.walk(a.src):
        for fn in sorted(fs):
            full = os.path.join(root, fn); rel = 'app/' + os.path.relpath(full, a.src).replace(os.sep, '/')
            if rel in ('app/LEEME.txt',): continue
            files.append((rel, full))
    for fn in sorted(os.listdir(a.assets)): files.append(('assets/' + fn, os.path.join(a.assets, fn)))
    files.sort(key=lambda x: x[0])
    with open(a.out, 'wb') as f:
        w = Writer(f); entries = []; exts = set(); noext = []
        for rel, full in files:
            data = open(full, 'rb').read(); ext = rel.rsplit('.', 1)[1].lower() if '.' in rel.rsplit('/', 1)[-1] else ''
            if ext: exts.add(ext)
            else: noext.append(rel)
            entries.append(w.add(rel, data, compress=ext not in STORE_EXT))
        man = manifest(a).encode('utf-8'); entries.append(w.add('AppxManifest.xml', man))
        bm = ['<?xml version="1.0" encoding="UTF-8" standalone="no"?>', '<BlockMap xmlns="http://schemas.microsoft.com/appx/2010/blockmap" HashMethod="http://www.w3.org/2001/04/xmlenc#sha256">']
        for e in entries:
            bm.append(f'<File Name={quoteattr(e["rel"].replace("/", chr(92)))} Size="{e["size"]}" LfhSize="{e["lfh"]}">')
            for hsh, sz in e['blocks']: bm.append(f'<Block Hash="{base64.b64encode(hsh).decode()}"' + (f' Size="{sz}"' if sz is not None else '') + '/>')
            bm.append('</File>')
        bm.append('</BlockMap>')
        w.add('AppxBlockMap.xml', '\n'.join(bm).encode('utf-8'))
        ct = ['<?xml version="1.0" encoding="UTF-8"?>', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">']
        for ext in sorted(exts): ct.append(f'<Default Extension="{ext}" ContentType="{CT.get(ext, "application/octet-stream")}"/>')
        for rel in noext: ct.append(f'<Override PartName="{opc_name("/" + rel)}" ContentType="application/octet-stream"/>')
        ct.append('<Override PartName="/AppxManifest.xml" ContentType="application/vnd.ms-appx.manifest+xml"/>')
        ct.append('<Override PartName="/AppxBlockMap.xml" ContentType="application/vnd.ms-appx.blockmap+xml"/>')
        ct.append('</Types>')
        w.add('[Content_Types].xml', '\n'.join(ct).encode('utf-8'))
        w.close()
    print('MSIX:', a.out, round(os.path.getsize(a.out) / 1e6, 1), 'MB ·', len(files), 'archivos')

if __name__ == '__main__':
    main()
