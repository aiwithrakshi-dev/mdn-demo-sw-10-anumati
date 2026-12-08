#!/usr/bin/env python3

# Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/

"""Package the current Manus source and requested audit evidence, excluding secrets."""
from pathlib import Path
import json
import subprocess
import zipfile

root = Path(__file__).resolve().parents[1]
out = root.parent / 'anumati-delivery'
out.mkdir(exist_ok=True)
files = subprocess.check_output(['git', 'ls-files', '-c', '-o', '--exclude-standard', '-z'], cwd=root).decode().split('\0')
source = out / 'anumati-source-and-docs.zip'
with zipfile.ZipFile(source, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for name in sorted(set(files)):
        p = root / name
        if not name or not p.is_file() or p.is_symlink():
            continue
        if any(part in {'.git', 'node_modules', 'dist', 'media-work', '__pycache__', '.manus-logs'} for part in p.relative_to(root).parts):
            continue
        if p.name.startswith('.env') and p.name != '.env.example':
            continue
        z.write(p, 'anumati/' + name)

evidence = out / 'anumati-screenshots-and-recordings.zip'
with zipfile.ZipFile(evidence, 'w', zipfile.ZIP_DEFLATED, compresslevel=4) as z:
    for folder in ['docs/evidence', 'docs/screenshots']:
        for p in sorted((root / folder).glob('*.png')):
            z.write(p, p.relative_to(root).as_posix())
    for p in sorted((root / 'docs/recordings').glob('*')):
        if p.suffix in {'.mp4', '.json'}:
            z.write(p, p.relative_to(root).as_posix())
    for p in sorted((root / 'docs').glob('*')):
        if p.suffix in {'.json', '.md', '.log'} and p.is_file():
            z.write(p, p.relative_to(root).as_posix())

branded = out / 'anumati-branded-recordings.zip'
with zipfile.ZipFile(branded, 'w', zipfile.ZIP_DEFLATED, compresslevel=4) as z:
    for folder in ['docs/recordings', 'client/public/videos']:
        for p in sorted((root / folder).glob('*')):
            if p.is_file() and p.suffix in {'.mp4', '.webm', '.vtt', '.jpg', '.json'}:
                z.write(p, p.relative_to(root).as_posix())
    for name in ['BRANDING_AND_VIDEO.md', 'WORKFLOW_VIDEO.md', 'branded-recordings.json', 'feature-tour-media.json', 'workflow-video-media.json', 'branded-video-sha256.txt']:
        p = root / 'docs' / name
        z.write(p, p.relative_to(root).as_posix())

for p in [source, evidence, branded]:
    with zipfile.ZipFile(p) as z:
        assert z.testzip() is None, f'Archive integrity failed: {p}'
        print(json.dumps({'file': str(p), 'bytes': p.stat().st_size, 'entries': len(z.namelist())}))
