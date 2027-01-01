'use strict';
/* Carnatic Guitar Academy — tuner, fretboard, scales/ragas, tunes,
   metronome, and microphone session tracking (all on-device). */

const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const SWARA_BY_SEMITONE = ['Sa','Ri₁','Ri₂','Ga₂','Ga₃','Ma₁','Ma₂','Pa','Dha₁','Dha₂','Ni₂','Ni₃'];
const STRINGS = [ // low to high, MIDI numbers
  { name:'E', label:'6th string', midi:40 },
  { name:'A', label:'5th string', midi:45 },
  { name:'D', label:'4th string', midi:50 },
  { name:'G', label:'3rd string', midi:55 },
  { name:'B', label:'2nd string', midi:59 },
  { name:'e', label:'1st string', midi:64 },
];
const SCALES = [
  { id:'major', name:'Major — Shankarabharanam', steps:[0,2,4,5,7,9,11],
    swaras:['Sa','Ri₂','Ga₃','Ma₁','Pa','Dha₂','Ni₃'],
    info:'The Western major scale = melakarta 29, Shankarabharanam. Bright, complete, the home base for sarali varisai.' },
  { id:'natural-minor', name:'Natural Minor — Natabhairavi', steps:[0,2,3,5,7,8,10],
    swaras:['Sa','Ri₂','Ga₂','Ma₁','Pa','Dha₁','Ni₂'],
    info:'Aeolian mode = melakarta 20, Natabhairavi. In A minor: A B C D E F G — no sharps or flats, all open strings belong.' },
  { id:'harmonic-minor', name:'Harmonic Minor — Keeravani', steps:[0,2,3,5,7,8,11],
    swaras:['Sa','Ri₂','Ga₂','Ma₁','Pa','Dha₁','Ni₃'],
    info:'Melakarta 21, Keeravani. The raised Ni₃ pulls hard back to Sa — the sound of a thousand film melodies. A harmonic minor: A B C D E F G#.' },
  { id:'melodic-minor', name:'Melodic Minor — Gowrimanohari', steps:[0,2,3,5,7,9,11],
    swaras:['Sa','Ri₂','Ga₂','Ma₁','Pa','Dha₂','Ni₃'],
    info:'Melakarta 23, Gowrimanohari. Minor going up with a major top half; jazz and Carnatic both love it.' },
  { id:'dorian', name:'Dorian — Kharaharapriya', steps:[0,2,3,5,7,9,10],
    swaras:['Sa','Ri₂','Ga₂','Ma₁','Pa','Dha₂','Ni₂'],
    info:'Melakarta 22, Kharaharapriya. Minor with a lifted Dha₂ — hopeful, funky, endlessly improvisable.' },
  { id:'mixolydian', name:'Mixolydian — Harikambhoji', steps:[0,2,4,5,7,9,10],
    swaras:['Sa','Ri₂','Ga₃','Ma₁','Pa','Dha₂','Ni₂'],
    info:'Melakarta 28, Harikambhoji. Major with soft Ni₂ — the blues/rock scale and a Carnatic workhorse.' },
  { id:'kalyani', name:'Kalyani (Lydian)', steps:[0,2,4,6,7,9,11],
    swaras:['Sa','Ri₂','Ga₃','Ma₂','Pa','Dha₂','Ni₃'],
    info:'Melakarta 65, Kalyani (Hindustani Yaman). Prati-madhyamam Ma₂ makes it float — auspicious, evening light.' },
  { id:'mohanam', name:'Mohanam (Major Pentatonic)', steps:[0,2,4,7,9],
    swaras:['Sa','Ri₂','Ga₃','Pa','Dha₂'],
    info:'Audava raga, no Ma or Ni. Hindustani Bhoopali. The friendliest scale on guitar — almost nothing can clash.' },
  { id:'hindolam', name:'Hindolam (Minor Pentatonic)', steps:[0,3,5,8,10],
    swaras:['Sa','Ga₂','Ma₁','Dha₁','Ni₂'],
    info:'Hindustani Malkauns. Deep, meditative, night-time. Western minor pentatonic players: you already know this raga.' },
  { id:'hamsadhwani', name:'Hamsadhwani', steps:[0,2,4,7,11],
    swaras:['Sa','Ri₂','Ga₃','Pa','Ni₃'],
    info:'Bright and ceremonial, famous from "Vathapi Ganapathim". The Ni₃–Ṡa leap is its signature.' },
  { id:'bhairavi', name:'Bhairavi', steps:[0,1,3,5,7,8,10],
    swaras:['Sa','Ri₁','Ga₂','Ma₁','Pa','Dha₁','Ni₂'],
    info:'Pathos and devotion. Ri₁ against Sa is pure ache; bend into Ga₂ for the classic gamaka.' },
  { id:'shuddha-saveri', name:'Shuddha Saveri', steps:[0,2,5,7,9],
    swaras:['Sa','Ri₂','Ma₁','Pa','Dha₂'],
    info:'Pentatonic without Ga or Ni — open, spacious, great for fingerstyle drones.' },
];
const RAGAS = [
  { name:'Shankarabharanam', aka:'Major scale · Melakarta 29', swaras:'Sa Ri₂ Ga₃ Ma₁ Pa Dha₂ Ni₃ Ṡa',
    text:'The parent of Mohanam, Hamsadhwani and Bilahari. Learn varisai here first; everything else is a variation.' },
  { name:'Kalyani', aka:'Lydian · Yaman · Melakarta 65', swaras:'Sa Ri₂ Ga₃ Ma₂ Pa Dha₂ Ni₃ Ṡa',
    text:'Prati-madhyamam (Ma₂, the #4) gives the floating, auspicious glow. Slide Ma₂→Pa, never land on Ma₂ flatly.' },
  { name:'Hindolam', aka:'Malkauns · minor pentatonic', swaras:'Sa Ga₂ Ma₁ Dha₁ Ni₂ Ṡa',
    text:'No Ri, no Pa — pure depth. Slow bends Ga₂→Ma₁ and long Sa drones. A midnight raga.' },
  { name:'Mohanam', aka:'Bhoopali · major pentatonic', swaras:'Sa Ri₂ Ga₃ Pa Dha₂ Ṡa',
    text:'Sunrise music. Perfect first improvisation raga over open-string drones in E, A or D.' },
  { name:'Hamsadhwani', aka:'Audava · ceremonial', swaras:'Sa Ri₂ Ga₃ Pa Ni₃ Ṡa',
    text:'The swan\u2019s cry. Ni₃ leaps to Ṡa; phrases circle Pa–Ni₃–Ṡa. Instantly festive.' },
  { name:'Bhairavi', aka:'Devotional pathos', swaras:'Sa Ri₁ Ga₂ Ma₁ Pa Dha₁ Ni₂ Ṡa',
    text:'Ri₁ and Dha₁ darken everything. Gamaka-heavy: oscillate Ga₂, slide Ni₂→Ṡa.' },
  { name:'Keeravani', aka:'Harmonic minor · Melakarta 21', swaras:'Sa Ri₂ Ga₂ Ma₁ Pa Dha₁ Ni₃ Ṡa',
    text:'The Dha₁–Ni₃ gap is drama itself. Film music and neoclassical guitar live here.' },
  { name:'Kharaharapriya', aka:'Dorian · Melakarta 22', swaras:'Sa Ri₂ Ga₂ Ma₁ Pa Dha₂ Ni₂ Ṡa',
    text:'Parent of many beloved janya ragas. Balanced minor — neither dark nor bright, always moving.' },
];
const MODULES = [
  { level:'Beginner', title:'Module 1 · Holding, posture & first sounds',
    points:['Sit with the guitar stable, thumb behind the neck, fingertips (not pads) on strings.',
      'Alternate picking: down-up-down-up on open strings, wrist relaxed.',
      'Sing Sa while playing open 6th string E — connect ear, voice and hand from day one.'],
    play:{ label:'▶ Hear open strings', notes:[40,45,50,55,59,64] } },
  { level:'Beginner', title:'Module 2 · Sargam on one string',
    points:['On the 6th string: Sa(0) Ri₂(2) Ga₃(4) Ma₁(5) Pa(7) Dha₂(9) Ni₃(11) Ṡa(12). One fret = one semitone.',
      'Play up and down singing every swara. Then move Sa to the 5th string (A) and repeat — same shape, new home.'],
    play:{ label:'▶ Sa to Ṡa (E string)', notes:[40,42,44,45,47,49,51,52] } },
  { level:'Beginner', title:'Module 3 · A Minor — your first full scale',
    points:['A natural minor (Natabhairavi): A B C D E F G. Open position: A string open, then frets 2-3; D string 2-3; G string 2; B string 1-3; e string open.',
      'Chords of A minor: Am – Dm – E – G – C – F. Strum Am–G–F–E, the eternal Andalusian cadence.',
      'Harmonic minor raises G→G#: that one fret changes the whole mood (Keeravani).'],
    play:{ label:'▶ A natural minor', root:9, scale:'natural-minor' } },
  { level:'Beginner', title:'Module 4 · Major scale & chords (Shankarabharanam)',
    points:['C major open position mirrors A minor\u2019s notes with Sa on C. Same frets, different home — modes explained by ear.',
      'Chords I–V–vi–IV in C: C – G – Am – F. In G: G – D – Em – C.'],
    play:{ label:'▶ C major', root:0, scale:'major' } },
  { level:'Intermediate', title:'Module 5 · Minor family — natural, harmonic, melodic',
    points:['Natural (Natabhairavi) for folk/rock; harmonic (Keeravani) for drama; melodic (Gowrimanohari) for jazz lines.',
      'Practice all three from A, then E, then D. Notice only Ga/Dha/Ni variants change.'],
    play:{ label:'▶ A harmonic minor', root:9, scale:'harmonic-minor' } },
  { level:'Intermediate', title:'Module 6 · Modes as melakartas',
    points:['Dorian/Kharaharapriya, Mixolydian/Harikambhoji, Lydian/Kalyani, Phrygian (Sa Ri₁ Ga₂ Ma₁ Pa Dha₁ Ni₂).',
      'One shape, seven Sa positions: play the major pattern starting on each swara and hear the raga change.'],
    play:{ label:'▶ A Dorian', root:9, scale:'dorian' } },
  { level:'Intermediate', title:'Module 7 · Pentatonic ragas — Mohanam & Hindolam',
    points:['Mohanam (major pentatonic) for bright improvisation; Hindolam (minor pentatonic) for deep, bendy lines.',
      'Box patterns in A: Hindolam at fret 5, Mohanam at fret 2/5. Add slides between boxes.'],
    play:{ label:'▶ A Hindolam', root:9, scale:'hindolam' } },
  { level:'Intermediate', title:'Module 8 · Rhythm, tala & strumming',
    points:['Adi talam 8-count strumming: down-down-up, up-down-up. Count aloud in solkattu: ta-ka-di-mi ta-ka-ju-nu.',
      'Fingerstyle arpeggios over Am–F–C–G; thumb keeps Sa–Pa drone like a tanpura.'],
    play:null },
  { level:'Advanced', title:'Module 9 · Gamaka — making guitar sing Carnatic',
    points:['Jaru (slide) into Ga₃ from Ri₂; kampitam (wide slow vibrato) on Dha₂; sphuritam grace-note flicks before Sa.',
      'Bend Ri₁→Ri₂ in Bhairavi and release slowly — the raga lives in that bend.'],
    play:{ label:'▶ Bhairavi phrase', root:4, scale:'bhairavi' } },
  { level:'Advanced', title:'Module 10 · Alapana & improvisation',
    points:['Over a Sa drone, introduce swaras one at a time: Sa, Pa, Ga, Ni… build the raga like a story.',
      'Record yourself weekly with the session tracker below; listen for gamaka, not just correct notes.'],
    play:null },
  { level:'Advanced', title:'Module 11 · Speed & precision (varisai at tempo)',
    points:['Sarali and janta varisai (double notes) with metronome: 60 → 80 → 100 → 120 BPM, only when clean.',
      'Alternate picking across strings; economy picking for three-notes-per-string raga runs.'],
    play:null },
  { level:'Advanced', title:'Module 12 · Full compositions',
    points:['Learn a varnam in Mohanam or Kalyani; arrange a devotional melody with drone bass.',
      'Perform for someone. Music completes its circuit only when heard.'],
    play:null },
];
const TUNES = [
  { title:'Twinkle Twinkle Little Star', note:'Rhyme · Shankarabharanam',
    degrees:[1,1,5,5,6,6,5,0, 4,4,3,3,2,2,1,0, 5,5,4,4,3,3,2,0, 5,5,4,4,3,3,2,0, 1,1,5,5,6,6,5,0, 4,4,3,3,2,2,1,0] },
  { title:'London Bridge', note:'Rhyme · Shankarabharanam',
    degrees:[5,6,5,4,3,4,5,0, 2,3,4,0, 3,4,5,0, 5,6,5,4,3,4,5,0, 2,5,3,1,0] },
  { title:'Ode to Joy', note:'Beethoven · Shankarabharanam',
    degrees:[3,3,4,5,5,4,3,2, 1,1,2,3,3,2,2,0, 3,3,4,5,5,4,3,2, 1,1,2,3,2,1,1,0] },
  { title:'Happy Birthday', note:'Celebration · Shankarabharanam (starts on Pa)',
    degrees:[5,5,6,5,8,7,0, 5,5,6,5,9,8,0, 5,5,12,10,8,7,6,0, 11,11,10,8,9,8,0] },
  { title:'Raghupati Raghava (opening)', note:'Devotional · Bilahari-flavoured major',
    degrees:[1,1,2,3,3,2,1,0, 1,2,3,5,5,3,2,0, 3,3,4,5,6,5,4,3, 2,3,2,1,1,0] },
  { title:'Hindolam Meditation', note:'Original phrase · Hindolam',
    degrees:[1,3,5,3,1,0, 6,5,3,5,6,8,0, 8,6,5,3,5,3,1,0] },
];
const VARISAI = [
  'Sa Ri Ga Ma Pa Dha Ni Ṡa · Ṡa Ni Dha Pa Ma Ga Ri Sa',
  'Sa Ri Ga Ma · Ri Ga Ma Pa · Ga Ma Pa Dha · Ma Pa Dha Ni · Pa Dha Ni Ṡa',
  'Sa Ri Sa Ri Ga Ma · Ri Ga Ri Ga Ma Pa · Ga Ma Ga Ma Pa Dha',
  'Sa Ma Ga Ma Pa Dha · Ri Pa Ma Pa Dha Ni · Ga Dha Pa Dha Ni Ṡa',
  'Ṡa Ni Dha Pa Ma Ga Ri Sa (descending only, eyes closed)',
  'Sa Sa Ri Ri Ga Ga Ma Ma · Pa Pa Dha Dha Ni Ni Ṡa Ṡa (janta — double notes)',
];

