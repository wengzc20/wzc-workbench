#!/usr/bin/env python3
"""Package WZC deployment bundle: ResearchGrill KM system + WZC courses + WZC Platform."""
import zipfile, os
from pathlib import Path

RG = Path('d:/00_project/20260527_ResearchGrill')
WZC = Path('d:/00_project/20260517_CodeEngineering/20260620_WZC_Platform')
OUT = WZC / 'WZC_部署包.zip'

SKIP_PARTS = {'.git', 'node_modules', '__pycache__', '.codegraph', '.gstack', '00_Origin', 'figures', 'out', '.venv'}
SKIP_SUFFIX = {'.vsd', '.vsdx', '.pptx', '.pdf', '.png', '.jpg', '.jpeg', '.gif', '.mp4', '.svg', '.drawio', '.docx', '.zip', '.rar', '.7z'}

# ResearchGrill items
RG_INCLUDE = [
    '.claude', 'CLAUDE.md', 'memory',
    'WZC_20260621_B-GD', 'WZC_20260621_C-JH', 'WZC_20260621_D-SF',
    'KN_20260615_B-LitReviewAgent',
]

# WZC Platform items
WZC_INCLUDE = [
    'workbench.html', 'workbench.template.html', 'project-data.js',
    'memo-data.js', 'wzc-types.json', 'projects.json',
    'scan.py', 'build.py', 'src', 'open-workbench.bat',
    'CLAUDE.md', '.claude', 'memory', 'docs', 'logs',
]

def add_tree(z, src_root, arc_prefix):
    """Add a directory tree to zip, skipping noise."""
    count = 0
    for f in src_root.rglob('*'):
        if not f.is_file():
            continue
        if any(p in SKIP_PARTS for p in f.parts):
            continue
        if f.suffix.lower() in SKIP_SUFFIX:
            continue
        arcname = arc_prefix + '/' + f.relative_to(src_root).as_posix()
        z.write(f, arcname)
        count += 1
    return count

count = 0
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    for name in RG_INCLUDE:
        p = RG / name
        if not p.exists():
            print(f'  SKIP: ResearchGrill/{name}')
            continue
        if p.is_dir():
            n = add_tree(z, p, f'ResearchGrill/{name}')
            count += n
        else:
            z.write(p, f'ResearchGrill/{name}')
            count += 1
        print(f'  + ResearchGrill/{name}')

    for name in WZC_INCLUDE:
        p = WZC / name
        if not p.exists():
            print(f'  SKIP: WZC_Platform/{name}')
            continue
        if p.is_dir():
            n = add_tree(z, p, f'WZC_Platform/{name}')
            count += n
        else:
            z.write(p, f'WZC_Platform/{name}')
            count += 1
        print(f'  + WZC_Platform/{name}')

size_mb = os.path.getsize(OUT) / 1024 / 1024
print(f'\nDone: {OUT.name} — {count} files, {size_mb:.1f} MB')
