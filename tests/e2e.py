"""Teste de navegador (opcional). Requer: pip install playwright && playwright install chromium
Sirva a pasta site/ (python3 -m http.server 8099 -d site) e rode: python3 tests/e2e.py"""
from playwright.sync_api import sync_playwright
B="http://127.0.0.1:8099";errs=[];fails=[]
def check(c,m):
    print(("✓ " if c else "✗ ")+m)
    if not c: fails.append(m)
with sync_playwright() as pw:
    b=pw.chromium.launch();p=b.new_page(viewport={"width":390,"height":800})
    p.on("pageerror",lambda e:errs.append(str(e)))
    for path in ["/","/formas/","/bandeiras/","/china/provincias/","/china/capitais/","/maior-ou-menor/","/brasil/estados/","/brasil/capitais/","/quiz/","/desafios/","/selos/","/en/","/en/higher-or-lower/"]:
        p.goto(B+path);p.wait_for_timeout(300)
        check(not p.evaluate("document.documentElement.scrollWidth>innerWidth"),"sem rolagem horizontal em "+path)
    p.goto(B+"/formas/");p.wait_for_timeout(400)
    check(p.locator("#fill").is_visible() and not p.locator("#game").is_visible(),"Formas abre direto no mapa-múndi (sem menu de desafios)")
    for n in ["Brasil","Franca","Japao"]:
        p.fill("#fin",n);p.wait_for_timeout(1000)
    check(p.locator("#fn").text_content()=="3","Formas: 3 países preenchidos")
    p.goto(B+"/sete-cumes/");p.wait_for_timeout(300)
    for n in ["Everest","McKinley","Puncak Jaya"]:
        p.fill("#fin",n);p.wait_for_timeout(950)
    check(p.locator("#fn").text_content()=="3" and p.locator(".mlab").count()==3,"Sete Cumes: 3 picos revelados com altitude")
    p.goto(B+"/formas/");p.wait_for_timeout(400);bb=p.locator("#fmap").bounding_box();p.mouse.move(bb["x"]+bb["width"]*.5,bb["y"]+bb["height"]*.5)
    for _ in range(60):p.mouse.wheel(0,-120)
    p.wait_for_timeout(200);vb=[float(x) for x in p.evaluate("document.querySelector('#fmap svg').getAttribute('viewBox')").split()]
    check(vb[2]>=2000/14-1 and vb[0]>=0 and vb[0]+vb[2]<=2000.5 and vb[1]>=0,"Formas: zoom limitado e mapa nunca sai do quadro")
    p.goto(B+"/formas/");p.wait_for_timeout(300);p.fill("#fin","Russia");p.wait_for_timeout(900)
    check(p.evaluate("(()=>{const e=[...document.querySelectorAll('#fmap path.hit')][0];const b=e.getBBox();return b.height<260})()"),"Formas: Rússia sem faixa atravessando o mapa")
    p.goto(B+"/bandeiras/");p.wait_for_timeout(400)
    for n in ["Brasil","Japao"]:
        p.fill("#fin",n);p.wait_for_timeout(1000)
    check(p.locator(".fcell img").count()==2,"Bandeiras: acertos revelam bandeiras na grade")
    p.goto(B+"/china/capitais/");p.wait_for_timeout(300);p.fill("#fin","Pequim");p.wait_for_timeout(1600)
    check(":" in p.locator("#ftime").text_content() and p.locator("#ftime").text_content()!="5:00","cronômetro regressivo corre após a 1ª resposta")
    p.goto(B+"/brasil/estados/");p.wait_for_timeout(300)
    for n in ["Acre","Para","Sergipe"]:
        p.fill("#fin",n);p.wait_for_timeout(1000)
    check(p.locator("#fn").text_content()=="3","preencher o mapa: 3 estados digitados")
    p.click("#fgive");check(p.locator("#fend").is_visible(),"desistir mostra o resultado")
    p.goto(B+"/desafios/");check("3/27" in p.locator('[data-f="brp"]').text_content(),"recorde do mapa aparece em Desafios")
    p.goto(B+"/maior-ou-menor/");p.wait_for_selector(".hlc");check(p.locator(".hlc").count()==2,"Maior ou menor mostra dois países")
    p.goto(B+"/brasil/capitais/");p.wait_for_timeout(300);p.fill("#fin","Brasilia");p.wait_for_timeout(300)
    check(p.evaluate("[...document.querySelectorAll('.fdot')].filter(e=>!e.hasAttribute('hidden')).length")==1,"capitais do Brasil: ponto aparece ao digitar")
    p.goto(B+"/quiz/?play=k:china-geo");p.wait_for_timeout(300);check(p.locator("#qplay").is_visible(),"quiz de conhecimento abre por ?play=k:")
    check(not errs,"sem erros de JavaScript: "+str(errs))
    b.close()
raise SystemExit(1 if fails else 0)
