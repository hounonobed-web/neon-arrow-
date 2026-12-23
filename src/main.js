import './style.css';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const screen = document.querySelector('#screen');
const playBtn = document.querySelector('#play');
const pauseBtn = document.querySelector('#pause');
const soundBtn = document.querySelector('#sound');
const hud = document.querySelector('#hud');
const scoreEl = document.querySelector('#score');
const bestEl = document.querySelector('#best');
const menuBest = document.querySelector('#menuBest');
const missesEl = document.querySelector('#misses');
const toast = document.querySelector('#toast');

const BEST_KEY = 'neon-arrows-tiles-best-v2';
let best = Number(localStorage.getItem(BEST_KEY) || 0);
bestEl.textContent = menuBest.textContent = best;

let W=0,H=0,dpr=1,raf=0,last=0,state='menu';
let score=0,combo=0,misses=0,notes=[],elapsed=0,spawnAt=0,lastLane=-1;
let soundOn=true,audio=null,beat=0;
const LANES=4, BPM=112, BEAT=60/BPM, TILE_H=76;
const colors=['#27e8ff','#a77bff','#ff58c9','#55f3bd'];
const hitY=()=>H*.79;
const laneW=()=>W/LANES;

function resize(){
  dpr=Math.min(devicePixelRatio||1,2); W=innerWidth; H=innerHeight;
  canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener('resize',resize); resize();

function audioContext(){
  if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(AC)audio=new AC();}
  if(audio?.state==='suspended')audio.resume();
}
function tone(freq=660,duration=.12,type='sine',volume=.045){
  if(!soundOn)return; audioContext(); if(!audio)return;
  const osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type;osc.frequency.setValueAtTime(freq,audio.currentTime);
  gain.gain.setValueAtTime(volume,audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
  osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration);
}
function toastMessage(message){
  toast.textContent=message;toast.classList.remove('hidden');
  clearTimeout(toastMessage.timer);toastMessage.timer=setTimeout(()=>toast.classList.add('hidden'),850);
}
function updateHud(){
  scoreEl.textContent=score;missesEl.textContent=misses+'/3';
}
function start(){
  audioContext();score=0;combo=0;misses=0;notes=[];elapsed=0;beat=0;lastLane=-1;
  spawnAt=.45;state='playing';screen.classList.add('hidden');hud.classList.remove('hidden');
  pauseBtn.textContent='Ⅱ';updateHud();last=performance.now();cancelAnimationFrame(raf);
  raf=requestAnimationFrame(loop);
}
function pause(){
  if(state==='playing'){state='paused';pauseBtn.textContent='▶';toastMessage('PAUSE');}
  else if(state==='paused'){state='playing';pauseBtn.textContent='Ⅱ';last=performance.now();raf=requestAnimationFrame(loop);}
}
function endGame(){
  state='over';hud.classList.add('hidden');
  const fresh=score>best;if(fresh){best=score;localStorage.setItem(BEST_KEY,String(best));bestEl.textContent=menuBest.textContent=best;}
  document.querySelector('#headline').innerHTML=fresh?'NOUVEAU<br><em>RECORD !</em>':'BIEN JOUÉ<br><em>RECOMMENCE.</em>';
  document.querySelector('#subline').textContent='Score : '+score+' • Meilleur combo : ×'+combo+'. Garde le rythme !';
  document.querySelector('.recordline').innerHTML='MEILLEUR SCORE <b>'+best+'</b>';
  playBtn.innerHTML='REJOUER <span>➜</span>';screen.classList.remove('hidden');
}
function addMiss(){
  misses++;combo=0;updateHud();tone(145,.18,'triangle',.035);
  toastMessage(misses===1?'RATÉ !':'À CÔTÉ !');
  if(misses>=3)endGame();
}
function spawnNote(){
  let lane=Math.floor(Math.random()*LANES);
  if(lane===lastLane&&Math.random()<.72)lane=(lane+1+Math.floor(Math.random()*(LANES-1)))%LANES;
  lastLane=lane;
  notes.push({lane,y:-TILE_H,hit:false,id:Math.random(),color:colors[lane]});
}
function hitLane(lane){
  if(state!=='playing')return;
  const target=hitY();let candidate=null,bestDistance=Infinity;
  for(const note of notes){
    if(note.lane!==lane||note.hit)continue;
    const center=note.y+TILE_H/2,distance=Math.abs(center-target);
    if(distance<bestDistance){bestDistance=distance;candidate=note;}
  }
  if(candidate&&bestDistance<TILE_H*.92){
    candidate.hit=true;notes=notes.filter(n=>n!==candidate);
    const perfect=bestDistance<TILE_H*.34;
    combo++;score+=perfect?Math.min(30,10+Math.floor(combo/5)*2):10;
    toastMessage(perfect?(combo>1?'PARFAIT ×'+combo:'PARFAIT !'):'BIEN !');
    tone([523.25,587.33,659.25,783.99][lane],.14,'sine',.05);
  }else{
    addMiss();
  }
  updateHud();
}
canvas.addEventListener('pointerdown',e=>{
  if(state!=='playing')return;
  const rect=canvas.getBoundingClientRect();
  const lane=Math.max(0,Math.min(3,Math.floor((e.clientX-rect.left)/rect.width*LANES)));
  hitLane(lane);
});
addEventListener('keydown',e=>{
  if(state!=='playing')return;
  const keys=['a','s','d','f','ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
  const idx=keys.indexOf(e.key);
  if(idx>=0){e.preventDefault();hitLane(idx<4?idx:idx-4);}
  if(e.key==='Escape'||e.key===' ')pause();
});
playBtn.addEventListener('click',start);
pauseBtn.addEventListener('click',pause);
soundBtn.addEventListener('click',()=>{
  soundOn=!soundOn;soundBtn.textContent=soundOn?'♫':'♪̸';
  soundBtn.setAttribute('aria-label',soundOn?'Couper le son':'Activer le son');
  if(soundOn)tone(660,.1);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')pause();});

function rounded(x,y,w,h,r){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
}
function drawBackground(t){
  const gradient=ctx.createLinearGradient(0,0,0,H);
  gradient.addColorStop(0,'#080d23');gradient.addColorStop(1,'#101a39');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
  const glow=ctx.createRadialGradient(W/2,H*.2,5,W/2,H*.2,W*.8);
  glow.addColorStop(0,'rgba(32,103,174,.22)');glow.addColorStop(1,'rgba(5,8,25,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  for(let i=0;i<LANES;i++){
    const x=i*laneW();
    ctx.fillStyle=i%2?'rgba(255,255,255,.025)':'rgba(255,255,255,.045)';
    ctx.fillRect(x,0,laneW(),H);
    ctx.strokeStyle='rgba(168,207,255,.15)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();
  }
  ctx.strokeStyle='rgba(168,207,255,.15)';ctx.beginPath();ctx.moveTo(W,0);ctx.lineTo(W,H);ctx.stroke();
  const y=hitY()+TILE_H/2;
  ctx.shadowBlur=15;ctx.shadowColor='#26eaff';ctx.strokeStyle='rgba(65,236,255,.8)';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();ctx.shadowBlur=0;
  ctx.fillStyle='rgba(134,190,255,.55)';ctx.font='9px system-ui';ctx.textAlign='center';
  ctx.fillText('TOUCHE LES TUILES SUR LA LIGNE',W/2,y+22);
}
function drawNote(note){
  const x=note.lane*laneW()+5,y=note.y,w=laneW()-10;
  ctx.save();ctx.shadowBlur=22;ctx.shadowColor=note.color;
  const g=ctx.createLinearGradient(x,y,x+w,y+TILE_H);
  g.addColorStop(0,note.color);g.addColorStop(1,'#17294f');
  ctx.fillStyle=g;rounded(x,y,w,TILE_H,9);ctx.fill();
  ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.3;
  rounded(x+1,y+1,w-2,TILE_H-2,8);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.18)';rounded(x+7,y+7,w-14,5,3);ctx.fill();
  ctx.restore();
}
function render(t){
  drawBackground(t);
  for(const note of notes)drawNote(note);
  if(state==='menu'||state==='over'){
    ctx.fillStyle='rgba(255,255,255,.22)';ctx.font='bold 12px system-ui';ctx.textAlign='center';
    ctx.fillText('TAP • TAP • FLOW',W/2,H*.91);
  }
}
function update(dt){
  elapsed+=dt;
  const speed=H*.68;
  spawnAt-=dt;
  if(spawnAt<=0){
    spawnNote();beat++;
    const beatLength=BEAT*(elapsed>35?0.88:1);
    spawnAt=beatLength*(beat%4===0?1.18:1);
  }
  for(let i=notes.length-1;i>=0;i--){
    const note=notes[i];note.y+=speed*dt;
    if(note.y>hitY()+TILE_H*.95){notes.splice(i,1);addMiss();if(state!=='playing')return;}
  }
}
function loop(t){
  if(state!=='playing')return;
  const dt=Math.min(.035,(t-last)/1000||0);last=t;
  update(dt);render(t);
  if(state==='playing')raf=requestAnimationFrame(loop);
}
function idle(){
  if(state==='playing'||state==='paused')return;
  render(performance.now());raf=requestAnimationFrame(idle);
}
idle();
