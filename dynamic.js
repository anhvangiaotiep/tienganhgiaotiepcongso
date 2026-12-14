// Phần động: bài mới, bảng xếp hạng, đăng ký học
async function api(path,opt){const r=await fetch('/api/'+path,opt),d=await r.json().catch(()=>null);if(!r.ok||d===null)throw new Error(d?.error||'Chưa kết nối được máy chủ');return d}
const send=(path,data)=>api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
const field=(n,p,extra='')=>`<input name="${n}" placeholder="${p}" aria-label="${p}" ${extra}>`;
function dynView(){setTimeout(async()=>{const fill=async(id,path,row,empty)=>{const e=document.getElementById(id);if(!e)return;try{const d=await api(path);e.innerHTML=d.length?d.map(row).join(''):`<p>${empty}</p>`}catch(x){e.innerHTML=`<p>${esc(x.message)}</p>`}};
  fill('posts','posts',(p,i)=>`<details class="box" ${i?'':'open'}><summary>${esc(p.title)}${p.category?` (${esc(p.category)})`:''}</summary>${String(p.content||'').split('\n').filter(l=>l.trim()).map(l=>{const k=l.indexOf('=');if(k<0)return `<p>${esc(l)}</p>`;const en=l.slice(0,k).trim();return `<div class="card"><div><b lang="en">${esc(en)}</b><p>${esc(l.slice(k+1).trim())}</p></div>${spk(esc(en))}</div>`}).join('')}<p><a href="/bai-viet/xem-${p.id}">Mở trang bài viết</a></p></details>`,'Chưa có bài mới.');
  fill('board','scores',(s,i)=>`<p>${i+1}. <strong>${esc(s.name)}</strong>: ${+s.score} điểm</p>`,'Chưa có ai ghi điểm.')});
 return `<h2>Bài mới từ trung tâm</h2><div id="posts">Đang tải…</div><h2>🏆 Đua 60 giây: Top 10</h2><div id="board">Đang tải…</div>
 <h2>Đăng ký tư vấn khóa học</h2><form data-api="leads">${field('name','Họ và tên','required maxlength="40"')}${field('phone','Số điện thoại','required type="tel"')}${field('note','Ngành nghề, giờ muốn học')}<input name="website" class="hp" tabindex="-1" autocomplete="off"><button>Gửi đăng ký</button><p role="status"></p></form><p>Thông tin chỉ dùng để trung tâm liên hệ tư vấn.</p>`}
const baseBody=gameBody;
gameBody=()=>baseBody()+(G.mode===3&&G.s.over&&G.s.score>0?`<form data-api="scores">${field('name','Biệt danh (hiện công khai)','required maxlength="20"')}<input type="hidden" name="score" value="${G.s.score}"><button>Lưu điểm lên bảng xếp hạng</button><p role="status"></p></form>`:'');
document.addEventListener('submit',async e=>{const f=e.target;if(!f.dataset.api)return;e.preventDefault();
 const msg=f.querySelector('[role=status]'),btn=f.querySelector('button');btn.disabled=true;
 try{await send(f.dataset.api,Object.fromEntries(new FormData(f)));msg.textContent='Đã gửi thành công. Cảm ơn bạn!';f.reset();if(f.dataset.api==='leads')btn.disabled=false}
 catch(x){msg.textContent=x.message;btn.disabled=false}});
