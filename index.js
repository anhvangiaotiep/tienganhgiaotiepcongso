// Đổi tiêu đề, mô tả, từ khoá trang chủ theo mục "SEO trang chủ"
export async function onRequestGet({env,next}){
 const res=await next();let s;
 try{s=await env.DB.prepare("SELECT * FROM posts WHERE status='home' ORDER BY id DESC").first()}catch{}
 if(!s)return res;
 const set=v=>({element:e=>{if(v)e.setAttribute('content',v)}});
 const out=new HTMLRewriter().on('title',{element:e=>{if(s.seo_title)e.setInnerContent(s.seo_title)}})
  .on('meta[name="description"]',set(s.seo_desc)).on('meta[property="og:description"]',set(s.seo_desc))
  .on('meta[property="og:title"]',set(s.seo_title)).on('meta[name="keywords"]',set([s.keywords,s.hashtags].filter(Boolean).join(', '))).transform(res);
 const h=new Headers(out.headers);h.delete('etag');return new Response(out.body,{status:out.status,headers:h});
}
