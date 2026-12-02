/* HrejDubí – Postava hráče a auta */
const pm=new THREE.Group(),pb=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.2,8),mat(0xe0702a)),ph=new THREE.Mesh(new THREE.SphereGeometry(.28,8,8),mat(0xf2c9a0));pb.position.y=.9;ph.position.y=1.75;pm.add(pb,ph);scene.add(pm);
function mkCar(c){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(2,.8,4.2),mat(c)),t=new THREE.Mesh(new THREE.BoxGeometry(1.7,.7,2.2),mat(0x223344));b.position.y=.7;t.position.set(0,1.4,-.2);g.add(b,t);
for(const[x,z]of[[-1,1.4],[1,1.4],[-1,-1.4],[1,-1.4]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.3,10),blk);w.rotation.z=Math.PI/2;w.position.set(x,.4,z);g.add(w)}g.rotation.order='YXZ';scene.add(g);return g}
const cars=[];function addCar(x,z,r){const f=freePoint(x,z,2.4);cars.push({x:f.x,z:f.z,r,v:0,m:mkCar([0xc0392b,0x2980b9,0xf1c40f,0xecf0f1,0x27ae60,0x8e44ad][cars.length%6])})}
{const c0=snapRoad(SP.x,SP.z,60,6)||{x:SP.x+6,z:SP.z};addCar(c0.x,c0.z,Math.PI/2)}
// zaparkovaná auta stojí na silnicích a ulicích ve směru jízdy
const rd=ROADS.filter(r=>r[0]<2&&r[1].length>=8);
for(let i=0;i<26;i++){const f=rd[Math.floor(R()*rd.length)][1],k=Math.floor(R()*(f.length/2-1))*2,x=f[k]/10,z=f[k+1]/10;const r=Math.atan2(f[k+2]/10-x,f[k+3]/10-z);addCar(x-Math.cos(r)*1.8,z+Math.sin(r)*1.8,r)}
