'use strict';
const root=document.documentElement;
const scene=document.querySelector('.scene');
const sky=document.querySelector('#sky');
const motion=document.querySelector('#motion');
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const canvas=scene.querySelector('canvas');
const pen=canvas.getContext('2d');
let running=!preference.matches, visible=true, frame, last=0, clock=0, moon=false;
let mode='auto',shower=-20,coffee=-10;
const moonIcon=sky.innerHTML;
function setScene(value){
  const hour=new Date().getHours();
  mode=value;
  const current=mode==='auto'?(hour<6||hour>=20?'night':hour<14?'sunrise':'sunset'):mode;
  moon=current==='night';
  root.classList.toggle('midnight',moon);
  root.classList.toggle('dawn',current==='sunrise');
  const next={sunrise:'sunset',sunset:'night',night:'sunrise'}[current];
  sky.title='Switch to '+next+' · '+(mode==='auto'?'local time':'⌘ K for auto');
  sky.setAttribute('aria-label',sky.title);
  sky.innerHTML=next==='night'?moonIcon:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>';
  sky.onclick=()=>setScene(next);
  try{localStorage.setItem('landscape',mode)}catch{}
  paint(clock);
}
function meteorShower(){
  shower=clock;
  if(!running){paint(clock+.9);setTimeout(()=>{shower=-20;paint(clock)},2300)}
}
const hero=document.querySelector('.hero');
hero.addEventListener('pointermove',e=>{
  if(!running||e.pointerType!=='mouse')return;
  const rect=hero.getBoundingClientRect();
  const a=e.clientX/rect.width-.5,b=(e.clientY-rect.top)/rect.height-.5;
  scene.style.transform='translate('+(-a*14)+'px,'+(-b*10)+'px) scale(1.018)';
  scene.querySelector('.stars').style.transform='translate('+(a*40)+'px,'+(b*25)+'px)';
});
hero.onpointerleave=()=>{scene.style.transform='';scene.querySelector('.stars').style.transform=''};
hero.addEventListener('click',e=>{
 if(e.target.closest('button,a'))return;
 const r=scene.getBoundingClientRect();
 const x=((e.clientX-r.left)*canvas.width/r.width-dx)/scale;
 const y=((e.clientY-r.top)*canvas.height/r.height-dy)/scale;
 if(x>1360&&x<1665&&y>405&&y<670&&running)coffee=clock;
 else if(y<500)meteorShower();
});
function sipPhase(t){return t-coffee<4?t-coffee:t%23-11}
function sipping(t){return sipPhase(t)>0&&sipPhase(t)<4}
function extra(t){
 const pixel=(x,y,w,h,c)=>{pen.fillStyle=c;pen.fillRect(Math.round(x),Math.round(y),w,h)};
 for(let j=0;j<8;j++){
   const x=790+(t*(4+j%3)+j*137)%880,y=112+(j*67)%195;
   pen.globalAlpha=.16*Math.min(1,(x-790)/90,(1670-x)/90);
   const shade=moon?'#a4baff':'#ffe0bc';
   pixel(x,y,112,4,shade);pixel(x+31,y-4,65,4,shade);pixel(x+59,y-8,24,4,shade);
 }
 for(let j=0;j<25;j++){
   pen.globalAlpha=.48+.45*Math.sin(j+t*1.4);
   pixel(920+(j*91)%185,649+(j*7)%19,4,3,'#ffe8a7');
 }
 if(t-shower<4)for(let j=0;j<18;j++){
  const u=t-shower-j*.13;
  if(u<0||u>1.3)continue;
  for(let k=0;k<22;k++){
   pen.globalAlpha=(1-k/22)*Math.sin(u*2.4);
   pixel(500+j*337%1300-u*390+k*5,j*37%120+u*179-k*2,5,3,'#fff2ce')
  }
 }
 pen.globalAlpha=1;
 // Pixel sleeve, hand and cup, registered to the sitting figure.
 const phase=sipPhase(t);
 if(phase>0&&phase<4){
  const k=Math.min(1,phase,4-phase),ease=k*k*(3-2*k);
  const x=1627-163*ease,y=611-104*ease;
  const valley=moon?'#19194a':root.classList.contains('dawn')?'#11688b':'#382158';
  pixel(1601,591,44,34,valley);
  pixel(1601,615,44,10,'#0b0a20');
  pixel(1601,615,33,2,'#b26646');
  pen.save();
  pen.translate(Math.round(x),Math.round(y));
  pen.rotate(-.22*ease);
  pixel(-24,-20,28,28,'#15122a');pixel(-24,-20,28,3,'#ffb85e');pixel(-23,-17,4,22,'#d57242');
  pixel(4,-12,9,12,'#fe9945');pixel(4,-10,6,8,'#21172c');
  pen.restore();
  for(let i=0;i<=32;i++){
    const f=i/32;
    const px=1550+(x-1542)*f,py=584+(y-578)*f+14*Math.sin(Math.PI*f);
    pixel(px-9,py-10,21,20,i>29?'#ae5742':'#14132d');
    pixel(px-9,py-11,4,3,i>29?'#ffb150':'#824244')
  }
 }else{
  for(let j=0;j<3;j++)pixel(1443+4*j,578+Math.sin(12*t+j)*2,4,3,'#ffb769')
 }
}
// Project in the background image's coordinate system, including its responsive crop.
let scale=1,dx=0,dy=0;
function resize(){
  const w=scene.clientWidth,h=scene.clientHeight;
  canvas.width=w;canvas.height=h;
  scale=Math.max(w/1774,h/887);
  const css=getComputedStyle(scene);
  dx=(w-1774*scale)*parseFloat(css.backgroundPositionX)/100;
  dy=(h-887*scale)*parseFloat(css.backgroundPositionY)/100;
  paint(clock);
}
new ResizeObserver(resize).observe(scene);
const sparks=Array.from({length:46},(_,i)=>[860+(i*213)%880,590+(i*137)%268,i*.73]);
function paint(t){
  pen.setTransform(1,0,0,1,0,0);
  pen.clearRect(0,0,canvas.width,canvas.height);
  pen.setTransform(scale,0,0,scale,dx,dy);
  const sin=Math.sin;
  // Birds move in a loose formation with independent wing beats.
  if(!moon){
    pen.fillStyle='#23162e';
    for(let i=0;i<7;i++){
      const x=1610-(t*30+260)%810-i*32;
      const y=305+sin(t*.56+i*.3)*14+Math.abs(i-3)*16;
      const lift=Math.round(sin(t*6.5+i*4)*3);
      pen.globalAlpha=Math.min(1,Math.max(0,(x-785)/110),Math.max(0,(1460-x)/80));
      for(let j=-4;j<=4;j++)pen.fillRect(Math.round(x)+j*2,Math.round(y)-Math.round(lift*Math.sin(Math.abs(j)*.45))*2,3,3);
    }
  }
  pen.fillStyle=moon?'#aacaff':'#ffcf73';
  for(const [x,y,i] of sparks){
    const k=(t*.067+i)%1;
    pen.globalAlpha=sin(k*Math.PI)**3*.92;
    const a=Math.round(x+22*sin(t*.65+i)),b=Math.round(y-k*122);
    pen.fillRect(a,b,3,3);
    pen.globalAlpha*=.16;pen.fillRect(a-3,b-3,9,9);
  }
  pen.fillStyle='#fff7d6';
  if(!sipping(t))for(let i=0;i<28;i++){
    const k=(t*.3+i/28)%1;
    pen.globalAlpha=(1-k)*.48;
    pen.fillRect(1619+Math.round(sin(k*11-t*2)*6+10*k),590-Math.round(80*k),5,4);
  }
  for(const [x,y] of [[1246,597],[1190,625],[1213,641],[1152,663],[1100,689],[1206,728],[1187,756]]){
    pen.globalAlpha=.45+.38*sin(t*3+x);
    pen.fillRect(x+Math.round(10*sin(y+t*1.5)),y,14+8*sin(t*2+y),2);
  }
  pen.globalAlpha=1;extra(t);
}
function loop(now){
  if(now-last>=1000/30){
    clock+=Math.min(70,now-last)/1000;
    paint(clock); last=now;
  }
  frame=requestAnimationFrame(loop);
}
function sync(){
  cancelAnimationFrame(frame);
  if(visible && running && !document.hidden)frame=requestAnimationFrame(loop);
  root.classList.toggle('still',!running);
  motion.title=running?'Pause motion':'Play motion';
  motion.setAttribute('aria-label',motion.title);
  motion.textContent=running?'Ⅱ':'▶';
  if(!running)hero.onpointerleave();
}
motion.onclick=()=>{running=!running;sync()};
preference.onchange=()=>{running=!preference.matches;sync()};
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene);

try{mode=localStorage.getItem('landscape')||'auto'}catch{}
resize();setScene(mode);
setInterval(()=>{if(mode==='auto')setScene('auto')},60000);

sync();
const reveal = new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
    if(running)e.target.classList.add('arrive');
    reveal.unobserve(e.target);
  }
});
document.querySelectorAll('article,.role,#about img,footer h2').forEach(el=>reveal.observe(el));
