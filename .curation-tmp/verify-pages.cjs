const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),assert=require('assert/strict'),crypto=require('crypto');
process.env.NODE_ENV='production';process.env.GABRIELA_ALLOW_SETUP='1';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gabriela-expanded-'));process.env.GABRIELA_DATA_DIR=temp;
const host='127.0.0.1:3016',pipe='\\\\.\\pipe\\gab-check-'+crypto.randomUUID(),app=require('next')({dev:false,hostname:'127.0.0.1',port:3016}),server=http.createServer(app.getRequestHandler());let cookie='';
function req(url,method='GET',json){return new Promise((resolve,reject)=>{const body=json?Buffer.from(JSON.stringify(json)):null;const headers={host,origin:'http://'+host,cookie};if(body)Object.assign(headers,{'content-type':'application/json','content-length':body.length});const r=http.request({socketPath:pipe,path:url,method,headers,agent:false},s=>{const chunks=[];s.on('data',c=>chunks.push(c));s.on('end',()=>resolve({status:s.statusCode,headers:s.headers,text:Buffer.concat(chunks).toString()}));});r.on('error',reject);r.end(body);});}
async function check(){
 await app.prepare();await new Promise((ok,no)=>server.once('error',no).listen(pipe,ok));
 const seed=JSON.parse(fs.readFileSync('data/seed.json','utf8'));
 const slugs={social:'social-media-specialist',creator:'content-creator',photo:'photography'};
 async function page(url){const r=await req(url);assert.equal(r.status,200,url);return r.text.split('<script>self.__next_f')[0];}
 const cards=html=>(html.match(/class="project-card"/g)||[]).length;
 assert.equal(cards(await page('/')),3);assert.equal(cards(await page('/portfolio')),37);
 for(const [key,slug] of Object.entries(slugs)){
   const html=await page('/portfolio?service='+slug);
   assert.equal(cards(html),seed.projects.filter(p=>p.category===key||p.alsoIn===key).length);
   assert(html.includes('href="/portfolio"'));assert(html.includes('?service='+slug));
 }
 for(const p of seed.projects){const html=await page('/work/'+p.id);for(const m of p.media)assert(html.includes(m.src));}
 for(const route of ['/about','/clients','/services','/contact'])assert(!(await page(route)).toLowerCase().includes('digital marketing'));
 let r=await req('/admin/enquiries');assert([303,307,308].includes(r.status));
 const id=crypto.randomUUID(),data={id,name:'QA Visitor',email:'qa@example.com',service:'photography',message:'An isolated project brief for QA.'};
 r=await req('/api/enquiries','POST',{...data,message:''});assert.equal(r.status,400);
 for(let i=0;i<2;i++){r=await req('/api/enquiries','POST',data);assert.equal(r.status,201,r.text);}
 assert.equal(fs.readdirSync(path.join(temp,'enquiries')).length,1);
 r=await req('/api/admin/session','POST',{action:'setup',password:crypto.randomUUID()});assert.equal(r.status,200);cookie=r.headers['set-cookie'][0].split(';')[0];
 assert((await page('/admin/enquiries')).includes(data.message));r=await req('/admin');assert(r.text.includes('Service pages'));
 const flights=[...r.text.matchAll(/self\.__next_f\.push\(\[1,("(?:\\.|[^"\\])*")\]\)/g)].map(m=>JSON.parse(m[1])).join('');
 const version=flights.match(/"version":"([a-f0-9]{64})"/)[1];
 Object.assign(seed.profile,{hero:'/media/hero.webp',detail:'/media/hero-detail.webp',aboutImage:'/media/about.webp',headline:'Stories with',emphasis:'perspective.'});
 seed.serviceCopy={photo:{description:'Example photography service brief.',deliverables:['Example deliverable']}};
 r=await req('/api/admin/content','PUT',{revision:version,data:seed});assert.equal(r.status,200,r.text.slice(0,130));
 assert((await page('/services')).includes('Example deliverable'));assert((await page('/about')).includes('Combined client following'));
 console.log('PASS 3 featured projects, 37 projects, 3 service filters, case study media, reference pages, admin configuration, submission validation, duplicate prevention and authenticated inbox.');
 fs.unlinkSync(path.join(temp,'enquiries',id+'.json'));fs.rmdirSync(path.join(temp,'enquiries'));
}
check().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{server.closeAllConnections();server.close();await app.close();for(const n of ['portfolio.json','admin.json'])fs.rmSync(path.join(temp,n),{force:true});fs.rmdirSync(temp);process.exit(process.exitCode||0);});

