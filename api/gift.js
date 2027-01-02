// The short link /g/<name>: messengers see who gives the diary, people go straight to the gift.
const Giver=require('../dist/giver.js');
const html=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
module.exports=(req,res)=>{
  const code=new URL(req.url,'http://x').searchParams.get('g')||req.query?.g||'',name=Giver.read(code),title=html(Giver.line(name)),to='/?gift&'+new URLSearchParams({from:name});
  res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','public, max-age=0, s-maxage=86400');res.setHeader('X-Robots-Tag','noindex');
  res.end(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${title}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta property="og:site_name" content="Мой 2027"><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="Нажми, чтобы открыть подарок"><meta property="og:image" content="https://365moments.vercel.app/gift-preview-any.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><style>html{background:#17353f}a{display:block;margin:40vh 20px 0;text-align:center;color:#fff8e8;font:24px Georgia,serif}</style><script>location.replace(${JSON.stringify(to).replace(/</g,'\\u003c')})</script></head><body><noscript><a href="${html(to)}">Открыть подарок</a></noscript></body></html>`);
};
