import './style.css';

const $=s=>document.querySelector(s);
const canvas=$('#game'),ctx=canvas.getContext('2d'),screen=$('#screen'),playBtn=$('#play');
const pauseBtn=$('#pause'),soundBtn=$('#sound'),hud=$('#hud'),toast=$('#toast');
const scoreEl=$('#score'),menuBest=$('#menuBest'),missesEl=$('#misses'),comboEl=$('#combo'),accuracyEl=$('#accuracy');
const BEST_KEY='neon-arrows-records-v3';
const PROFILE_KEY='neon-arrows-profile-v1';
const todayKey=()=>new Date().toISOString().slice(0,10);
let profile=(()=>{try{return JSON.parse(localStorage.getItem(PROFILE_KEY))||{};}catch{return {};}})();
profile={xp:0,games:0,totalScore:0,totalHits:0,totalMisses:0,bestCombo:0,achievements:[],dailyDate:'',dailyDone:false,campaignLevel:1,campaignComplete:false,scoreHistory:[],...profile};
for(const key of ['xp','games','totalScore','totalHits','totalMisses','bestCombo','campaignLevel'])profile[key]=Number.isFinite(Number(profile[key]))?Math.max(0,Number(profile[key])):0;
profile.campaignLevel=Math.max(1,Math.min(10,Math.floor(profile.campaignLevel||1)));
profile.achievements=Array.isArray(profile.achievements)?profile.achievements.filter(x=>typeof x==='string'):[];
profile.scoreHistory=Array.isArray(profile.scoreHistory)?profile.scoreHistory.filter(x=>x&&Number.isFinite(Number(x.score))).slice(0,5):[];
const achievements=[{id:'first',name:'Premier rythme',test:()=>profile.games>=1},{id:'combo10',name:'Combo x10',test:()=>profile.bestCombo>=10},{id:'combo30',name:'Combo x30',test:()=>profile.bestCombo>=30},{id:'combo50',name:'Combo x50',test:()=>profile.bestCombo>=50},{id:'combo100',name:'Combo x100',test:()=>profile.bestCombo>=100},{id:'century',name:'Centurion',test:()=>profile.totalHits>=100},{id:'hits500',name:'Maître du tempo',test:()=>profile.totalHits>=500},{id:'score1000',name:'Millénaire',test:()=>profile.totalScore>=1000},{id:'score5000',name:'Score légendaire',test:()=>profile.totalScore>=5000},{id:'veteran',name:'Habitué',test:()=>profile.games>=20},{id:'games50',name:'Inarrêtable',test:()=>profile.games>=50},{id:'daily',name:'Défi relevé',test:()=>profile.dailyDone},{id:'career3',name:'Apprenti champion',test:()=>profile.campaignLevel>=4},{id:'career10',name:'Maître de carrière',test:()=>profile.campaignComplete}];
function saveProfile(){localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));}
function checkAchievements(){for(const a of achievements){if(!profile.achievements.includes(a.id)&&a.test()){profile.achievements.push(a.id);showToast('SUCCÈS : '+a.name);}}saveProfile();}
const safeText=value=>String(value??'').replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]));
function refreshProfile(){const level=Math.floor(profile.xp/500)+1;$('#profile-level').textContent='NIVEAU '+level;$('#profile-xp').textContent=profile.xp+' XP';$('#profile-games').textContent=profile.games;$('#profile-hits').textContent=profile.totalHits;$('#profile-misses').textContent=profile.totalMisses;$('#profile-score').textContent=profile.totalScore;$('#profile-campaign').textContent=Math.min(10,profile.campaignLevel)+'/10';
 const history=Array.isArray(profile.scoreHistory)?profile.scoreHistory:[];$('#local-leaderboard').innerHTML=history.length?history.map((item,i)=>'<div class="leader-row"><b>#'+(i+1)+' '+Math.max(0,Math.floor(Number(item.score)||0))+'</b><span>'+safeText(item.track)+' · '+safeText(item.style)+'</span><small>'+safeText(item.date)+'</small></div>').join(''):'<p class="settings-note">Tes meilleurs scores apparaîtront ici.</p>';$('#profile-combo').textContent=profile.bestCombo;$('#profile-progress-fill').style.width=(profile.xp%500)/5+'%';$('#profile-achievements').textContent=profile.achievements.length+'/'+achievements.length;$('#achievement-list').innerHTML=achievements.map(a=>'<span class="achievement '+(profile.achievements.includes(a.id)?'unlocked':'locked')+'">'+(profile.achievements.includes(a.id)?'◆':'◇')+' '+a.name+'</span>').join('');}
