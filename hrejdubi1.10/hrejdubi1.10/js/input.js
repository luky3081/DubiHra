/* HrejDubí – Ovládání: klávesnice, dotykový joystick, tlačítko Hrát */
const keys={},joy={x:0,y:0};
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='KeyE')toggleCar();if(e.code=='Space')e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);
$('eb').ontouchstart=e=>{e.preventDefault();toggleCar()};
const st=$('stick'),kn=st.firstElementChild;
function sp(e){e.preventDefault();const r=st.getBoundingClientRect(),t=e.touches[0];let x=(t.clientX-r.left-r.width/2)/50,y=(t.clientY-r.top-r.height/2)/50;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}joy.x=x;joy.y=y;kn.style.transform=`translate(${x*40}px,${y*40}px)`}
st.ontouchstart=st.ontouchmove=sp;st.ontouchend=()=>{joy.x=joy.y=0;kn.style.transform=''};
$('go').onclick=()=>{$('intro').remove();started=1};
