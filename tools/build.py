#!/usr/bin/env python3
"""يبني www/main.js من src/ و www/styles.css من styles/ . الاستخدام: python3 tools/build.py [--check]"""
import pathlib, sys

root = pathlib.Path(__file__).resolve().parent.parent
targets = [
    ('src', '*.js', 'www/main.js'),
    ('styles', '*.css', 'www/styles.css'),
]

check_only = '--check' in sys.argv
for src_dir, pattern, out_rel in targets:
    folder = root / src_dir
    if not folder.exists():
        continue
    out = b''.join(p.read_bytes() for p in sorted(folder.glob(pattern)))
    target = root / out_rel
    if check_only:
        if target.read_bytes() != out:
            sys.exit(f'{out_rel} لا يطابق {src_dir}/ : شغّل python3 tools/build.py')
    else:
        target.write_bytes(out)
