/* GI Education – game engines (ported from the original 75-day app) */
function hpush(o){try{history.pushState(o,'')}catch(e){}}
const SS=(typeof window.speechSynthesis!=='undefined')?window.speechSynthesis:null;
let lastSay=null,sayId=0;
function say(t,lang,cb){t=String(t);lastSay=[t,lang];const id=++sayId;let done=false;
 const fin=()=>{if(done||id!==sayId)return;done=true;if(cb)cb()};
 const est=1200+t.length*110;
 if(!SS||window.GI_MUTE||typeof SpeechSynthesisUtterance==='undefined'){if(cb)setTimeout(fin,est);return}
 try{SS.cancel();const u=new SpeechSynthesisUtterance(t);const L=lang||(/[ఀ-౿]/.test(t)?'te-IN':'en-IN');u.lang=L;u.rate=.85;
  const v=SS.getVoices().find(v=>v.lang&&v.lang.replace('_','-').startsWith(L.slice(0,2)));if(v)u.voice=v;
  u.onend=()=>setTimeout(fin,500);u.onerror=()=>setTimeout(fin,est);
  setTimeout(()=>{try{SS.speak(u)}catch(e){}},60);if(cb)setTimeout(fin,est+4000);
 }catch(e){if(cb)setTimeout(fin,est)}}
function repeatSay(){if(lastSay)say(lastSay[0],lastSay[1])}
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuf(a).slice(0,n);
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const uniq=a=>[...new Set(a)];
function opts3(ans,pool,n=3){return shuf([ans,...pick(uniq(pool).filter(x=>x!==ans),n-1)])}
const isTe=t=>/[ఀ-౿]/.test(t);
const good=t=>isTe(t)?'. శభాష్!':'. Very good!';


let gb,curGame=null;
function openG(t){const o=document.getElementById('ov');o.style.display='block';document.getElementById('gt').textContent=t;gb=document.getElementById('gb');gb.innerHTML='';o.scrollTop=0;hpush({g:1})}
function closeG(){sayId++;try{SS&&SS.cancel()}catch(e){}document.getElementById('ov').style.display='none'}
function replay(){curGame&&curGame()}
function run(fn){curGame=fn;fn()}
function finish(sc,n){gb.innerHTML=`<div class="big">🏆</div><div class="done">శభాష్! Well done!</div><div class="prompt">⭐ ${sc} / ${n}</div><button class="btn" style="background:#2fae4f;color:#fff" onclick="replay()">🔁 మళ్ళీ ఆడండి</button> <button class="btn back" onclick="closeG()">⬅ వెనుకకు</button>`;say('Well done! శభాష్','en-IN')}
function mcq(title,qs,o={}){run(()=>{openG(title);let i=0,sc=0,locked=false;const Q=o.noshuf?qs():shuf(qs());
 function show(){if(i>=Q.length)return finish(sc,Q.length);const q=Q[i];locked=false;
  gb.innerHTML=`<div class="score">⭐ ${sc} / ${Q.length}</div><div class="prog"><div style="width:${i/Q.length*100}%"></div></div><div class="prompt">${q.p}</div>${q.html||''}${q.big?`<div class="big">${q.big}</div>`:''}<div class="opts ${o.floor?'floor':''}" ${q.small?'style="font-size:18px"':''}>${q.o.map((x,k)=>`<button class="opt" data-k="${k}" ${q.small?'style="font-size:20px"':''}>${x}</button>`).join('')}</div>`;
  if(q.say)setTimeout(()=>{if(!locked)say(q.say)},250);
  gb.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(locked)return;const v=q.o[b.dataset.k];
   if(v===q.a){locked=true;b.classList.add('ok');sc++;gb.querySelectorAll('.opt').forEach(x=>x.disabled=true);const ok=q.ok||String(q.a);say(ok+good(ok),q.okl,()=>{i++;show()})}
   else{b.classList.add('no');say(q.no||'Try again','en-IN');setTimeout(()=>b.classList.remove('no'),500)}})}
 show()})}
function flash(title,items){run(()=>{openG(title);let i=0;function s(){const it=items[i];gb.innerHTML=`<div class="score">${i+1} / ${items.length}</div><div class="flash"><div class="big">${it.e}</div><div class="w">${it.w}</div>${it.sub?`<div style="font-size:20px;margin-top:6px">${it.sub}</div>`:''}<br><button class="btn" style="background:#ffd84d" id="fs">🔊 విందాం</button></div><br><button class="btn back" onclick="flN(-1)">⬅</button> <button class="btn" style="background:#2fae4f;color:#fff" onclick="flN(1)">తరువాత ➡</button>`;document.getElementById('fs').onclick=()=>say(it.s||it.w);say(it.s||it.w)}window.flN=d=>{i=(i+d+items.length)%items.length;s()};s()})}
function memory(title,pairs){run(()=>{openG(title);const cards=shuf(pairs.flatMap((p,k)=>[{t:p[0],s:p[2]||p[0],k},{t:p[1],s:p[2]||p[0],k}]));let open=[],done=0,moves=0;
 gb.innerHTML=`<div class="prompt">జతలను కనుగొనండి – Find the pairs</div><div class="score" id="mv">Moves: 0</div><div class="mem">${cards.map((c,i)=>`<button class="mc" data-i="${i}">❓</button>`).join('')}</div>`;
 gb.querySelectorAll('.mc').forEach(b=>b.onclick=()=>{const c=cards[b.dataset.i];if(b.classList.contains('op')||b.classList.contains('dn')||open.length==2)return;b.classList.add('op');b.innerHTML=c.t;say(c.s);open.push([b,c]);
  if(open.length==2){moves++;document.getElementById('mv').textContent='Moves: '+moves;const [x,y]=open;
   if(x[1].k==y[1].k){setTimeout(()=>{x[0].className='mc dn';y[0].className='mc dn';open=[];done++;if(done==pairs.length)say('All pairs found. Very good!','en-IN',()=>finish(pairs.length,pairs.length))},500)}
   else setTimeout(()=>{x[0].className='mc';y[0].className='mc';x[0].textContent=y[0].textContent='❓';open=[]},1100)}})})}
