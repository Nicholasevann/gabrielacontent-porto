const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),assert=require('assert/strict'),crypto=require('crypto');
process.env.NODE_ENV='production';process.env.GABRIELA_ALLOW_SETUP='1';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gabriela-expanded-'));process.env.GABRIELA_DATA_DIR=temp;
const host='127.0.0.1:3016',pipe='\\\\.\\pipe\\gab-check-'+crypto.randomUUID(),app=require('next')({dev:false,hostname:'127.0.0.1',port:3016}),server=http.createServer(app.getRequestHandler());let cookie='';
function req(url,method='GET',json){return new Promise((resolve,reject)=>{const body=json?Buffer.from(JSON.stringify(json)):null;const headers={host,origin:'http://'+host,cookie};if(body)Object.assign(headers,{'content-type':'application/json','content-length':body.length});const r=http.request({socketPath:pipe,path:url,method,headers,agent:false},s=>{const chunks=[];s.on('data',c=>chunks.push(c));s.on('end',()=>resolve({status:s.statusCode,headers:s.headers,text:Buffer.concat(chunks).toString()}));});r.on('error',reject);r.end(body);});}
async function check() {
  await app.prepare();
  await new Promise((yes,no)=>server.once('error',no).listen(pipe,yes));
  const response=await req('/'); assert.equal(response.status,200);
  const home=response.text.split('<script>self.__next_f')[0];
  for(const key of ['services','portfolio','clients','about','contact']){
    assert(home.includes('id="'+key+'"') && home.includes('href="#'+key+'"'),key);
    const legacy=await req('/'+key); assert.equal(legacy.status,307,key); assert.equal(legacy.headers.location,'/#'+key);
  }
  assert.equal(home.match(/class="project-card"/g)?.length,3);
  for(const expected of ['https://nelens.id/en','/media/about.webp','class="contact-form"','Haley Kim','CleanTok','Sleepfolio','Client feedback','Achievements','Partnerships','Show all 15 projects'])assert(home.includes(expected),expected);
  const seed=JSON.parse(fs.readFileSync('data/seed.json','utf8'));
  for(const project of seed.projects){
    const creator=project.category==='creator'||project.alsoIn==='creator';
    const legacy=await req('/work/'+project.id);assert.equal(legacy.headers.location,creator?'/?project='+project.id+'#portfolio':'/#portfolio');
    if(creator) for(const asset of [project.cover,...project.media.map(m=>m.src)]) if(asset.startsWith('/media/')) assert(fs.existsSync('public'+asset),asset);
  }
  assert.equal((await req('/work/missing-project')).status,404);
  assert.equal((await req('/admin/enquiries')).status,307);
  const id=crypto.randomUUID(),data={id,name:'Demo Visitor',email:'qa@example.com',service:'content-creator',message:'An isolated content creator brief for QA.'};
  assert.equal((await req('/api/enquiries','POST',{...data,message:'x'})).status,400);
  for(let i=0;i<2;i++)assert.equal((await req('/api/enquiries','POST',data)).status,201);
  assert.equal(fs.readdirSync(path.join(temp,'enquiries')).length,1);
  const login=await req('/api/admin/session','POST',{action:'setup',password:crypto.randomUUID()});assert.equal(login.status,200);cookie=login.headers['set-cookie'][0].split(';')[0];
  const inbox=(await req('/admin/enquiries')).text;assert(inbox.includes(data.message)&&inbox.includes('Content Creator'));
  const editor=(await req('/admin')).text;assert(editor.includes('Homepage portrait (Meet Gabriela)'));

  const social = JSON.parse(fs.readFileSync('data/social-posts.json', 'utf8'));
  assert.equal(social.length,25);
  assert.equal(new Set(social.map(p=>p.url)).size,25);
  assert.equal(social.filter(p=>p.url.includes('/reel/')).length,14);
  assert.equal(social.filter(p=>p.url.includes('/p/')).length,5);
  assert.equal(social.filter(p=>p.url.includes('tiktok.com')).length,6);
  assert(!home.includes('detail-print'));assert.equal((home.match(/class="project-card social-card"/g)||[]).length,3);
  for(const post of social){const meta=await require('sharp')('public'+post.cover).metadata();assert(meta.width>100&&meta.height>100);assert.equal(meta.format,'webp');assert.equal((await req(post.cover)).status,200);}
  const flights=[...editor.matchAll(/self\.__next_f\.push\(\[1,("(?:\\.|[^"\\])*")\]\)/g)].map(m=>JSON.parse(m[1])).join('');
  const version=flights.match(/"version":"([a-f0-9]{64})"/)[1];
  const initial={...seed, profile:{hero:'/media/hero.webp',aboutImage:'/media/about.webp',headline:'Stories with',emphasis:'perspective.', ...seed.profile}, socialPosts:social};
  const saved=await req('/api/admin/content','PUT',{revision:version,data:{...initial,socialPosts:[{...social[1],title:'QA edited title'},...social.filter((_,i)=>i!==1)]}});
  assert.equal(saved.status,200,saved.text.slice(0,180));assert((await req('/')).text.includes('QA edited title'));
  const rev=JSON.parse(saved.text).revision;
  assert.equal((await req('/api/admin/content','PUT',{revision:rev,data:{...initial,socialPosts:[social[0],social[0]]}})).status,400);
  assert.equal((await req('/api/admin/content','PUT',{revision:rev,data:{...initial,socialPosts:[]}})).status,200);
  assert(!(await req('/')).text.includes('id="social-collection"'));
  fs.writeFileSync(path.join(temp,'portfolio.json'),JSON.stringify({...initial,socialPosts:undefined}));
  assert((await req('/')).text.includes('Show all 25 posts'));
  console.log('PASS all 25 covers, mixed gallery, updated portrait, validated admin save, reordering, duplicate handling, empty archive and legacy portfolio.');
  console.log('PASS homepage sections, 3 featured and 15 creator projects, all case assets, 42 legacy redirects, missing case 404, validation, retry, studio and inbox.');
}
check().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{server.closeAllConnections();server.close();await app.close();if(fs.existsSync(path.join(temp,'enquiries'))){for(const f of fs.readdirSync(path.join(temp,'enquiries')))fs.unlinkSync(path.join(temp,'enquiries',f));fs.rmdirSync(path.join(temp,'enquiries'));}for(const n of ['portfolio.json','admin.json'])fs.rmSync(path.join(temp,n),{force:true});fs.rmdirSync(temp);process.exit(process.exitCode||0);});

