#!/usr/bin/env python3
"""يبني www/main.js من src/ . الاستخدام: python3 tools/build.py [--check]"""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
out = b''.join(p.read_bytes() for p in sorted((root / 'src').glob('*.js')))
target = root / 'www/main.js'
if '--check' in sys.argv:
    sys.exit(0 if target.read_bytes() == out else 'www/main.js لا يطابق src/ : شغّل python3 tools/build.py')
target.write_bytes(out)
