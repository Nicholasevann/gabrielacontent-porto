const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),assert=require('assert/strict'),crypto=require('crypto');
process.env.NODE_ENV='production';process.env.GABRIELA_ALLOW_SETUP='1';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gabriela-expanded-'));process.env.GABRIELA_DATA_DIR=temp;
const host='127.0.0.1:3016',pipe='\\\\.\\pipe\\gab-check-'+crypto.randomUUID(),app=require('next')({dev:false,hostname:'127.0.0.1',port:3016}),server=http.createServer(app.getRequestHandler());let cookie='';
function req(url,method='GET',json){return new Promise((resolve,reject)=>{const body=json?Buffer.from(JSON.stringify(json)):null;const headers={host,origin:'http://'+host,cookie};if(body)Object.assign(headers,{'content-type':'application/json','content-length':body.length});const r=http.request({socketPath:pipe,path:url,method,headers,agent:false},s=>{const chunks=[];s.on('data',c=>chunks.push(c));s.on('end',()=>resolve({status:s.statusCode,headers:s.headers,text:Buffer.concat(chunks).toString()}));});r.on('error',reject);r.end(body);});}
async function check(){
 await app.prepare();await new Promise((ok,no)=>server.once('error',no).listen(pipe,ok));
 const seed=JSON.parse(fs.readFileSync('data/seed.json','utf8'));const home=await req('/');assert.equal(home.status,200);assert(home.text.includes('Haley Kim'));assert(home.text.includes('Social &amp; Digital Marketing'));
 for(const project of seed.projects){const r=await req('/work/'+project.id);assert.equal(r.status,200,project.id);assert(r.text.includes(project.source.split('&')[0]),project.id); for(const m of project.media)assert(r.text.includes(m.src),m.src);}
 let r=await req('/api/admin/session','POST',{action:'setup',password:crypto.randomUUID()});assert.equal(r.status,200);cookie=r.headers['set-cookie'][0].split(';')[0];r=await req('/admin');assert.equal(r.status,200);assert(r.text.includes('Client feedback'));
 const flights=[...r.text.matchAll(/self\.__next_f\.push\(\[1,("(?:\\.|[^"\\])*")\]\)/g)].map(m=>JSON.parse(m[1])).join('');
 const version=flights.match(/"version":"([a-f0-9]{64})"/)[1];
 Object.assign(seed.profile,{hero:'/media/hero.webp',detail:'/media/hero-detail.webp',aboutImage:'/media/about.webp',headline:'Stories with',emphasis:'perspective.'});
 r=await req('/api/admin/content','PUT',{revision:version,data:seed});assert.equal(r.status,200,r.text.slice(0,200));
 const saved=JSON.parse(r.text).data;assert.equal(saved.projects.length,37);
 for(const [i,p] of saved.projects.entries()){const orig=seed.projects[i];assert.equal(p.source,orig.source);assert.equal(p.alsoIn,orig.alsoIn);assert.equal(p.focus,orig.focus);assert.equal(p.result||'',orig.result||'');assert.deepEqual(p.media,orig.media);}
 assert.equal(saved.profile.instagram,seed.profile.instagram);assert.equal(saved.profile.feedback,seed.profile.feedback);
 console.log('PASS: homepage, 37 project pages with source and gallery, admin round-trip of new fields and all 227 gallery items.');
}
check().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{server.closeAllConnections();server.close();await app.close();for(const n of ['portfolio.json','admin.json'])fs.rmSync(path.join(temp,n),{force:true});fs.rmdirSync(temp);process.exit(process.exitCode||0);});
