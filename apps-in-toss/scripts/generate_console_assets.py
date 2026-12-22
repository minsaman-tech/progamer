"""콘솔 노출용 에셋 생성: 썸네일(1932x828) + 미리보기 스크린샷(636x1048 × 4장).
빌드 산출물(dist)을 480x791 뷰포트·DSF 1.325(≈636x1048)로 캡처한다."""
import threading, http.server, socketserver, functools, os, sys
from playwright.sync_api import sync_playwright

BASE = "/workspace/work/apps-in-toss-progamer"
DIST = f"{BASE}/dist"
OUT = f"{BASE}/console-assets"
os.makedirs(OUT, exist_ok=True)
PORT = 8782

Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=DIST)
Handler.log_message = lambda *a, **k: None
class S(socketserver.TCPServer):
    allow_reuse_address = True
srv = S(("127.0.0.1", PORT), Handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{PORT}/index.html"

THUMB_HTML = """
<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1932px;height:828px;overflow:hidden;background:#05081f;font-family:"Noto Sans CJK KR","Noto Sans KR",sans-serif;color:#f4f7ff}
.wrap{position:relative;width:1932px;height:828px;
 background:radial-gradient(700px 420px at 12% 4%,rgba(30,230,255,.28),transparent 65%),
 radial-gradient(760px 520px at 92% 96%,rgba(157,107,255,.40),transparent 68%),
 linear-gradient(135deg,#0a1038 0%,#05081f 100%);overflow:hidden}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(30,230,255,.22) 2px,transparent 2.6px);background-size:48px 48px;opacity:.55;
 -webkit-mask-image:linear-gradient(90deg,#000,transparent 60%);mask-image:linear-gradient(90deg,#000,transparent 60%)}
.left{position:absolute;left:120px;top:96px;width:1010px}
.chip{display:inline-block;padding:14px 30px;border-radius:999px;border:3px solid rgba(30,230,255,.75);color:#1ee6ff;font-weight:900;font-size:34px;letter-spacing:2px;background:rgba(30,230,255,.10)}
h1{margin-top:34px;font-size:150px;line-height:1.04;font-weight:900;letter-spacing:-4px;text-shadow:0 0 46px rgba(30,230,255,.35)}
h1 em{font-style:normal;color:#1ee6ff}
.sub{margin-top:26px;font-size:46px;font-weight:800;color:#dbe6ff}
.tags{margin-top:42px;display:flex;gap:18px}
.tag{padding:16px 30px;border-radius:20px;background:rgba(22,31,71,.92);border:3px solid rgba(30,230,255,.4);font-size:32px;font-weight:800;color:#f4f7ff}
.tag b{color:#ffc94d}
.right{position:absolute;right:100px;top:104px;width:660px;height:620px;border-radius:74px;overflow:hidden;
 border:8px solid #1ee6ff;box-shadow:0 0 70px rgba(30,230,255,.45),0 30px 70px rgba(0,0,0,.55);background:#0d1440}
.right img{width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.badge{position:absolute;right:60px;top:60px;width:150px;height:150px;border-radius:50%;background:#ffc94d;border:7px solid #fff4c8;display:flex;align-items:center;justify-content:center;font-size:84px;box-shadow:0 0 46px rgba(255,201,77,.65)}
</style></head><body><div class="wrap"><div class="dots"></div>
 <div class="left">
  <span class="chip">GAME · 방치형 커리어</span>
  <h1>프로게이머<br><em>키우기</em></h1>
  <div class="sub">PC방 알바생에서 월드챔피언까지 · 하루 3분</div>
  <div class="tags"><div class="tag">🏆 <b>8개 리그</b> 64스테이지</div><div class="tag">📈 <b>장비 8단계</b> 성장</div><div class="tag">🏅 <b>주간 시즌</b> 랭킹</div></div>
 </div>
 <div class="right"><img src="http://127.0.0.1:__PORT__/assets/char-8.webp"></div>
 <div class="badge">🏆</div>
</div></body></html>
""".replace("__PORT__", str(PORT))

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    # ---- thumbnail 1932x828 ----
    tctx = b.new_context(viewport={"width": 1932, "height": 828}, device_scale_factor=1)
    tp = tctx.new_page()
    tp.set_content(THUMB_HTML, wait_until="networkidle")
    tp.wait_for_timeout(500)
    tp.screenshot(path=f"{OUT}/thumb-1932x828.png")
    tctx.close()

    # ---- vertical screenshots 636x1048 ----
    ctx = b.new_context(viewport={"width": 480, "height": 791}, device_scale_factor=1.325)
    pg = ctx.new_page()
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_timeout(900)
    pg.screenshot(path=f"{OUT}/shot-1-onboarding-636x1048.png")

    # create player quickly
    pg.fill("#nick", "새벽늑대")
    pg.wait_for_timeout(120)
    pg.click("#nick-check")
    pg.wait_for_timeout(300)
    pg.click("#start")
    pg.wait_for_timeout(600)
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())")
    pg.wait_for_timeout(200)
    pg.screenshot(path=f"{OUT}/shot-2-battle-636x1048.png")

    # finish first battle
    pg.wait_for_timeout(1600)
    try:
        pg.evaluate("window.__progamer.skipBattle()")
    except Exception:
        pass
    pg.wait_for_selector("#overlay .modal", timeout=6000)
    pg.wait_for_timeout(500)
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())")
    pg.screenshot(path=f"{OUT}/shot-3-result-636x1048.png")
    pg.click("#m-close")
    pg.wait_for_timeout(400)

    # event shop screenshot
    pg.evaluate("() => { const p = window.__progamer; p.S.trophy = 3; p.S.coin = 2400; p.S.stage = 2; p.render(); }")
    pg.wait_for_timeout(300)
    pg.click("#util-event")
    pg.wait_for_selector("#overlay .modal", timeout=3000)
    pg.wait_for_timeout(300)
    pg.click('[data-event-tab="shop"]')
    pg.wait_for_timeout(400)
    pg.evaluate("document.querySelectorAll('.toast').forEach(t=>t.remove())")
    pg.screenshot(path=f"{OUT}/shot-4-shop-636x1048.png")
    ctx.close()
    b.close()

srv.shutdown()
from PIL import Image
for f in sorted(os.listdir(OUT)):
    im = Image.open(f"{OUT}/{f}")
    print(f, im.size)
