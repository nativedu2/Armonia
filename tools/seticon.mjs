// Pone el icono y los datos de versión en el .exe de Windows (sin Wine).
import fs from 'fs';
import * as ResEdit from 'resedit';
import * as PELibrary from 'pe-library';
const [exe, ico, version] = process.argv.slice(2);
const data = fs.readFileSync(exe);
const pe = PELibrary.NtExecutable.from(data, { ignoreCert: true });
const res = PELibrary.NtExecutableResource.from(pe);
const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(ico));
for (const g of ResEdit.Resource.IconGroupEntry.fromEntries(res.entries)) {
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, iconFile.icons.map(i => i.data));
}
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
const [a, b, c] = version.split('.').map(Number);
vi.setFileVersion(a, b, c, 0, 1033); vi.setProductVersion(a, b, c, 0, 1033);
const lang = { lang: 1033, codepage: 1200 };
vi.setStringValues(lang, { FileDescription: 'Armonía', ProductName: 'Armonía', CompanyName: 'Armonía', LegalCopyright: '© Armonía', OriginalFilename: 'Armonia.exe', InternalName: 'Armonia', FileVersion: version, ProductVersion: version });
vi.outputToResourceEntries(res.entries);
res.outputResource(pe);
fs.writeFileSync(exe, Buffer.from(pe.generate()));
console.log('icono y versión aplicados a', exe);
