/* HrejDubí – Město: skutečné budovy z OSM, kolize, ulice a doručovací místa */
const BL=BLD.b.map(r=>{const fp=Float32Array.from(r[5],v=>v/10);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
for(let i=0;i<fp.length;i+=2){x0=Math.min(x0,fp[i]);x1=Math.max(x1,fp[i]);z0=Math.min(z0,fp[i+1]);z1=Math.max(z1,fp[i+1])}
return{cx:r[0],cz:r[1],st:r[2],v0:r[3],n:r[4],fp,name:r[6],hn:r[7],ty:r[8],x0,x1,z0,z1,s:0}});
// geometrie budov: zdi pastelové, střechy zvlášť (barva se bere po plochách podle sklonu)
const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(BLD.v,x=>x/10),3));
bg.setIndex(new THREE.BufferAttribute(Uint32Array.from(BLD.i),1));
const WP=[[.96,.9,.78],[.93,.82,.68],[.88,.93,.82],[.82,.88,.95],[.97,.93,.68],[.93,.78,.74]],RP=[[.72,.32,.23],[.55,.23,.17],[.42,.42,.46],[.62,.42,.3]];
BL.forEach((b,k)=>{b.w=WP[k%6];b.rf=RP[(k*7)%4]});
const vb=new Int32Array(BLD.v.length/3);BL.forEach((b,k)=>{for(let i=b.v0;i<b.v0+b.n;i++)vb[i]=k});
const bm=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial({vertexColors:true}));scene.add(bm);
function rebuild(){const ix=bg.index.array,ps=bg.attributes.position.array,nt=ix.length/3,P=new Float32Array(nt*9),C=new Float32Array(nt*9);
for(let t=0;t<nt;t++){const a=ix[3*t]*3,b=ix[3*t+1]*3,c=ix[3*t+2]*3,ux=ps[b]-ps[a],uy=ps[b+1]-ps[a+1],uz=ps[b+2]-ps[a+2],vx=ps[c]-ps[a],vy=ps[c+1]-ps[a+1],vz=ps[c+2]-ps[a+2];
const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1,B=BL[vb[ix[3*t]]],k=Math.abs(ny)/l>.6?B.rf:B.w;
for(let q=0;q<3;q++){const s=[a,b,c][q];P.set([ps[s],ps[s+1],ps[s+2]],t*9+q*3);C.set(k,t*9+q*3)}}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();bm.geometry.dispose();bm.geometry=g}rebuild();
// barvy střech z ortofota (sytější); pod stromy a loukami zůstává výchozí barva
function tint(){const im=window.ORTOIMG;if(!im)return;const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d');x.drawImage(im,0,0);const u=TERR.uv;
for(const b of BL){const U=u[0]*b.cx+u[1]*b.cz+u[2],V=u[3]*b.cx+u[4]*b.cz+u[5],px=Math.round(U*im.width),py=Math.round((1-V)*im.height);
if(px<3||py<3||px>=im.width-3||py>=im.height-3)continue;const d=x.getImageData(px-2,py-2,5,5).data;let r=0,g=0,bl=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];bl+=d[i+2]}
const k=d.length/4*255;r/=k;g/=k;bl/=k;if(g>r&&g>=bl)continue;const m=(r+g+bl)/3,f=c=>Math.max(.12,Math.min(1,m*1.1+(c-m)*1.5));b.rf=[f(r),f(g),f(bl)]}
rebuild()}
// stromy: les podle ortofota (ne na silnici a ne v husté zástavbě) + řídké stromy podél silnic mimo zástavbu
function plant(){if(!CLS||typeof roadAt==='undefined')return;
const dens=(x,z,r)=>{let n=0;for(const b of near(x,z,r))if(Math.hypot(b.cx-x,b.cz-z)<r)n++;return n};
const onRoad=(x,z)=>roadAt(x,z)||roadAt(x+3,z)||roadAt(x-3,z)||roadAt(x,z+3)||roadAt(x,z-3);
const clear=(x,z,m=7)=>!near(x,z,9).some(b=>{const r=pd(b,x,z);return r.ins||r.d<m}),inMap=(x,z)=>x>XMIN&&x<XMAX&&z>ZMIN&&z<ZMAX;
const mt=new THREE.Matrix4(),c=new THREE.Color(),F=[];
for(let k=0,tr=0;k<9000&&tr<54000;tr++){const x=XMIN+R()*(XMAX-XMIN),z=ZMIN+R()*(ZMAX-ZMIN);if(classAt(x,z)!=0||onRoad(x,z)||!clear(x,z)||dens(x,z,35)>5)continue;F.push([x,z]);k++}
const m=new THREE.InstancedMesh(new THREE.ConeGeometry(2.3,9,6),new THREE.MeshLambertMaterial({color:0xffffff}),F.length);
F.forEach(([x,z],k)=>{const s=.8+R()*.8;mt.makeScale(s,s,s);mt.setPosition(x,HM(x,z)+4.5*s,z);m.setMatrixAt(k,mt);m.setColorAt(k,c.setHSL(.3+R()*.05,.5,.2+R()*.12))});scene.add(m);
// stromy podél silnic: asi jeden na 40 m, střídavě z obou stran, jen kde v okolí 40 m stojí nejvýš 3 budovy a není les
const S=[];for(const[cl,f]of ROADS){if(cl>1)continue;let trav=0,next=R()*15,side=R()<.5?1:-1;
for(let i=0;i+3<f.length;i+=2){const ax=f[i]/10,az=f[i+1]/10,bx=f[i+2]/10,bz=f[i+3]/10,L=Math.hypot(bx-ax,bz-az);if(L<.05)continue;const dx=(bx-ax)/L,dz=(bz-az)/L;
while(next<trav+L){const s=next-trav;next+=13+R()*8;if(R()>.45)continue;side=-side;const off=RW[cl]/2+2.8+R()*2,x=ax+dx*s-dz*off*side,z=az+dz*s+dx*off*side;
if(inMap(x,z)&&classAt(x,z)!=0&&!roadAt(x,z)&&clear(x,z,5)&&dens(x,z,40)<=3)S.push([x,z])}trav+=L}}
const tk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.3,3,5),new THREE.MeshLambertMaterial({color:0x6b4a2b}),S.length),cr=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.3,0),new THREE.MeshLambertMaterial({color:0xffffff}),S.length);
S.forEach(([x,z],k)=>{const s=.8+R()*.5,g=HM(x,z);mt.makeScale(s,s,s);mt.setPosition(x,g+1.5*s,z);tk.setMatrixAt(k,mt);mt.setPosition(x,g+4*s,z);cr.setMatrixAt(k,mt);cr.setColorAt(k,c.setHSL(.24+R()*.08,.5,.3+R()*.1))});
scene.add(tk,cr);console.log('stromy: les',F.length,'podél silnic',S.length)}
// prostorová mřížka pro rychlé kolize
const CS=40,grid=new Map();let stamp=0;
BL.forEach(b=>{for(let i=Math.floor(b.x0/CS);i<=Math.floor(b.x1/CS);i++)for(let j=Math.floor(b.z0/CS);j<=Math.floor(b.z1/CS);j++){const k=i+','+j;(grid.get(k)||grid.set(k,[]).get(k)).push(b)}});
function near(x,z,r){const o=[];stamp++;for(let i=Math.floor((x-r)/CS);i<=Math.floor((x+r)/CS);i++)for(let j=Math.floor((z-r)/CS);j<=Math.floor((z+r)/CS);j++){const a=grid.get(i+','+j);if(a)for(const b of a)if(b.s!=stamp){b.s=stamp;o.push(b)}}return o}
// nejbližší bod půdorysu a test, zda je bod uvnitř
function pd(b,x,z){const f=b.fp,n=f.length;let best=1e18,qx=0,qz=0,ins=false;
for(let i=0,j=n-2;i<n;j=i,i+=2){const ax=f[j],az=f[j+1],bx=f[i],bz=f[i+1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let t=l?((x-ax)*dx+(z-az)*dz)/l:0;t=Math.max(0,Math.min(1,t));
const cx=ax+dx*t,cz=az+dz*t,d=(x-cx)**2+(z-cz)**2;if(d<best){best=d;qx=cx;qz=cz}
if((az>z)!=(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)ins=!ins}
return{d:Math.sqrt(best),qx,qz,ins}}
// kolize kruhu s budovami a okraji mapy; vrací 1 při nárazu
function col(o,rad){let h=0;for(const b of near(o.x,o.z,rad+1)){if(o.x<b.x0-rad||o.x>b.x1+rad||o.z<b.z0-rad||o.z>b.z1+rad)continue;
const r=pd(b,o.x,o.z);let dx,dz,push;
if(r.ins){dx=r.qx-o.x;dz=r.qz-o.z;const l=Math.hypot(dx,dz)||1;push=r.d+rad;o.x+=dx/l*push;o.z+=dz/l*push;h=1}
else if(r.d<rad){dx=o.x-r.qx;dz=o.z-r.qz;const l=Math.hypot(dx,dz)||1;push=rad-r.d;o.x+=dx/l*push;o.z+=dz/l*push;h=1}}
o.x=Math.max(XMIN,Math.min(XMAX,o.x));o.z=Math.max(ZMIN,Math.min(ZMAX,o.z));return h}
// volné místo nejblíž zadanému bodu
function freePoint(x,z,r){for(let k=0;k<400;k++){const a=k*2.4,d=2+k*.35,t={x:x+Math.cos(a)*d,z:z+Math.sin(a)*d};if(!col({x:t.x,z:t.z},r+1.5))return t}return{x,z}}
// název místa: pojmenovaná budova do 35 m, jinak název silnice z OSM, jinak ulice nejbližšího domu
function place(x,z){const named=near(x,z,40).find(b=>b.name&&pd(b,x,z).d<35);if(named)return named.name;
const rn=typeof roadName!=='undefined'?roadName(x,z):null;if(rn)return rn;
let nb=null,bd=60;for(const b of near(x,z,60)){const d=Math.hypot(b.cx-x,b.cz-z);if(d<bd&&b.st>=0){bd=d;nb=b}}
return nb?BLD.streets[nb.st]:'Dubí'}
// doručovací místa: pojmenované budovy a domy podle adresy
const MS=BLD.missions.map(m=>({x:m[0],z:m[1],n:m[2],v:m[3]||'Doruč porcelán',b:BL.find(b=>b.cx==m[0]&&b.cz==m[1])}));
const cb=BL.reduce((a,b)=>Math.hypot(b.cx-BLD.center[0],b.cz-BLD.center[1])<Math.hypot(a.cx-BLD.center[0],a.cz-BLD.center[1])?b:a);
// start: data/spawn.js (kruháč, viz set_spawn.py), jinak střed zástavby
const SP=window.SPAWN?freePoint(SPAWN.x,SPAWN.z,.7):freePoint(cb.cx,cb.cz,.7);
if(window.ORTOIMG)tint();
