from PIL import Image, ImageDraw
import numpy as np
im=Image.open('/mnt/user-data/uploads/X_Termite_treatment/X Logo.png').convert('RGB')
x0,y0=15,18
house=im.crop((x0,y0,254,152)).copy();d=ImageDraw.Draw(house);d.rectangle((174-x0,86-y0,254-x0,152-y0),fill=(255,255,255))
text=im.crop((184,86,404,146)).copy()
a=np.array(text).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
m=(g>90)&(g>r+25);m[:, :150]=False;a[m]=255
a[(r>150)&(r>b+60)]=255
mm=a.min(2)>150;mm[:, :150]=False;a[mm]=255
text=Image.fromarray(a.astype('uint8'))
W=max(house.width,text.width)+20;H=house.height+text.height+12
can=Image.new('RGB',(W,H),'white');can.paste(house,((W-house.width)//2+18,0));can.paste(text,((W-text.width)//2,house.height+8))
for sz in (512,192,180):
  c=Image.new('RGB',(sz,sz),'white');k=sz*.84/max(W,H);rr=can.resize((round(W*k),round(H*k)),Image.LANCZOS);c.paste(rr,((sz-rr.width)//2,(sz-rr.height)//2));c.save(f'icons/icon-{sz}.png')
Image.open('icons/icon-512.png').resize((256,256)).save('/tmp/ic.png')
