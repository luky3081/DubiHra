/* HrejDubí – Silnice, cesty, železnice a potoky (ZABAGED, ČÚZK). třídy: 0 silnice, 1 ulice, 2 cesta, 3 pěšina, 4 železnice, 5 potok */
const RW=[9,6.5,3.5,1.4,2.4,2.6],RY=[.32,.28,.24,.2,.18,.12],RCL=[[.36,.37,.4],[.36,.37,.4],[.74,.64,.49],[.8,.72,.58],[.3,.26,.22],[.29,.66,.88]];
// výška skutečně vykresleného terénu (mřížka 10 m), aby silnice nezapadaly pod trojúhelníky
const HM=(x,z)=>{let fx=(x-TX0)/(2*TS),fz=(z-TZ0)/(2*TS);fx=Math.max(0,Math.min((TW-1)/2-.001,fx));fz=Math.max(0,Math.min((TH-1)/2-.001,fz));
const j=fx|0,i=fz|0,a=fx-j,b=fz-i,q=TERR.z,j0=2*j,j1=Math.min(TW-1,2*j+2),i0=2*i,i1=Math.min(TH-1,2*i+2),ha=q[i0*TW+j0],hb=q[i0*TW+j1],hd=q[i1*TW+j0],he=q[i1*TW+j1];
return(a+b<1?ha+(hb-ha)*a+(hd-ha)*b:he+(hd-he)*(1-a)+(hb-he)*(1-b))/10};
// povrch pod bodem: 0 mimo cesty, 1 asfalt, 2 cesta, 3 pěšina (mřížka 2 m)
const RS=2,RX=Math.ceil((XMAX-XMIN)/RS)+2,RZ=Math.ceil((ZMAX-ZMIN)/RS)+2,RM=new Uint8Array(RX*RZ),SURF=[1,1,2,3];
function rstamp(x,z,r,v){for(let j=Math.floor((z-r-ZMIN)/RS);j<=Math.floor((z+r-ZMIN)/RS);j++)for(let i=Math.floor((x-r-XMIN)/RS);i<=Math.floor((x+r-XMIN)/RS);i++){if(i<0||j<0||i>=RX||j>=RZ)continue;const k=j*RX+i;if(!RM[k]||v<RM[k])RM[k]=v}}
const roadAt=(x,z)=>{const i=Math.floor((x-XMIN)/RS),j=Math.floor((z-ZMIN)/RS);return i<0||j<0||i>=RX||j>=RZ?0:RM[j*RX+i]};
{const rp=[],rc=[],ri=[];
for(const[c,f]of ROADS){const d=[[f[0]/10,f[1]/10]];
for(let i=2;i<f.length;i+=2){const ax=d[d.length-1][0],az=d[d.length-1][1],bx=f[i]/10,bz=f[i+1]/10,n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/2));for(let k=1;k<=n;k++)d.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n])}
const w=RW[c]/2,base=rp.length/3;
for(let i=0;i<d.length;i++){const a=d[Math.max(0,i-1)],b=d[Math.min(d.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const nx=-dz*w,nz=dx*w,x=d[i][0],z=d[i][1];
if(c<4)rstamp(x,z,w+.6,SURF[c]);
for(const s of[-1,1]){const px=x+nx*s,pz=z+nz*s;rp.push(px,HM(px,pz)+RY[c]+.15,pz);rc.push(...RCL[c])}
if(i<d.length-1){const v=base+2*i;ri.push(v,v+1,v+2,v+1,v+3,v+2)}}}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(rc,3));
g.setIndex(new THREE.BufferAttribute(new Uint32Array(ri),1));g.computeVertexNormals();
scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})))}
// rychlost podle povrchu: mimo cesty, asfalt, cesta, pěšina
const GRIP=[.4,1,.7,.55];
// výška, na které stojí auta a postava: povrch terénu, na silnici o tloušťku pásu výš
const GY=(x,z)=>{const s=roadAt(x,z);return HM(x,z)+(s&&s<4?.46:0)};
// nejbližší volný asfalt od bodu (prstence po 2 m, od minR do R)
function snapRoad(x,z,R,minR=0){for(let r=minR;r<=R;r+=2){const n=Math.max(1,Math.round(r*3));for(let k=0;k<n;k++){const t=k/n*6.283,px=x+Math.cos(t)*r,pz=z+Math.sin(t)*r;if(roadAt(px,pz)==1&&!col({x:px,z:pz},1.6))return{x:px,z:pz}}}return null}
{const s=snapRoad(SP.x,SP.z,60);if(s){SP.x=s.x;SP.z=s.z}}
// názvy silnic z OSM: mřížka 4 m, každé políčko drží číslo názvu
const NS=4,NX=Math.ceil((XMAX-XMIN)/NS)+2,NZ=Math.ceil((ZMAX-ZMIN)/NS)+2,NM=new Uint8Array(NX*NZ);
for(const[n,f]of RNLINES)for(let i=0;i+3<f.length;i+=2){const ax=f[i]/10,az=f[i+1]/10,bx=f[i+2]/10,bz=f[i+3]/10,L=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/2));
for(let k=0;k<=L;k++){const x=ax+(bx-ax)*k/L,z=az+(bz-az)*k/L;for(let j=Math.floor((z-7-ZMIN)/NS);j<=Math.floor((z+7-ZMIN)/NS);j++)for(let q=Math.floor((x-7-XMIN)/NS);q<=Math.floor((x+7-XMIN)/NS);q++)if(q>=0&&j>=0&&q<NX&&j<NZ)NM[j*NX+q]=n+1}}
const roadName=(x,z)=>{const i=Math.floor((x-XMIN)/NS),j=Math.floor((z-ZMIN)/NS),v=i<0||j<0||i>=NX||j>=NZ?0:NM[j*NX+i];return v?RNAMES[v-1]:null};
// stromy se sázejí až teď, protože potřebují silnice (a po načtení ortofota, pokud už proběhlo)
if(window.ORTOIMG)plant();
