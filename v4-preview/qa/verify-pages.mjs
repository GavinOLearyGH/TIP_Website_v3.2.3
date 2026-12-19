// Read-only existence and metadata checks on the already deployed Pages preview.
const base='https://gavinolearygh.github.io/TIP_Website_v3.2.3/v4-preview/';
const paths=['','games/','studio/','tipos/'];
// Pages deploy runs independently; tolerate a short propagation delay.
for(let attempt=0;attempt<20;attempt++){try{const r=await fetch(base+'?verify=4.4.0-'+attempt,{signal:AbortSignal.timeout(10000)});if(r.ok&&(await r.text()).includes('v=4.4.0'))break;}catch{}await new Promise(r=>setTimeout(r,5000));}
let bad=0;
for(const path of paths){const u=new URL(path,base);u.searchParams.set('verify','4.4.0');try{const r=await fetch(u,{signal:AbortSignal.timeout(20000)});const text=await r.text();const pass=r.ok&&text.includes('v=4.4.0')&&text.includes('noindex,nofollow')&&text.includes('https://www.theirishpar.com/' + path);console.log('PUBLIC_PAGE '+JSON.stringify({path,status:r.status,pass}));if(!pass)bad++;}catch(e){console.log('PUBLIC_PAGE '+JSON.stringify({path,error:e.message}));bad++}}
for(const file of ['master-crest.png','favicon.ico','favicon-32.png','favicon-48.png','apple-touch-icon.png']){try{const r=await fetch(base+'identity/'+file,{signal:AbortSignal.timeout(20000)});const type=r.headers.get('content-type');const data=await r.arrayBuffer();const pass=r.ok&&(file.endsWith('.png')?type?.includes('image/png'):type?.includes('icon'))&&data.byteLength>0;console.log('PUBLIC_IDENTITY '+JSON.stringify({file,status:r.status,type,bytes:data.byteLength,pass}));if(!pass)bad++;}catch(e){console.log('PUBLIC_IDENTITY '+JSON.stringify({file,error:e.message}));bad++}}
const media=['tipdaily-hole6','tipwars','tipdots','tipstudio','tipcoach','tip7','tip9','tipclubhouse'];
for(const name of media){try{const r=await fetch(base+'media/'+name+'-v44.webp',{signal:AbortSignal.timeout(20000)});const pass=r.ok&&r.headers.get('content-type')?.includes('image/webp')&&(await r.arrayBuffer()).byteLength>0;console.log('PUBLIC_IMAGE '+JSON.stringify({name,status:r.status,pass}));if(!pass)bad++;}catch(e){bad++;console.log('PUBLIC_IMAGE '+JSON.stringify({name,error:e.message}));}}
console.log('PUBLIC PREVIEW SUMMARY: '+(17-bad)+'/17');if(bad)process.exitCode=1;