/* ---------- audio ---------- */
let audioCtx = null;
function ctx(){ if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended') audioCtx.resume(); return audioCtx; }
const midiFreq = m => 440 * Math.pow(2,(m-69)/12);
function pluck(midi, when=0, dur=1.6){
  const ac=ctx(), t=ac.currentTime+when, f=midiFreq(midi);
  const gain=ac.createGain(); gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(0.5,t+0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  const filter=ac.createBiquadFilter(); filter.type='lowpass';
  filter.frequency.setValueAtTime(Math.min(5200,f*9),t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(500,f*2),t+dur*0.7);
  [[1,'triangle',1],[2,'sine',0.45],[3,'sine',0.18],[4,'sine',0.07]].forEach(([mult,type,amp])=>{
    const o=ac.createOscillator(); o.type=type; o.frequency.value=f*mult;
    const g=ac.createGain(); g.gain.value=amp;
    o.connect(g).connect(filter); o.start(t); o.stop(t+dur);
  });
  filter.connect(gain).connect(ac.destination);
}
let playingTimer=null;
function playSequence(midis, {onStep=null, gap=null}={}){
  stopSequence();
  const bpm=Number(document.getElementById('tempoRange').value);
  const step=gap ?? 60/bpm;
  midis.forEach((m,i)=>{
    if(m!==null) pluck(m, i*step);
    if(onStep) playingTimer=setTimeout(()=>onStep(i), i*step*1000);
  });
  return midis.length*step*1000;
}
function stopSequence(){ if(playingTimer) clearTimeout(playingTimer); }

/* ---------- state ---------- */
const $=id=>document.getElementById(id);
let rootPc=9; // A
let scaleId='natural-minor';
const scaleById=id=>SCALES.find(s=>s.id===id);
function scaleMidis(root, scale, baseOctaveMidi=57){
  // root pitch class placed near A3 (57)
  let start=baseOctaveMidi + ((root-9+12)%12); if(start>62) start-=12;
  const up=scale.steps.map(s=>start+s).concat([start+12]);
  return up.concat(up.slice(0,-1).reverse());
}
function swaraFor(pc){
  const rel=((pc-rootPc)%12+12)%12;
  return SWARA_BY_SEMITONE[rel];
}

/* ---------- tuner ---------- */
STRINGS.forEach(s=>{
  const b=document.createElement('button');
  b.className='string-btn';
  b.innerHTML=`<span class="sname">${s.name}</span><span class="sfreq">${s.label} · ${midiFreq(s.midi).toFixed(1)} Hz</span>`;
  b.onclick=()=>{ pluck(s.midi,0,2.6); b.classList.add('playing');
    setTimeout(()=>b.classList.remove('playing'),1600); };
  $('tunerStrings').appendChild(b);
});

/* microphone pitch detection (autocorrelation), shared by tuner + tracker */
let micStream=null, micAnalyser=null, micRaf=null, micCallback=null;
async function startMic(onPitch){
  micCallback=onPitch;
  if(micStream) return true;
  try{
    micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  }catch(e){ return false; }
  const ac=ctx(), src=ac.createMediaStreamSource(micStream);
  micAnalyser=ac.createAnalyser(); micAnalyser.fftSize=4096;
  src.connect(micAnalyser);
  const buf=new Float32Array(micAnalyser.fftSize);
  const loop=()=>{
    micAnalyser.getFloatTimeDomainData(buf);
    const f=detectPitch(buf, ac.sampleRate);
    if(micCallback) micCallback(f);
    micRaf=requestAnimationFrame(loop);
  };
  loop();
  return true;
}
function stopMic(){
  micCallback=null;
  if(micRaf) cancelAnimationFrame(micRaf);
  if(micStream){ micStream.getTracks().forEach(t=>t.stop()); micStream=null; }
}
function detectPitch(buf, sampleRate){
  let rms=0; for(let i=0;i<buf.length;i++) rms+=buf[i]*buf[i];
  rms=Math.sqrt(rms/buf.length);
  if(rms<0.012) return null;
  let bestOffset=-1, bestCorr=0, lastCorr=1, found=false;
  const maxOffset=Math.floor(sampleRate/55), minOffset=Math.floor(sampleRate/1200);
  for(let offset=minOffset; offset<=maxOffset; offset++){
    let corr=0;
    for(let i=0;i<buf.length-offset;i++) corr+=Math.abs(buf[i]-buf[i+offset]);
    corr=1-corr/(buf.length-offset);
    if(corr>0.9 && corr>lastCorr){ found=true; if(corr>bestCorr){bestCorr=corr;bestOffset=offset;} }
    else if(found) break;
    lastCorr=corr;
  }
  if(bestOffset<=0) return null;
  return sampleRate/bestOffset;
}
const freqToMidiFloat=f=>69+12*Math.log2(f/440);

let tunerOn=false;
$('micBtn').onclick=async()=>{
  if(tunerOn){ stopMic(); tunerOn=false; $('micBtn').textContent='🎙 Start microphone tuner';
    $('micNote').textContent='—'; $('micDetail').textContent='Microphone off.'; return; }
  const ok=await startMic(f=>{
    if(!f){ $('micDetail').textContent='Listening… pluck one string.'; return; }
    const mf=freqToMidiFloat(f), m=Math.round(mf), cents=Math.round((mf-m)*100);
    $('micNote').textContent=NOTE_NAMES[((m%12)+12)%12]+(Math.floor(m/12)-1);
    const needle=$('centsNeedle');
    needle.style.left=(50+Math.max(-50,Math.min(50,cents)))+'%';
    needle.classList.toggle('intune', Math.abs(cents)<=6);
    $('micDetail').textContent=`${f.toFixed(1)} Hz · ${cents>0?'+':''}${cents} cents `+
      (Math.abs(cents)<=6?'· in tune ✓':cents<0?'· flat — tighten':'· sharp — loosen');
  });
  if(!ok){ $('micDetail').textContent='Microphone permission denied or unavailable.'; return; }
  tunerOn=true; $('micBtn').textContent='⏹ Stop microphone tuner';
};

/* ---------- fretboard ---------- */
NOTE_NAMES.forEach((n,pc)=>{
  const o=document.createElement('option'); o.value=pc; o.textContent=`${n} (Sa = ${n})`;
  if(pc===rootPc) o.selected=true; $('rootSelect').appendChild(o);
});
SCALES.forEach(s=>{
  const o=document.createElement('option'); o.value=s.id; o.textContent=s.name;
  if(s.id===scaleId) o.selected=true; $('scaleSelect').appendChild(o);
});
function renderFretboard(){
  const scale=scaleById(scaleId);
  $('scaleInfo').innerHTML=`<strong>${scale.name}</strong> · Sa = ${NOTE_NAMES[rootPc]}<br>`+
    `Arohana: ${scale.swaras.join(' ')} Ṡa<br>${scale.info}`;
  const fb=$('fretboard'); fb.innerHTML='';
  [...STRINGS].reverse().forEach(s=>{
    const row=document.createElement('div'); row.className='fb-row';
    row.innerHTML=`<div class="fb-string-label">${s.name}</div>`;
    for(let fret=0;fret<=12;fret++){
      const midi=s.midi+fret, pc=((midi%12)+12)%12;
      const rel=((pc-rootPc)%12+12)%12;
      const inScale=scale.steps.includes(rel);
      const cell=document.createElement('div');
      cell.className='fb-fret'+(fret===0?' nut':'');
      const btn=document.createElement('button');
      btn.className='fb-note'+(inScale?' in-scale':'')+(rel===0?' root':'');
      btn.textContent=inScale?swaraFor(pc):NOTE_NAMES[pc];
      btn.title=`${NOTE_NAMES[pc]} · ${swaraFor(pc)} · string ${s.name} fret ${fret}`;
      btn.onclick=()=>pluck(midi);
      cell.appendChild(btn); row.appendChild(cell);
    }
    fb.appendChild(row);
  });
  const nums=document.createElement('div'); nums.className='fb-fret-nums';
  nums.innerHTML='<div></div>'+Array.from({length:13},(_,i)=>`<div>${i===0?'open':i}</div>`).join('');
  fb.appendChild(nums);
  buildSessionExercises();
}
$('rootSelect').onchange=e=>{ rootPc=Number(e.target.value); renderFretboard(); };
$('scaleSelect').onchange=e=>{ scaleId=e.target.value; renderFretboard(); };
$('tempoRange').oninput=e=>{ $('tempoVal').textContent=e.target.value; };
$('playScaleBtn').onclick=()=>{
  const scale=scaleById(scaleId);
  const midis=scaleMidis(rootPc,scale);
  const labels=scale.swaras.concat(['Ṡa'], [...scale.swaras].reverse());
  const disp=$('sequenceDisplay'); disp.innerHTML='';
  const chips=labels.map(l=>{ const c=document.createElement('span');
    c.className='seq-chip'; c.textContent=l; disp.appendChild(c); return c; });
  playSequence(midis,{onStep:i=>{ chips.forEach((c,j)=>c.classList.toggle('active',j===i)); }});
};

/* ---------- modules ---------- */
const progressKey='carnatic-guitar-progress';
const progress=JSON.parse(localStorage.getItem(progressKey)||'{}');
MODULES.forEach((mod,i)=>{
  const div=document.createElement('div'); div.className='module';
  const levelClass=mod.level.toLowerCase();
  div.innerHTML=`
    <div class="module-head">
      <input type="checkbox" ${progress[i]?'checked':''} aria-label="Mark module complete">
      <div style="flex:1"><h3>${mod.title}</h3>
      <ul>${mod.points.map(p=>`<li>${p}</li>`).join('')}</ul>
      ${mod.play?`<div class="play-row"><button class="btn">${mod.play.label}</button></div>`:''}
      </div>
      <span class="level-tag ${levelClass}">${mod.level}</span>
    </div>`;
  div.querySelector('input').onchange=e=>{
    progress[i]=e.target.checked;
    localStorage.setItem(progressKey,JSON.stringify(progress));
  };
  const btn=div.querySelector('.play-row button');
  if(btn) btn.onclick=()=>{
    const midis=mod.play.notes ?? scaleMidis(mod.play.root, scaleById(mod.play.scale));
    playSequence(midis);
  };
  $('moduleList').appendChild(div);
});

/* ---------- ragas ---------- */
RAGAS.forEach(r=>{
  const div=document.createElement('div'); div.className='raga-card';
  div.innerHTML=`<h3>${r.name}</h3><div>${r.aka}</div>
    <p class="swaras">${r.swaras}</p><p>${r.text}</p>`;
  $('ragaGrid').appendChild(div);
});

/* ---------- tunes ---------- */
const DEGREE_SEMITONES={1:0,2:2,3:4,4:5,5:7,6:9,7:11,8:12,9:14,10:16,11:17,12:19};
const DEGREE_SWARA={1:'Sa',2:'Ri',3:'Ga',4:'Ma',5:'Pa',6:'Dha',7:'Ni',8:'Ṡa',9:'Ṙi',10:'Ġa',11:'Ṁa',12:'Ṗa'};
function tuneMidis(tune){
  let start=57+((rootPc-9+12)%12); if(start>62) start-=12;
  return tune.degrees.map(d=>d===0?null:start+DEGREE_SEMITONES[d]);
}
TUNES.forEach(tune=>{
  const div=document.createElement('div'); div.className='tune';
  const notation=tune.degrees.map(d=>d===0?'·':DEGREE_SWARA[d]).join(' ');
  div.innerHTML=`<h3>${tune.title}</h3><div>${tune.note}</div>
    <p class="notation">${notation}</p>
    <button class="btn primary">▶ Play in Sa = <span class="tune-sa">${NOTE_NAMES[rootPc]}</span></button>`;
  div.querySelector('button').onclick=()=>playSequence(tuneMidis(tune));
  $('tuneList').appendChild(div);
});

/* ---------- varisai + metronome ---------- */
VARISAI.forEach((v,i)=>{
  const div=document.createElement('div'); div.className='varisai';
  div.innerHTML=`<span><strong>${i+1}.</strong> ${v}</span><button class="btn">▶</button>`;
  div.querySelector('button').onclick=()=>{
    const scale=scaleById(scaleId);
    playSequence(scaleMidis(rootPc,scale));
  };
  $('varisaiList').appendChild(div);
});
let metroTimer=null, metroBeat=0;
function renderTala(){
  const beats=Number($('talaSelect').value);
  $('talaDots').innerHTML=Array.from({length:beats},(_,i)=>
    `<div class="tala-dot${i===0?' samam':''}"></div>`).join('');
}
$('talaSelect').onchange=renderTala; renderTala();
$('metroBtn').onclick=()=>{
  if(metroTimer){ clearInterval(metroTimer); metroTimer=null;
    $('metroBtn').textContent='▶ Start'; renderTala(); return; }
  const beats=Number($('talaSelect').value);
  metroBeat=0; $('metroBtn').textContent='⏹ Stop';
  const tick=()=>{
    const dots=[...$('talaDots').children];
    dots.forEach((d,i)=>d.classList.toggle('on',i===metroBeat));
    pluck(metroBeat===0?88:76,0,0.18);
    metroBeat=(metroBeat+1)%beats;
  };
  tick();
  metroTimer=setInterval(tick, 60000/Number($('tempoRange').value));
};

/* ---------- session tracker: listen to real guitar, score, save ---------- */
const historyKey='carnatic-guitar-sessions';
let session=null; // {exercise, targets:[{midi,label}], index, correct, attempts, startedAt, lastNote, stableCount, cooldownUntil}
function buildSessionExercises(){
  const sel=$('sessionExercise'); const prev=sel.value;
  sel.innerHTML='';
  const scale=scaleById(scaleId);
  const opts=[
    { id:'scale', label:`${scale.name} arohana–avarohana (Sa=${NOTE_NAMES[rootPc]})` },
    ...VARISAI.map((v,i)=>({ id:'varisai-'+i, label:`Sarali varisai ${i+1} in ${scale.name}` })),
    ...TUNES.map((t,i)=>({ id:'tune-'+i, label:`Tune: ${t.title} (Sa=${NOTE_NAMES[rootPc]})` })),
    { id:'free', label:'Free playing — just log every note I play' },
  ];
  opts.forEach(o=>{ const el=document.createElement('option');
    el.value=o.id; el.textContent=o.label; sel.appendChild(el); });
  if([...sel.options].some(o=>o.value===prev)) sel.value=prev;
  document.querySelectorAll('.tune-sa').forEach(el=>el.textContent=NOTE_NAMES[rootPc]);
}
function exerciseTargets(id){
  const scale=scaleById(scaleId);
  if(id==='free') return [];
  if(id.startsWith('tune-')){
    const tune=TUNES[Number(id.slice(5))];
    return tuneMidis(tune).map((m,i)=>m===null?null:{midi:m,label:DEGREE_SWARA[tune.degrees[i]]})
      .filter(Boolean);
  }
  const midis=scaleMidis(rootPc,scale);
  const labels=scale.swaras.concat(['Ṡa'],[...scale.swaras].reverse());
  return midis.map((m,i)=>({midi:m,label:labels[i]}));
}
function renderSession(){
  const disp=$('sessionSequence'); disp.innerHTML='';
  if(!session) return;
  session.targets.forEach((t,i)=>{
    const c=document.createElement('span');
    c.className='seq-chip'+(i<session.index?' done':i===session.index?' expected':'');
    c.textContent=`${t.label} · ${NOTE_NAMES[((t.midi%12)+12)%12]}`;
    disp.appendChild(c);
  });
  if(session.freeNotes?.length){
    session.freeNotes.slice(-24).forEach(n=>{
      const c=document.createElement('span'); c.className='seq-chip done';
      c.textContent=n; disp.appendChild(c);
    });
  }
  const acc=session.attempts?Math.round(100*session.correct/session.attempts):100;
  $('sessionStats').innerHTML=`
    <div class="stat-box"><b>${session.index}/${session.targets.length||'∞'}</b>notes done</div>
    <div class="stat-box"><b>${session.correct}</b>correct</div>
    <div class="stat-box"><b>${session.attempts-session.correct}</b>misses</div>
    <div class="stat-box"><b>${acc}%</b>accuracy</div>`;
}
function saveSession(finished){
  if(!session || session.attempts===0) return;
  const history=JSON.parse(localStorage.getItem(historyKey)||'[]');
  history.unshift({
    date:new Date().toISOString(),
    exercise:session.label,
    correct:session.correct, attempts:session.attempts,
    accuracy:Math.round(100*session.correct/session.attempts),
    completed:finished,
    seconds:Math.round((Date.now()-session.startedAt)/1000),
  });
  localStorage.setItem(historyKey,JSON.stringify(history.slice(0,60)));
  renderHistory();
}
function renderHistory(){
  const history=JSON.parse(localStorage.getItem(historyKey)||'[]');
  const box=$('sessionHistory');
  if(!history.length){ box.innerHTML='<p>No saved sessions yet — your first listening session will appear here.</p>'; return; }
  const totalMin=Math.round(history.reduce((a,h)=>a+h.seconds,0)/60);
  const avg=Math.round(history.reduce((a,h)=>a+h.accuracy,0)/history.length);
  box.innerHTML=`<p><strong>${history.length}</strong> sessions · <strong>${totalMin}</strong> minutes practiced ·
    average accuracy <strong>${avg}%</strong></p>`+
    history.slice(0,12).map(h=>`
      <div class="history-row">
        <span>${new Date(h.date).toLocaleString()} — ${h.exercise}${h.completed?' ✓ completed':''}</span>
        <strong>${h.accuracy}%</strong>
        <span>${h.correct}/${h.attempts} notes · ${Math.max(1,Math.round(h.seconds/60))} min</span>
        <span></span>
        <div class="history-bar"><i style="width:${h.accuracy}%"></i></div>
      </div>`).join('');
}
$('clearHistoryBtn').onclick=()=>{ localStorage.removeItem(historyKey); renderHistory(); };
$('sessionResetBtn').onclick=()=>{
  if(session){ session.index=0; session.correct=0; session.attempts=0;
    session.freeNotes=[]; session.startedAt=Date.now(); renderSession(); }
};
let sessionOn=false;
$('sessionBtn').onclick=async()=>{
  if(sessionOn){
    stopMic(); sessionOn=false;
    $('sessionBtn').textContent='🎙 Start listening session';
    saveSession(session && session.index>=session.targets.length && session.targets.length>0);
    $('sessionStatus').textContent='Session saved to this browser. Start again whenever you practice.';
    session=null; return;
  }
  const id=$('sessionExercise').value;
  const label=$('sessionExercise').selectedOptions[0].textContent;
  session={ id, label, targets:exerciseTargets(id), index:0, correct:0, attempts:0,
    startedAt:Date.now(), lastMidi:null, stable:0, cooldownUntil:0, freeNotes:[] };
  const ok=await startMic(f=>{
    if(!session || !f) return;
    const mf=freqToMidiFloat(f), m=Math.round(mf);
    if(Math.abs(mf-m)>0.45) return; // too far from a real note
    if(m===session.lastMidi) session.stable++; else { session.lastMidi=m; session.stable=1; }
    if(session.stable<4 || Date.now()<session.cooldownUntil) return;
    session.cooldownUntil=Date.now()+650; session.stable=0;
    const heard=`${NOTE_NAMES[((m%12)+12)%12]}${Math.floor(m/12)-1}`;
    if(session.id==='free'){
      session.freeNotes.push(`${heard} (${swaraFor(((m%12)+12)%12)})`);
      session.attempts++; session.correct++;
      $('sessionStatus').textContent=`Heard ${heard} — ${swaraFor(((m%12)+12)%12)} in Sa=${NOTE_NAMES[rootPc]}. Keep playing!`;
      renderSession(); return;
    }
    const target=session.targets[session.index];
    if(!target) return;
    session.attempts++;
    if(m===target.midi || ((m-target.midi)%12===0)){
      session.correct++; session.index++;
      $('sessionStatus').textContent = session.index>=session.targets.length
        ? '🎉 Exercise complete! Stop the session to save it, or reset to play again.'
        : `✓ ${target.label} correct. Next: ${session.targets[session.index].label} (${NOTE_NAMES[((session.targets[session.index].midi%12)+12)%12]})`;
      if(session.index>=session.targets.length){ saveSession(true); session.attempts=0; session.correct=0; }
    } else {
      $('sessionStatus').textContent=`Heard ${heard} — expected ${target.label} (${NOTE_NAMES[((target.midi%12)+12)%12]}). Try again.`;
    }
    renderSession();
  });
  if(!ok){ $('sessionStatus').textContent='Microphone permission denied or unavailable — allow mic access to use the tracker.';
    session=null; return; }
  sessionOn=true;
  $('sessionBtn').textContent='⏹ Stop & save session';
  $('sessionStatus').textContent=session.targets.length
    ? `Listening… play ${session.targets[0].label} (${NOTE_NAMES[((session.targets[0].midi%12)+12)%12]}) on your guitar.`
    : 'Listening… play anything; every note will be logged with its swara.';
  renderSession();
};

renderFretboard();
renderHistory();