function startDaily(){const day=todayKey(),seed=[...day].reduce((a,c)=>a+c.charCodeAt(0),0);if(profile.dailyDate!==day)profile.dailyDone=false;const dailyTracks=tracks.filter(t=>t.id!=='custom');selectedTrack=dailyTracks[seed%dailyTracks.length];selectedMode=modes[seed%modes.length];selectedPlayMode=playModes[0];profile.dailyDate=day;saveProfile();document.querySelectorAll('[data-track]').forEach(b=>b.classList.toggle('selected',b.dataset.track===selectedTrack.id));document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===selectedMode.id));document.querySelectorAll('[data-playmode]').forEach(b=>b.classList.toggle('selected',b.dataset.playmode==='classic'));updateRecord();start();showToast('DÉFI DU JOUR');}
const CUSTOM_KEY='neon-arrows-custom-chart-v1';
let customChart=(()=>{try{const v=JSON.parse(localStorage.getItem(CUSTOM_KEY));if(v&&Array.isArray(v.notes)&&v.notes.length===12)return {notes:v.notes.map(n=>{const valid=Array.isArray(n)?[...new Set(n.map(Number).filter(x=>Number.isInteger(x)&&x>=0&&x<4))]:[];return valid.length?valid:[0];}),bpm:Math.max(70,Math.min(180,Number(v.bpm)||100))};}catch{}return {notes:[[0],[1],[2],[3],[0],[1],[2],[3],[0],[1],[2],[3]],bpm:100};})();
const customTrack={id:'custom',name:'Ma piste',artist:'Créée par toi',bpm:customChart.bpm,speed:.86,notes:customChart.notes,bass:105,lead:[440,554,659,880],color:'#ffb86b'};
const tracks=[
 {id:'pulse',name:'Neon Pulse',artist:'Original synthwave',bpm:104,speed:.82,notes:[0,2,[1,3],3,0,1,[0,2],3,1,0,3,[1,2]],bass:110,lead:[523,659,784,659],color:'#26eaff'},
 {id:'drift',name:'Cyber Drift',artist:'Original electro',bpm:124,speed:1,notes:[0,[1,3],3,2,1,3,[0,2],2,3,1,[1,2],0],bass:123,lead:[587,698,880,698],color:'#b58aff'},
 {id:'aurora',name:'Aurora Flow',artist:'Original ambient pop',bpm:90,speed:.72,notes:[1,0,2,[1,3],1,2,0,3,[0,2],1,3,0],bass:98,lead:[440,523,659,587],color:'#5cf0bd'},
 {id:'starlight',name:'Starlight Run',artist:'Original future bass',bpm:112,speed:.9,notes:[0,3,[1,2],2,0,2,3,[0,1],2,0,[1,3],3],bass:116,lead:[494,587,740,880],color:'#ffd166'},
 {id:'reactor',name:'Pulse Reactor',artist:'Original techno',bpm:132,speed:1.08,notes:[3,2,[0,2],1,3,1,[0,3],2,1,3,[1,2],0],bass:130,lead:[392,494,587,784],color:'#ff6b6b'},
 {id:'moonwave',name:'Moonwave',artist:'Original chill electronic',bpm:84,speed:.68,notes:[2,0,1,[1,3],2,1,0,3,[0,2],2,3,0],bass:92,lead:[415,523,622,698],color:'#76a9ff'},
 customTrack
];
const modes=[
 {id:'easy',name:'Détente',label:'Fenêtre large',window:1.18,speed:.78,misses:5},
 {id:'normal',name:'Normal',label:'Équilibré',window:.92,speed:1,misses:3},
 {id:'hard',name:'Difficile',label:'Rapide et précis',window:.72,speed:1.2,misses:2},
 {id:'expert',name:'Expert',label:'Réflexes maximum',window:.56,speed:1.42,misses:1}
];
const playModes=[{id:'classic',name:'Classique',label:'Survis aux erreurs',duration:0,missLimit:null,multiplier:1},{id:'sprint',name:'Sprint',label:'45 secondes · x1,35',duration:45,missLimit:99,multiplier:1.35},{id:'zen',name:'Zen',label:'60 secondes · sans limite',duration:60,missLimit:Infinity,multiplier:.7},{id:'career',name:'Carrière',label:'10 niveaux · objectifs',duration:0,missLimit:null,multiplier:1.15}];
let selectedTrack=tracks[0],selectedMode=modes[1],selectedPlayMode=playModes[0];
let records=(()=>{try{const value=JSON.parse(localStorage.getItem(BEST_KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch{return {};}})();
let best=Number(records[selectedTrack.id+'-'+selectedMode.id]||0);
let W=0,H=0,dpr=1,raf=0,last=0,state='menu';
let score=0,combo=0,bestCombo=0,misses=0,notes=[],activeHolds=[],heldLanes=new Set(),elapsed=0,spawnAt=0,lastLane=-1,noteStep=0;
let soundOn=true,audio=null,masterGain=null,volume=Math.max(0,Math.min(1,Number(localStorage.getItem('neon-arrows-volume')??.7)||0)),nextMusicBeat=0,musicStep=0,perfectCount=0,hitCount=0;
let particles=[],flash=0,shake=0,menuTime=0,gradeText='',gradeColor='#26dfff',gradeTimer=0,gradeCounts={perfect:0,great:0,good:0},feverTimer=0;
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
const LANES=4,TILE_H=78,colors=['#27e8ff','#a77bff','#ff58c9','#55f3bd'];
const laneW=()=>W/LANES,hitLine=()=>H*.79,hitCenter=()=>hitLine()+TILE_H/2;
const beatSeconds=()=>60/selectedTrack.bpm;
const noteTravelSeconds=()=>((calibratedHitCenter()+TILE_H/2)/(Math.max(1,H)*.72*selectedTrack.speed*selectedMode.speed));
function syncAudioClock(){if(!audio)return;const oldest=notes.reduce((a,n)=>!a||n.born<a.born?n:a,null);if(oldest){const speed=H*.72*selectedTrack.speed*selectedMode.speed,remaining=Math.max(0,(calibratedHitCenter()-(oldest.y+TILE_H/2))/Math.max(1,speed));musicStep=oldest.step;nextMusicBeat=audio.currentTime+remaining;}else{musicStep=noteStep;nextMusicBeat=audio.currentTime+noteTravelSeconds()+Math.max(0,spawnAt);}}
const activeMissLimit=()=>selectedPlayMode.missLimit===null?selectedMode.misses:selectedPlayMode.missLimit;
const calibratedHitCenter=()=>hitCenter()+Number(localStorage.getItem('neon-arrows-calibration')||0)*(H/900);
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
addEventListener('resize',resize);resize();
if('serviceWorker' in navigator && location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));}

function recordKey(){return selectedTrack.id+'-'+selectedMode.id+'-'+selectedPlayMode.id;}
function updateRecord(){best=Number(records[recordKey()]||0);menuBest.textContent=best;}
function persistRecords(){records[recordKey()]=Math.max(best,score);localStorage.setItem(BEST_KEY,JSON.stringify(records));updateRecord();}
function showToast(message){toast.textContent=message;toast.classList.remove('hidden');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.add('hidden'),900);}
function audioContext(){if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(AC){audio=new AC();masterGain=audio.createGain();masterGain.gain.value=volume;masterGain.connect(audio.destination);}}if(audio?.state==='suspended')audio.resume();}
function synth(freq,duration=.16,type='sine',volume=.04,when=null){
 if(!soundOn)return;audioContext();if(!audio)return;
 const t=when??audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,t);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(gain);gain.connect(masterGain||audio.destination);osc.start(t);osc.stop(t+duration+.02);
}
function scheduleMusic(){
 if(!soundOn||!audio||state!=='playing')return;
 const beat=beatSeconds(),now=audio.currentTime;
 while(nextMusicBeat<now+.12){
   const step=musicStep%selectedTrack.notes.length;
   if(musicStep%2===0)synth(selectedTrack.bass/2,.23,'triangle',.018,nextMusicBeat);
   if(musicStep%4===2)synth(selectedTrack.bass,.09,'sine',.012,nextMusicBeat);
   const chart=selectedTrack.notes[step],lanes=Array.isArray(chart)?chart:[chart];
   for(const lane of lanes)synth(selectedTrack.lead[lane],.12,'sine',lanes.length>1?.008:.011,nextMusicBeat+.025);
   nextMusicBeat+=beat/2;musicStep++;
 }
}
function currentSpeed(){return H*.72*selectedTrack.speed*selectedMode.speed*(1+Math.min(.38,Math.floor(noteStep/24)*.045));}
function updateHud(){
 scoreEl.textContent=score;missesEl.textContent=misses+'/'+(activeMissLimit()===Infinity?'∞':activeMissLimit());
 $('#timer').textContent=selectedPlayMode.duration?Math.max(0,Math.ceil(selectedPlayMode.duration-elapsed))+'s':Math.floor(elapsed)+'s';
 comboEl.textContent='×'+combo;accuracyEl.textContent=(hitCount+misses)?Math.round(hitCount/(hitCount+misses)*100)+'%':'—';
}
function start(){
 if(selectedPlayMode.id==='career'){
  const level=Math.max(1,Math.min(10,profile.campaignLevel));
  const campaignTracks=tracks.filter(t=>t.id!=='custom');selectedTrack=campaignTracks[(level-1)%campaignTracks.length];
  selectedMode=modes[Math.min(3,Math.floor((level-1)/3))];
  document.querySelectorAll('[data-track]').forEach(b=>b.classList.toggle('selected',b.dataset.track===selectedTrack.id));
  document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===selectedMode.id));
  updateRecord();
 }
 audioContext();profile.games++;saveProfile();refreshProfile();score=0;combo=0;bestCombo=0;misses=0;notes=[];activeHolds=[];heldLanes.clear();particles=[];feverTimer=0;elapsed=0;musicStep=0;noteStep=0;perfectCount=0;hitCount=0;gradeCounts={perfect:0,great:0,good:0};gradeText='';gradeTimer=0;lastLane=-1;
 spawnAt=.15;nextMusicBeat=audio?audio.currentTime+noteTravelSeconds()+spawnAt:0;flash=0;shake=0;
 state='playing';screen.classList.add('hidden');hud.classList.remove('hidden');pauseBtn.textContent='Ⅱ';
 updateHud();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}
