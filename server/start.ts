import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApi } from './api.ts';
import { findPost, findRedirect, findReference, listPosts, listReferences, store, type Post, type Reference } from './store.ts';
import { REDIRECTS, page, renderPage, robotsTxt, sitemapXml, type Data, type Routes } from './site.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const root = resolve(dist);
const mime:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.mp4':'video/mp4','.webm':'video/webm','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.json':'application/json','.hdr':'application/octet-stream','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
const port=Number(process.env.PORT || 4173);
// Hosts that route traffic into a container need HOST=0.0.0.0; locally the server stays on loopback.
const host=process.env.HOST || '127.0.0.1';
// Built by Vite from the site content (see vite.config.ts): known pages with their titles and descriptions.
const routes:Routes=JSON.parse(await readFile(resolve(root,'routes.json'),'utf8'));
const shell=await readFile(resolve(root,'index.html'),'utf8');
const adminShell=await readFile(resolve(root,'admin.html'),'utf8');
store();
const postView = (p: Post) => ({ ...p, date: p.date ?? p.publishedAt?.slice(0, 10) ?? null, updated: p.updated.slice(0, 10) });
const refView = (r: Reference) => r;
// Published content only; drafts never reach the server-rendered HTML or the sitemap.
const data: Data = {
  post: slug => { const p = findPost({ slug }); return p?.status === 'published' ? postView(p) : null; },
  posts: () => listPosts(true).map(postView),
  reference: slug => { const r = findReference({ slug }); return r?.status === 'published' ? refView(r) : null; },
  references: () => listReferences(true).map(refView),
  services: Object.entries(routes).filter(([, m]) => m.kind === 'service').map(([path, m]) => ({ name: m.h1 ?? m.title, path })),
};
const common={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'};
// Preview deployments stay out of search until a live domain is decided (see site.ts).
const indexing=()=>process.env.DDO_INDEXING==='1'&&Boolean(process.env.SITE_URL);

createServer(async(req,res)=>{
  try {
    if(await handleApi(req,res))return;
    const url=new URL(req.url||'/','http://localhost');
    const path=decodeURIComponent(url.pathname);
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,common);res.end();return;}
    const clean=path.replace(/\/+$/,'')||'/';
    const moved=REDIRECTS(clean)??findRedirect(clean);
    if(moved){res.writeHead(301,{...common,Location:moved+url.search});res.end();return;}
    if(clean==='/robots.txt'){res.writeHead(200,{...common,'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-cache'});res.end(robotsTxt(indexing()));return;}
    if(clean==='/sitemap.xml'){
      if(!indexing()){res.writeHead(404,common);res.end();return;}
      res.writeHead(200,{...common,'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-cache'});
      res.end(sitemapXml(routes,[...listReferences(true).map(r=>({path:'/referanslar/'+r.slug,updated:r.updated})),...listPosts(true).map(p=>({path:'/blog/'+p.slug,updated:p.updated}))]));return;
    }
    if(clean==='/admin'||clean.startsWith('/admin/')){
      // The panel shell holds no data; every read and write behind it needs a server session.
      res.writeHead(200,{...common,'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Frame-Options':'DENY',
        'Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"});
      res.end(req.method==='HEAD'?undefined:adminShell);return;
    }
    const candidate=resolve(root,'.'+path);
    if((candidate!==root&&!candidate.startsWith(root+sep))||path.includes('\\')||path.split('/').some(part=>part.startsWith('.'))){res.writeHead(403,common);res.end();return;}
    if(extname(path)&&extname(path)!=='.html'){
      const file=await stat(candidate).catch(()=>null);
      if(!file?.isFile()){res.writeHead(404,common);res.end();return;}
      const headers:Record<string,string|number>={...common,
        'Content-Type':mime[extname(candidate)]||'application/octet-stream','Content-Length':file.size,
        // Hashed build files never change; pages and public files are revalidated.
        'Cache-Control':path.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache'};
      if(['.mp4','.webm'].includes(extname(candidate))){
        headers['Accept-Ranges']='bytes';
        const range=req.method==='GET'&&req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
        if(range&&(range[1]||range[2])){
          const start=range[1]?Number(range[1]):Math.max(0,file.size-Number(range[2]));
          const end=range[1]&&range[2]?Math.min(Number(range[2]),file.size-1):file.size-1;
          if(start>end||start>=file.size){res.writeHead(416,{'Content-Range':'bytes */'+file.size});res.end();return;}
          headers['Content-Range']=`bytes ${start}-${end}/${file.size}`;headers['Content-Length']=end-start+1;
          res.writeHead(206,headers);
          const stream=createReadStream(candidate,{start,end});
          res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy()).pipe(res);return;
        }
      }
      res.writeHead(200,headers);res.end(req.method==='HEAD'?undefined:await readFile(candidate));return;
    }
    // Pages: known routes get their own title and description; anything else is a real 404 with the site's 404 page.
    const found=page(clean,routes,data);
    const html=renderPage(shell,found,{path:clean,indexing:indexing()&&Boolean(found),site:process.env.SITE_URL,data});
    const meta=found;
    res.writeHead(meta?200:404,{...common,'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache',...(indexing()&&meta?{}:{'X-Robots-Tag':'noindex'})});
    res.end(req.method==='HEAD'?undefined:html);
  }catch(error){console.error('İstek hatası:',error instanceof Error?error.message:'bilinmiyor');if(!res.headersSent)res.writeHead(500,common);res.end();}
}).listen(port,host,()=>console.log('DDO: http://'+host+':'+port+(indexing()?'':' (önizleme: noindex)')));
