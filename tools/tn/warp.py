# Совмещение пар «тогда и сейчас»: по двум точкам (одна линия на старом и на новом снимке) считаем масштаб и сдвиг,
# режем оба снимка до общей части кадра → photos/tn/<id>_old.jpg и photos/tn/<id>.jpg
import json
from PIL import Image, ImageFilter, ImageEnhance
R='./'  # запускать из корня репозитория; сырьё (tools/tn/raw) скачать по tools/tn/sources.txt
t=open(R+'spots.js').read(); S={s['id']:s for s in json.loads(t[t.index('['):t.rindex(']')+1])}
# id: (old x1,x2,y), (new x1,x2,y) — доли ширины/высоты; None = просто обрезка по центру
F={
 's153':((.332,.633,.417),(.363,.628,.45)),
 's582':((.350,.655,.40),(.473,.718,.55)),
 's277':((.323,.576,.517),(.356,.631,.40)),
 's251':((.25,.598,.41),(.413,.809,.36)),
 's096':((.084,.858,.16),(.073,.936,.227)),
 's097':((.395,.60,.467),(.289,.649,.45)),
 's444':((.396,.622,.667),(.393,.649,.80)),
 's429':((.40,.541,.633),(.355,.68,.567)),
 's332':((.111,.963,.423),(.142,.931,.557)),
 's263':None,'s260':((.183,.339,.14),(.28,.58,.173)),'s384':None,
}
W=1400
for i,f in F.items():
    o=Image.open(R+S[i]['src']); n=Image.open(R+'tools/tn/raw/'+i+'.jpg').convert('RGB')
    Wo,Ho=o.size; Wn,Hn=n.size; H=round(W*Ho/Wo)
    if f is None:
        k=max(Wn/Wo,Hn/Ho)*0+min(Wn/Wo,Hn/Ho)  # cover: biggest crop with old aspect
        cw,ch=Wo*k,Ho*k; x0,y0=(Wn-cw)/2,(Hn-ch)/2
    else:
        (a1,a2,ay),(b1,b2,by)=f
        k=((b2-b1)*Wn)/((a2-a1)*Wo)       # пикселей нового на пиксель старого
        x0=b1*Wn-a1*Wo*k; y0=by*Hn-ay*Ho*k; cw,ch=Wo*k,Ho*k
    # общая часть кадра: где на старом снимке есть и современный (в пикселях старого)
    L=max(0,-x0/k); T=max(0,-y0/k); Rr=min(Wo,(Wn-x0)/k); B=min(Ho,(Hn-y0)/k)
    oc=o.convert('RGB').crop((round(L),round(T),round(Rr),round(B)))
    nc=n.crop((round(x0+L*k),round(y0+T*k),round(x0+Rr*k),round(y0+B*k)))
    w=min(1400,max(oc.width,900)); h=round(w*oc.height/oc.width)
    oc.resize((w,h),Image.LANCZOS).save(R+f'photos/tn/{i}_old.jpg',quality=80,optimize=True,progressive=True)
    nc.resize((w,h),Image.LANCZOS).save(R+f'photos/tn/{i}.jpg',quality=80,optimize=True,progressive=True)
    print(i, 'k',round(k,2),'keep %.0f%%'%(100*(Rr-L)*(B-T)/(Wo*Ho)), w,h)