function pause(){
 if(state==='playing'){state='paused';if(audio)nextMusicBeat=audio.currentTime+noteTravelSeconds()+.15;pauseBtn.textContent='▶';$('#pause-layer').classList.remove('hidden');}
 else if(state==='paused'){state='playing';if(audio){audioContext();syncAudioClock();}$('#pause-layer').classList.add('hidden');pauseBtn.textContent='Ⅱ';last=performance.now();raf=requestAnimationFrame(loop);}
}
function endGame(){
 state='over';hud.classList.add('hidden');
 profile.totalScore+=score;profile.bestCombo=Math.max(profile.bestCombo,bestCombo);profile.xp+=Math.max(5,Math.floor(score/20));
 if(score>0){profile.scoreHistory=[...(profile.scoreHistory||[]),{score,track:selectedTrack.name,style:selectedPlayMode.name,difficulty:selectedMode.name,date:todayKey()}].sort((a,b)=>b.score-a.score).slice(0,5);}
 let campaignPassed=false,campaignLevelPlayed=Math.max(1,Math.min(10,profile.campaignLevel));
 if(selectedPlayMode.id==='career'){
  const level=campaignLevelPlayed,target=300+level*120;
  campaignPassed=score>=target;
  if(campaignPassed){profile.xp+=level*50;profile.campaignLevel=Math.min(10,level+1);if(level===10)profile.campaignComplete=true;showToast(level===10?'CARRIÈRE TERMINÉE !':'NIVEAU VALIDÉ · +'+level*50+' XP');}
  else showToast('OBJECTIF NON ATTEINT · '+target+' PTS');
 }
 if(profile.dailyDate===todayKey()&&score>=150&&!profile.dailyDone){profile.dailyDone=true;profile.xp+=100;showToast('DÉFI RÉUSSI · +100 XP');}
 checkAchievements();refreshProfile();updateCareerInfo();$('#pause-layer').classList.add('hidden');
 const key=recordKey(),fresh=score>Number(records[key]||0);
 if(fresh){records[key]=score;localStorage.setItem(BEST_KEY,JSON.stringify(records));}
 updateRecord();
 $('#headline').innerHTML=campaignPassed?'NIVEAU<br><em>VALIDÉ !</em>':fresh?'NOUVEAU<br><em>RECORD !</em>':'PARTIE<br><em>TERMINÉE.</em>';
 const accuracy=hitCount+misses?Math.round(hitCount/(hitCount+misses)*100):0;const stars=accuracy>=96?3:accuracy>=82?2:accuracy>=60?1:0;$('#subline').textContent=score+' points • '+ '★'.repeat(stars)+'☆'.repeat(3-stars)+' • '+accuracy+'% de précision • '+gradeCounts.perfect+' Perfect / '+gradeCounts.great+' Great / '+gradeCounts.good+' Good.';
 $('#result-track').textContent=selectedTrack.name+' · '+selectedMode.name+(selectedPlayMode.id==='career'?' · CARRIÈRE '+campaignLevelPlayed+'/10':'');
 $('.recordline').innerHTML='RECORD DE CE MODE <b>'+best+'</b>';
 playBtn.innerHTML='REJOUER <span>➜</span>';$('#menu-extra').classList.remove('hidden');screen.classList.remove('hidden');idle();
}
function addParticles(lane,y,color,amount=12){
 if(reduceMotion)return;
 const x=(lane+.5)*laneW();
 for(let i=0;i<amount;i++){const a=Math.random()*Math.PI*2,s=60+Math.random()*210;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.35+Math.random()*.35,max:.7,color,r:2+Math.random()*3});}
}
function miss(){
 misses++;profile.totalMisses++;saveProfile();combo=0;feverTimer=0;gradeText='MISS';gradeColor='#ff647c';gradeTimer=.48;shake=7;flash=.18;updateHud();synth(145,.2,'triangle',.035);
 showToast(misses>=activeMissLimit()?'FIN DE PARTIE':'RATÉ !');
 if(misses>=activeMissLimit())endGame();
}
function triggerFever(){if(combo>0&&combo%25===0){feverTimer=6;showToast('FEVER ACTIVÉ · BONUS ×1,5');}}
function spawnNote(){
 const chartIndex=noteStep%selectedTrack.notes.length,chart=selectedTrack.notes[chartIndex],lanes=Array.isArray(chart)?chart:[chart];noteStep++;
 for(const lane of lanes){const isHold=noteStep%9===5;notes.push({lane,y:-TILE_H,color:colors[lane],born:elapsed,step:chartIndex,type:isHold?'hold':'tap',duration:isHold?1.05:0});}
}
function hitLane(lane){
 if(state!=='playing')return;
 const target=calibratedHitCenter();let candidate=null,distance=Infinity;
 for(const note of notes){if(note.lane!==lane)continue;const d=Math.abs(note.y+TILE_H/2-target);if(d<distance){distance=d;candidate=note;}}
 const windowSize=TILE_H*selectedMode.window;
 if(candidate&&distance<windowSize){
  notes=notes.filter(n=>n!==candidate);if(candidate.type==='hold'){activeHolds.push({lane,remaining:candidate.duration,color:candidate.color});gradeText='MAINTIENS !';gradeColor='#26eaff';gradeTimer=.55;addParticles(lane,calibratedHitCenter(),candidate.color,12);synth(selectedTrack.lead[lane],.17,'sine',.055);updateHud();return;}let grade='good';if(distance<TILE_H*.22)grade='perfect';else if(distance<TILE_H*.48)grade='great';
  combo++;bestCombo=Math.max(bestCombo,combo);triggerFever();hitCount++;profile.totalHits++;gradeCounts[grade]++;if(grade==='perfect')perfectCount++;
  const basePoints=grade==='perfect'?30:grade==='great'?20:10;const streakBonus=Math.min(20,Math.floor(combo/5)*2);const points=Math.round((basePoints+streakBonus)*selectedPlayMode.multiplier*(feverTimer>0?1.5:1));
  score+=points;gradeText=grade==='perfect'?'PERFECT +'+points:grade==='great'?'GREAT +'+points:'GOOD +'+points;gradeColor=grade==='perfect'?'#10b9d4':grade==='great'?'#8059db':'#159b78';gradeTimer=.55;addParticles(lane,calibratedHitCenter(),candidate.color,grade==='perfect'?22:grade==='great'?14:8);flash=grade==='perfect'?.13:.07;if(navigator.vibrate)navigator.vibrate(grade==='perfect'?16:grade==='great'?10:5);
  if(combo>0&&combo%25===0)showToast('SÉRIE ×'+combo+' · BONUS !');
  synth(selectedTrack.lead[lane],.17,'sine',.055);
 }else{miss();}
 updateHud();
}
let pointerLane=null;
canvas.addEventListener('pointerdown',e=>{
 if(state!=='playing')return;const rect=canvas.getBoundingClientRect();
 const lane=Math.max(0,Math.min(3,Math.floor((e.clientX-rect.left)/rect.width*4)));pointerLane=lane;heldLanes.add(lane);hitLane(lane);
});
function releasePointer(){if(pointerLane!==null){heldLanes.delete(pointerLane);pointerLane=null;}}
canvas.addEventListener('pointerup',releasePointer);canvas.addEventListener('pointercancel',releasePointer);canvas.addEventListener('pointerleave',releasePointer);
addEventListener('keydown',e=>{
 if(state==='playing'){
  const map={a:0,s:1,d:2,f:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3};
  const key=e.key.length===1?e.key.toLowerCase():e.key;if(map[key]!==undefined){e.preventDefault();heldLanes.add(map[key]);if(!e.repeat)hitLane(map[key]);}
 }
 if(e.key==='Escape'||e.key===' '){if(state==='playing'||state==='paused'){e.preventDefault();pause();}}
});
addEventListener('keyup',e=>{const map={a:0,s:1,d:2,f:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3};const key=e.key.length===1?e.key.toLowerCase():e.key;if(map[key]!==undefined)heldLanes.delete(map[key]);});
playBtn.addEventListener('click',start);pauseBtn.addEventListener('click',pause);
$('#daily').addEventListener('click',startDaily);
$('#stats-open').addEventListener('click',()=>{$('#stats-panel').classList.remove('hidden');refreshProfile();});
$('#stats-close').addEventListener('click',()=>$('#stats-panel').classList.add('hidden'));
$('#settings-open').addEventListener('click',()=>$('#settings-panel').classList.remove('hidden'));
$('#settings-close').addEventListener('click',()=>$('#settings-panel').classList.add('hidden'));
$('#calibration').addEventListener('input',e=>{localStorage.setItem('neon-arrows-calibration',e.target.value);$('#calibration-value').textContent=e.target.value+' ms';});
$('#volume').addEventListener('input',e=>{volume=Number(e.target.value)/100;localStorage.setItem('neon-arrows-volume',volume);if(masterGain)masterGain.gain.setTargetAtTime(volume,audio.currentTime,.02);$('#volume-value').textContent=e.target.value+'%';});

