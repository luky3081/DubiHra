/* HrejDubí – Herní logika: stav, mise, kolize, hlavní smyčka */
// stav
const p={x:SP.x,z:SP.z,r:0};let drive=null,started=0,money=0,mi=-1;
const mk=new THREE.Mesh(new THREE.CylinderGeometry(4,4,40,16,1,true),new THREE.MeshBasicMaterial({color:0xf5b700,transparent:true,opacity:.4,side:2}));scene.add(mk);
function nextM(){let n;do n=Math.floor(R()*MS.length);while(n==mi);mi=n;mk.position.set(MS[n].x,GY(MS[n].x,MS[n].z)+20,MS[n].z)}nextM();
function toast(s){const e=$('msg');e.textContent=s;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.opacity=0,2200)}
function toggleCar(){if(!started)return;if(drive){const c=drive;p.x=c.x-Math.cos(c.r)*2.8;p.z=c.z+Math.sin(c.r)*2.8;col(p,.7);drive=null;pm.visible=true;c.v=0}
else{let b=null,bd=5;for(const c of cars){const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;b=c}}if(b){drive=b;pm.visible=false;toast('Ukradl jsi auto! 🚗')}else toast('Žádné auto poblíž')}}
function update(dt){
const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
if(drive){const c=drive,gr=GRIP[roadAt(c.x,c.z)];c.v+=(f*18*gr-c.v*.55)*dt;if(Math.abs(c.v)>32.7*gr)c.v*=Math.pow(.3,dt);if(!f)c.v*=Math.pow(.5,dt);if(keys.Space)c.v*=Math.pow(.02,dt);
c.r-=s*Math.max(-1,Math.min(1,c.v/6))*1.6*dt;c.x+=Math.sin(c.r)*c.v*dt;c.z+=Math.cos(c.r)*c.v*dt;
if(col(c,2.2))c.v*=-.35;p.x=c.x;p.z=c.z;p.r=c.r}
else{p.r-=s*2.2*dt;const v=f>0?(keys.ShiftLeft?9:5)*f:3*f;p.x+=Math.sin(p.r)*v*dt;p.z+=Math.cos(p.r)*v*dt;col(p,.7)}
for(const c of cars){const sx=Math.sin(c.r)*2,sz=Math.cos(c.r)*2;c.m.position.set(c.x,GY(c.x,c.z),c.z);c.m.rotation.y=c.r;c.m.rotation.x=-Math.atan((GY(c.x+sx,c.z+sz)-GY(c.x-sx,c.z-sz))/4)}
pm.position.set(p.x,GY(p.x,p.z),p.z);pm.rotation.y=p.r;
const fx=Math.sin(p.r),fz=Math.cos(p.r),k=drive?9:5.5,h=drive?4.2:3;
const gy=GY(p.x,p.z),cx=p.x-fx*k,cz=p.z-fz*k;cam.position.lerp(new THREE.Vector3(cx,Math.max(gy+h,GY(cx,cz)+2),cz),1-Math.exp(-6*dt));cam.position.y=Math.max(cam.position.y,GY(cam.position.x,cam.position.z)+1.5);cam.lookAt(p.x+fx*3,gy+1.6,p.z+fz*3);
const M=MS[mi];mk.position.y=GY(M.x,M.z)+20+Math.sin(performance.now()/300);
if(Math.hypot(p.x-M.x,p.z-M.z)<7||(M.b&&pd(M.b,p.x,p.z).d<5)){money+=100;toast('Hotovo: '+M.n+' +100 Kč');nextM()}
const nl=place(p.x,p.z);
$('hud').innerHTML=`💰 ${money} Kč<br>📦 ${M.v}: <b>${M.n}</b> (${Math.round(Math.hypot(p.x-M.x,p.z-M.z))} m)`;
$('loc').textContent=`📍 ${nl}`+(drive?` · ${Math.round(Math.abs(drive.v)*3.6)} km/h`:' · E = nastoupit do auta')}
cam.position.set(p.x-5,3,p.z);let last=0;
(function tick(t){requestAnimationFrame(tick);const dt=Math.min((t-last)/1000,.05);last=t;if(started)update(dt);ren.render(scene,cam)})(0);
