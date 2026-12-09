# Testes dos jogos de preencher: 2 letras, Congo, zoom, modos, botão de novo, XP e tema. Rode com http.server na 8099.
from playwright.sync_api import sync_playwright
B="http://localhost:8099";bad=[]
def ck(c,m):
    print(("ok  " if c else "FALHA ")+m)
    if not c: bad.append(m)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    def typ(t):
        pg.fill("#fin",t);pg.wait_for_timeout(1100)
    pg.goto(B+"/jogos/mundo/paises-africa/");pg.wait_for_selector("#fin")
    for t in ["gh","er","eg"]:
        typ(t)
    ck(pg.inner_text("#fn")=="0","códigos de 2 letras não contam")
    typ("ghana");ck(pg.inner_text("#fn")=="1","nome completo conta")
    for _ in range(3): pg.click(".fzoom button:nth-child(1)")
    n=pg.evaluate("[...document.querySelectorAll('.freg')].filter(e=>{const r=e.getBoundingClientRect();return r.width>5&&r.right>0&&r.left<innerWidth}).length")
    ck(n>10,"zoom em mapa recortado continua mostrando países (%d)"%n)
    pg.click("#fgive");pg.click("#fagain");pg.click("#fm1");ck("blank" in pg.get_attribute("#fmap","class"),"modo mapa vazio")
    typ("egito");ck(pg.inner_text("#fn")=="1","acerta no modo vazio");pg.click("#fgive")
    ck(pg.is_visible("#fagain") and not pg.is_visible("#fgive"),"Jogar de novo substitui Desistir")
    pg.click("#fagain");ck(pg.inner_text("#fn")=="0","jogar de novo zera")
    pg.goto(B+"/formas/");pg.wait_for_selector("#fin")
    typ("congo");ck("República do Congo" in pg.inner_text("#flist"),"'congo' = República do Congo")
    typ("rd congo");ck("Democrática" in pg.inner_text("#flist"),"'rd congo' = RDC")
    ck(pg.evaluate("document.querySelectorAll('.freg').length")==195,"mapa-múndi tem 195")
    pg.goto(B+"/");pg.click("#theme");t=pg.evaluate("document.documentElement.dataset.theme")
    for u in ["/jogos/","/quiz/","/en/","/jogos/mundo/paises-africa/"]:
        pg.goto(B+u);ck(pg.evaluate("document.documentElement.dataset.theme")==t,"tema mantido em "+u)
    r=pg.evaluate("""()=>{let o=[];for(let k=1;k<=16;k++){const x=MVXP.play('t'+k,9,10);if(k==5||k==15||k==16)o.push(x.info.L)}return o}""")
    ck(r==[1,2,2],"níveis 5 e 15 jogos novos %s"%r)
    ck(not errs,"sem erros de JS %s"%errs);b.close()
print("falhas",len(bad))
