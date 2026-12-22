# Desenha as Sete Maravilhas do mundo antigo (ilustrações próprias, 320x200) em src/quiz/*.svg. Rodar: python tools/wonders.py
import os,math
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","src","quiz")
L,M,S,K="#F3E2BE","#DEC08A","#B98F58","#7A5836"          # pedra: luz, meio, sombra, escuro
SEA,SE2,G1,G2,G3="#3E6E8F","#5C8DAC","#7FA25B","#5B8143","#3F6233"
R=lambda x,y,w,h,f,e="":f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" fill="{f}"{e}/>'
P=lambda d,f,e="":f'<path d="{d}" fill="{f}"{e}/>'
C=lambda x,y,r,f,e="":f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{f}"{e}/>'
T=lambda d,c,w,e="":f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w:g}" stroke-linecap="round" stroke-linejoin="round"{e}/>'
def save(n,body,a="#BFDCE8",b="#FBEBCB"):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs>'+R(0,0,320,200,"url(#s)")+"".join(body)+"</svg>\n"
    open(os.path.join(O,n+".svg"),"w",encoding="utf8",newline="\n").write(s)
def col(x,y,h,w=8):   # coluna com capitel, base e sombra
    return R(x-w/2,y,w,h,L)+R(x+w*.12,y,w*.38,h,M)+R(x-w*.75,y,w*1.5,3,L)+R(x-w*.75,y+h-3,w*1.5,3,M)
def cloud(x,y,k=1): return f'<g fill="#fff" opacity=".7"><ellipse cx="{x}" cy="{y}" rx="{24*k:g}" ry="{6*k:g}"/><ellipse cx="{x+8*k:g}" cy="{y-5*k:g}" rx="{13*k:g}" ry="{7*k:g}"/></g>'
def waves(y0,n=4):
    return "".join(T("M"+" ".join(f"{x+(k%2)*22} {y0+k*11} q6 -4 12 0 M" for x in range(8,320,52)).rstrip(" M"),SE2,2) for k in range(n))
def palm(x,y,h):
    t=y-h;return T(f"M{x} {y} Q{x+4} {y-h/2:g} {x+1} {t}",K,3)+"".join(T(f"M{x+1} {t} q{dx/2:g} {dy-7} {dx} {dy}",G2,3) for dx,dy in((-15,5),(-11,-5),(0,-10),(12,-5),(16,5)))

# Pirâmide de Gizé
def pyr(x,y,h,w,f=.62):
    bx=x-w/2;sp=bx+w*f;s=P(f"M{x} {y-h}L{bx} {y}H{sp:g}Z",L)+P(f"M{x} {y-h}L{sp:g} {y}H{x+w/2}Z",S)
    n=int(h/9)
    for k in range(1,n):
        t=k/n;Y=y-h+h*t;s+=T(f"M{x-w/2*t:g} {Y:g}L{x+(sp-x)*t:g} {Y:g}",M,1.2)+T(f"M{x+(sp-x)*t:g} {Y:g}L{x+w/2*t:g} {Y:g}",K,1,' opacity=".35"')
    return s
save("piramide",[C(262,42,17,"#F7C95C"),cloud(60,38),pyr(262,150,62,104),pyr(58,152,48,80),pyr(156,160,122,206),P("M0 152Q80 142 160 156T320 148V200H0Z","#E8C583"),P("M0 172Q100 160 190 176T320 170V200H0Z","#D9AE66"),palm(36,184,34),palm(50,188,25),palm(292,186,30)])

# Farol de Alexandria
def win(x,y): return P(f"M{x-2.5} {y+8}v-5a2.5 2.5 0 0 1 5 0v5Z",K)
f=[cloud(62,44),cloud(268,66,.9),R(0,150,320,50,SEA),P("M160 28L0 4V46Z","#FFE9A6",' opacity=".6"'),P("M160 28L320 4V46Z","#FFE9A6",' opacity=".6"'),
 P("M92 160Q104 146 128 146H196Q222 146 232 160Q160 170 92 160Z","#A98A5E"),R(116,136,88,14,M),R(116,136,88,3,L),
 P("M134 78H186L192 136H128Z",L),P("M166 78H186L192 136H168Z",M),R(130,74,60,5,S)]
