/* HrejDubí – Jádro: pomocné funkce, scéna, kamera, renderer, světla */
const $=id=>document.getElementById(id);
let seed=7;const R=()=>(seed=seed*16807%2147483647)/2147483647;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8fd3ff);scene.fog=new THREE.Fog(0x8fd3ff,300,1400);
const cam=new THREE.PerspectiveCamera(65,1,.3,1800);
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));document.body.appendChild(ren.domElement);
function rs(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
scene.add(new THREE.HemisphereLight(0xffffff,0x6a7a5a,.62));
const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(100,200,60);scene.add(sun);
const mat=c=>new THREE.MeshLambertMaterial({color:c}),blk=mat(0x111111);
