#!/usr/bin/env python3
"""Build workbench.html by inlining src/*.js into workbench.template.html."""
import re
from pathlib import Path

ROOT = Path(__file__).parent

def build():
    # Auto-scan first
    from scan import scan, write_js
    data = scan()
    write_js(data)
    template = ROOT / 'workbench.template.html'
    if not template.exists():
        print(f'ERROR: {template} not found')
        return

    html = template.read_text(encoding='utf-8')

    def inline_script(m):
        src = m.group(1)
        code = (ROOT / src).read_text(encoding='utf-8')
        return f'<script>\n{code}\n</script>'

    html = re.sub(r'<script src="(src/[^"]+)"></script>', inline_script, html)

    out = ROOT / 'workbench.html'
    out.write_text(html, encoding='utf-8')
    print(f'Built {out} ({len(html)} bytes)')

if __name__ == '__main__':
    build()
