#!/usr/bin/env python3
"""Build a sub-1GB Pages artifact while preserving original Atlas media in Git.

Inputs: tracked checkout files (after gen_index.py), immutable commit revision.
Output: a new static bundle; large Atlas raster media use commit-pinned raw URLs.
The repository and intranet bundles retain their original image bytes/paths.
No media is recompressed, removed from Git, or fetched during this build.

Example: python3 scripts/build_pages_bundle.py --output /tmp/thinking-pages --revision HEAD
"""
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote, quote
from html import unescape
from html.parser import HTMLParser
import argparse
import hashlib
import json
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
RASTER = {'.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif'}
TEXT = {'.html', '.css', '.js', '.json', '.svg'}
QUOTED = re.compile(r'''(?P<q>["'])(?P<value>[^"'<>\n]{1,1500})(?P=q)''')
CSS_URL = re.compile(r'''url\(\s*(?P<q>["']?)(?P<value>[^)"']+)(?P=q)\s*\)''')
SRCSET = re.compile(r'''(?P<start>\bsrcset\s*=\s*)(?P<q>["'])(?P<value>.*?)(?P=q)''', re.I)


def tracked_files():
    names = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0')
    return [name for name in names if name and (ROOT / name).is_file()]


def build(output, revision):
    """Copy all tracked content and rebase only Atlas raster references.

    Unrelated site files stay byte-identical. A static reference audit catches
    omitted images that would otherwise remain referenced through Pages URLs.
    """
    revision = subprocess.check_output(['git', 'rev-parse', revision], cwd=ROOT, text=True).strip()
    assert re.fullmatch(r'[0-9a-f]{40}', revision)
    assert not output.exists(), output
    assert not output.resolve().is_relative_to(ROOT.resolve()), 'Use an outside staging directory'
    names = tracked_files()
    # Check screenshots are small published deliverables with historical direct URLs.
    # Preserve those URLs; offload only the larger model/library image inventory.
    media = {name for name in names if name.startswith('base-model-atlas/')
             and not name.startswith('base-model-atlas/checks/')
             and Path(name).suffix.lower() in RASTER}
    raw_base = 'https://raw.githubusercontent.com/linjh1118/thinking/' + revision + '/'
    references = {}
    unchanged = 0
    rewritten = []

    def resolve(value, name):
        decoded = unescape(value.strip())
        if not decoded or decoded.startswith(('data:', '#')):
            return value
        url = urlsplit(urljoin('https://pages.invalid/thinking/' + name, decoded))
        if url.netloc not in {'pages.invalid', 'linjh1118.github.io'}:
            return value
        path = unquote(url.path)
        if path.startswith('/thinking/'):
            path = path[len('/thinking/'):]
        else:
            path = path.lstrip('/')
        if path not in media:
            return value
        target = raw_base + quote(path, safe='/')
        references[path] = target
        return target + ('?' + url.query if url.query else '') + ('#' + url.fragment if url.fragment else '')

    def transform(text, name):
        def srcset(match):
            parts = []
            for item in match['value'].split(','):
                item = item.strip()
                bits = item.split(maxsplit=1)
                parts.append(resolve(bits[0], name) + (' ' + bits[1] if len(bits) > 1 else ''))
            return match['start'] + match['q'] + ', '.join(parts) + match['q']
        text = SRCSET.sub(srcset, text)
        text = QUOTED.sub(lambda m: m['q'] + resolve(m['value'], name) + m['q'], text)
        return CSS_URL.sub(lambda m: 'url(' + m['q'] + resolve(m['value'], name) + m['q'] + ')', text)

    output.mkdir(parents=True)
    for name in names:
        if name in media:
            continue
        source = ROOT / name
        data = source.read_bytes()
        # All other sites remain exact copies; only Atlas pages reference media.
        if (name.startswith('base-model-atlas/') or name == 'base_model_atlas.html') and source.suffix.lower() in TEXT:
            updated = transform(data.decode('utf-8'), name).encode('utf-8')
            if updated != data:
                rewritten.append(name)
            data = updated
        else:
            unchanged += 1
        target = output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)

    unresolved = []
    class Images(HTMLParser):
        def __init__(self, name):
            super().__init__()
            self.name = name
        def handle_starttag(self, tag, attrs):
            if tag not in {'img', 'source', 'video'}:
                return
            for key, value in attrs:
                if key not in {'src', 'poster'} or not value:
                    continue
                if resolve(value, self.name) != value:
                    unresolved.append([self.name, value])
    for name in names:
        if name in media or not name.endswith('.html'):
            continue
        parser = Images(name)
        parser.feed((output / name).read_text())
    assert not unresolved, unresolved[:20]
    size = sum(path.stat().st_size for path in output.rglob('*') if path.is_file())
    assert size < 950_000_000, f'Pages bundle remains too large: {size}'
    manifest = dict(revision=revision, artifactBytes=size, rasterFilesKeptInGit=len(media),
                    rewrittenPagesAndData=len(rewritten), unrelatedFilesUnchanged=unchanged,
                    mediaReferences=references, sourceMediaDeleted=False,
                    imageRecompression=False, unresolvedStaticImages=unresolved)
    (output / 'pages-build.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({key: value for key, value in manifest.items() if key != 'mediaReferences'}))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    parser.add_argument('--revision', default='HEAD')
    args = parser.parse_args()
    build(args.output, args.revision)