f+=[win(x,y) for y in(86,102,118) for x in(143,157,177)]
f+=[P("M144 48H176L179 74H141Z",L),P("M164 48H176L179 74H165Z",M),R(141,45,38,4,S),win(153,56),win(170,56),R(150,33,4,13,M),R(166,33,4,13,M),P("M160 21q9 9 5 17a6 6 0 0 1-10 0q-4-8 5-17Z","#F08A2C"),P("M160 28q4 5 2 9a3 3 0 0 1-4 0q-2-4 2-9Z","#FFE07A"),P("M146 33L160 16L174 33Z",S,' opacity="0"'),
 waves(164,4),P("M36 172H82Q78 184 66 184H50Q40 184 36 172Z",K),T("M58 172V142",K,2.5),P("M61 144Q80 152 78 168H61Z","#F6EBD3"),P("M55 148Q44 156 42 168H55Z","#E3CFA6")]
save("farol",f,"#8FB4CC","#FBE3BE")

# Colosso de Rodes: estátua de bronze ao lado do porto (não de pernas abertas sobre a entrada, que é lenda)
B1,B2,B3="#C98B4A","#A96B32","#7D4A20"
hx,hy=166,45
c=[C(258,52,18,"#F9D98A"),cloud(60,50),P("M0 148Q40 120 88 138T150 148Z","#9DB487"),R(0,146,320,54,SEA),
 P("M206 150V132H226V126H244V136H270V124H296V134H320V150Z",M),R(206,146,114,6,S)]
c+=[win(x,136) for x in(216,235,256,284,306)]
c+=[P("M104 164L112 148H216L224 164Z",S),R(126,132,78,17,L),R(126,132,78,4,"#FFF3D8"),R(172,136,32,13,M)]
c+=[T(f"M{hx+9*math.cos(a):.1f} {hy+9*math.sin(a):.1f}L{hx+19*math.cos(a):.1f} {hy+19*math.sin(a):.1f}","#E2A93B",2.6) for a in[math.radians(d) for d in range(-170,0,20)]]
c+=[T("M172 98L177 131",B2,11),T("M161 98L156 131",B1,11),T("M152 131H160",B1,5),T("M175 131H184",B2,5),       # pernas
 P("M149 60Q166 54 184 60L178 92Q166 97 155 92Z",B1),P("M170 57Q178 57 184 60L178 92Q174 95 169 95Z",B2),        # tronco
 T("M152 63Q138 58 143 40L152 34",B1,7.5),T("M181 64Q192 74 187 88",B2,7.5),                                      # braços
 P("M153 86Q166 92 180 86L184 106Q168 112 152 104Z","#D9A263"),P("M182 84Q194 88 192 100L196 126Q188 130 184 122Z","#D9A263"),T("M158 90L157 104M166 92V107M174 91L176 105M188 94L190 122",B3,1.2),
 R(162,50,8,9,B2),C(hx,hy,8.5,B1),P(f"M{hx} {hy-8.5}a8.5 8.5 0 0 1 0 17Z",B2),
 waves(170,3),P("M40 168H92Q88 180 76 180H56Q44 180 40 168Z",K),T("M66 168V138",K,2.5),P("M50 142H82Q88 154 82 164H50Q56 154 50 142Z","#F6EBD3")]
save("rodes",c)

