const MODES=['🃏 Flashcards','✅ Trắc nghiệm','🧩 Ghép cặp','⏱️ Đua 60 giây','🎧 Nghe rồi chọn','🔤 Xếp chữ'];
const DECKS=()=>[...DEPTS.map(d=>d[0]),'Câu A1–A2','Câu B1','Câu B2','Câu C1'];
const G={mode:0,deck:0,s:null};
let timer;
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const items=()=>G.deck<DEPTS.length?DEPTS[G.deck][2].split('|').map(x=>x.split('=')):POOL[G.deck-DEPTS.length].map(x=>x.p);
const gb=(l,g,a=0,c='')=>`<button data-g="${g}" data-a="${a}" class="${c}">${l}</button>`;
const best=v=>{const k=`best-${G.mode}-${G.deck}`;let o=0;try{o=+localStorage.getItem(k)||0;if(v>o)localStorage.setItem(k,v)}catch(e){}return Math.max(o,v||0)};
function options(){const s=G.s,a=s.list[s.i%s.list.length];s.picked=null;
 s.opts=shuffle([a,...shuffle(s.all.filter(x=>x[0]!==a[0]&&x[1]!==a[1])).slice(0,3)])}
function split(){const s=G.s,en=s.list[s.i][0];s.parts=G.deck<DEPTS.length?[...en]:en.split(' ');s.order=shuffle(s.parts.map((_,i)=>i));s.used=[];s.miss=-1}
function start(){clearInterval(timer);const all=items(),m=G.mode;
 const s=G.s={all,list:shuffle(all).slice(0,m===0?20:m===2?6:m===3?all.length:10),i:0,score:0,over:false,flip:false,time:60};
 if(m===1||m===3||m===4)options();
 if(m===2){s.tiles=shuffle(s.list.flatMap((p,i)=>[[p[0],i],[p[1],i]]));s.done=[];s.sel=-1;s.wrong=[];s.moves=0}
 if(m===5)split();
 if(m===3)timer=setInterval(()=>{if(st.tab!==4){clearInterval(timer);G.s=null;return}
  s.time--;const e=document.getElementById('tm');if(e)e.textContent=s.time;if(s.time<=0){clearInterval(timer);s.over=true;render()}},1000)}
function next(){const s=G.s;s.i++;s.flip=false;
 if(G.mode!==3&&s.i>=s.list.length){s.over=true;return}
 if(G.mode===1||G.mode===3||G.mode===4)options();if(G.mode===5)split()}
function gameClick(g,a){const s=G.s;
 if(g==='mode'||g==='deck'){G[g]=a;start()}
 else if(g==='again')start();
 else if(g==='flip')s.flip=!s.flip;
 else if(g==='know'){if(a)s.score++;else s.list.push(s.list[s.i]);next()}
 else if(g==='pick'&&s.picked===null){const ok=s.opts[a][0]===s.list[s.i%s.list.length][0];if(ok)s.score++;if(G.mode===3)next();else s.picked=a}
 else if(g==='next')next();
 else if(g==='tile'){s.wrong=[];if(s.done.includes(a)||a===s.sel)return;
  if(s.sel<0)s.sel=a;else{s.moves++;if(s.tiles[a][1]===s.tiles[s.sel][1]){s.done.push(a,s.sel);s.score++}else s.wrong=[a,s.sel];s.sel=-1}
  if(s.score===s.list.length)s.over=true}
 else if(g==='part'){if(s.parts[a]===s.parts[s.used.length]){s.used.push(a);s.miss=-1;if(s.used.length===s.parts.length)s.score++}else s.miss=a}
 render()}
function gameBody(){const s=G.s,m=G.mode,n=s.list.length;
 if(s.over){const total=m===2?n:m===3?s.i:n,pct=total?s.score/total:0;
  const rec=m===3?`<p>Kỷ lục: ${best(s.score)} điểm</p>`:'';
  return box(`<p class="big">${'⭐'.repeat(pct>=.9?3:pct>=.6?2:1)}</p><p>Hoàn thành! ${m===0?`Bạn đã thuộc ${s.score} thẻ.`:m===2?`Ghép đủ ${n} cặp sau ${s.moves} lượt.`:`Đúng ${s.score}/${total}.`}</p>${rec}<div class="row">${gb('Chơi lại','again')}</div>`)}
 const a=s.list[s.i%n];
 if(m===0)return box(`<p>Thẻ ${s.i+1}/${n}</p>${gb(s.flip?a[1]:a[0],'flip',0,'flash')}<div class="row">${spk(a[0],'🔊 Nghe')}${gb('Lật thẻ','flip')}${gb('😕 Chưa nhớ','know',0)}${gb('😀 Đã nhớ','know',1)}</div>`);
 if(m===2)return box(`<p>Chọn một thẻ tiếng Anh và thẻ nghĩa tương ứng. Lượt: ${s.moves}</p><div class="grid">${s.tiles.map((t,i)=>gb(t[0],'tile',i,'tile '+(s.done.includes(i)?'ok':s.wrong.includes(i)?'no':s.sel===i?'on':''))).join('')}</div>`);
 if(m===5){const done=s.used.length===s.parts.length,j=G.deck<DEPTS.length?'':' ';
  return box(`<p>Câu ${s.i+1}/${n}. Gợi ý: <strong>${a[1]}</strong></p><p class="big" lang="en">${s.used.map(i=>s.parts[i]).join(j)||'…'}</p><div class="row">${s.order.filter(i=>!s.used.includes(i)).map(i=>gb(s.parts[i]===' '?'␣':s.parts[i],'part',i,s.miss===i?'no':'')).join('')}</div>${done?`<div class="row">${spk(a[0],'🔊 Nghe')}${gb('Tiếp ›','next')}</div>`:gb('Bỏ qua','next')}`)}
 const listen=m===4,k=listen?0:1;
 const head=m===3?`<p>⏱️ <strong id="tm">${s.time}</strong> giây, ${s.score} điểm</p>`:`<p>Câu ${s.i+1}/${n}, đúng ${s.score}</p>`;
 return box(`${head}${listen?`<div class="row">${spk(a[0],'🔊 Nghe')}${spk(a[0],'🐢 Chậm',.65)}</div>`:`<p class="big" lang="en">${a[0]}</p>${spk(a[0])}`}<div class="row">${s.opts.map((o,i)=>gb(o[k],'pick',i,s.picked===null?'':o[0]===a[0]?'ok':s.picked===i?'no':'')).join('')}</div>${s.picked===null?'':gb('Tiếp ›','next')}`)}
function gameView(){if(!G.s)start();
 const row=(g,l)=>`<div class="row${l.length>30?' many':''}">${l.map((x,i)=>`<button data-g="${g}" data-a="${i}" aria-pressed="${G[g]===i}">${x}</button>`).join('')}</div>`;
 return `<h2>Chọn cách học</h2>${row('mode',MODES)}<h2>Chọn bộ từ, bộ câu</h2>${pick(DECKS(),G.deck,i=>`data-g="deck" data-a="${i}"`)}${gameBody()}`}
