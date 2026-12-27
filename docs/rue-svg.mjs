// Fixed geometry for a comparative street elevation. No player text is embedded.
export function streetSVG(v){
 const ink='#363e39',cream='#fff0ce',red='#a34f36',green='#39645c',blue='#597078';
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const group=(x,y,b,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+b+'</g>';
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const path=(d,c='none')=>'<path d="'+d+'" fill="'+c+'"/>';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const label=(x,y,t,c=cream,size=14)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="DejaVu Serif,serif" font-size="'+size+'" font-weight="bold" text-anchor="middle" stroke="none">'+t+'</text>';
 const wheel=(x,r=12)=>dot(x,0,r,ink)+dot(x,0,r-4,'#c7ab80')+dot(x,0,3,ink);
 const tree=(x,y,k)=>group(x,y,path('M-3 0L-1 -63H3L5 0Z','#725b46')+dot(0,-78,29,'#647754')+dot(-15,-58,22,'#859158')+dot(12,-64,21,'#78854f'),k);
 const facade=(x,w,h,body,trim,name)=>group(x,228-h,
  rect(0,0,w,h,body)+rect(18,-36,12,30,red)+path('M-6 0L12 -28H'+(w-12)+'L'+(w+6)+' 0Z',v.city?blue:'#b76849')+
  (v.city?repeat(3,i=>group(23+i*(w-46)/2,-2,rect(-7,-15,14,15,cream)+path('M-10 -15L0 -23L10 -15Z',ink)+rect(-3,-11,6,9,blue))):'')+
  repeat(v.city?2:1,j=>group(0,10+j*39,repeat(4,i=>group(w*(i+.5)/4,0,
   rect(-11,-1,22,31,cream)+rect(-8,1,16,25,v.networks[0].installed&&i%2?'#ffcd70':blue)+path('M0 1V26M-8 9H8')+
   (v.city?path('M-13 20H13M-13 25H13M-10 20V28M-4 20V28M4 20V28M10 20V28'):rect(-16,1,5,25,trim)+rect(11,1,5,25,trim))))))+
  rect(0,h-67,w,67,trim)+rect(5,h-64,w-10,18,trim)+label(w/2,h-50,name)+rect(10,h-41,25,41,cream)+rect(14,h-38,17,25,blue)+
  rect(42,h-41,w-51,34,'#c2d0c4')+repeat(4,i=>rect(47+(w-55)*i/4,h-32,3,25,trim))+
  repeat(10,i=>rect(39+(w-44)*i/10,h-44,(w-44)/10,11,i%2?cream:trim,2)));
 const car=group(531,283,path('M0 -7L4 -28H21L29 -49H74L86 -26L114 -23L119 -7Z',red)+rect(32,-46,19,17,cream)+path('M56 -46H71L80 -29H56Z',cream)+rect(8,-16,105,6,ink,3)+wheel(24)+wheel(95));
 const bus=group(86,271,rect(0,-68,192,60,green,5)+rect(0,-66,192,37,cream,4)+repeat(7,i=>rect(6+26*i,-61,21,24,blue,2))+rect(155,-60,3,50,ink)+label(79,-13,v.city?'AUTOBUS':'AUTOCAR')+wheel(28,14)+wheel(164,14));
 const horse=path('M-65 -32Q-50 -43 -21 -34L-10 -59L-4 -65L-3 -56L12 -45L8 -39L-4 -43L-8 -21L-1 0H-6L-19 -20H-47L-56 0H-61L-56 -26L-67 -13Z','#885739')+dot(0,-51,1,ink);
 const cart=group(269,275,horse+path('M-19 -29L-130 -12')+rect(-169,-38,91,21,'#b4844b')+path('M-166 -30H-82M-144 -38V-17M-95 -38V-17')+wheel(-131,17)+wheel(-87,11));
 const bike=group(560,276,dot(0,0,16,'none')+dot(57,0,16,'none')+path('M0 0L18 -26L29 0H0M16 -25H45L29 0M57 0L43 -34L55 -37M11 -27H25'));
 const walker=(x,y,c)=>group(x,y,path('M-4 -17L-8 0M4 -16L8 0M-4 -37L-11 -22M4 -37L11 -22')+path('M-8 -15L-4 -41H4L9 -14Z',c)+dot(0,-47,6,'#e1b992')+rect(-10,-52,20,2,ink)+rect(-5,-57,10,5,ink));
 const poles=v.power?repeat(2,j=>path('M0 '+(24+7*j)+'Q192 '+(63+7*j)+' 390 '+(24+7*j)+'Q550 '+(61+7*j)+' 760 '+(24+7*j)))+rect(387,19,6,218,'#776046')+rect(370,26,40,4,ink)+path('M390 83Q395 62 417 69')+dot(417,75,8,'#ffdb79')+path('M405 72L413 65H421L429 72Z',green):'';
 const metro=v.metro?group(422,240,rect(-4,-50,5,50,green)+rect(85,-50,5,50,green)+rect(-12,-57,110,21,green,10)+label(43,-42,'MÉTRO')+dot(-2,-61,5,red)+dot(88,-61,5,red)+rect(-5,-19,94,19,green)+path('M0 -15H82M0 -9H82')):'';
 const sky=rect(0,0,760,310,'#b6d2cf')+dot(554,58,33,'#f9df9e')+path('M0 130Q180 42 310 124Q570 44 760 118V236H0Z','#99a67b');
 const town=v.city?facade(0,209,165,'#e8c99b',red,'LIBRAIRIE')+facade(211,178,151,'#e1bd89',green,'CAFÉ')+facade(390,190,172,'#f2d8af',red,'ÉPICERIE')+facade(582,178,157,'#dfbe95',green,'POSTE'):
  path('M328 220V96L351 27L374 96V220Z',blue)+rect(328,96,46,99,cream)+dot(351,117,11,'#edd19a')+path('M351 108V117L357 120')+tree(310,224,1.3)+tree(426,223,1.55)+facade(0,182,117,'#f6dab0',green,'AUBERGE')+facade(187,151,108,'#e6be91',red,'FORGE')+facade(464,138,117,'#efd2a3',green,'POSTE')+facade(607,153,119,'#dcb687',red,'ÉPICERIE');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="310" viewBox="0 0 760 310" stroke="'+ink+'" stroke-width="1.5" stroke-linejoin="round">'+sky+town+
 rect(0,228,760,82,'#d8bc91')+rect(0,228,760,12,'#f0d7ae')+(v.tram?path('M0 265H760M0 284H760'):'')+tree(739,246,1.08)+tree(24,243,1.05)+poles+metro+
 walker(302,241,red)+walker(322,241,blue)+walker(660,242,green)+(v.bus&&!v.occupied?bus:cart)+(v.auto?car:bike)+
 rect(3,3,754,304,'none')+rect(7,7,746,296,'none')+rect(16,14,86,33,'#f7e6be',2)+label(59,38,String(v.year),ink,22)+'</svg>';
}
