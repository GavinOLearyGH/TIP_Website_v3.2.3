// Read-only existence and metadata checks on the already deployed Pages preview.
const base='https://gavinolearygh.github.io/TIP_Website_v3.2.3/v4-preview/';
const paths=['','games/','studio/','tipos/'];
let bad=0;
for(const path of paths){const u=new URL(path,base);u.searchParams.set('verify','4.3.1');try{const r=await fetch(u,{signal:AbortSignal.timeout(20000)});const text=await r.text();const pass=r.ok&&text.includes('v=4.3.1')&&text.includes('noindex,nofollow')&&text.includes('https://www.theirishpar.com/' + path);console.log('PUBLIC_PAGE '+JSON.stringify({path,status:r.status,pass}));if(!pass)bad++;}catch(e){console.log('PUBLIC_PAGE '+JSON.stringify({path,error:e.message}));bad++}}
for(const file of ['master-crest.png','favicon.ico','favicon-32.png','favicon-48.png','apple-touch-icon.png']){try{const r=await fetch(base+'identity/'+file,{signal:AbortSignal.timeout(20000)});const type=r.headers.get('content-type');const data=await r.arrayBuffer();const pass=r.ok&&(file.endsWith('.png')?type?.includes('image/png'):type?.includes('icon'))&&data.byteLength>0;console.log('PUBLIC_IDENTITY '+JSON.stringify({file,status:r.status,type,bytes:data.byteLength,pass}));if(!pass)bad++;}catch(e){console.log('PUBLIC_IDENTITY '+JSON.stringify({file,error:e.message}));bad++}}
console.log('PUBLIC PREVIEW SUMMARY: '+(9-bad)+'/9');if(bad)process.exitCode=1;
