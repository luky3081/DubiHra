/* HrejDubí – Terén z DMR 5G (ČÚZK) + ortofoto. Souřadnice: x = východ, z = jih (sever je -z), y = výška v m nad nejnižším bodem */
const TW=TERR.w,TH=TERR.h,TS=TERR.step,TX0=TERR.x0,TZ0=TERR.z0;
const XMIN=TX0+6,XMAX=TX0+(TW-1)*TS-6,ZMIN=TZ0+6,ZMAX=TZ0+(TH-1)*TS-6;
// výška terénu v bodě (bilineárně)
const HT=(x,z)=>{let fx=(x-TX0)/TS,fz=(z-TZ0)/TS;fx=Math.max(0,Math.min(TW-1.001,fx));fz=Math.max(0,Math.min(TH-1.001,fz));
const j=fx|0,i=fz|0,a=fx-j,b=fz-i,q=TERR.z,k=i*TW+j;
return(q[k]*(1-a)*(1-b)+q[k+1]*a*(1-b)+q[k+TW]*(1-a)*b+q[k+TW+1]*a*b)/10};
const terrMat=new THREE.MeshLambertMaterial({vertexColors:true});
// záložní barvy bez ortofota: louky v údolí, les výš, skála na strmých svazích
const TC=(x,z)=>{const h=HT(x,z),sl=Math.hypot(HT(x+5,z)-HT(x-5,z),HT(x,z+5)-HT(x,z-5))/10,t=Math.max(0,Math.min(1,(h-90)/110)),c=new THREE.Color(0x6fb04a).lerp(new THREE.Color(0x2f6a30),t);return sl>.75?c.lerp(new THREE.Color(0x8d8a80),Math.min(1,(sl-.75)*2)):c};
{const ix=n=>{const a=[];for(let i=0;i<n;i+=2)a.push(i);if(a[a.length-1]!=n-1)a.push(n-1);return a},xs=ix(TW),zs=ix(TH),nc=xs.length,u=TERR.uv,pos=[],uv=[],cl=[];
for(const i of zs)for(const j of xs){const x=TX0+j*TS,z=TZ0+i*TS,c=TC(x,z);pos.push(x,TERR.z[i*TW+j]/10,z);cl.push(c.r,c.g,c.b);uv.push(u[0]*x+u[1]*z+u[2],u[3]*x+u[4]*z+u[5])}
const idx=new Uint32Array((zs.length-1)*(nc-1)*6);let n=0;
for(let r=0;r<zs.length-1;r++)for(let c=0;c<nc-1;c++){const a=r*nc+c,b=a+1,d=a+nc,e=d+1;idx.set([a,d,b,b,d,e],n);n+=6}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));
g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();scene.add(new THREE.Mesh(g,terrMat))}
// stylizace ortofota: každý pixel se překreslí do jedné z pár plochých barev (les, louka, asfalt, beton, voda, půda)
const PAL=[[62,125,58],[143,203,95],[90,91,97],[189,189,182],[74,168,224],[214,184,142]];let CLS=null,CW=0,CH=0;
function stylize(im){const w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),s=document.createElement('canvas');s.width=w>>1;s.height=h>>1;
s.getContext('2d').drawImage(im,0,0,s.width,s.height);x.drawImage(s,0,0,w,h);const d=x.getImageData(0,0,w,h),a=d.data;CLS=new Uint8Array(w*h);CW=w;CH=h;
for(let i=0,k=0;i<a.length;i+=4,k++){const r=a[i],g=a[i+1],b=a[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),v=mx/255,sat=mx?(mx-mn)/mx:0;let q;
if(b>g&&b>r+12)q=4;else if(g>r&&g>=b)q=v<.42?0:1;else if(sat<.2)q=v<.45?2:3;else q=v<.3?0:5;
CLS[k]=q;const p=PAL[q];a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2]}
x.putImageData(d,0,0);return cv}
function classAt(x,z){if(!CLS)return-1;const u=TERR.uv,px=Math.floor((u[0]*x+u[1]*z+u[2])*CW),py=Math.floor((1-(u[3]*x+u[4]*z+u[5]))*CH);return px<0||py<0||px>=CW||py>=CH?-1:CLS[py*CW+px]}
// ortofoto (data/ortofoto.js vytvoří prepare_ortofoto.py)
if(window.ORTO){const im=new Image();im.onload=()=>{const t=new THREE.CanvasTexture(stylize(im));t.anisotropy=4;terrMat.vertexColors=false;terrMat.color.set(0xffffff);terrMat.map=t;terrMat.needsUpdate=true;window.ORTOIMG=im;window.tint&&tint();window.plant&&plant()};im.src=ORTO}
