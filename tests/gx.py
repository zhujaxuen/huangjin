# Testa todos os jogos genéricos: abre, digita 2 nomes e confere contador, sem erros de JS e sem rolagem horizontal.
import json,sys
from playwright.sync_api import sync_playwright
B="http://localhost:8099";G=json.load(open("data/gx.json"));bad=0
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={"width":390,"height":800});errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    for g in G:
        if g["type"]=="s":continue
        url=("/jogos/"+g["sec"]+"/"+g["slug"][0]+"/");errs.clear()
        pg.goto(B+url);pg.wait_for_timeout(250)
        names=pg.evaluate("D.slice(0,2).map(r=>r[0])")
        ok=True
        if g.get("ck"):
            ok=len(pg.inner_text("#fpr").strip())>3
        elif g["id"]!="cap-rand20":
            for n in names:
                pg.fill("#fin",n);pg.wait_for_timeout(700)
            c=int(pg.inner_text("#fn").strip() or 0)
            ok=c>=1
        ov=pg.evaluate("document.documentElement.scrollWidth>innerWidth")
        tot=pg.inner_text("#fn")
        if not ok or ov or errs:
            bad+=1;print("FALHOU",g["id"],names,"contador",pg.inner_text("#fn"),"overflow",ov,errs[:2])
    b.close()
print("jogos testados",len(G),"falhas",bad);sys.exit(1 if bad else 0)
