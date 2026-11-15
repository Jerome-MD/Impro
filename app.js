import {draw,view} from './engine.js';
import {rhythmSvg} from './rhythm.js';
const VERSION='v6';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const sigSvg=s=>{const w=Math.max(40,16+14*s.names.length),y=p=>50-p*4,g=s.n>0?'♯':'♭';
  return`<svg viewBox="0 0 ${w} 64" width="${w}" height="64" role="img" aria-label="${esc(s.text)}" fill="currentColor">${[0,2,4,6,8].map(p=>`<line x1="0" x2="${w}" y1="${y(p)}" y2="${y(p)}" stroke="currentColor" stroke-opacity=".6"/>`).join('')}${s.pos.map((p,i)=>`<text x="${14+i*14}" y="${y(p)}" font-size="22" text-anchor="middle" dominant-baseline="central">${g}</text>`).join('')}</svg>`};
// --- Réglages et tempo du jour (seules données stockées)
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem('impro.'+k))??d}catch{return d}};
const sv=(k,v)=>{try{localStorage.setItem('impro.'+k,JSON.stringify(v))}catch{}};
let S=ld('settings',{fr:false,timer:5}),D,date='';
const ds=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function load(){date=ds();D=draw({date});const t=ld('tempo',null);if(t&&t.date===date)D.tempo=t.v;render()}
// --- Audio : métronome et minuteur
let ac,mt,nextT,beat=0,metroOn=false,clicks=4,tim=null,left=0,wake=null;
const ctx=()=>ac||(ac=new(window.AudioContext||window.webkitAudioContext)());
function click(t,f,len=.05){const o=ctx().createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len+.01)}
async function awake(){try{if((metroOn||tim)&&!wake)wake=await navigator.wakeLock.request('screen');else if(!metroOn&&!tim&&wake){wake.release();wake=null}}catch{}}
function metro(on){
  metroOn=on;clearInterval(mt);
  if(on){ctx().resume();nextT=ac.currentTime+.05;beat=0;mt=setInterval(()=>{while(nextT<ac.currentTime+.1){click(nextT,beat%clicks?1000:1500);nextT+=60/D.tempo;beat++}},25)}
  $('#bMet').classList.toggle('on',on);awake();
}
const tl=()=>tim?`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`:S.timer?`${S.timer} min`:'Sans minuteur';
function timer(){
  if(tim){clearInterval(tim);tim=null}
  else if(S.timer){left=S.timer*60;tim=setInterval(()=>{left--;if(left<=0){clearInterval(tim);tim=null;ctx().resume();[0,.25,.5].forEach(d=>click(ac.currentTime+d,660,.2));navigator.vibrate?.([200,100,200]);awake()}$('#bTim').textContent=tl()},1000)}
  $('#bTim').classList.toggle('on',!!tim);$('#bTim').textContent=tl();awake();
}
// --- Affichage
function render(){
  const v=view(D,S.fr);clicks=v.clicks;
  const cell=(lab,body,w,n)=>`<section class="c" style="--w:${w};--n:${n}"><div class="lab">${lab}</div>${body}</section>`;
  const V=s=>`<div class="val">${s}</div>`;
  const rh=D.extra.id==='rhythm'?rhythmSvg(D.extra.grid,v.meter):'';
  const notes=v.notes.map(n=>n.col?`<b class="col">${esc(n.name)}</b>`:esc(n.name)).join(' ')+(v.color&&!v.color.inScale?` + <b class="col">${esc(v.color.name)}</b>`:'')+(v.color?` <span class="mu">(${esc(v.color.deg)})</span>`:'');
  $('main').innerHTML=
    cell('Style',V(esc(v.style)),2,1)+
    cell('Tonalité',`<div class="val ln">${esc(v.key)}${sigSvg(v.sig)}</div>`,4,2)+
    cell('Tempo',`<div class="tp"><button data-t="-5" aria-label="Moins 5">−</button><span class="val">${v.tempo} BPM</span><button data-t="5" aria-label="Plus 5">+</button></div>`,2,1)+
    cell('Mesure',V(esc(v.meter)),2,1)+cell('Note de départ',V(esc(v.start)),2,1)+
    `<section class="c w"><div class="lab">Grille, en boucle</div><div class="keys" style="--n:${v.chords.length>8?6:4}">${v.chords.map(c=>`<span class="k">${esc(c)}</span>`).join('')}</div></section>`+
    cell('Gamme'+(v.color?', en rouge la note de couleur':''),V(esc(v.scale)+` <span class="sm">: ${notes}</span>`)+(v.hint?`<div class="lab">${esc(v.hint)}</div>`:''),3,2)+
    cell('Main gauche',V(`<span class="sm">${esc(v.lh)}</span>`),3,2)+
    cell('Consigne',`<div class="val ln"><span class="sm">${esc(v.extra.text)}</span>${rh}</div>`,6,2);
  $('#date').textContent=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  $('#bTim').textContent=tl();
}
const dlg=h=>{$('dialog').innerHTML=h+'<p><button onclick="this.closest(\'dialog\').close()">Fermer</button></p>';$('dialog').showModal()};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.t){D.tempo=Math.max(40,Math.min(200,D.tempo+ +b.dataset.t));sv('tempo',{date,v:D.tempo});render()}
  else if(b.id==='bMet')metro(!metroOn);
  else if(b.id==='bTim')timer();
  else if(b.id==='bSet'){dlg(`<h2>Réglages</h2><p><label>Notation <select id="sFr"><option value="0">C, D, E</option><option value="1" ${S.fr?'selected':''}>Do, Ré, Mi</option></select></label></p><p><label>Minuteur <select id="sTm">${[0,2,5,10].map(m=>`<option value="${m}" ${S.timer===m?'selected':''}>${m?m+' min':'Aucun'}</option>`).join('')}</select></label></p><p class="lab">Version ${VERSION}</p>`);
    $('#sFr').onchange=e=>{S.fr=e.target.value==='1';sv('settings',S);render()};
    $('#sTm').onchange=e=>{S.timer=+e.target.value;sv('settings',S);render()}}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ds()!==date)load()});
load();
navigator.serviceWorker?.register('sw.js');