# Jardins Suspensos
j=[C(52,44,15,"#F9D98A"),cloud(258,40),P("M0 160Q160 146 320 160V200H0Z","#D9C08A")]
lv=[(40,240,132,36),(68,184,100,34),(98,124,70,32),(126,68,44,28)]
for n,(x,w,y,h) in enumerate(lv):
    j+=[R(x,y,w,h,M),R(x,y,w,5,L)]
    m=[7,5,3,1][n];st=w/m
    for k in range(m):
        cx=x+st*(k+.5);j.append(P(f"M{cx-9:g} {y+h}V{y+18}a9 9 0 0 1 18 0V{y+h}Z",K if n<3 else S))
    for k in range(int(w/11)+1):   # copas e ramos pendentes
        cx=x+k*11+(w%11)/2;r=7+(k*5+n*3)%4;j.append(C(cx,y-3,r,(G2,G1,G3)[(k+n)%3]))
        if k%2==0:j.append(T(f"M{cx:g} {y+3}q{3 if k%4 else -3} 7 0 {10+(k*7)%9}",(G2,G3)[(k//2)%2],3.2))
j+=[palm(146,42,24),palm(172,42,20),palm(84,98,24),palm(238,98,24),palm(54,130,26),palm(268,130,26),
 T("M160 73V168",  "#8CC3DB",6),T("M158.5 73V168","#DDF1F7",1.6),P("M0 172Q160 162 320 172V200H0Z",SEA),T("M30 184q6 -4 12 0M96 188q6 -4 12 0M150 180q8 -4 18 0M214 188q6 -4 12 0M272 182q6 -4 12 0",SE2,2)]
j+=[C(cx,170,8,(G1,G2,G3)[i%3]) for i,cx in enumerate((14,28,44,276,292,308))]
save("jardins",j)

# Estátua de Zeus em Olímpia (dentro do templo)
I1,I2,Z1,Z2="#F6E9CF","#DDC59B","#E2AE3E","#B9812A"
z=[R(0,0,320,200,"#6B4A33"),R(60,14,200,152,"#8A6243"),R(0,0,320,16,"#4E3424"),R(0,164,320,36,"#A98058"),P("M96 164H224L250 200H70Z","#C79B6B"),C(160,62,52,"#F3C766",' opacity=".22"')]
z+=[col(x,16,148,20) for x in(28,76,244,292)]
z+=[R(104,146,112,20,M),R(104,146,112,4,L),R(116,70,88,78,Z2),R(116,64,8,84,Z1),R(196,64,8,84,Z1),R(112,60,16,6,Z1),R(192,60,16,6,Z1),
 T("M218 36V146",Z1,4),P("M218 36l-13 -9q8 -1 11 3q-1 -7 2 -9q3 2 2 9q3 -4 11 -3Z",Z2),                       # cetro e águia
 T("M181 72Q200 82 217 84",I2,9),T("M140 72Q122 84 114 92",I1,9),                                              # braços
 P("M137 66Q160 58 184 66L180 108H141Z",I1),P("M166 62Q178 63 184 66L180 108H164Z",I2),T("M160 72V96M149 80Q160 84 172 80",S,1.2),
 P("M178 64Q190 72 186 104L196 112Q198 128 194 142H126Q122 124 128 110Q150 100 168 104Z",Z1),P("M164 112Q182 104 196 114Q198 130 194 142H164Z",Z2),
 T("M136 114L134 140M148 112L147 140M176 114L178 140M187 114L189 140","#8C5E1B",1.4),R(132,140,16,7,I1),R(172,140,16,7,I2),
 R(155,54,11,11,I2),C(160,44,12.5,I1),P("M160 31.5a12.5 12.5 0 0 1 0 25Z",I2),P("M147 47Q148 66 160 70Q172 66 173 47Q168 54 160 53Q152 54 147 47Z","#8E6A45"),P("M147 44Q146 29 160 29T173 44Q166 36 160 37T147 44Z","#8E6A45"),T("M147 38Q160 30 173 38",G1,3.4),C(155.5,44,1.4,K),C(164.5,44,1.4,K),
 C(112,76,3.6,Z1),P("M108 92L112 80L116 92Z",Z1),P("M112 82L100 74Q102 84 110 86ZM112 82L124 74Q122 84 114 86Z",Z2)]
save("zeus",z)

# Templo de Ártemis
a=[C(268,40,15,"#F9D98A"),cloud(56,36),cloud(236,58,.8),P("M0 140Q70 112 150 138T320 128V200H0Z","#A9BE8B"),P("M0 158H320V200H0Z","#C9B27C")]
a+=[R(44-i*7,150+i*7,232+i*14,8,(L,M)[i%2]) for i in range(5)]
a+=[R(58,82,204,68,"#8A6C4A")]+[R(x-4,84,8,66,S) for x in range(80,260,27)]+[col(x,80,70,13) for x in(60,88.5,117,145.5,174.5,203,231.5,260)]
a+=[R(46,68,228,12,L),R(46,77,228,3,S)]+[R(x,69,5,8,M) for x in range(52,272,13)]
a+=[P("M40 68L160 24L280 68Z",M),P("M62 64L160 29L258 64Z","#C98F5A"),T("M40 68L160 24L280 68",L,5),C(160,49,8,L),P("M160 41a8 8 0 0 1 0 16Z",M),T("M142 60Q146 50 152 60M168 60Q174 50 178 60M124 61Q128 56 133 61M187 61Q192 56 196 61",L,3),C(160,20,4,"#DBA843"),C(40,64,3.4,"#DBA843"),C(280,64,3.4,"#DBA843")]
a+=[P(f"M{x} 186q-9 -26 0 -46q9 20 0 46Z",c2) for x,c2 in((14,G3),(27,G2),(294,G3),(307,G2))]
save("artemis",a)

# Mausoléu de Halicarnasso
m=[C(56,46,15,"#F9D98A"),cloud(256,46),P("M0 146Q80 120 170 142T320 134V200H0Z","#A9BE8B"),P("M0 172H320V200H0Z","#C9B27C"),
 R(76,166,168,10,M),R(84,158,152,9,L),R(94,110,132,48,L),R(188,110,38,48,M),R(90,106,140,6,S),R(94,130,132,9,S,' opacity=".55"'),R(98,68,124,38,"#8A6C4A")]
m+=[T(f"M{x} 137l3 -5l3 5",L,1.6) for x in range(99,222,11)]
m+=[col(x,68,38,8) for x in range(102,220,16)]+[R(92,60,136,8,L),R(92,66,136,2.5,S)]
for i in range(8):
    x=98+i*6;y=56-i*4.2;w=320-2*x;m+=[R(x,y,w,4.4,L),R(x+w*.68,y,w*.32,4.4,M),R(x,y+3.4,w,1,S)]
m+=[R(144,20,32,6.5,L),P("M146 20v-6h9v6Z",Z2),C(148,20,3,K),C(148,20,1.4,Z1),T("M151 13V8",Z2,2.6),C(151,5.6,2.1,Z2)]
for d in(0,5):m.append(P(f"M{158+d} 14h9l3 -6l4 2l-2 3l-1 4v4h-1.6v-3h-8v3H{160+d}v-3Z",Z1 if d else Z2))
m+=[T("M153 12L166 11",K,.9)]+[P(f"M{x} 188q-8 -24 0 -42q8 18 0 42Z",c2) for x,c2 in((30,G3),(44,G2),(276,G2),(291,G3))]
save("mausoleu",m)

# Pergaminho com o Mediterrâneo antigo (pergunta "quantas eram?", sem entregar o número)
q=[R(0,0,320,200,"#8A6243"),P("M52 26H268V174H52Z","#F3DFB3"),R(38,20,244,14,"#D9B878",' rx="7"'),R(38,166,244,14,"#D9B878",' rx="7"')]
q+=[C(x,y,7,"#B08A4C") for x in(40,280) for y in(27,173)]
q+=[P("M66 48H250V92Q234 96 226 88Q206 82 196 92Q184 84 176 94Q172 108 164 98Q156 84 142 82Q150 98 140 98Q122 84 108 86Q92 98 66 92Z","#D3B878"),P("M66 152V126Q92 116 112 124Q136 140 160 130Q190 134 214 128Q232 126 236 108L250 104V152Z","#D3B878"),
 T("M76 108q5 -3 10 0M116 110q5 -3 10 0M180 114q5 -3 10 0M206 108q5 -3 10 0","#A98A55",1.8),'<text x="160" y="128" font-family="Georgia,serif" font-size="76" font-weight="700" text-anchor="middle" fill="#7A3E22">?</text>']
save("mundo-antigo",q)
