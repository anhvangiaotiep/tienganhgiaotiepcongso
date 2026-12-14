const WN={},D={l:'*',p:''};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function dictView(){const chip=(k,v,l)=>`<button data-d="${k}" data-v="${esc(v)}" aria-pressed="${D[k]===v}">${esc(l)}</button>`;
 let h=`<h2>Chọn chữ cái</h2><div class="row">${[...'abcdefghijklmnopqrstuvwxyz'].map(c=>chip('l',c,c.toUpperCase())).join('')}</div>`;
 h=h.replace('<div class="row">','<div class="row">'+chip('l','*','⭐ Từ công sở (có tiếng Việt)'));
 if(D.l==='*')return h+cards(COMMON.join('|'));
 const all=WN[D.l];
 if(!all){const s=document.createElement('script');s.src=`dict/${D.l}.js`;s.onload=()=>st.tab===5&&render();s.onerror=()=>{app.insertAdjacentHTML('beforeend','<p>Không tải được từ điển. Hãy kiểm tra thư mục dict.</p>')};document.head.append(s);return h+'<p>Đang tải…</p>'}
 const pre=[...new Set(all.map(x=>x[0].slice(0,2)).filter(x=>/^[a-z]{2}$/.test(x)))].sort();
 const list=D.p?all.filter(x=>x[0].startsWith(D.p)):all;
 const[a,nav]=pager('wn'+D.l+D.p,list.length,10);
 h+=`<h2>Lọc theo hai chữ đầu</h2><div class="row">${chip('p','','Tất cả')}${pre.map(x=>chip('p',x,x)).join('')}</div>${nav}`;
 return h+list.slice(a,a+10).map(([w,m])=>box(`<div class="row"><strong class="big" lang="en">${esc(w)}</strong><button data-say="${esc(w)}" data-rate=".9" aria-label="Nghe">🔊</button></div>${VI[w]?`<p><strong>${VI[w]}</strong></p>`:''}${m.slice(0,4).map(([p,d,e])=>`<p lang="en"><em>${p}</em>: ${esc(d)}${e?`<br>“${esc(e)}”`:''}</p>`).join('')}`)).join('')+'<p>Nguồn: WordNet, Princeton University (xem dict/LICENSE.txt). Từ hay gặp xếp trước.</p>'}
