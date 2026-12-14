import{SITE,link,published}from'./_lib.js';
export async function onRequestGet({env}){
 const urls=['/','/bai-viet',...(await published(env)).map(link)];
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml'}});
}
