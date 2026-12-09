const scenes = [
  {tag:'THE APPROACH',prompt:'The music changes. One of you has stepped closer.',sub:'How do you keep the moment going?',cards:[
    {kind:'GENTLE',title:'Ask the room',text:'“Still feeling this?” You invite a clear answer.',chem:12,comfort:18},
    {kind:'BOLD',title:'Close the gap',text:'Move closer and hold their gaze for a beat.',chem:16,comfort:-4},
    {kind:'PLAYFUL',title:'Offer a dare',text:'A harmless dare gives tension somewhere to go.',chem:10,comfort:8},
  ]},
  {tag:'THE TENSION',prompt:'Your hands nearly touch across the table.',sub:'Pick the move that feels most honest.',cards:[
    {kind:'TENDER',title:'Name the feeling',text:'Say what you like about this moment.',chem:12,comfort:14},
    {kind:'SPICY',title:'A slow reach',text:'Let your hand meet theirs without assuming more.',chem:16,comfort:4},
    {kind:'PRIVATE',title:'Whisper a question',text:'Invite a fantasy, secret, or boundary.',chem:13,comfort:10},
  ]},
  {tag:'THE KISS',prompt:'There is a question hanging in the air.',sub:'Do not guess. Make asking part of the attraction.',cards:[
    {kind:'DIRECT',title:'“Can I kiss you?”',text:'Simple, unmistakable, and already seductive.',chem:14,comfort:18},
    {kind:'IMMERSIVE',title:'Lean in slowly',text:'Leave enough space to stop or say yes with a nod.',chem:13,comfort:8},
    {kind:'CURIOUS',title:'Offer two options',text:'“A kiss, or another drink?” Give an easy choice.',chem:11,comfort:20},
  ]},
  {tag:'THE ESCALATION',prompt:'The night could stay warm or become electric.',sub:'Each of you gets to shape what comes next.',cards:[
    {kind:'INTIMATE',title:'Trade a secret',text:'Share one true detail you rarely admit.',chem:12,comfort:16},
    {kind:'ROMANTIC',title:'Plan the next move',text:'Ask what they want tonight, and listen fully.',chem:15,comfort:14},
    {kind:'DARING',title:'Try a table-side dare',text:'Choose a playful dare neither of you can regret.',chem:18,comfort:-2},
  ]},
  {tag:'THE FINAL MOVE',prompt:'The evening is yours. What stays with you?',sub:'Make the ending memorable for the right reasons.',cards:[
    {kind:'SOFT EXIT',title:'End on a high note',text:'One last kiss, then leave wanting more.',chem:10,comfort:12},
    {kind:'DEEPEN',title:'Make room for desire',text:'Ask exactly what they are hoping for next.',chem:16,comfort:8},
    {kind:'PASS',title:'Call it a perfect pause',text:'Consent remains complete even after a good night.',chem:4,comfort:24},
  ]}
];

let round=0, chemistry=40, comfort=70, passes=0;
let sound=true;
const $=id=>document.getElementById(id);

function show(id){ document.queryAll = null; document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); }

function initDots(){ $('roundDots').innerHTML=scenes.map((_,i)=>`<i class="${i<round?'done':i===round?'current':''}"></i>`).join(''); }
function updateMeters(){ $('chemText').textContent=Math.max(0,Math.min(100,chemistry)); $('comfortText').textContent=Math.max(0,Math.min(100,comfort)); $('chemBar').style.width=Math.max(0,Math.min(100,chemistry))+'%'; $('comfortBar').style.width=Math.max(0,Math.min(100,comfort))+'%'; }
function chirp(freq=420){ if(!sound)return; try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator();const g=ctx.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.035,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.12);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.12);}catch(e){} }

function render(){
  const s=scenes[round]; $('roundLabel').textContent=`Round ${round+1} / ${scenes.length}`;
  initDots(); $('sceneTag').textContent=s.tag; $('prompt').textContent=s.prompt; $('subprompt').textContent=s.sub;
  $('cards').innerHTML=s.cards.map((c,i)=>`<button class="card ${c.kind==='PASS'?'pass':''}" data-index="0${i+1}"><span class="card-kind">${c.kind}</span><h3>${c.title}</h3><p>${c.text}</p></button>`).join('')+
    `<button class="card pass" data-index="PASS"><span class="card-kind">PAUSE</span><h3>Pass the move</h3><p>Reset the pace and check in before continuing.</p></button>`;
  updateMeters();
  document.querySelectorAll('.card').forEach((el,i)=>el.onclick=()=>choose(i));
}

function choose(i){
  const s=scenes[round];
  if(i>=s.cards.length){ chemistry=Math.min(100,chemistry+3); comfort=Math.min(100,comfort+16); passes++; }
  else { const c=s.cards[i]; chemistry=Math.min(100,chemistry+c.chem); comfort=Math.max(0,Math.min(100,comfort+c.comfort)); }
  chirp(380+round*55); updateMeters();
  round++;
  if(round>=scenes.length) setTimeout(finish,350); else setTimeout(render,180);
}

function finish(){
  const finalScore=Math.round(chemistry*.62+comfort*.38);
  let title='A slow burn.',text='You made room for curiosity without rushing the moment.';
  if(comfort<55){ title='The brakes came on.'; text='The chemistry was real, but comfort matters more than momentum.'; }
  else if(finalScore>=82){ title='A night to remember.'; text='You balanced daring with care—and let consent make the spark stronger.'; }
  else if(passes>=3){ title='Perfectly unhurried.'; text='You chose presence over pressure. Sometimes the pause is the sweetest move.'; }
  $('score').textContent=finalScore; $('score').parentElement.parentElement.style.background=`conic-gradient(var(--rose) ${finalScore}%, #ded4cd 0)`;
  $('resultTitle').textContent=title; $('resultText').textContent=text; $('finalComfort').textContent=comfort+'%'; $('moveCount').textContent=scenes.length-passes; $('passCount').textContent=passes;
  show('result');
}

$('startBtn').onclick=()=>{chirp(); show('game'); round=0;chemistry=40;comfort=70;passes=0;render();};
$('againBtn').onclick=()=>{chirp(); show('intro');};
$('quitBtn').onclick=()=>show('intro');
$('soundBtn').onclick=()=>{sound=!sound;$('soundIcon').textContent=sound?'♪':'×';if(sound)chirp();};
