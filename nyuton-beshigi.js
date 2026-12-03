// Fizika Creator extension: Nyuton beshigi (impuls va energiya saqlanishi)
(()=>{
const C=lab.CANNON,T=lab.THREE;
const R=.3,GAP=.602,H=4.6,L=2.5,N=5;
let M=null,ang=45,cnt=1,group=null;

function visuals(){
  group=new T.Group();
  const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.4,metalness:.5});
  const box=(w,h,d,c,x,y,z=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;group.add(m);return m};
  const w=(N-1)*GAP/2+.9;
  box(2*w,.12,.12,0x555b66,0,H+.1,0);          // yuqori to‘sin
  box(.14,H+.1,.14,0x555b66,-w,(H+.1)/2,0);    // chap tayanch
  box(.14,H+.1,.14,0x555b66,w,(H+.1)/2,0);     // o‘ng tayanch
  box(2*w+.6,.1,1,0x8d6e63,0,-.05,0);          // asos
  lab.scene.add(group);
}
function stop(){M=null;if(group){lab.scene.remove(group);group=null}}

function start(){
  stop();lab.clear();lab.G.g=9.81;lab.G.spd=1;
  const P=(t,x,y,o)=>lab.place(t,x,y,0,o);
  const a=ang*Math.PI/180,x0=-(N-1)*GAP/2,balls=[];
  for(let i=0;i<N;i++){
    const ax=x0+i*GAP,anchor=P('nb_ilgak',ax,H);
    let x=ax,y=H-L;
    if(i<cnt){x=ax-L*Math.sin(a);y=H-L*Math.cos(a)}   // chetga tortilgan sharlar
    const b=P('nb_shar',x,y);
    b.b.collisionFilterGroup=2;b.b.collisionFilterMask=1;   // sharlar bir-biri bilan dvigatel orqali to‘qnashmaydi
    lab.link(anchor,b,'rope');balls.push(b);
  }
  M={balls,t:0};
  visuals();lab.run=true;
  if(lab.on3){lab.cam.th=0;lab.cam.ph=1.35}
  lab.cam.r=8;lab.cam.t.set(0,2.8,0);
}

// Sharlar orasidagi to‘qnashuv qo‘lda hisoblanadi: bir zumda, deyarli elastik (e≈1),
// shuning uchun impuls zanjir bo‘ylab uzatiladi va oraliq sharlar ergashib ketmaydi.
const E=.995;
function collide(){
  const bs=M.balls;
  for(let pass=0;pass<4;pass++)for(let i=0;i<bs.length-1;i++){
    const a=bs[i].b,b=bs[i+1].b,dx=b.position.x-a.position.x,dy=b.position.y-a.position.y,d=Math.hypot(dx,dy)||1e-6;
    if(d>2*R+.0004)continue;
    const nx=dx/d,ny=dy/d,ov=2*R-d;
    if(ov>0){a.position.x-=nx*ov/2;a.position.y-=ny*ov/2;b.position.x+=nx*ov/2;b.position.y+=ny*ov/2}
    const rv=(b.velocity.x-a.velocity.x)*nx+(b.velocity.y-a.velocity.y)*ny;
    if(rv>=0)continue;
    const ia=a.invMass,ib=b.invMass,J=-(1+E)*rv/(ia+ib);
    a.velocity.x-=J*ia*nx;a.velocity.y-=J*ia*ny;b.velocity.x+=J*ib*nx;b.velocity.y+=J*ib*ny;
  }
}
// Tekislikda qolishi uchun z o‘qi bo‘yicha harakat va aylanish o‘chiriladi
function onStep(){
  if(!M)return;
  if(!lab.objs.includes(M.balls[0])){stop();return}
  for(const o of M.balls){const b=o.b;b.position.z=0;b.velocity.z=0;b.angularVelocity.set(0,0,0);b.quaternion.set(0,0,0,1)}
  collide();
}

KL.extension({
  id:'nyuton',name:'Nyuton beshigi',
  types:{
    nb_shar:{n:'Po‘lat shar',s:'sph',d:[2*R,2*R,2*R],rho:7800,mu:.02,e:.98,c:'#cfd8dc'},
    nb_ilgak:{n:'Osma ilgak',d:[.1,.1,.1],c:'#222222',fix:1}
  },
  presets:[{name:'🔔 Nyuton beshigi',desc:'Bosing: chetdagi shar qo‘yib yuboriladi, impuls oxirgi sharga uzatiladi.',
    run:()=>{start();const c=document.querySelector('#xp [data-x=close]');if(c)c.click()}}],
  actions:[{name:'🔁 Beshikni qayta boshlash',run:start}],
  panels:[{id:'beshik',name:'Nyuton beshigi',
    render:el=>{
      el.innerHTML='<div class="xg"><button class="mb" data-n="go">▶ Boshlash</button></div>'+
        '<div class="xr"><span>Burchak</span><b class="na"></b></div><input type="range" data-r="a" min="10" max="70" step="5" value="'+ang+'">'+
        '<div class="xr"><span>Tortilgan sharlar soni</span><b class="nc"></b></div><input type="range" data-r="c" min="1" max="3" step="1" value="'+cnt+'">'+
        '<div class="nl"></div><p class="xn">Davr: T = 2π√(l/g). Impuls p = Σmv va kinetik energiya E = Σmv²/2 deyarli saqlanadi. O‘zgartirgach qayta boshlang.</p>';
      el.oninput=e=>{const r=e.target.dataset.r;if(r=='a')ang=+e.target.value;if(r=='c')cnt=+e.target.value};
      el.onclick=e=>{if(e.target.dataset.n=='go')start()}},
    update:el=>{
      el.querySelector('.na').textContent=ang+'°';
      el.querySelector('.nc').textContent=cnt;
      let p=0,E=0,v=[];
      if(M)for(const o of M.balls){const b=o.b,m=b.mass||0;p+=m*b.velocity.x;E+=.5*m*b.velocity.dot(b.velocity);v.push(b.velocity.length())}
      const T0=2*Math.PI*Math.sqrt(L/9.81);
      el.querySelector('.nl').innerHTML=
        '<div class="xr"><span>Davr T</span><b>'+T0.toFixed(2)+' s</b></div>'+
        '<div class="xr"><span>Impuls p</span><b>'+(p/1000).toFixed(2)+' t·m/s</b></div>'+
        '<div class="xr"><span>Kinetik energiya</span><b>'+(E/1000).toFixed(2)+' kJ</b></div>'+
        (M?'<div class="xr"><span>Tezliklar (m/s)</span><b>'+v.map(x=>x.toFixed(1)).join(' · ')+'</b></div>':'')}}],
  setup:()=>lab.world.addEventListener('postStep',onStep),
  dispose:()=>{lab.world.removeEventListener('postStep',onStep);stop()}
});
})();
