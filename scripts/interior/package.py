"""Package verified delivery files only. Run from the repository root."""
import hashlib
import json
import shutil
import struct
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path('artifacts/interior')
studio = root / 'i11'
out = root / 'i12'
out.mkdir(parents=True, exist_ok=True)
html = out / 'THUni-MkIII-I12.html'
shutil.copyfile('artifacts/c12/THUni-Offline.html', html)
video = studio / 'THUni-Interior-90s.mp4'
manifest = studio / 'assets/manifest.json'
checks = json.loads((out / 'release.json').read_text())
if not all([checks['moduleFallback'], checks['licenses'], checks['webMouse']['contextRecovery'],
            checks['offlineTouch']['contextRecovery']]):
    raise ValueError('I12 browser checks failed')
items = {p.name: p for p in [html, video, root / 'THUni-Interior-2D.html', root / 'THUni-Interior-3D.html']}
items['assets/manifest.json'] = manifest
items['licenses/Three-MIT.txt'] = Path('node_modules/three/LICENSE')
items['licenses/LeePerrySmith-LICENSE.txt'] = Path('public/assets/LeePerrySmith-LICENSE.txt')
for base, names in [(studio, ['video.json', 'decoded.json', 'performance.json']), (out, ['release.json'])]:
    for name in names:
        items['checks/' + name] = base / name
records = json.loads(manifest.read_text())
if {r['name'] for r in records} != {'F01', 'K10', 'K04', 'R04', 'A1P', 'C01'}:
    raise ValueError('Incomplete asset set')
for rec in records:
    for name in [rec['name'] + '.glb', *rec['looks']]:
        path = manifest.parent / name
        items['assets/' + name] = path
        if path.suffix == '.glb':
            data = path.read_bytes()
            magic, version, size, length, kind = struct.unpack_from('<4sIII4s', data)
            model = json.loads(data[20:20 + length])
            if (magic, version, size, kind) != (b'glTF', 2, len(data), b'JSON') or size != rec['bytes']:
                raise ValueError(name)
            if any('uri' in v for v in model['buffers'] + model.get('images', [])):
                raise ValueError('External reference in ' + name)
for path in Path('docs/interior').rglob('*'):
    if path.is_file():
        items[path.as_posix()] = path
for path in Path('docs').glob('*.md'):
    items[path.as_posix()] = path
for name in ['overview.png', 'flank.png']:
    items['docs/reference/c10/' + name] = Path('docs/reference/c10') / name

instructions = """T-HUni Mk.III   /   I12

Giải nén trước khi dùng. Mở THUni-MkIII-I12.html bằng Chrome hoặc Edge.
Chọn Nội thất 3D. Nhấn Esc để trở về Mk.II.
Máy yếu có thể mở thẳng THUni-Interior-3D.html hoặc THUni-Interior-2D.html.
Xem riêng THUni-Interior-90s.mp4. Mô hình GLB và ảnh so sáng ở assets.
Đọc docs/interior/RELEASE.md và docs/interior/WALK.md.
Bản này có tài liệu sử dụng. Một số liên kết kỹ thuật cần mở trong kho mã.
https://github.com/haiaquamarine/T-HUni_station/tree/feature/thuni-mkiii-interior

Three.js — MIT, xem licenses/Three-MIT.txt.
Infinite, 3D Head Scan by Lee Perry-Smith / Infinite Realities.
https://www.triplegangers.com/ · https://creativecommons.org/licenses/by/3.0/
Bản quét trong Mk.II được thay đổi tỷ lệ, đặt vào mũ và chỉnh vật liệu.
"""
archive = out / 'THUni-MkIII-I12.zip'
with ZipFile(archive, 'w', ZIP_DEFLATED) as bundle:
    bundle.writestr('BAT-DAU.txt', instructions)
    hashes = []
    for name, path in sorted(items.items()):
        data = path.read_bytes()
        if not data:
            raise ValueError(name)
        bundle.writestr(name, data)
        hashes.append(hashlib.sha256(data).hexdigest() + '  ' + name)
    bundle.writestr('SHA256SUMS.txt', '\n'.join(hashes) + '\n')
with ZipFile(archive) as bundle:
    if bundle.testzip() is not None:
        raise ValueError('Invalid ZIP')
    print(archive, len(bundle.namelist()), 'files', archive.stat().st_size, 'bytes')
