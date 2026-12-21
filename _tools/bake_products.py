# -*- coding: utf-8 -*-
"""全商品ページ（products.html）の商品一覧を HTML に書き出す。

商品データ（items.json・items_treasure.json）やメーカーの一覧表（assets/site.js）を直したら実行する。
検索エンジンや JavaScript なしの環境でも一覧を読めるようにするためのもので、
画面を開いたときは毎回データから作り直すので、書き出しが古くても表示は最新になる。

使い方：サイトのフォルダを手元で配信してから（例：python -m http.server 8894 --directory .）
    python _tools/bake_products.py            # http://localhost:8894/ を使う
    python _tools/bake_products.py 8894
このフォルダ（_tools）は GitHub Pages では公開されない（先頭が _ のため）。
"""
import os
import sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = sys.argv[1] if len(sys.argv) > 1 else '8894'
PATH = os.path.join(ROOT, 'products.html')

# 書き出す場所：（開始タグ, 直後に続く目印）。目印の手前までを入れ替える
SPOTS = {
    'fMaker': ('<div class="chips l1" id="fMaker">', '</div>\n  <label class="srch">'),
    'sum': ('<div class="sum" id="sum" aria-live="polite">', '</div>\n <div id="res">'),
    'res': ('<div id="res">', '</div>\n</div></section>\n\n<section class="pcta">'),
}

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    c = b.new_context(viewport={'width': 1280, 'height': 900})
    # 計測に混ざらないよう、Google への通信は止める（フォントは通す）
    c.route('**/*', lambda r: r.abort() if ('google' in r.request.url and 'fonts' not in r.request.url) else r.continue_())
    g = c.new_page()
    g.goto('http://localhost:%s/products.html' % PORT, wait_until='networkidle')
    g.wait_for_selector('#res .card')
    got = {k: g.evaluate("id=>document.getElementById(id).innerHTML", k) for k in SPOTS}
    n = g.evaluate("document.querySelectorAll('#res .card').length")
    b.close()

raw = open(PATH, encoding='utf-8', newline='').read()
crlf = '\r\n' in raw
s = raw.replace('\r\n', '\n')
for k, (a, z) in SPOTS.items():
    assert s.count(a) == 1, ('開始タグが見つからない', k)
    i = s.find(a) + len(a)
    j = s.find(z, i)
    assert j >= i, ('目印が見つからない', k)
    s = s[:i] + got[k].replace('\r\n', '\n').replace('\n', ' ') + s[j:]
open(PATH, 'w', encoding='utf-8', newline='').write(s.replace('\n', '\r\n') if crlf else s)
print('書き出しました：商品 %d 件' % n)