function build(title,words,prompt){run(()=>{openG(title);let i=0,sc=0;const list=shuf(words).slice(0,8);
 function s(){if(i>=list.length)return finish(sc,list.length);const w=list[i];const parts=w.parts||w.w.split('');let pos=0;
  const extra=pick((w.extra||'ABCDEFGHIKLMNOPRSTUVWY'.split('')).filter(x=>!parts.includes(x)),2);const tiles=shuf([...parts,...extra]);
  gb.innerHTML=`<div class="score">⭐ ${sc} / ${list.length}</div><div class="prompt">${prompt||'అక్షర కార్డులతో పదం కట్టండి – Build the word'}</div><div class="big">${w.e}</div><div class="slots">${parts.map((c,k)=>`<div class="slot" id="s${k}"></div>`).join('')}</div><div class="tiles">${tiles.map(t=>`<button class="tile" data-t="${t}">${t}</button>`).join('')}</div>`;say(w.s||w.w);
  gb.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{if(pos>=parts.length)return;if(b.dataset.t==parts[pos]){document.getElementById('s'+pos).textContent=parts[pos];b.style.visibility='hidden';pos++;
   if(pos==parts.length){sc++;setTimeout(()=>say((w.done||w.w)+good(w.w),null,()=>{i++;s()}),200)}else say(b.dataset.t.length==1&&!isTe(b.dataset.t)?b.dataset.t:b.dataset.t)}
   else{b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'}],{duration:150,iterations:2})}})}s()})}
function sortG(title,baskets,items,prompt){run(()=>{openG(title);let i=0,sc=0;const list=shuf(items).slice(0,12);
 function s(){if(i>=list.length)return finish(sc,list.length);const it=list[i];let busy=false;
  gb.innerHTML=`<div class="score">⭐ ${sc} / ${list.length}</div><div class="prog"><div style="width:${i/list.length*100}%"></div></div><div class="prompt">${prompt||'సరైన బుట్టలో వేయండి'}</div><div class="big">${it.e}</div><div style="font-size:24px;font-weight:700">${it.w||''}</div><div class="baskets">${baskets.map(b=>`<button class="bk" data-b="${b}"><small></small>🧺<br>${b}</button>`).join('')}</div>`;if(it.s)say(it.s);
  gb.querySelectorAll('.bk').forEach(b=>b.onclick=()=>{if(busy)return;if(b.dataset.b==it.b){busy=true;b.querySelector('small').innerHTML=it.e.length<6?it.e:'✔';sc++;say((it.ok||it.b)+good(it.ok||it.b),null,()=>{i++;s()})}else{b.animate([{transform:'rotate(-6deg)'},{transform:'rotate(6deg)'}],{duration:120,iterations:2});say('Try again','en-IN')}})}s()})}
function orderG(title,gen,prompt,R=6){run(()=>{openG(title);let i=0,sc=0;
 function s(){if(i>=R)return finish(sc,R);const g=gen();let step=0;
  gb.innerHTML=`<div class="score">⭐ ${sc} / ${R}</div><div class="prompt">${prompt}</div><div class="slots" id="ans"></div><div class="tiles">${shuf(g.items.map((x,k)=>k)).map(k=>`<button class="tile" data-k="${k}" style="height:auto;min-height:58px;padding:4px 8px">${g.items[k].h}</button>`).join('')}</div>`;say(g.say||'');
  gb.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(k===g.order[step]){b.style.visibility='hidden';const d=document.createElement('div');d.className='slot';d.style.width='auto';d.style.minWidth='50px';d.style.padding='0 4px';d.innerHTML=g.items[k].h;document.getElementById('ans').appendChild(d);step++;
   if(step==g.order.length){sc++;say((g.done||'')+'. Very good!','en-IN',()=>{i++;s()})}else if(g.items[k].s)say(g.items[k].s)}else b.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'}],{duration:150,iterations:2})})}s()})}
function trace(title,chars){run(()=>{openG(title);let i=0;function s(){const ch=chars[i];const tel=isTe(ch);gb.innerHTML=`<div class="prompt">చుక్కల ఆకారం మీద వేలితో రాయండి ✍️ (${i+1}/${chars.length})</div><canvas id="cv" width="340" height="300"></canvas><br><br><button class="btn back" onclick="tr(-1)">⬅</button> <button class="btn" style="background:#ffd84d" onclick="tr(0)">🧽 తుడుపు</button> <button class="btn" style="background:#2fae4f;color:#fff" onclick="tr(1)">తరువాత ➡</button>`;
 const c=document.getElementById('cv'),x=c.getContext('2d');const fs=Math.min(tel?170:210,Math.floor(300/Math.max(1,ch.length*(tel?.55:.62))));x.font=`${fs}px "Noto Sans Telugu",Arial`;x.textAlign='center';x.textBaseline='middle';x.setLineDash([8,8]);x.strokeStyle='#b0b0d0';x.lineWidth=3;x.strokeText(ch,170,160);x.fillStyle='#f1f1fb';x.fillText(ch,170,160);x.setLineDash([]);x.strokeStyle='#e8590c';x.lineWidth=12;x.lineCap='round';x.lineJoin='round';
 let d=false;const P=e=>{const r=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return[(t.clientX-r.left)*340/r.width,(t.clientY-r.top)*300/r.height]};const st=e=>{d=true;const[a,b]=P(e);x.beginPath();x.moveTo(a,b);e.preventDefault()},mv=e=>{if(!d)return;const[a,b]=P(e);x.lineTo(a,b);x.stroke();e.preventDefault()},en=()=>d=false;
 c.onmousedown=st;c.onmousemove=mv;c.onmouseup=c.onmouseleave=en;c.addEventListener('touchstart',st,{passive:false});c.addEventListener('touchmove',mv,{passive:false});c.addEventListener('touchend',en);say(/^\d+$/.test(ch)?NUMW[+ch]||ch:ch)}
 window.tr=d=>{if(d)i=(i+d+chars.length)%chars.length;s()};s()})}

/* ===== word banks ===== */
const EN={A:['Ant','🐜'],B:['Bag','👜'],C:['Cap','🧢'],D:['Dog','🐕'],E:['Egg','🥚'],F:['Fox','🦊'],G:['Goat','🐐'],H:['House','🏠'],I:['Ice','🧊'],J:['Jug','🫖'],K:['Key','🔑'],L:['Lion','🦁'],M:['Mug','☕'],N:['Nest','🐣'],O:['Owl','🦉'],P:['Pot','🪴'],Q:['Queen','👸'],R:['Rat','🐀'],S:['Sun','☀️'],T:['Teeth','🦷'],U:['Uniform','👔'],V:['Van','🚐'],W:['Well','🪣'],X:['X-ray','🩻'],Y:['Yarn','🧶'],Z:['Zoo','🦒']};
const EN2={A:['Apple','🍎'],B:['Banana','🍌'],C:['Carrot','🥕'],D:['Duck','🦆'],E:['Eagle','🦅'],F:['Fan','🌀'],G:['Gate','🚧'],H:['Honey','🍯'],I:['Ink','🖋️'],J:['Jeep','🚙'],K:['Kite','🪁'],L:['Lock','🔒'],M:['Monkey','🐒'],N:['Net','🥅'],O:['Orange','🍊'],P:['Pencil','✏️'],Q:['Quill','🪶'],R:['Rabbit','🐇'],S:['Soap','🧼'],T:['Tomato','🍅'],U:['Umbrella','☂️'],V:['Vase','🏺'],W:['Window','🪟'],X:['Xylophone','🎹'],Y:['Yoga','🧘'],Z:['Zebra','🦓']};
const NUMW=['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE','THIRTEEN','FOURTEEN','FIFTEEN','SIXTEEN','SEVENTEEN','EIGHTEEN','NINETEEN','TWENTY'];
const NUMPIC=['','☀️','🐦','⚽','⭐','🍎','🌸','🍃','🪙','⚽','🖊️','⭐','🌸','⭐','⚽','📘','🥤','🌳','⚽','🍃','⭐'];
const NUMOBJ=['','Sun','Birds','Balls','Stars','Apples','Flowers','Leaves','Coins','Balls','Pens','Stars','Flowers','Stars','Balls','Books','Cups','Trees','Balls','Leaves','Stars'];
const TNUM=['సున్నా','ఒకటి','రెండు','మూడు','నాలుగు','ఐదు','ఆరు','ఏడు','ఎనిమిది','తొమ్మిది','పది'];
const cb=c=>`<span class="cbox" style="background:${c}"></span>`;
const VOC={eye:['👁️','My eye.'],ear:['👂','My ear.'],lip:['👄','My lip.'],nose:['👃','My nose.'],head:['🙂','My head.'],hand:['✋','My hand.'],leg:['🦵','My leg.'],mother:['👩','My mother.'],father:['👨','My father.'],baby:['👶','Baby is cute.'],run:['🏃','I run.'],sit:['🪑','I sit.'],clap:['👏','I clap.'],eat:['🍽️','I eat.'],red:[cb('#e03131'),'Red ball.'],blue:[cb('#1c7ed6'),'Blue bag.'],pink:[cb('#f783ac'),'Pink flower.'],grey:[cb('#868e96'),'Grey cat.'],pen:['🖊️','My pen.'],bag:['🎒','My bag.'],book:['📖','Book is big.'],bell:['🔔','Bell rings.'],ball:['⚽','Red ball.'],doll:['🪆','My doll.'],kite:['🪁','Fly kite.'],car:['🚗','Car go.']};
const teE=w=>TE[w]||'📝';
const fl=w=>[...w][0];

/* ===== English games ===== */
function enLetterGames(items,pool){const L=items.map(x=>x[0]);const all=pool.map(x=>x[0]);const P=all.length>=3?all:Object.keys(EN);
 const g=[];
 g.push(['📖','Word Reading cards','Listen & read',()=>flash('Word Reading 📖',items.map(([l,w,e])=>({e,w,sub:`${l} ${l.toLowerCase()} — ${l} for ${w}`,s:`${l}. ${l} for ${w}. ${w}`})))]);
 g.push(['🔤','Picture → Letter','Starting letter',()=>mcq('Picture → Letter',()=>[...items,...items].map(([l,w,e])=>({p:'ఈ బొమ్మ ఏ అక్షరంతో మొదలవుతుంది? Which letter?',big:e,say:w,o:opts3(l,P),a:l,ok:`${w}. ${l} for ${w}`})).slice(0,10))]);
 g.push(['🖼️','Picture → Word','Mountain',()=>mcq('Picture → Word',()=>[...items,...items].map(([l,w,e])=>({p:'బొమ్మను చూసి సరైన పదం ఎంచుకోండి',big:e,o:opts3(w,pool.map(x=>x[1])),a:w,ok:w})).slice(0,10))]);
 g.push(['🔎','Word → Picture','Mountain',()=>mcq('Word → Picture',()=>[...items,...items].map(([l,w,e])=>({p:`<span style="font-size:42px;color:#d6336c">${w}</span><br>ఈ పదానికి సరైన బొమ్మ?`,say:w,o:opts3(e,pool.map(x=>x[2])),a:e,ok:w})).slice(0,10))]);
 g.push(['📄','Find the word in text','Sky',()=>mcq('Find the word in text',()=>items.flatMap(([l,w,e])=>{const sn=`I see a ${w.toLowerCase()}.`;return[{p:'వాక్యంలో ఉన్న పదం ఏది?',html:`<div class="flash"><div style="font-size:28px">${sn}</div></div>`,say:sn,o:opts3(w,pool.map(x=>x[1])),a:w,ok:w}]}).concat(items.map(([l,w])=>({p:`"${w}" లో మొదటి అక్షరం ఏది?`,say:w,o:opts3(l,P),a:l,ok:`${l} for ${w}`}))))]);
 g.push(['🧺','Letter Basket','Bring the letter named',()=>mcq('Letter Basket 🧺',()=>[...L,...L,...L].slice(0,10).map(l=>({p:'🧺 టీచర్ చెప్పిన అక్షరాన్ని తీసుకురండి (🔊)',say:`Bring the letter ${l}`,o:shuf([l,...pick(P.filter(x=>x!==l),3)]),a:l,ok:`${l}`})))]);
 g.push(['🦘','Letter Jump','Jump to the called letter',()=>mcq('Letter Jump Challenge 🦘',()=>[...L,...L].slice(0,9).map(l=>({p:'🦘 పిలిచిన అక్షరంపైకి దూకండి!',say:`Jump to ${l}`,o:shuf([l,...pick(Object.keys(EN).filter(x=>x!==l),5)]),a:l,ok:`${l}. ${l} for ${EN[l]?EN[l][0]:''}`})),{floor:1})]);
 g.push(['🧱','Build & Win','Build the word',()=>build('Build & Win 🧱',items.map(([l,w,e])=>({w,e,parts:w.replace('-','').toUpperCase().split(''),s:w,done:`${l} for ${w}. ${w}`})))]);
 if(L.length>=2)g.push(['🗑️','Sort into Baskets','Picture → letter basket',()=>sortG('Sort into Baskets 🧺',L.slice(0,6),items.filter(x=>L.slice(0,6).includes(x[0])).flatMap(([l,w,e])=>[{b:l,e,w,s:w,ok:`${l} for ${w}`}].concat(EN[l]&&EN[l][0]!==w?[{b:l,e:EN[l][1],w:EN[l][0],s:EN[l][0],ok:`${l} for ${EN[l][0]}`}]:[]).concat(EN2[l]&&EN2[l][0]!==w?[{b:l,e:EN2[l][1],w:EN2[l][0],s:EN2[l][0],ok:`${l} for ${EN2[l][0]}`}]:[])),'బొమ్మను సరైన అక్షరం బుట్టలో వేయండి')]);
 g.push(['☁️','Another word','Sky: say another word',()=>mcq('Sky: Another word ☁️',()=>L.map(l=>{const alt=(items.find(x=>x[0]==l)[1]===EN[l][0]?EN2:EN)[l];return{p:`<span style="font-size:46px">${l}</span> తో మొదలయ్యే మరో పదం ఏది?`,say:`Another word with ${l}`,o:opts3(alt[1]+' '+alt[0],Object.keys(EN2).filter(x=>x!==l).map(x=>EN2[x][1]+' '+EN2[x][0])),a:alt[1]+' '+alt[0],ok:`${alt[0]}. ${l} for ${alt[0]}`,small:1}}))]);
 g.push(['✍️','Letter Tracing','Writing practice',()=>trace('Letter Writing ✍️',L.flatMap(l=>[l,l.toLowerCase()]))]);
 return g}
function enStationGames(pool){const items=pool;const L=items.map(x=>x[0]);
 return [['🎯','Picture Bingo','Picture → beginning letter',()=>mcq('Picture Bingo 🎯',()=>pick(items,10).map(([l,w,e])=>({p:'బొమ్మ ఏ అక్షరంతో మొదలవుతుంది?',big:e,say:w,o:opts3(l,L,4),a:l,ok:`${l} for ${w}`})))],
 ['🏁','Letter–Word Race','Find the pairs',()=>memory('Letter–Word Race 🏁',pick(items,6).map(([l,w,e])=>[l,`${e}<br><small>${w}</small>`,`${l} for ${w}`]))],
 ['🦘','Letter Hop','Hop to the called letter',()=>mcq('Letter Hop 🦘',()=>pick(L,9).map(l=>({p:'🦘 పిలిచిన అక్షరంపైకి దూకండి!',say:`Hop to ${l}`,o:shuf([l,...pick(L.filter(x=>x!==l),5)]),a:l,ok:l})),{floor:1})],
 ['🧱','Build & Win','Build words',()=>build('Build & Win 🧱',pick(items,8).map(([l,w,e])=>({w,e,parts:w.replace('-','').toUpperCase().split(''),s:w})))],
 ['🗑️','Basket Sort','Sort pictures',()=>{const ls=pick(L,4);sortG('Basket Sort 🧺',ls,items.filter(x=>ls.includes(x[0])).flatMap(([l,w,e])=>[{b:l,e,w,s:w,ok:`${l} for ${w}`},{b:l,e:EN2[l][1],w:EN2[l][0],s:EN2[l][0],ok:`${l} for ${EN2[l][0]}`}]),'బొమ్మను సరైన అక్షరం బుట్టలో వేయండి')}],
 ['✍️','Writing Race','Trace letters',()=>trace('Letter Writing ✍️',L)]]}
function enNumGames(nums,pool){const P=pool;const g=[];
 g.push(['📖','Spelling cards','Listen & read',()=>flash('Number Spellings 📖',nums.map(n=>({e:`<div class="objs" style="font-size:${n>10?26:36}px">${NUMPIC[n].repeat(n)}</div>`,w:NUMW[n],sub:`${n} ${NUMOBJ[n]}`,s:`${n}. ${NUMW[n].split('').join(' ')}. ${NUMW[n]}`})))]);
 g.push(['🔢','Count → Spelling','Mountain',()=>mcq('Count → Spelling',()=>[...nums,...nums,...nums].slice(0,8).map(n=>({p:'లెక్కించి సరైన spelling ఎంచుకోండి',html:`<div class="objs" style="font-size:${n>10?24:34}px">${NUMPIC[n].repeat(n)}</div>`,o:opts3(NUMW[n],P.map(x=>NUMW[x])),a:NUMW[n],ok:`${n}. ${NUMW[n]}`,small:1})))]);
 g.push(['🔤','Spelling → Number','Sky',()=>mcq('Spelling → Number',()=>[...P].slice(-10).concat(nums).map(n=>({p:`<span style="font-size:34px;color:#d6336c">${NUMW[n]}</span>`,say:NUMW[n],o:opts3(n,P),a:n,ok:`${NUMW[n]}. ${n}`})).slice(0,10))]);
 g.push(['🎧','Listen & choose','Bingo',()=>mcq('Number-Spelling Bingo 🎧',()=>pick(P,Math.min(10,P.length)).map(n=>({p:'🔊 విని సరైన spelling ఎంచుకోండి',say:`${n}`,o:opts3(NUMW[n],P.map(x=>NUMW[x]),4),a:NUMW[n],ok:NUMW[n],small:1})))]);
 g.push(['🃏','Number–Spelling pairs','Memory',()=>memory('Number ↔ Spelling 🃏',pick(P,Math.min(6,P.length)).map(n=>[String(n),`<small>${NUMW[n]}</small>`,NUMW[n]]))]);
 g.push(['🧱','Spelling Builder','Build the spelling',()=>build('Spelling Builder 🧱',nums.concat(pick(P,3)).map(n=>({w:NUMW[n],e:`<span style="font-size:70px">${n}</span>`,parts:NUMW[n].split(''),s:`${n}`,done:`${NUMW[n]}`})),'అక్షరాలతో number spelling కట్టండి')]);
 g.push(['✍️','Write the spelling','Trace',()=>trace('Spelling Writing ✍️',nums.map(n=>NUMW[n]))]);
 return g}
function enVocGames(items,pool){const g=[];const P=uniq(pool);
 g.push(['📖','Word cards','Listen & read',()=>flash('Word Reading 📖',items.map(w=>({e:VOC[w][0],w,sub:VOC[w][1],s:`${w}. ${VOC[w][1]}`})))]);
 g.push(['🖼️','Picture → Word','Stream/Mountain',()=>mcq('Picture → Word',()=>[...items,...items,...P].slice(0,10).map(w=>({p:'బొమ్మను చూసి పదం ఎంచుకోండి',big:VOC[w][0],o:opts3(w,P),a:w,ok:w})))]);
 g.push(['🔎','Word → Picture','Match',()=>mcq('Word → Picture',()=>[...items,...items,...P].slice(0,10).map(w=>({p:`<span style="font-size:42px;color:#d6336c">${w}</span>`,say:w,o:opts3(VOC[w][0],P.map(x=>VOC[x][0])),a:VOC[w][0],ok:w})))]);
 g.push(['🔤','First sound','Sky',()=>mcq('First letter / sound',()=>P.map(w=>({p:`"${w}" మొదటి అక్షరం ఏది?`,big:VOC[w][0],say:w,o:opts3(w[0],'abcdefghiklmnoprst'.split('')),a:w[0],ok:`${w[0]} for ${w}`})))]);
 g.push(['📝','Sentence Reading','Read & match',()=>mcq('Sentence Reading 📝',()=>P.map(w=>({p:'వాక్యానికి సరైన బొమ్మ ఏది?',html:`<div class="flash"><div style="font-size:30px">${VOC[w][1]}</div></div>`,say:VOC[w][1],o:opts3(VOC[w][0],P.map(x=>VOC[x][0])),a:VOC[w][0],ok:VOC[w][1]})))]);
 g.push(['🧩','Sentence Puzzle','Arrange words',()=>orderG('Sentence Puzzle 🧩',()=>{const w=pick(P,1)[0];const ws=VOC[w][1].split(' ');return{items:ws.map(x=>({h:x,s:x.replace('.','')})),order:ws.map((x,k)=>k),say:'Arrange the sentence',done:VOC[w][1]}},'పదాలను వరుసగా అమర్చి వాక్యం చేయండి')]);
 g.push(['🧱','Build the word','Spelling',()=>build('Build the word 🧱',P.map(w=>({w,e:VOC[w][0],parts:w.split(''),extra:'abcdefghiklmnoprstuy'.split(''),s:w})))]);
 g.push(['🃏','Picture–Word pairs','Memory',()=>memory('Picture ↔ Word 🃏',pick(P,Math.min(6,P.length)).map(w=>[VOC[w][0],w,w]))]);
 g.push(['✍️','Write the words','Trace',()=>trace('Word Writing ✍️',items)]);
 return g}

/* ===== Maths games ===== */
const OBJ=['🍎','🍌','✏️','🥭','⚽','🌸','🐟','🍊','⭐','🪨','🍬','🚗'];
const ob=()=>OBJ[rnd(0,OBJ.length-1)];
function nOpts(n,lo,hi,k=3){let s=new Set([n]);let t=0;while(s.size<k&&t++<99)s.add(Math.max(lo,Math.min(hi,n+rnd(-3,3))));while(s.size<k)s.add(rnd(lo,hi));return shuf([...s])}
const tn=n=>n<=10?`${n}. ${TNUM[n]}`:`${n}`;
const M={
 count:(mx)=>['🍎',`లెక్కించడం 1–${mx}`,'Picture counting',()=>mcq(`లెక్కిద్దాం 1–${mx}`,()=>Array.from({length:10},()=>{const n=rnd(1,mx),e=ob();return{p:'ఎన్ని ఉన్నాయి? లెక్కించండి 👆',html:`<div class="objs" style="font-size:${mx>10?30:42}px">${e.repeat(n)}</div>`,o:nOpts(n,1,mx),a:n,ok:tn(n)}}))],
 mixed:(mx)=>['🌈','కలిసిన బొమ్మల లెక్కింపు','Sky – no mistakes',()=>mcq('Mixed pictures ☁️',()=>Array.from({length:8},()=>{const a=OBJ[rnd(0,5)],b=OBJ[rnd(6,11)],ca=rnd(1,mx-2),cb_=rnd(1,3);return{p:`<span style="font-size:38px">${a}</span> ఎన్ని?`,html:`<div class="objs">${shuf([...Array(ca).fill(a),...Array(cb_).fill(b)]).join('')}</div>`,o:nOpts(ca,1,mx),a:ca,ok:tn(ca)}}))],
 match:(mx)=>['🔗',`సంఖ్య ↔ వస్తువులు 1–${mx}`,'Count & Match',()=>mcq(`Count & Match 1–${mx}`,()=>Array.from({length:8},()=>{const n=rnd(1,mx),e=ob();return{p:`<span style="font-size:64px;color:#d6336c">${n}</span><br>సరిపడా వస్తువులు ఉన్న కార్డు ఏది?`,say:`${n}`,o:nOpts(n,1,mx).map(v=>`<span style="font-size:${mx>10?16:22}px;letter-spacing:0">${e.repeat(v)}</span>`),a:`<span style="font-size:${mx>10?16:22}px;letter-spacing:0">${e.repeat(n)}</span>`,ok:`${n}`,small:1}}))],
 card:(mx)=>['🃏','సంఖ్య కార్డు చూపించు','Listen & tap',()=>mcq('Show the number card',()=>Array.from({length:8},()=>{const n=rnd(1,mx);return{p:'🔊 టీచర్ చెప్పిన సంఖ్య కార్డు తాకండి',say:`${n}`,o:shuf([n,...pick(Array.from({length:mx},(_,i)=>i+1).filter(x=>x!==n),3)]),a:n,ok:`${n}`}}),{floor:1})],
 write:(a,b)=>['🔢',`సంఖ్యలు రాద్దాం ${a}–${b}`,'Writing',()=>trace('సంఖ్యలు రాద్దాం ✍️',Array.from({length:b-a+1},(_,i)=>String(a+i)))],
 jarCount:()=>['🍬','జార్: తాకుతూ లెక్కిద్దాం','Stream: 0–5',jarCount],
 jar2:()=>['⚖️','ఏ జార్‌లో ఎక్కువ?','Mountain',()=>jars(2)],
 jar3:()=>['📶','ఎక్కువ → తక్కువ జార్లు','Sky',()=>jars(3)],
 cmp:(mx,lo=1)=>['⚖️',`ఏది పెద్ద సంఖ్య? (${lo}–${mx})`,'Number Comparison Deck',()=>mcq(`Number Comparison ${lo}–${mx}`,()=>Array.from({length:10},(_,k)=>{let a=rnd(lo,mx),b=rnd(lo,mx);while(b===a)b=rnd(lo,mx);const big=k%3!=2;return{p:big?'ఏ సంఖ్య పెద్దది? Which is greater?':'ఏ సంఖ్య చిన్నది? Which is smaller?',o:[a,b],a:big?Math.max(a,b):Math.min(a,b),ok:`${big?Math.max(a,b):Math.min(a,b)} is ${big?'greater':'smaller'}`}}))],
 dots:(mx)=>['⚫','ఎక్కువ చుక్కలు ఏ కార్డులో?','Which has more dots?',()=>mcq('Which has more dots?',()=>Array.from({length:8},()=>{let a=rnd(1,mx),b=rnd(1,mx);while(b===a)b=rnd(1,mx);const c=v=>`<span style="font-size:18px;letter-spacing:1px">${'●'.repeat(v)}</span>`;return{p:'ఎక్కువ చుక్కలు ఉన్న కార్డు తాకండి',o:[c(a),c(b)],a:c(Math.max(a,b)),ok:`${Math.max(a,b)} dots. More`,small:1}}))],
 more:(mx)=>['🍊','ఏ గుంపులో ఎక్కువ?','Compare groups',()=>mcq('Which group has more?',()=>Array.from({length:8},()=>{let a=rnd(1,mx),b=rnd(1,mx);while(b===a)b=rnd(1,mx);const e1=ob(),e2=ob();const g=(e,v)=>`<span style="font-size:${mx>10?15:22}px;letter-spacing:0">${e.repeat(v)}</span>`;return{p:'ఎక్కువ వస్తువులు ఉన్న గుంపు ఏది?',o:[g(e1,a),g(e2,b)],a:a>b?g(e1,a):g(e2,b),ok:`${Math.max(a,b)}. More`,small:1}}))],
 equal:(mx)=>['🟰','సమాన గుంపులు','Equal groups',()=>mcq('Equal groups 🟰',()=>Array.from({length:8},()=>{const n=rnd(1,mx);const e=ob(),f=ob();const g=(x,v)=>`<span style="font-size:18px;letter-spacing:0">${x.repeat(v)}</span>`;return{p:'ఈ గుంపుకు సమానమైన గుంపు ఏది?',html:`<div class="objs" style="font-size:30px">${e.repeat(n)}</div>`,o:nOpts(n,1,mx).map(v=>g(f,v)),a:g(f,n),ok:`${n}. Equal`,small:1}}))],
 action:(mx)=>['👏','చప్పట్లు లెక్కిద్దాం',`Action counting 1–${mx}`,()=>mcq('Action Counting 👏',()=>Array.from({length:6},()=>{const n=rnd(2,mx);return{p:'👏 ఎన్ని చప్పట్లు వినిపించాయి? (🔊 మళ్ళీ వినండి)',html:`<div class="objs">${'👏'.repeat(n)}</div>`,say:Array.from({length:n},(_,i)=>'clap').join(', '),o:nOpts(n,1,mx),a:n,ok:`${n} claps`}}))],
 grpOrder:(mx)=>['🧱','గుంపులను చిన్న→పెద్ద','Object grouping',()=>orderG('గుంపులను క్రమంలో అమర్చు',()=>{const ns=pick(Array.from({length:mx},(_,i)=>i+1),3);const e=ob();return{items:ns.map(n=>({h:`<span style="font-size:16px;letter-spacing:0">${e.repeat(n)}</span>`,s:`${n}`})),order:ns.map((n,k)=>k).sort((a,b)=>ns[a]-ns[b]),say:'Smallest to largest',done:ns.slice().sort((a,b)=>a-b).join(', ')}},'చిన్న గుంపు నుండి పెద్ద గుంపు వరకు తాకండి')],
 before:(mx)=>['⬅️','ముందు / తరువాత సంఖ్య',`Before–After 1–${mx}`,()=>mcq('Before & After',()=>Array.from({length:10},(_,k)=>{const n=rnd(2,mx-1);const t=k%2;const ans=t?n+1:n-1;return{p:`<span style="font-size:60px">${t?n+' , ?':'? , '+n}</span><br>${t?'తరువాత (After)':'ముందు (Before)'} వచ్చే సంఖ్య?`,o:nOpts(ans,1,mx),a:ans,ok:`${t?'After':'Before'} ${n} is ${ans}`}}))],
 between:(mx)=>['↔️','మధ్యలో ఉన్న సంఖ్య','Between',()=>mcq('Between',()=>Array.from({length:8},()=>{const n=rnd(2,mx-1);return{p:`<span style="font-size:56px">${n-1} , ? , ${n+1}</span><br>మధ్యలో వచ్చే సంఖ్య?`,o:nOpts(n,1,mx),a:n,ok:`Between ${n-1} and ${n+1} is ${n}`}}))],
 train:(mx)=>['🚂','నంబర్ రైలు – తప్పిపోయిన సంఖ్య','Number Train',()=>mcq('Number Train 🚂',()=>Array.from({length:8},()=>{const s=rnd(1,mx-4);const miss=rnd(0,4);const cars=[0,1,2,3,4].map(i=>i===miss?'<span style="color:#e33">?</span>':s+i);return{p:'రైలు పెట్టెలో లేని సంఖ్య ఏది?',html:`<div style="font-size:26px;font-weight:800">🚂 ${cars.map(c=>`<span style="display:inline-block;background:#ffd84d;border-radius:8px;padding:4px 8px;margin:2px">${c}</span>`).join('')}</div>`,o:nOpts(s+miss,1,mx),a:s+miss,ok:`${s+miss}`}}))],
 size:(asc)=>['📏',asc?'చిన్నది → పెద్దది':'పెద్దది → చిన్నది',asc?'Small to Big':'Big to Small',()=>orderG(asc?'Small to Big 📏':'Big to Small 📏',()=>{const e=ob();const n=rnd(3,5);const sz=shuf([18,26,34,44,56,68,80]).slice(0,n);return{items:sz.map(z=>({h:`<span style="font-size:${z}px">${e}</span>`})),order:sz.map((z,k)=>k).sort((a,b)=>asc?sz[a]-sz[b]:sz[b]-sz[a]),say:asc?'Small to big':'Big to small',done:asc?'Small to big':'Big to small'}},asc?'చిన్న బొమ్మ నుండి పెద్ద బొమ్మ వరకు వరుసగా తాకండి':'పెద్ద బొమ్మ నుండి చిన్న బొమ్మ వరకు వరుసగా తాకండి')],
 order:(mx,asc,n=4)=>['🪜',asc?`ఆరోహణ క్రమం (1–${mx})`:`అవరోహణ క్రమం (1–${mx})`,asc?'Ascending':'Descending',()=>orderG(asc?'Ascending order 🪜':'Descending order 🪜',()=>{const ns=pick(Array.from({length:mx},(_,i)=>i+1),n);return{items:ns.map(v=>({h:String(v),s:String(v)})),order:ns.map((v,k)=>k).sort((a,b)=>asc?ns[a]-ns[b]:ns[b]-ns[a]),say:asc?'Small to big':'Big to small',done:ns.slice().sort((a,b)=>asc?a-b:b-a).join(', ')}},asc?'చిన్న సంఖ్య నుండి పెద్ద సంఖ్య వరకు తాకండి':'పెద్ద సంఖ్య నుండి చిన్న సంఖ్య వరకు తాకండి')],
 numline:(mx,step=1)=>['📍',`సంఖ్యా రేఖ (Number line ${step>1?'jumps of '+step:''})`,'Jumps & steps',()=>mcq('Number Line Jumps 📍',()=>Array.from({length:8},()=>{const j=rnd(1,3);const s=rnd(0,mx-j*step);const ans=s+j*step;const lo=Math.max(0,s-2*step),hi=Math.min(mx,ans+2*step);let cells='';for(let v=lo;v<=hi;v+=step)cells+=`<span class="${v===s?'hi':''}">${v===ans?'?':v}</span>`;return{p:`${s} నుండి ${j} జంప్‌లు ముందుకు (ఒక్కో జంప్ = ${step}). ఎక్కడ ఆగుతావు?`,html:`<div class="nl">${cells}</div>`,o:uniq([ans,ans+step,Math.max(0,ans-step)]).sort(()=>Math.random()-.5),a:ans,ok:`${s} plus ${j*step} is ${ans}`}}))],
 tens:()=>['💯','సంఖ్యా రేఖ 0–100 (పదులు)','Number line poster',()=>mcq('Number line 0–100',()=>Array.from({length:8},()=>{const m=rnd(1,9)*10;let cells='';for(let v=0;v<=100;v+=10)cells+=`<span class="${v===m?'q':''}">${v===m?'?':v}</span>`;return{p:'సంఖ్యా రేఖపై లేని సంఖ్య ఏది?',html:`<div class="nl">${cells}</div>`,o:nOpts(m/10,1,9).map(x=>x*10),a:m,ok:`${m}`}}))],
 symbol:(mx)=>['🐊','మొసలి నోరు > < =','Crocodile story',()=>mcq('Crocodile > < = 🐊',()=>Array.from({length:10},(_,k)=>{const a=rnd(1,mx);const b=k%4==3?a:rnd(1,mx);const s=a>b?'>':a<b?'<':'=';return{p:`<span style="font-size:56px">${a} ⬜ ${b}</span><br>సరైన గుర్తు ఏది? (మొసలి పెద్ద సంఖ్యను తింటుంది)`,o:['>','<','='],a:s,ok:`${a} ${s=='>'?'is greater than':s=='<'?'is less than':'is equal to'} ${b}`}}))],
 race:(mx)=>['🏃','నంబర్ రేస్ – పెద్ద సంఖ్య','Game: Number race',()=>mcq('Number Race 🏃',()=>Array.from({length:10},()=>{const ns=pick(Array.from({length:mx},(_,i)=>i+1),3);const m=Math.max(...ns);return{p:'మూడు కార్డులలో పెద్ద సంఖ్య ఏది?',o:ns,a:m,ok:`${m} is the greatest`}}))],
 gsBasket:(mx)=>['🧺','పెద్దది / చిన్నది బుట్టలు','Greater–Smaller baskets',()=>{const t=rnd(5,mx-5);sortG(`Greater–Smaller than ${t}`,[`> ${t}`,`< ${t}`],pick(Array.from({length:mx},(_,i)=>i+1).filter(x=>x!==t),12).map(v=>({b:v>t?`> ${t}`:`< ${t}`,e:`<span style="font-size:70px">${v}</span>`,ok:`${v} is ${v>t?'greater':'smaller'} than ${t}`})),`${t} కంటే పెద్దదా? చిన్నదా? సరైన బుట్టలో వేయండి`)}],
 bundle:(mx)=>['🥢','కట్టలు – పదులు','Bundling sticks',()=>mcq('Bundles of 10 🥢',()=>Array.from({length:8},()=>{const t=rnd(1,Math.floor(mx/10)),o=rnd(0,9);const n=t*10+o;return{p:'ఒక కట్ట = 10 పుల్లలు. మొత్తం ఎన్ని?',html:`<div style="font-size:30px">${'<span style="display:inline-block;border:2px solid #8a4d16;border-radius:8px;padding:2px;margin:2px;background:#fff3c4">🥢×10</span>'.repeat(t)} ${'🥢'.repeat(o)}</div>`,o:nOpts(n,1,mx),a:n,ok:`${t} tens and ${o} ones is ${n}`}}))],
 to:(mx)=>['🔟','పదులు ఎన్ని? ఒకట్లు ఎన్ని?','Tens & Ones',()=>mcq('Tens & Ones',()=>Array.from({length:10},(_,k)=>{const n=rnd(11,mx);const T=Math.floor(n/10),O=n%10;const askT=k%2==0;return{p:`<span style="font-size:60px">${n}</span><br>${askT?'పదులు ఎన్ని? How many tens?':'ఒకట్లు ఎన్ని? How many ones?'}`,o:nOpts(askT?T:O,0,9),a:askT?T:O,ok:`${n}. ${T} tens, ${O} ones`}}))],
 breakN:(mx)=>['✂️','సంఖ్యను విడదీయడం','42 = 40 + 2',()=>mcq('Number Breaking ✂️',()=>Array.from({length:10},(_,k)=>{const n=rnd(11,mx);const T=Math.floor(n/10)*10,O=n%10;const q=k%2;return{p:`<span style="font-size:46px">${n} = ${q?T+' + ?':'? + '+O}</span>`,o:q?nOpts(O,0,9):nOpts(T/10,1,9).map(x=>x*10),a:q?O:T,ok:`${n} is ${T} plus ${O}`}}))],
 makeN:(mx)=>['🏗️','నా సంఖ్యను కట్టు (T/O)','Build my number',()=>mcq('Build my number 🏗️',()=>Array.from({length:10},()=>{const n=rnd(11,mx);const T=Math.floor(n/10),O=n%10;return{p:`${T} పదులు + ${O} ఒకట్లు = ?`,html:`<div style="font-size:26px">${'🟦'.repeat(T)} ${'🟨'.repeat(O)}</div><small>🟦 = 10, 🟨 = 1</small>`,o:nOpts(n,10,mx),a:n,ok:`${T} tens and ${O} ones is ${n}`}}))],
 pv:()=>['🧊','స్థాన విలువ బ్లాకులు','Which has more ones?',()=>mcq('Place value blocks 🧊',()=>Array.from({length:8},()=>{let a=rnd(11,20),b=rnd(11,20);while(a%10===b%10)b=rnd(11,20);const blk=n=>`<span style="font-size:18px">${'🟦'.repeat(Math.floor(n/10))}${'🟨'.repeat(n%10)}</span>`;return{p:'ఏ సంఖ్యలో ఒకట్లు ఎక్కువ?',o:[a,b],a:(a%10)>(b%10)?a:b,html:`<div>${a}: ${blk(a)}<br>${b}: ${blk(b)}</div>`,ok:`${(a%10)>(b%10)?a:b} has more ones`}}))],
 add:(mx,pic)=>['➕',pic?'బొమ్మలతో కూడిక':`కూడిక (మొత్తం ≤ ${mx})`,pic?'Add by counting':'Flash add',()=>mcq(pic?'Picture Addition ➕':'Quick Add ➕',()=>Array.from({length:10},()=>{const a=rnd(1,Math.min(9,mx-1)),b=rnd(1,Math.min(9,mx-a));const e=ob();return{p:`<span style="font-size:52px">${a} + ${b} = ?</span>`,html:pic?`<div class="objs" style="font-size:30px">${e.repeat(a)} ➕ ${e.repeat(b)}</div>`:'',o:nOpts(a+b,1,mx+2),a:a+b,ok:`${a} plus ${b} is ${a+b}`}}))],
 make10:()=>['🔟','10 చేయి (Make 10)','Approximate addition',()=>mcq('Make 10 🔟',()=>Array.from({length:10},()=>{const a=rnd(1,9);return{p:`<span style="font-size:52px">${a} + ? = 10</span>`,html:`<div style="font-size:26px">${'🔴'.repeat(a)}${'⚪'.repeat(10-a)}</div>`,o:nOpts(10-a,1,9),a:10-a,ok:`${a} plus ${10-a} is 10`}}))],
 vadd:()=>['🧮','నిలువు కూడికలు','Vertical sums',()=>mcq('Vertical sums 🧮',()=>Array.from({length:10},()=>{const a=rnd(10,60),b=rnd(1,30);const c=(a%10)+(b%10)>9?b-(b%10):b;return{p:'కూడిక చేయండి',html:`<div class="vsum">${a}<br>+ ${c}</div>`,o:nOpts(a+c,1,99),a:a+c,ok:`${a} plus ${c} is ${a+c}`}}))],
 sub:(mx,pic)=>['➖',pic?'బొమ్మలతో తీసివేత':'తీసివేత','Take away',()=>mcq(pic?'Cross & Count ➖':'Subtraction ➖',()=>Array.from({length:10},()=>{const a=rnd(2,mx),b=rnd(1,a-1);const e=ob();return{p:`<span style="font-size:52px">${a} − ${b} = ?</span>`,html:pic?`<div class="objs" style="font-size:30px">${e.repeat(a-b)}${'<span style="opacity:.35;text-decoration:line-through">'+e+'</span>'.repeat(0)}${Array(b).fill(`<span style="position:relative;opacity:.4">${e}<b style="position:absolute;left:0;color:#e33">✖</b></span>`).join('')}</div>`:'',o:nOpts(a-b,0,mx),a:a-b,ok:`${a} minus ${b} is ${a-b}`}}))],
 board:()=>['🔍','0–99 బోర్డులో సంఖ్య వెతుకు','Find & Move',()=>mcq('Find & Move 🔍',()=>Array.from({length:8},()=>{const n=rnd(0,99);const d=pick([['+1','right',1],['−1','left',-1],['+10','down',10],['−10','up',-10]],1)[0];let t=n+d[2];if(t<0||t>99){t=n-d[2];d[0]=d[2]>0?'−'+String(d[0]).slice(1):'+'+String(d[0]).slice(1)}return{p:`<span style="font-size:48px">${n}</span><br>${d[0]} కదిలితే ఏ సంఖ్యకు చేరుతావు?`,o:nOpts(t,0,99),a:t,ok:`${t}`}}))]
};
function jars(mode){run(()=>{openG(mode==3?'Jar Poster – ఎక్కువ→తక్కువ ☁️':'Jar Poster – ఏ జార్‌లో ఎక్కువ? ⛰️');let i=0,sc=0;const R=6;
 function s(){if(i>=R)return finish(sc,R);const ns=shuf([0,1,2,3,4,5]).slice(0,mode);const sorted=[...ns].sort((a,b)=>b-a);let step=0,busy=false;
  gb.innerHTML=`<div class="score">⭐ ${sc} / ${R}</div><div class="prompt">${mode==3?'ఎక్కువ నుండి తక్కువకు జార్లను వరుసగా తాకండి':'ఎక్కువ చాక్లెట్లు ఉన్న జార్‌ను తాకండి'}</div><div class="jars">${ns.map(n=>`<div class="jar" data-n="${n}"><span class="n"></span>${'🍬'.repeat(n)||'&nbsp;'}</div>`).join('')}</div><div id="msg" class="prompt"></div>`;say(mode==3?'Arrange from more to less':'Which jar has more?');
  gb.querySelectorAll('.jar').forEach(j=>j.onclick=()=>{if(busy)return;const n=+j.dataset.n;if(j.classList.contains('ok'))return;
   if(mode==2){if(n==sorted[0]){busy=true;j.classList.add('ok');j.querySelector('.n').textContent=n;sc++;say(`${n} chocolates. This jar has more. Very good!`,'en-IN',()=>{i++;s()})}else{j.classList.add('no');say('Count again','en-IN');setTimeout(()=>j.classList.remove('no'),500)}}
   else{if(n==sorted[step]){j.classList.add('ok');j.querySelector('.n').textContent=(step+1)+' → '+n;step++;if(step==3){busy=true;sc++;document.getElementById('msg').textContent=sorted.join(' > ');say(`${sorted.join(', ')}. More to less. Very good!`,'en-IN',()=>{i++;s()})}else say(String(n),'en-IN')}else{j.classList.add('no');setTimeout(()=>j.classList.remove('no'),500)}}})}s()})}
function jarCount(){run(()=>{openG('Jar Poster 0–5 – తాకుతూ లెక్కిద్దాం');let n=0;function s(){gb.innerHTML=`<div class="prompt">ప్రతి చాక్లెట్‌ను వేలితో తాకుతూ లెక్కించండి</div><div class="jars"><div class="jar" style="width:200px;cursor:default"><span class="n">${n}</span><div id="cs" style="display:flex;flex-wrap:wrap;justify-content:center"></div></div></div><div class="prompt" id="cnt">0</div><br><button class="btn" style="background:#2fae4f;color:#fff" onclick="jn()">తరువాత జార్ ➡</button>`;const cs=document.getElementById('cs');let c=0;for(let k=0;k<n;k++){const b=document.createElement('span');b.textContent='🍬';b.style.cssText='font-size:40px;cursor:pointer;padding:4px';b.onclick=()=>{if(b.style.opacity)return;b.style.opacity=.35;c++;document.getElementById('cnt').textContent=c;say(TNUM[c],'te-IN')};cs.appendChild(b)}if(n==0){document.getElementById('cnt').textContent='0 – సున్నా: ఖాళీ జార్';say('సున్నా','te-IN')}}window.jn=()=>{n=(n+1)%6;s()};s()})}

/* ===== Telugu games ===== */
function teLetterGames(letters,words,pool){const L=letters.filter(l=>l!=='ం');const P=uniq(pool.concat(L));const g=[];const ws=words;
 g.push(['📖','పదాలు చదువుదాం','విని చదవండి',()=>flash('పదాలు చదువుదాం 📖',ws.map(w=>({e:teE(w),w,sub:`మొదటి అక్షరం: <b style="color:#7b2ff7">${fl(w)}</b>`,s:w})))]);
 g.push(['🔤','చిత్రం → అక్షరం','Stream/Sky',()=>mcq('చిత్రం → అక్షరం',()=>[...ws,...ws].slice(0,10).map(w=>({p:'ఈ చిత్రం ఏ అక్షరంతో మొదలవుతుంది?',big:teE(w),say:w,o:opts3(fl(w),P),a:fl(w),ok:`${w}. ${fl(w)}`})))]);
 g.push(['🔗','చిత్రం – పదం జత','Mountain',()=>mcq('చిత్రం – పదం జత',()=>[...ws,...ws].slice(0,10).map(w=>({p:'చిత్రానికి సరైన పదాన్ని ఎంచుకోండి',big:teE(w),o:opts3(w,ws.concat(Object.keys(TE))),a:w,ok:w})))]);
 g.push(['🧺','అక్షరాల బుట్ట','టీచర్ చెప్పిన అక్షరం',()=>mcq('అక్షరాల బుట్ట 🧺',()=>Array.from({length:10},(_,k)=>{const l=letters[k%letters.length];return{p:'🧺 టీచర్ చెప్పిన అక్షరాన్ని తీసుకురండి (🔊)',say:`${l} అక్షరం`,o:shuf([l,...pick(P.filter(x=>x!==l),3)]),a:l,ok:l}}))]);
 g.push(['🦘','నేలపై దూకుదాం','పిలిచిన అక్షరంపైకి',()=>mcq('నేలపై అక్షరాలు – దూకుదాం 🦘',()=>Array.from({length:9},(_,k)=>{const l=L[k%L.length];const w=ws.find(x=>fl(x)===l);return{p:'🦘 టీచర్ చెప్పిన అక్షరంపైకి దూకండి!',say:l,o:shuf([l,...pick(P.filter(x=>x!==l),5)]),a:l,ok:w?`${l}. ${w}`:l}}),{floor:1})]);
 if(L.length>=2)g.push(['🗑️','అక్షర బుట్టల్లో వేయి','పదం → మొదటి అక్షరం',()=>sortG('అక్షర బుట్టలు 🧺',L.slice(0,5),ws.filter(w=>L.includes(fl(w))).map(w=>({b:fl(w),e:teE(w),w,s:w,ok:`${w}. ${fl(w)}`})),'పదం మొదటి అక్షరం ఉన్న బుట్టలో వేయండి')]);
 g.push(['☁️','3 అక్షరాలు – 3 పదాలు','Sky',()=>mcq('వరుసగా 3 అక్షరాలు ☁️',()=>Array.from({length:6},()=>{const w=pick(ws,1)[0];return{p:`<span style="font-size:44px;color:#7b2ff7">${fl(w)}</span> తో మొదలయ్యే పదం ఏది?`,o:opts3(w,Object.keys(TE).filter(x=>fl(x)!==fl(w))),a:w,ok:w,small:1}}))]);
 g.push(['🃏','జతలు కనుగొనండి','Memory',()=>memory('చిత్రం ↔ పదం 🃏',pick(ws,Math.min(6,ws.length)).map(w=>[teE(w),`<span style="font-size:18px">${w}</span>`,w]))]);
 g.push(['✍️','అక్షరాలు దిద్దుదాం','రాత అభ్యాసం',()=>trace('అక్షరాలు రాద్దాం ✍️',letters.concat(ws.slice(0,3)))]);
 return g}
function teRevGames(rl,rw,learnedL,learnedW){const P=uniq(learnedL.filter(l=>l!=='ం'));const W=uniq(learnedW);const g=[];
 g.push(['🔁','పునశ్చరణ పదాలు','Revision',()=>flash('పునశ్చరణ 📖',uniq(rw.concat(pick(W,6))).map(w=>({e:teE(w),w,sub:`మొదటి అక్షరం: <b>${fl(w)}</b>`,s:w})))]);
 g.push(['🚂','అక్షర రైలు – స్టేషన్ మార్పు','Game station',()=>mcq('అక్షర రైలు 🚂',()=>pick(W,8).map((w,k)=>({p:`🚂 స్టేషన్ ${k+1}: చిత్ర కార్డు మొదటి అక్షరం ఏది?`,big:teE(w),say:w,o:opts3(fl(w),P),a:fl(w),ok:`${w}. ${fl(w)}`})))]);
 g.push(['🔗','చిత్రం–పదం జత','Mountain',()=>mcq('చిత్రం – పదం జత',()=>pick(W,10).map(w=>({p:'చిత్రానికి సరైన పదం?',big:teE(w),o:opts3(w,W),a:w,ok:w})))]);
 g.push(['📝','చిన్న వాక్యం','Sky',()=>mcq('పదంతో చిన్న వాక్యం',()=>pick(W,8).map(w=>{const sn=`ఇది ${w}.`;return{p:'ఈ వాక్యంలోని పదానికి సరైన చిత్రం ఏది?',html:`<div class="flash"><div style="font-size:30px">${sn}</div></div>`,say:sn,o:opts3(teE(w),W.map(teE)),a:teE(w),ok:sn}}))]);
 g.push(['🃏','జతలు','Memory',()=>memory('జతలు 🃏',pick(W,6).map(w=>[teE(w),`<span style="font-size:18px">${w}</span>`,w]))]);
 g.push(['✍️','పదాలు రాద్దాం','Writing',()=>trace('పదాలు రాద్దాం ✍️',rl.concat(rw))]);
 return g}
const SIGNS={'ా':'దీర్ఘం','ి':'గుడి','ీ':'గుడి దీర్ఘం','ు':'కొమ్ము','ూ':'కొమ్ము దీర్ఘం','ృ':'ఋత్వం','ె':'ఎత్వం','ే':'ఏత్వం','ై':'ఐత్వం','ొ':'ఒత్వం','ో':'ఓత్వం','ౌ':'ఔత్వం'};
function teGunGames(signs,words){const g=[];const CONS=['క','గ','చ','జ','త','ద','న','ప','బ','మ','య','ర','ల','వ','స'];const allS=Object.keys(SIGNS);
 g.push(['📖','గుణింత పదాలు','విని చదవండి',()=>flash('గుణింత పదాలు 📖',words.map(w=>({e:teE(w),w,sub:signs.filter(s=>w.includes(s)).map(s=>`${s==='ా'?'':''}${SIGNS[s]} ( ${'అ'===''?'':'◌'+s} )`).join(', '),s:w})))]);
 g.push(['➕','హల్లు + గుర్తు = ?','అక్షరం కట్టు',()=>mcq('హల్లు + గుణింతం',()=>Array.from({length:10},()=>{const c=pick(CONS,1)[0],s=pick(signs,1)[0];const ans=c+s;return{p:`<span style="font-size:48px">${c} + ◌${s}</span><br>(${SIGNS[s]}) = ?`,o:opts3(ans,allS.map(x=>c+x).concat([c])),a:ans,ok:ans}}))]);
 g.push(['🔎','ఏ గుర్తు వచ్చింది?','గుర్తుపట్టడం',()=>mcq('ఏ గుణింతం గుర్తు?',()=>Array.from({length:10},()=>{const c=pick(CONS,1)[0],s=pick(signs,1)[0];return{p:`<span style="font-size:70px">${c+s}</span><br>ఈ అక్షరంలో ఏ గుర్తు ఉంది?`,say:c+s,o:shuf(signs.length>=3?signs:uniq(signs.concat(pick(allS.filter(x=>!signs.includes(x)),3-signs.length)))).map(x=>SIGNS[x]),a:SIGNS[s],ok:SIGNS[s]}}))]);
 g.push(['🎧','విని ఎంచుకో','శబ్ద భేదం',()=>mcq('శబ్ద భేదం 🎧',()=>Array.from({length:10},()=>{const c=pick(CONS,1)[0];const s=pick(signs,1)[0];return{p:'🔊 విన్న అక్షరం ఏది? (చిన్న / సాగదీసిన శబ్దం)',say:c+s,o:shuf(uniq(signs.map(x=>c+x)).concat(signs.length<3?[c]:[])),a:c+s,ok:c+s}}))]);
 g.push(['🔗','చిత్రం – పదం','Mountain',()=>mcq('చిత్రం – పదం జత',()=>[...words,...words].slice(0,8).map(w=>({p:'చిత్రానికి సరైన పదం?',big:teE(w),o:opts3(w,words.concat(Object.keys(TE))),a:w,ok:w})))]);
 g.push(['✍️','గుణింతాలు రాద్దాం','Writing',()=>trace('గుణింతాలు రాద్దాం ✍️',CONS.slice(0,4).flatMap(c=>signs.map(s=>c+s)).slice(0,10).concat(words))]);
 return g}
function teDvGames(words,dv){const g=teLetterGames(uniq(words.map(fl)),words,words.map(fl));
 g.splice(6,0,['☁️','ద్విత్వాక్షరం ఏది?','Sky: క్క / చ్చ / జ్జ',()=>mcq('ద్విత్వాక్షరాలు ☁️',()=>[['అక్క','క్క'],['పచ్చడి','చ్చ'],['మజ్జిగ','జ్జ'],['చుక్క','క్క'],['పచ్చ','చ్చ'],['గజ్జె','జ్జ'],['కుక్క','క్క'],['బొమ్మ','మ్మ']].map(([w,d])=>({p:`<span style="font-size:48px">${w}</span><br>ఈ పదంలో ద్విత్వాక్షరం ఏది?`,say:w,o:opts3(d,['క్క','చ్చ','జ్జ','మ్మ']),a:d,ok:`${w}. ${d}`})))]);
 return g}

/* ===== DAY DATA ===== */
function gamesFor(d,sub){const k=d.d;
 if(sub==='ma')return d.ma.g.map(([key,...a])=>M[key](...a));
 if(sub==='en'){const e=d.en;
  const lp={};DAYS.filter(x=>x.d<=k&&x.en.t==='L').forEach(x=>x.en.items.forEach(it=>lp[it[0]]=it));
  if(e.t==='L')return enLetterGames(e.items,Object.values(lp));
  if(e.t==='S'){const a=e.rng[0].charCodeAt(0),b=e.rng[1].charCodeAt(0);return enStationGames(Object.values(lp).filter(it=>it[0].charCodeAt(0)>=a&&it[0].charCodeAt(0)<=b))}
  const np=[];DAYS.filter(x=>x.d<=k&&x.en.t==='N').forEach(x=>np.push(...x.en.nums));
  if(e.t==='N')return enNumGames(e.nums,uniq(np));
  if(e.t==='NS'){const r=Array.from({length:e.upto},(_,i)=>i+1);return enNumGames(r,r)}
  const vp=[];DAYS.filter(x=>x.d<=k&&x.en.t==='V').forEach(x=>vp.push(...x.en.items));
  if(e.t==='V')return enVocGames(e.items,uniq(vp));
  return enVocGames(e.items,e.items)}
 const t=d.te;const lL=[],lW=[];DAYS.filter(x=>x.d<=k&&x.te.t==='L').forEach(x=>{lL.push(...x.te.letters);lW.push(...x.te.words)});
 if(t.t==='L')return teLetterGames(t.letters,t.words,uniq(lL));
 if(t.t==='R')return teRevGames(t.rl,t.rw,uniq(lL.concat(t.rl)),uniq(lW.concat(t.rw)));
 if(t.t==='G')return teGunGames(t.signs,t.words);
 return teDvGames(t.words)}
DAYS.forEach(d=>{const e=d.en;
 e.chips=e.t==='L'?e.items.map(([l,w,em])=>[`${l} ${l.toLowerCase()} ${em} ${w}`,`${l}. ${l} for ${w}`]):
  e.t==='S'?Array.from({length:e.rng[1].charCodeAt(0)-e.rng[0].charCodeAt(0)+1},(_,i)=>{const l=String.fromCharCode(e.rng[0].charCodeAt(0)+i);return[l,`${l} for ${EN[l][0]}`]}):
  e.t==='N'?e.nums.map(n=>[`${n} ${NUMW[n]}`,`${n}. ${NUMW[n]}`]):
  e.t==='NS'?Array.from({length:e.upto},(_,i)=>[`${i+1} ${NUMW[i+1]}`,NUMW[i+1]]):
  e.items.map(w=>[`${VOC[w][0].length<8?VOC[w][0]:''} ${w}`,`${w}. ${VOC[w][1]}`]);
 const t=d.te;t.chips=(t.t==='R'?t.rw:t.words).map(w=>[`${teE(w)} ${w}`,w]);
 if(t.t==='L'||t.t==='R')t.chips=(t.t==='L'?t.letters:t.rl).map(l=>[`<span style="color:#7b2ff7">${l}</span>`,l]).concat(t.chips);
});



function esc(s){return String(s).replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