$('#export-data').addEventListener('click',()=>{
 const backup={version:1,exportedAt:new Date().toISOString(),profile,records,customChart,calibration:Number(localStorage.getItem('neon-arrows-calibration')||0),volume};
 const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='neon-arrows-backup-'+todayKey()+'.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);showToast('SAUVEGARDE EXPORTÉE');
});
$('#import-data').addEventListener('click',()=>$('#import-file').click());
$('#import-file').addEventListener('change',async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>1024*1024)throw new Error('Fichier trop volumineux');
  const data=JSON.parse(await file.text());
  if(data.version!==1||!data.profile||typeof data.profile!=='object'||!data.records||typeof data.records!=='object')throw new Error('Format de sauvegarde non reconnu');
  if(!confirm('Remplacer ta progression actuelle par cette sauvegarde ?'))return;
  const p=data.profile;
  const cleanProfile={xp:Math.max(0,Number(p.xp)||0),games:Math.max(0,Number(p.games)||0),totalScore:Math.max(0,Number(p.totalScore)||0),totalHits:Math.max(0,Number(p.totalHits)||0),totalMisses:Math.max(0,Number(p.totalMisses)||0),bestCombo:Math.max(0,Number(p.bestCombo)||0),achievements:Array.isArray(p.achievements)?p.achievements.filter(x=>typeof x==='string').slice(0,30):[],dailyDate:typeof p.dailyDate==='string'?p.dailyDate:'',dailyDone:!!p.dailyDone,campaignLevel:Math.max(1,Math.min(10,Math.floor(Number(p.campaignLevel)||1))),campaignComplete:!!p.campaignComplete,scoreHistory:Array.isArray(p.scoreHistory)?p.scoreHistory.filter(x=>x&&Number.isFinite(Number(x.score))).slice(0,5).map(x=>({score:Math.max(0,Number(x.score)||0),track:String(x.track||'').slice(0,60),style:String(x.style||'').slice(0,40),date:String(x.date||'').slice(0,20)})):[]};
  const cleanRecords={};for(const [key,value] of Object.entries(data.records).slice(0,100)){if(typeof key==='string'&&key.length<100&&Number.isFinite(Number(value)))cleanRecords[key]=Math.max(0,Number(value));}
  const chart=data.customChart;
  const cleanChart=chart&&Array.isArray(chart.notes)&&chart.notes.length===12?{notes:chart.notes.map(n=>{const lanes=Array.isArray(n)?[...new Set(n.map(Number).filter(x=>Number.isInteger(x)&&x>=0&&x<4))]:[];return lanes.length?lanes:[0];}),bpm:Math.max(70,Math.min(180,Number(chart.bpm)||100))}:null;
  localStorage.setItem(PROFILE_KEY,JSON.stringify(cleanProfile));localStorage.setItem(BEST_KEY,JSON.stringify(cleanRecords));
  if(cleanChart)localStorage.setItem(CUSTOM_KEY,JSON.stringify(cleanChart));
  localStorage.setItem('neon-arrows-calibration',String(Math.max(-150,Math.min(150,Number(data.calibration)||0))));
  localStorage.setItem('neon-arrows-volume',String(Math.max(0,Math.min(1,Number(data.volume)||0))));
  showToast('SAUVEGARDE IMPORTÉE');location.reload();
 }catch(err){showToast(err.message||'IMPORT IMPOSSIBLE');}
 finally{e.target.value='';}
});

