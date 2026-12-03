// Fizika Creator extension: Zanjirli reaksiya mashinasi
(()=>{
const C=lab.CANNON,T=lab.THREE,DT=1/120;
const NAMES=['Prujina sharni otadi','Domino zanjiri','Shar suvga tushadi','Mayatnik minorani uradi'];
let M=null,K=2100,follow=true,group=null,coil=null,plate=null,panelEl=null;

function visuals(){
  group=new T.Group();
  const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.5});
  const box=(w,h,d,c,x,y,z=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;group.add(m);return m};
  box(.2,.9,1,0x555b66,-7.95,3.45);                       // prujina tayanchi
  plate=box(.08,.55,.7,0xffd166,-7.33,3.3);
  [[-8,1.4],[-4.5,1.4],[-1,1.4]].forEach(([x])=>box(.18,2.8,.18,0x5d4037,x,1.4,-.5)); // deka ustunlari
  box(.12,4.3,.12,0x555b66,5.5,2.15,-.7);box(.1,.1,.8,0x555b66,5.5,4.2,-.35);          // mayatnik ustuni
  box(.08,2.6,.08,0xeeeeee,8,1.3);
  M.flag=box(.8,.45,.04,0xef4444,8.42,.35);                // g‘alaba bayrog‘i
  coil=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xff6b6b}));coil.frustumCulled=false;group.add(coil);
  lab.scene.add(group);drawSpring(-7.33);
}
function drawSpring(end){
  plate.position.x=end;const p=[];
  for(let i=0;i<=160;i++){const u=i/160,a=u*Math.PI*20;p.push(new T.Vector3(-7.85+(end+7.85)*u,3.3+Math.sin(a)*.18,Math.cos(a)*.18))}
  coil.geometry.setFromPoints(p);
}
function stop(){M=null;if(group){lab.scene.remove(group);group=null}}

function start(){
  stop();lab.clear();lab.G.g=9.81;lab.G.spd=1;
  const P=(t,x,y,o)=>lab.place(t,x,y,0,o);
  P('zm_deka',-4.1,2.9);
  const b1=P('zm_shar1',-7,3.301);
  const dom=[0,1,2,3,4,5].map(i=>P('zm_domino',-4.4+i*.55,3.501));
  const b2=P('zm_shar2',-.9,3.251);
  const tank=P('tank',1.25,0,{d:[2.8,1.2,1.4],lv:.8});
  const wood=P('wood',2.2,1,{d:[.4,.4,.4]});
  const anchor=P('zm_ilgak',5.5,4.2), bob=P('zm_yuk',2.8,3.475);
  lab.link(anchor,bob,'rope');
  P('zm_tagkursi',6.1,.45);
  const tower=[0,1,2].map(i=>P('zm_gisht',6.1,1.126+i*.452));
  M={b1,b2,dom,bob,tower,tank,all:[b1,b2,wood,bob,...dom,...tower],stage:0,t:0,st:0,wait:1.5,help:0,done:false};
  visuals();lab.run=true;
  if(lab.on3){lab.cam.th=0;lab.cam.ph=1.35}
  lab.cam.r=8;lab.cam.t.set(-6.2,3,0);
}

const tilt=o=>Math.abs(2*Math.atan2(o.b.quaternion.z,o.b.quaternion.w));
function release(o){const b=o.b,m=o.rho*Math.PI*o.d[0]**3/6;o.fix=0;b.mass=m;b.type=C.Body.DYNAMIC;b.updateMassProperties();b.invMass=1/m;b.velocity.set(0,0,0);b.wakeUp()}
function next(msg){M.stage++;M.st=0;lab.toast(msg)}
// Bosqich to‘xtab qolsa, kichik yordam turtkisi beriladi va hisobga yoziladi
function nudge(){
  M.help++;M.st=0;const s=M.stage;
  if(s==0)M.b1.b.velocity.x=3.5;
  else if(s==1){const d=M.dom.find(o=>tilt(o)<.35)||M.dom[5];d.b.angularVelocity.z=-3}
  else if(s==2){const b=M.b2.b;if(b.position.y>2.8){b.velocity.x=1.8}else{b.position.set(1,2.4,0);b.velocity.set(0,0,0)}}
  else M.tower[2].b.velocity.x=3;
  lab.toast('Yordam turtkisi berildi ('+M.help+')');
}
function onStep(){
  if(!M)return;
  if(!lab.objs.includes(M.b1)){stop();return}
  for(const o of M.all){const b=o.b;if(!b.mass)continue;const q=b.quaternion;b.position.z=0;b.velocity.z=0;b.angularVelocity.x=b.angularVelocity.y=0;q.x=q.y=0;q.normalize()}
  if(M.wait>0){M.wait-=DT;return}
  const b=M.b1.b,x=-6.2-b.position.x;
  if(!M.freed){ if(x>0&&b.position.y>3) b.velocity.x+=K*x/b.mass*DT; else M.freed=true }
  if(M.done)return;
  M.t+=DT;M.st+=DT;
  const s=M.stage,p=M.b2.b.position;
  if(s==0&&b.position.x>-4.85)next('Dominolar boshlandi');
  else if(s==1&&tilt(M.dom[5])>.6)next('Oxirgi domino sharni itardi');
  else if(s==2&&p.x>-.2&&p.x<2.7&&p.y<1.7){release(M.bob);next('Datchik: mayatnik qoʻyib yuborildi')}
  else if(s==3&&M.tower.some(o=>o.b.position.y<.8)){M.stage=4;M.done=true;lab.toast('🏁 Tajriba tugadi: '+M.t.toFixed(1)+' s')}
  else if(M.st>6)nudge();
}

