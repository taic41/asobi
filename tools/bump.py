#!/usr/bin/env python3
"""バージョンを上げる: python3 tools/bump.py
- index.html の APP_VER と version.json を新しいバージョンにする
- kit.js / chara.js / ゲームの読み込みURLに ?v=バージョン を付けて、古いキャッシュを使わないようにする
"""
import re, glob, json, os, datetime
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
today = (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).strftime('%Y.%m.%d')
old = json.load(open('version.json'))['v'] if os.path.exists('version.json') else ''
n = int(old.rsplit('.', 1)[1]) + 1 if old.startswith(today + '.') else 1
v = f'{today}.{n}'
tag = v.replace('.', '')
for f in glob.glob('games/*.html') + ['index.html']:
    s = open(f, encoding='utf-8').read()
    s = re.sub(r'((?:kit|chara)\.js)\?v=[0-9a-z]+', rf'\1?v={tag}', s)
    s = re.sub(r"\.html\?v=[0-9a-z]+'", f".html?v={tag}'", s)
    s = re.sub(r"const APP_VER='[^']*'", f"const APP_VER='{v}'", s)
    open(f, 'w', encoding='utf-8').write(s)
json.dump({'v': v}, open('version.json', 'w'))
print(v)
