import {generationOf,personAge,living,careers} from './engine.mjs';
const escape=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
export function familyTreeSVG(s,portraitData=new Map()){
 const illustrated=portraitData.size>0;
 const groups=new Map();
 for(const p of s.family){const g=generationOf(s,p);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(p)}
 const rows=[...groups].sort(([a],[b])=>a-b),boxW=190,boxH=illustrated?178:98,gap=24,step=boxH+60,pad=40;
 const width=Math.max(600,...rows.map(([,p])=>p.length*(boxW+gap)-gap+pad*2));
 const height=100+rows.length*step+26;
 const pos=new Map();
 rows.forEach(([g,people],i)=>{const total=people.length*(boxW+gap)-gap;people.forEach((p,j)=>pos.set(p.id,{x:(width-total)/2+j*(boxW+gap),y:100+i*step,g,p}))});
 const paths=[];
 for(const a of pos.values())for(const id of a.p.parents){const b=pos.get(id);if(b){const x1=b.x+boxW/2,y1=b.y+boxH,x2=a.x+boxW/2,y2=a.y,m=(y1+y2)/2;paths.push('<path d="M'+x1+' '+y1+' V'+m+' H'+x2+' V'+y2+'" fill="none" stroke="#a18b68" stroke-width="2"/>')}}
 const cards=[...pos.values()].map(({p,x,y})=>{
  const d=p.deathYear?'† '+p.deathYear:p.birthYear===null?'Date inconnue':'Né'+(p.sex==='f'?'e':'')+' en '+p.birthYear+' · '+personAge(s,p)+' ans';
  const label=p.role==='Conjoint'?(p.unionEnd?'Ex-conjoint':'Conjoint')+(p.sex==='f'?'e':'')+' de '+s.family.find(q=>q.id===p.partnerId)?.name:p.role;
  const name=p.name.length>23?p.name.slice(0,22)+'…':p.name;
  const data=portraitData.get(p.id),portrait=illustrated&&typeof data==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(data)?'<image x="'+(x+58)+'" y="'+(y+8)+'" width="74" height="74" xlink:href="'+data+'" preserveAspectRatio="xMidYMid meet"/>':'';
  const ty=illustrated?80:0;
  return '<g><title>'+escape(p.name+' · '+label)+'</title><rect x="'+x+'" y="'+y+'" width="'+boxW+'" height="'+boxH+'" rx="9" fill="'+(!living(p)?'#e5ddcb':p.id===s.actorId?'#e1eadc':'#fffaf0')+'" stroke="'+(p.id===s.actorId?'#263a34':'#c8bda2')+'" stroke-width="'+(p.id===s.actorId?3:1.5)+'"/>'+portrait+'<text x="'+(x+boxW/2)+'" y="'+(y+28+ty)+'" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="bold" fill="#263a34">'+escape(name)+'</text><text x="'+(x+boxW/2)+'" y="'+(y+49+ty)+'" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#654f3b">'+escape(label.length>28?label.slice(0,27)+'…':label)+'</text><text x="'+(x+boxW/2)+'" y="'+(y+68+ty)+'" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#645c4f">'+escape(d)+'</text>'+(!living(p)?'':p.stats&&p.career!=='inconnu'?'<text x="'+(x+boxW/2)+'" y="'+(y+84+ty)+'" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#526a4c">'+escape(careers[p.career])+'</text>':'')+'</g>';
 }).join('');
 const labels=rows.map(([g],i)=>'<text x="'+pad+'" y="'+(90+i*step)+'" font-family="sans-serif" font-size="14" font-weight="bold" fill="#70523c">'+(g===0?'Ascendants':'Génération '+g)+'</text>').join('');
 const root=s.family.find(p=>p.id==='p0');
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="Arbre de la famille"><rect width="100%" height="100%" fill="#f7f1df"/><text x="'+pad+'" y="37" font-family="Georgia,serif" font-size="25" font-weight="bold" fill="#263a34">Famille de '+escape(root.name)+'</text><text x="'+pad+'" y="63" font-family="sans-serif" font-size="14" fill="#70523c">Vivre l’Histoire · '+s.year+' · Fiction historique'+(illustrated?' · Portraits illustratifs':'')+'</text>'+labels+paths.join('')+cards+'</svg>';
}
