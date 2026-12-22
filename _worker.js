const ASSET='https://hunshcn.github.io/gh-proxy/';
const exps=[/^(?:https?:\/\/)?github\.com\/.+?\/.+?\/(?:releases|archive)\/.*$/i,/^(?:https?:\/\/)?github\.com\/.+?\/.+?\/(?:info|git-).*$/i,/^(?:https?:\/\/)?gist\.(?:githubusercontent|github)\.com\/.+?\/.+?\/.+$/i,/^(?:https?:\/\/)?github\.com\/.+?\/.+?\/tags.*$/i];
const expBlob=/^(?:https?:\/\/)?github\.com\/.+?\/.+?\/(?:blob|raw)\/.*$/i;
const expRaw=/^(?:https?:\/\/)?raw\.(?:githubusercontent|github)\.com\/.+?\/.+?\/.+?\/.+$/i;
function check(u){return [...exps,expBlob,expRaw].some(e=>e.test(u));}
async function proxy(req,path){
if(req.method==='OPTIONS'&&req.headers.has('access-control-request-headers'))return new Response(null,{status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,PUT,PATCH,TRACE,DELETE,HEAD,OPTIONS','access-control-max-age':'1728000'}});
let url=path.startsWith('http')?path:'https://'+path;
let init={method:req.method,headers:new Headers(req.headers),redirect:'manual',body:['GET','HEAD'].includes(req.method)?null:req.body};
let res=await fetch(url,init);
let h=new Headers(res.headers);
if(h.has('location')){let loc=h.get('location');if(check(loc)){h.set('location','/'+loc);}else{init.redirect='follow';return proxy(req,loc);}}
h.set('access-control-expose-headers','*');h.set('access-control-allow-origin','*');h.delete('content-security-policy');h.delete('content-security-policy-report-only');h.delete('clear-site-data');
return new Response(res.body,{status:res.status,headers:h});
}
export default{async fetch(req){
try{
let u=new URL(req.url);let q=u.searchParams.get('q');
if(q)return Response.redirect('https://'+u.host+'/'+q,301);
let path=u.href.slice(u.origin.length+1).replace(/^https?:\/+/, 'https://');
if(exps.some(e=>e.test(path)))return proxy(req,path);
if(expBlob.test(path))return proxy(req,path.replace('/blob/','/raw/'));
if(expRaw.test(path))return proxy(req,path);
return fetch(ASSET+path);
}catch(e){return new Response('cfworker error:\n'+e.stack,{status:502,headers:{'access-control-allow-origin':'*'}});}
}};
