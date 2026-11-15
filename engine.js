// Moteur : théorie + tirage. Aucune dépendance au DOM (réutilisable en V2).
export const SHARP=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
export const FLAT=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const FR={C:'Do',D:'Ré',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'};
const LET=['C','D','E','F','G','A','B'],NAT=[0,2,4,5,7,9,11],ROM={I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7};
const KEYS={major:[0,7,5,2,10],minor:[9,4,2,7]};
const useFlat=(t,m)=>(m==='major'?[5,10,3,8]:[2,7,0,5,10]).includes(t);
const nm=(pc,flat,fr)=>{const s=(flat?FLAT:SHARP)[((pc%12)+12)%12];return fr?FR[s[0]]+s.slice(1):s};
// Degré « ♭3 » -> {num:3, semis:3}
const dg=s=>{const alt=s[0]==='♭'?-1:s[0]==='♯'?1:0,num=+s.replace(/[♭♯]/,'');return{num,semis:NAT[num-1]+alt}};
const mk=(n,d)=>({n,d,s:d.map(x=>dg(x).semis)});
export const SCALES={
  'pent-major':mk('Pentatonique majeure',['1','2','3','5','6']),
  'pent-minor':mk('Pentatonique mineure',['1','♭3','4','5','♭7']),
  blues:mk('Gamme blues',['1','♭3','4','♭5','5','♭7']),
  hirajoshi:mk('Pentatonique japonaise (Hirajoshi)',['1','2','♭3','5','♭6']),
  'phryg-dom':mk('Pentatonique phrygienne dominante',['1','♭2','3','5','♭7']),
  byz:mk('Pentatonique byzantine',['1','♭2','3','5','♭6'])};
// Orthographe par degré (♭5 de Ré = La♭, jamais Sol♯) ; C♭ F♭ B♯ E♯ ramenés aux notes naturelles
const FIX={'C♭':'B','F♭':'E','B♯':'C','E♯':'F'};
function spell(key,num,semis,fr){
  const fl=useFlat(key.t,key.mode),tl=nm(key.t,fl,false)[0],li=(LET.indexOf(tl)+num-1)%7,tgt=((key.t+semis)%12+12)%12;
  let diff=((tgt-NAT[li])%12+12)%12;if(diff>6)diff-=12;
  let n=Math.abs(diff)>1?nm(tgt,fl,false):LET[li]+(diff===1?'♯':diff===-1?'♭':'');
  n=FIX[n]||n;return fr?FR[n[0]]+n.slice(1):n;
}
const rootOf=(key,d,fr)=>{const alt=d[0]==='♭'?-1:0,num=ROM[d.replace('♭','')];return spell(key,num,NAT[num-1]+alt,fr)};
// Armure : tonalité relative majeure -> nombre d'altérations (négatif = bémols)
const SIGMAJ={0:0,7:1,2:2,9:3,4:4,11:5,6:6,5:-1,10:-2,3:-3,8:-4};
const SORD=[5,0,7,2,9,4,11],FORD=[11,4,9,2,7,0,5],SPOS=[8,5,9,6,3,7,4],FPOS=[4,7,3,6,2,5,1];
function sigOf(key,fr){
  const n=SIGMAJ[key.mode==='major'?key.t:(key.t+3)%12],a=Math.abs(n),ord=n>0?SORD:FORD;
  const names=ord.slice(0,a).map(p=>(fr?FR[SHARP[p]]:SHARP[p])+(n>0?'♯':'♭'));
  return{n,names,pos:(n>0?SPOS:FPOS).slice(0,a),text:n?`${a} ${n>0?'dièse':'bémol'}${a>1?'s':''} : ${names.join(' ')}`:'Aucune altération'};
}
const P=(d,q,b)=>({d,q,b});
export const LH={'held-root':'Fondamentale tenue','block-13':'Accord plaqué sur les temps 1 et 3','root-then-3rd-5th':'Fondamentale, puis tierce + quinte (cellule de 2 temps)','arp-up':'Arpège montant en croches : fondamentale, tierce, quinte, octave','oom-pah-pah':'Basse sur le temps 1, accord sur les temps 2 et 3','root-fifth':'Fondamentale et quinte en alternance','octaves':'Octaves sur la fondamentale','boogie':'Boogie : fondamentale, quinte, sixte, quinte (1-5-6-5)'};
export const CONSTRAINTS=[['three-notes','Utilise seulement 3 notes de la gamme.'],['repeat-note','Joue une seule note, en variant seulement son rythme : régulier d\'abord, puis plus libre.'],['long-notes','Joue uniquement des notes longues (blanches et rondes).'],['silence','Après chaque phrase, laisse 2 temps de silence.'],['question-answer','Phrase « question » (montante), puis « réponse » (descendante).'],['motif-3','Invente un motif de 3 notes et répète-le en le décalant.'],['step-only','Mouvement conjoint uniquement (pas de sauts).'],['ending-note','Termine chaque phrase sur la fondamentale ou la quinte.'],['offbeat-start','Commence chaque phrase sur un contretemps.'],['range-octave','Reste dans une seule octave.'],['dynamics','Commence piano, finis forte.']];
// Cellules rythmiques main droite, par nombre de pas (3 à 5 attaques)
export const CELLS={8:['x . x x / . x . x','x . . x / x . x .','x x . x / . x . .'],16:['x . . x . . x . / . x . . . x . .','x . . . x . . x / . . x . . x . .','x . . x . . . . / x . . x . . x .'],6:['x . x x . x','x . . x x .','x . x . x .'],12:['x . . x . x x . . x . .','x . x x . . x . x . . .','x . . . . x x . . x . .']};
const M44={t:4,c:4,l:'4/4',steps:8,w:1},M68={t:6,c:2,l:'6/8',steps:6,w:.5};
export const STYLES=[
{id:'blues',label:'Blues',modes:['major'],meters:[{t:4,c:4,l:'4/4 shuffle',steps:12,w:1}],tempo:[70,100],prog:[[P('I','7',4),P('IV','7',2),P('I','7',2),P('V','7',1),P('IV','7',1),P('I','7',2)]],scales:['blues','pent-minor','pent-major'],lh:['root-fifth','boogie','held-root'],color:'♭5'},
{id:'funk',label:'Funk',modes:['minor'],meters:[{t:4,c:4,l:'4/4, doubles croches',steps:16,w:1}],tempo:[95,110],prog:[[P('I','m7',2),P('IV','7',2)]],scales:['pent-minor','blues'],lh:['root-then-3rd-5th','root-fifth','held-root'],color:'♭5'},
{id:'soul',label:'Soul / pop',modes:['major'],meters:[M44],tempo:[70,100],prog:[[P('I','',1),P('VI','m',1),P('IV','',1),P('V','',1)]],scales:['pent-major'],lh:['root-then-3rd-5th','block-13','arp-up','root-fifth','held-root'],color:'♭3'},
{id:'romantic',label:'Romantique',modes:['major'],meters:[{t:3,c:3,l:'3/4',steps:6,w:1}],tempo:[60,85],prog:[[P('I','',2),P('III','m',2),P('IV','',2),P('V','',2)],[P('VI','m',2),P('IV','',2),P('I','',2),P('V','',2)]],scales:['pent-major'],lh:['oom-pah-pah','arp-up','root-then-3rd-5th','held-root'],color:null},
{id:'epic',label:'Épique',modes:['minor'],meters:[M44,M68],tempo:[70,95],prog:[[P('I','m',2),P('♭VI','',2),P('♭III','',2),P('♭VII','',2)]],scales:['pent-minor'],lh:['octaves','block-13','arp-up','held-root'],color:null},
{id:'wonder',label:'Cinéma merveilleux',modes:['major'],meters:[M44,M68],tempo:[60,80],prog:[[P('I','',2),P('II','',2)]],scales:['pent-major'],lh:['arp-up','held-root','block-13'],color:'♯4'},
{id:'hero',label:'Cinéma héroïque',modes:['major'],meters:[M44],tempo:[90,110],prog:[[P('I','',1),P('♭VII','',1),P('IV','',1),P('I','',1)]],scales:['pent-major'],lh:['octaves','block-13','root-fifth'],color:'♭7'},
{id:'dark',label:'Cinéma sombre',modes:['minor'],meters:[M44],tempo:[55,75],prog:[[P('I','m',2),P('♭II','',2)]],scales:['pent-minor'],lh:['held-root','octaves'],color:'♭2'},
{id:'orient',label:'Orient / méditerranéen',modes:['major'],keys:[0,7,2],meters:[M44],tempo:[80,100],prog:[[P('I','',2),P('♭II','',2)]],scales:['phryg-dom'],lh:['held-root','root-fifth','octaves'],color:'♭2'},
{id:'zen',label:'Asie / zen',modes:['minor'],meters:[M44],tempo:[50,70],prog:[[P('I','m',4)]],scales:['hirajoshi'],lh:['held-root'],color:null},
{id:'poprock',label:'Pop-rock',modes:['major'],meters:[M44],tempo:[100,120],prog:[[P('I','',1),P('V','',1),P('VI','m',1),P('IV','',1)]],scales:['pent-major'],lh:['block-13','root-fifth','arp-up'],color:null},
{id:'folk',label:'Folk / celtique',modes:['major'],meters:[M44,{t:6,c:2,l:'6/8',steps:6,w:1}],tempo:[80,110],prog:[[P('I','',2),P('♭VII','',1),P('IV','',1)]],scales:['pent-major'],lh:['root-fifth','root-then-3rd-5th','block-13'],color:'♭7'},
{id:'flamenco',label:'Flamenco / andalou',modes:['minor'],meters:[M44],tempo:[90,120],prog:[[P('I','m',2),P('V','',2)]],scales:['pent-minor'],lh:['held-root','block-13','root-fifth'],color:'♭2'},
{id:'byzantine',label:'Byzantin / arabe',modes:['major'],keys:[0,7,2],meters:[M44],tempo:[70,90],prog:[[P('I','',2),P('♭II','',2)]],scales:['byz'],lh:['held-root','root-fifth'],color:'7'}];
// PRNG à graine
function xmur(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return(h^=h>>>16)>>>0}}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const rng=seed=>mulberry(xmur(seed)());
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function wpick(r,items,w){const ws=items.map(w),sum=ws.reduce((a,b)=>a+b,0);let x=r()*sum;for(let i=0;i<items.length;i++){if((x-=ws[i])<0)return items[i]}return items[items.length-1]}
// Rotation déterministe : chaque style passe une fois par cycle (ordre mélangé), sans mémoire ni doublon à la jonction des cycles.
const dayNum=d=>{const[y,m,j]=d.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,j)/864e5)};
const order=c=>{const r=rng('rot|'+c),a=STYLES.map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function styleIdx(date){
  const n=dayNum(date),N=STYLES.length,c=Math.floor(n/N),o=order(c);
  if(order(c-1)[N-1]===o[0])[o[0],o[1]]=[o[1],o[0]];
  return o[n%N];
}
// Tirage du jour : une seule fonction de la date.
export function draw({date}){
  const r=rng(`${date}|impro2`),st=STYLES[styleIdx(date)];
  const mode=pick(r,st.modes),key={t:pick(r,st.keys||KEYS[mode]),mode};
  const grid=Math.floor(r()*st.prog.length),scale=pick(r,st.scales);
  const sRoll=r(),rRoll=r(),meter=st.meters.indexOf(wpick(r,st.meters,m=>m.w));
  const tempo=st.tempo[0]+5*Math.floor(r()*((st.tempo[1]-st.tempo[0])/5+1)),lh=pick(r,st.lh);
  const eRoll=r(),eA=r();
  const start={i:Math.floor(sRoll*SCALES[scale].s.length),reg:rRoll<.7?'médium':rRoll<.85?'grave':'aigu'};
  const cells=CELLS[st.meters[meter].steps],cell=cells[Math.floor(eA*cells.length)],cs=CONSTRAINTS[Math.floor(eA*CONSTRAINTS.length)];
  const extra=eRoll<1/3?{id:'rhythm',text:'Rythme main droite imposé',grid:cell}:{id:cs[0],text:cs[1]};
  return{date,style:st.id,key,grid,scale,start,meter,tempo,lh,extra};
}
// Vue affichable. fr=true : Do Ré Mi
export function view(d,fr=false){
  const st=STYLES.find(s=>s.id===d.style),key=d.key,fl=useFlat(key.t,key.mode),m=st.meters[d.meter],sc=SCALES[d.scale];
  const chords=[];
  for(const c of st.prog[d.grid])for(let i=0;i<c.b;i++)chords.push(rootOf(key,c.d,fr)+c.q);
  const sp=x=>{const g=dg(x);return spell(key,g.num,g.semis,fr)};
  let hint='';
  if(st.id==='blues'&&sc.d.includes('♭3'))hint='Sur accords majeurs, c\'est le son blues : une seule gamme pour toute la grille.';
  if(st.id==='flamenco')hint=`Sur l'accord de ${rootOf(key,'V',fr)}, joue ${sp('7')} à la place de ${sp('♭7')}.`;
  return{sig:sigOf(key,fr),style:st.label,key:nm(key.t,fl,fr)+(key.mode==='minor'?'m':''),meter:m.l,clicks:m.c,chords,scale:sc.n,
    notes:sc.d.map(x=>({deg:x,name:sp(x),col:x===st.color})),color:st.color?{deg:st.color,name:sp(st.color),inScale:sc.d.includes(st.color)}:null,
    start:`${sp(sc.d[d.start.i])}, ${d.start.reg}`,lh:LH[d.lh],tempo:d.tempo,extra:d.extra,hint};
}
