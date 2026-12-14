export const SITE='https://tienganhcongso.pages.dev';
export const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const link=p=>`/bai-viet/${String(p.slug||p.title).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'bai'}-${p.id}`;
export const published=async env=>{try{return (await env.DB.prepare("SELECT * FROM posts WHERE status='publish' ORDER BY id DESC LIMIT 500").all()).results}catch{return []}};