$('#reset-data').addEventListener('click',()=>{if(confirm('Effacer les records et statistiques locaux ?')){localStorage.removeItem(BEST_KEY);localStorage.removeItem(PROFILE_KEY);records={};profile={xp:0,games:0,totalScore:0,totalHits:0,totalMisses:0,bestCombo:0,achievements:[],dailyDate:'',dailyDone:false,campaignLevel:1,campaignComplete:false,scoreHistory:[]};updateRecord();refreshProfile();updateCareerInfo();showToast('DONNÉES RÉINITIALISÉES');}});
$('#resume').addEventListener('click',pause);
$('#restart').addEventListener('click',start);
$('#back-menu').addEventListener('click',()=>{state='menu';$('#pause-layer').classList.add('hidden');hud.classList.add('hidden');screen.classList.remove('hidden');$('#menu-extra').classList.remove('hidden');idle();});
soundBtn.addEventListener('click',()=>{soundOn=!soundOn;soundBtn.textContent=soundOn?'♫':'♪̸';soundBtn.setAttribute('aria-label',soundOn?'Couper le son':'Activer le son');if(soundOn){audioContext();syncAudioClock();synth(660,.1);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')pause();});
function renderEditor(){
 const grid=$('#editor-grid');if(!grid)return;
 grid.innerHTML=customChart.notes.map((lanes,step)=>'<div class="editor-step"><b>'+(step+1)+'</b>'+[0,1,2,3].map(lane=>'<button type="button" class="editor-cell '+(lanes.includes(lane)?'active':'')+'" data-step="'+step+'" data-lane="'+lane+'" aria-label="Temps '+(step+1)+', colonne '+(lane+1)+'"></button>').join('')+'</div>').join('');
 $('#editor-bpm').value=customChart.bpm;$('#editor-bpm-value').textContent=customChart.bpm+' BPM';
}
$('#editor-open').addEventListener('click',()=>{$('#editor-panel').classList.remove('hidden');renderEditor();});
$('#editor-close').addEventListener('click',()=>$('#editor-panel').classList.add('hidden'));
$('#editor-grid').addEventListener('click',e=>{const b=e.target.closest('[data-step][data-lane]');if(!b)return;const step=Number(b.dataset.step),lane=Number(b.dataset.lane),arr=customChart.notes[step];if(arr.includes(lane)){if(arr.length===1){showToast('GARDE AU MOINS UNE NOTE');return;}customChart.notes[step]=arr.filter(x=>x!==lane);}else customChart.notes[step]=[...arr,lane].sort();renderEditor();});
$('#editor-bpm').addEventListener('input',e=>{$('#editor-bpm-value').textContent=e.target.value+' BPM';});
$('#editor-save').addEventListener('click',()=>{customChart.bpm=Number($('#editor-bpm').value);localStorage.setItem(CUSTOM_KEY,JSON.stringify(customChart));customTrack.bpm=customChart.bpm;customTrack.notes=customChart.notes.map(a=>[...a]);const customLabel=document.querySelector('[data-track="custom"] small');if(customLabel)customLabel.textContent='Créée par toi · '+customTrack.bpm+' BPM';if(selectedTrack.id==='custom')updateRecord();renderEditor();showToast('PISTE PERSONNELLE SAUVEGARDÉE');$('#editor-panel').classList.add('hidden');});
function updateCareerInfo(){const el=$('#career-info');if(el)el.textContent=profile.campaignComplete?'Carrière terminée · rejouer le niveau 10':'Carrière : niveau '+Math.min(10,profile.campaignLevel)+'/10 · objectif '+(300+Math.min(10,profile.campaignLevel)*120)+' points';}
function buildPickers(){
 $('#track-picker').innerHTML=tracks.map(t=>'<button class="pick track-pick" data-track="'+t.id+'"><i style="--accent:'+t.color+'"></i><b>'+t.name+'</b><small>'+t.artist+' · '+t.bpm+' BPM</small></button>').join('');
 $('#mode-picker').innerHTML=modes.map(m=>'<button class="pick mode-pick" data-mode="'+m.id+'"><b>'+m.name+'</b><small>'+m.label+'</small></button>').join('');
 $('#playmode-picker').innerHTML=playModes.map(m=>'<button class="pick playmode-pick" data-playmode="'+m.id+'"><b>'+m.name+'</b><small>'+m.label+'</small></button>').join('');
 document.querySelectorAll('[data-track]').forEach(b=>b.addEventListener('click',()=>{selectedTrack=tracks.find(t=>t.id===b.dataset.track);document.querySelectorAll('[data-track]').forEach(x=>x.classList.toggle('selected',x===b));updateRecord();audioContext();synth(selectedTrack.lead[0],.18,'sine',.04);}));
 document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{selectedMode=modes.find(m=>m.id===b.dataset.mode);document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('selected',x===b));updateRecord();}));
 document.querySelectorAll('[data-playmode]').forEach(b=>b.addEventListener('click',()=>{selectedPlayMode=playModes.find(m=>m.id===b.dataset.playmode);document.querySelectorAll('[data-playmode]').forEach(x=>x.classList.toggle('selected',x===b));updateRecord();updateCareerInfo();}));
 document.querySelector('[data-track="pulse"]').classList.add('selected');document.querySelector('[data-mode="normal"]').classList.add('selected');document.querySelector('[data-playmode="classic"]').classList.add('selected');updateCareerInfo();
}
buildPickers();updateRecord();refreshProfile();
const calibrationInput=$('#calibration');calibrationInput.value=localStorage.getItem('neon-arrows-calibration')||0;$('#calibration-value').textContent=calibrationInput.value+' ms';
$('#volume').value=Math.round(volume*100);$('#volume-value').textContent=$('#volume').value+'%';

