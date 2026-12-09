# Testa os 5 jogos "adivinhe a forma": escolha (3 erros) e digitar (4 níveis).
import json,sys
from playwright.sync_api import sync_playwright
B="http://localhost:8099";G=[g for g in json.load(open("data/gx.json")) if g["type"]=="s"];bad=0
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={"width":390,"height":800});errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    for g in G:
        errs.clear();pg.goto(B+"/jogos/formas/"+g["slug"][0]+"/");pg.wait_for_timeout(300);ok=True
        if g["id"]=="sq-3erros":
            for k in range(3):
                # escolhe sempre uma opção errada: descobre a certa pelo path atual
                ans=pg.evaluate("(()=>{const d=document.getElementById('sqp').getAttribute('d');return D.find(r=>(SQP[r[6]]||r[4])===d)[0]})()")
                opts=pg.locator(".sqopt");n=opts.count()
                wrong=[j for j in range(n) if opts.nth(j).inner_text()!=ans][0]
                opts.nth(wrong).click();pg.wait_for_timeout(1100)
            ok=pg.is_visible("#fend") and "3 erros" in pg.inner_text("#fend").lower()
            pg.reload();pg.wait_for_timeout(300)
            ans=pg.evaluate("(()=>{const d=document.getElementById('sqp').getAttribute('d');return D.find(r=>(SQP[r[6]]||r[4])===d)[0]})()")
            pg.locator(".sqopt",has_text=ans).first.click();pg.wait_for_timeout(500)
            ok=ok and pg.inner_text("#fn").strip()=="1"
        else:
            n=int(pg.inner_text("#ft"))
            for k in range(n):
                ans=pg.evaluate("(()=>{const d=document.getElementById('sqp').getAttribute('d');return D.find(r=>(SQP[r[6]]||r[4])===d)[0]})()")
                pg.fill("#fin",ans);pg.wait_for_timeout(120)
            ok=pg.is_visible("#fend") and "completo" in pg.inner_text("#fend").lower()
            print(g["id"],pg.inner_text("#fend")[:30].replace("\n"," "))
        ov=pg.evaluate("document.documentElement.scrollWidth>innerWidth")
        if not ok or ov or errs: bad+=1;print("FALHOU",g["id"],ok,ov,errs[:2])
    pg.screenshot(path="/tmp/sq.png");b.close()
print("jogos testados",len(G),"falhas",bad);sys.exit(1 if bad else 0)
