// node render.js <three/build dir> <out dir> [width] [t1,t2,...]   (without times: whole clip, 12 drawings/s)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,three,out,w='1080',list]=process.argv,WK=4;fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,s)=>{const u=q.url.split('?')[0],f=u.startsWith('/three/')?path.join(three,path.basename(u)):path.join(__dirname,path.basename(u)||'index.html');fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html'}[path.extname(f)]||'application/octet-stream'});s.end(d)})}).listen(0,'127.0.0.1',async()=>{
 const N=(40-+/ST=([\d.]+)/.exec(fs.readFileSync(path.join(__dirname,'words.js'),'utf8'))[1])*12;const jobs=list?list.split(',').map(t=>[+t,`t${t}`]):[...Array(Math.ceil(N)).keys()].map(i=>[i/12,String(i).padStart(4,'0')]);let done=0;
 await Promise.all([...Array(Math.min(WK,jobs.length))].map(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,900))});p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?w=${w}`);await p.waitForFunction('window.ready',null,{timeout:40000});
  while(jobs.length){const[t,n]=jobs.shift(),f=path.join(out,n+'.jpg');if(!list&&fs.existsSync(f))continue;const d=await p.evaluate(t=>{renderAt(t);return document.querySelector('canvas').toDataURL('image/jpeg',.95)},t);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));done++}
  await b.close()}));console.log('frames',done);srv.close()});