KL.extension({
  id:'zanjir',name:'Zanjir mashina',
  types:{
    zm_shar1:{n:'Otiluvchi shar',s:'sph',d:[.6,.6,.6],rho:600,mu:.6,e:.1,c:'#ef4444'},
    zm_shar2:{n:'Yengil shar',s:'sph',d:[.5,.5,.5],rho:250,mu:.5,e:.2,c:'#ffd166'},
    zm_domino:{n:'Domino',d:[.15,1,.5],rho:500,mu:.6,e:0,c:'#f5f1de'},
    zm_deka:{n:'Supa',d:[8.2,.2,1.2],mu:.6,e:0,c:'#8d6e63',fix:1},
    zm_ilgak:{n:'Ilgak',d:[.15,.15,.15],c:'#222222',fix:1},
    zm_yuk:{n:'Mayatnik yuki',s:'sph',d:[.6,.6,.6],rho:3000,mu:.4,e:.1,c:'#64748b',fix:1},
    zm_tagkursi:{n:'Tagkursi',d:[.8,.9,.8],mu:.5,e:0,c:'#9ca3af',fix:1},
    zm_gisht:{n:'Minora kubigi',d:[.45,.45,.45],rho:500,mu:.5,e:.1,c:'#3b82c4'}
  },
  presets:[{name:'⚙️ Zanjirli reaksiya',desc:'Bosing: 1,5 soniyadan keyin prujina oʻzi ishga tushadi.',
    run:()=>{start();const c=document.querySelector('#xp [data-x=close]');if(c)c.click()}}],
  actions:[{name:'🔁 Tajribani qayta boshlash',run:start}],
  panels:[{id:'holat',name:'Zanjir mashina',
    render:el=>{
      el.innerHTML='<div class="xg"><button class="mb" data-z="go">▶ Boshlash</button><button class="mb" data-z="cam">Kamera kuzatuvi</button></div><div class="xr"><span>Prujina bikrligi k</span><b class="zk"></b></div><input type="range" min="1200" max="3500" step="50" value="'+K+'"><div class="zs"></div><p class="xn">Energiya: E = kx²/2, x = 0,8 m. k oʻzgarsa, qayta boshlang.</p>';
      el.querySelector('input').oninput=e=>K=+e.target.value;
      el.onclick=e=>{const a=e.target.dataset.z;if(a=='go')start();if(a=='cam')follow=!follow}},
    update:el=>{
      el.querySelector('.zk').textContent=K+' N/m ('+(K*.32).toFixed(0)+' J)';
      el.querySelector('.zs').innerHTML=NAMES.map((n,i)=>'<div class="xr"><span>'+n+'</span><b>'+(M&&M.stage>i?'✓':M&&M.stage==i?'…':'–')+'</b></div>').join('')+(M?'<div class="xr"><span>Vaqt / yordam turtkilari</span><b>'+M.t.toFixed(1)+' s / '+M.help+'</b></div>':'')+'<div class="xr"><span>Kamera kuzatuvi</span><b>'+(follow?'yoniq':'oʻchiq')+'</b></div>'}}],
  on:{tick:dt=>{
    if(!M||!group)return;
    drawSpring(M.freed?-6.53:Math.min(-6.53,M.b1.b.position.x-.33));
    if(M.done)M.flag.position.y=Math.min(2.35,M.flag.position.y+dt);
    if(!follow||M.done&&M.flag.position.y>2.3)return;
    const f=M.done?{x:7,y:1.8}:[M.b1,M.dom[3],M.b2,M.bob][M.stage].b.position,k=Math.min(1,dt*2.5),c=lab.cam.t;
    c.x+=(f.x-c.x)*k;c.y+=(Math.max(1.5,f.y)-c.y)*k}},
  setup:()=>lab.world.addEventListener('postStep',onStep),
  dispose:()=>{lab.world.removeEventListener('postStep',onStep);stop()}
});
})();
