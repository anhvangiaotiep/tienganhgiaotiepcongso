// API của trang: cần binding D1 tên DB và secret ADMIN_KEY
const TABLES={posts:['title','content','category','status','seo_title','seo_desc','keywords','hashtags','slug'],scores:['name','score'],leads:['name','phone','note']};
const json=(d,s=200)=>Response.json(d,{status:s,headers:{'Cache-Control':'no-store'}});
let ready;
const init=db=>ready??=db.batch(Object.entries(TABLES).map(([t,c])=>db.prepare(`CREATE TABLE IF NOT EXISTS ${t}(id INTEGER PRIMARY KEY AUTOINCREMENT,${c.map(x=>x+(x==='score'?' INTEGER':' TEXT')).join()},created INTEGER)`))).then(async()=>{
 for(const c of TABLES.posts)await db.prepare(`ALTER TABLE posts ADD COLUMN ${c} TEXT`).run().catch(()=>{});
 await db.prepare(`UPDATE posts SET title=en,content=en||' = '||vi,category='',status='publish' WHERE title IS NULL`).run().catch(()=>{});
}).catch(e=>{ready=null;throw e});
export async function onRequest({request,env,params}){
 const[type,id]=params.path||[],cols=TABLES[type],m=request.method;
 if(!cols)return json({error:'Không tìm thấy'},404);
 if(!env.DB)return json({error:'Chưa gắn cơ sở dữ liệu D1'},503);
 await init(env.DB);
 const admin=!!env.ADMIN_KEY&&request.headers.get('Authorization')==='Bearer '+env.ADMIN_KEY;
 if(m==='GET'){
  if(type==='leads'&&!admin)return json({error:'Sai mật khẩu quản trị'},401);
  const q=type==='scores'?'ORDER BY score DESC,id LIMIT '+(admin?500:10):(type==='posts'&&!admin?"WHERE status='publish' ":'')+'ORDER BY id DESC LIMIT 500';
  return json((await env.DB.prepare(`SELECT * FROM ${type} ${q}`).all()).results);
 }
 if(m==='DELETE'){
  if(!admin)return json({error:'Sai mật khẩu quản trị'},401);
  await env.DB.prepare(`DELETE FROM ${type} WHERE id=?`).bind(+id).run();return json({ok:true});
 }
 if(m!=='POST'&&!(m==='PUT'&&type==='posts'))return json({error:'Không hỗ trợ'},405);
 if(type==='posts'&&!admin)return json({error:'Sai mật khẩu quản trị'},401);
 const body=await request.json().catch(()=>null);
 if(!body)return json({error:'Dữ liệu không hợp lệ'},400);
 if(body.website)return json({ok:true});
 const v=cols.map(c=>String(body[c]??'').trim().slice(0,c==='name'?40:c==='content'?20000:300));
 if(type==='posts'){if(!v[0])return json({error:'Hãy nhập tiêu đề'},400);if(!['publish','draft','trash','home'].includes(v[3]))v[3]='draft';
  if(m==='PUT'){await env.DB.prepare('UPDATE posts SET title=?,content=?,category=?,status=? WHERE id=?').bind(...v,+id).run();return json({ok:true})}}
 if(type==='scores'){v[1]=Number(v[1]);if(!v[0]||!Number.isInteger(v[1])||v[1]<0||v[1]>200)return json({error:'Điểm không hợp lệ'},400)}
 if(type==='leads'&&!(v[0]&&/^\+?[0-9 .]{9,15}$/.test(v[1])))return json({error:'Nhập họ tên và số điện thoại hợp lệ'},400);
 if(!admin){const r=await env.DB.prepare(`SELECT COUNT(*) n FROM ${type} WHERE created>?`).bind(Date.now()-60000).first();
  if(r.n>=20)return json({error:'Hệ thống đang bận, thử lại sau một phút'},429)}
 await env.DB.prepare(`INSERT INTO ${type}(${cols},created) VALUES(${cols.map(()=>'?')},?)`).bind(...v,Date.now()).run();
 return json({ok:true});
}