function rounded(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function drawBackground(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f8f9ff');g.addColorStop(1,'#e8edfb');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const glow=ctx.createRadialGradient(W/2,H*.15,4,W/2,H*.15,W*.75);glow.addColorStop(0,'rgba(92,119,255,.10)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 for(let i=0;i<4;i++){const x=i*laneW();ctx.fillStyle=i%2?'rgba(255,255,255,.18)':'rgba(225,231,247,.24)';ctx.fillRect(x,0,laneW(),H);ctx.strokeStyle='rgba(67,82,125,.13)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
 ctx.strokeStyle='rgba(67,82,125,.13)';ctx.beginPath();ctx.moveTo(W,0);ctx.lineTo(W,H);ctx.stroke();
 const y=calibratedHitCenter();ctx.shadowBlur=15;ctx.shadowColor=selectedTrack.color;ctx.strokeStyle=selectedTrack.color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle='rgba(42,55,91,.55)';ctx.font='800 9px system-ui';ctx.textAlign='center';ctx.fillText('TAP SUR LA LIGNE',W/2,y+TILE_H*.72);
}
function drawNote(n){
 const x=n.lane*laneW()+3,y=n.y,w=laneW()-6;ctx.save();
 if(n.type==='hold'){const tail=Math.max(0,n.duration)*Math.max(110,H*.20);ctx.fillStyle='rgba(38,234,255,.22)';rounded(x+w*.25,y-tail,w*.5,tail+TILE_H,5);ctx.fill();ctx.strokeStyle='rgba(38,234,255,.65)';ctx.lineWidth=2;rounded(x+w*.25,y-tail,w*.5,tail+TILE_H,5);ctx.stroke();}
 ctx.shadowBlur=13;ctx.shadowColor='rgba(16,22,42,.28)';
 const g=ctx.createLinearGradient(x,y,x+w,y+TILE_H);g.addColorStop(0,'#242a3a');g.addColorStop(.55,'#090d18');g.addColorStop(1,'#171d2d');ctx.fillStyle=g;rounded(x,y,w,TILE_H,5);ctx.fill();
 ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1;rounded(x+1,y+1,w-2,TILE_H-2,4);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.12)';rounded(x+7,y+6,w-14,4,2);ctx.fill();
 ctx.fillStyle=n.color;ctx.globalAlpha=.9;ctx.fillRect(x+5,y+TILE_H-5,w-10,2);ctx.globalAlpha=1;
 ctx.restore();
}
function drawFever(){if(feverTimer<=0)return;const w=Math.min(190,W*.58),x=(W-w)/2,y=Math.max(82,H*.13);ctx.save();ctx.fillStyle='rgba(10,18,42,.72)';rounded(x,y,w,17,8);ctx.fill();ctx.fillStyle='#ffb84d';rounded(x+2,y+2,(w-4)*(feverTimer/6),13,6);ctx.fill();ctx.textAlign='center';ctx.font='900 8px system-ui';ctx.fillStyle='#fff';ctx.fillText('FEVER · ×1,5',W/2,y+12);ctx.restore();}
function drawGrade(){if(gradeTimer<=0||!gradeText)return;ctx.save();ctx.globalAlpha=Math.min(1,gradeTimer*2.5);ctx.textAlign='center';ctx.font='900 '+Math.max(17,Math.min(27,W*.065))+'px system-ui';ctx.fillStyle=gradeColor;ctx.shadowColor=gradeColor;ctx.shadowBlur=16;ctx.fillText(gradeText,W/2,hitCenter()-TILE_H*.9-(.55-gradeTimer)*24);ctx.restore();}
function drawHoldStatus(){for(const h of activeHolds){const x=(h.lane+.5)*laneW();ctx.save();ctx.strokeStyle='#26eaff';ctx.lineWidth=4;ctx.globalAlpha=.9;ctx.shadowColor='#26eaff';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,calibratedHitCenter(),15,0,Math.PI*2);ctx.stroke();ctx.restore();}}
function drawParticles(dt){
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy=p.vy*.97+120*dt;
  if(p.life<=0){particles.splice(i,1);continue;}ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.shadowBlur=10;ctx.shadowColor=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;ctx.shadowBlur=0;
}
function render(t,dt=0){
 drawBackground();drawFever();for(const n of notes)drawNote(n);drawHoldStatus();if(!reduceMotion)drawParticles(dt);drawGrade();
 if(flash>0){ctx.fillStyle='rgba(125,245,255,'+Math.min(.15,flash)+')';ctx.fillRect(0,0,W,H);}
}
function update(dt){
 elapsed+=dt;feverTimer=Math.max(0,feverTimer-dt);if(selectedPlayMode.duration&&elapsed>=selectedPlayMode.duration){elapsed=selectedPlayMode.duration;endGame();return;}const speed=currentSpeed();
 for(let i=activeHolds.length-1;i>=0;i--){const h=activeHolds[i];if(!heldLanes.has(h.lane)){activeHolds.splice(i,1);miss();if(state!=='playing')return;}else{h.remaining-=dt;if(h.remaining<=0){activeHolds.splice(i,1);combo++;bestCombo=Math.max(bestCombo,combo);hitCount++;profile.totalHits++;gradeCounts.perfect++;score+=Math.round(55*selectedPlayMode.multiplier*(feverTimer>0?1.5:1));gradeText='HOLD PERFECT +55';gradeColor='#26eaff';gradeTimer=.65;addParticles(h.lane,calibratedHitCenter(),h.color,24);synth(selectedTrack.lead[h.lane]*1.5,.22,'sine',.05);triggerFever();}}}
 spawnAt-=dt;
 if(spawnAt<=0){spawnNote();spawnAt=beatSeconds()/2;}
 for(let i=notes.length-1;i>=0;i--){const n=notes[i];n.y+=speed*dt;if(n.y>calibratedHitCenter()+TILE_H*selectedMode.window){notes.splice(i,1);miss();if(state!=='playing')return;}}
 flash=Math.max(0,flash-dt);gradeTimer=Math.max(0,gradeTimer-dt);shake=Math.max(0,shake-dt*25);
 scheduleMusic();updateHud();
}
function loop(t){
 if(state!=='playing')return;const dt=Math.min(.035,(t-last)/1000||0);last=t;
 update(dt);render(t,dt);if(state==='playing')raf=requestAnimationFrame(loop);
}
function idle(t){
 if(state==='playing'||state==='paused')return;
 menuTime=t/1000;render(t,.016);raf=requestAnimationFrame(idle);
}
idle();
