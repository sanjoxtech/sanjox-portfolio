'use strict';
const root=document.documentElement;
const scene=document.querySelector('.scene');
const sky=document.querySelector('#sky');
const motion=document.querySelector('#motion');
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const canvas=scene.querySelector('canvas');
const pen=canvas.getContext('2d');
let running=!preference.matches, visible=true, frame, last=0, clock=0, moon=false;
function switchSky(value){
  moon=value;
  root.classList.toggle('midnight',moon);
  sky.title=moon?'Switch to sunset':'Switch to night';
  sky.setAttribute('aria-label',sky.title);
  sky.innerHTML=moon?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>':moonIcon;
  paint(clock);
}
const moonIcon=sky.innerHTML;
sky.onclick=()=>{
  switchSky(!moon);
  try{localStorage.setItem('sanjox-night',moon?'1':'0')}catch{}
};
try{if(localStorage.getItem('sanjox-night')==='1')switchSky(true)}catch{}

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
  for(let i=0;i<28;i++){
    const k=(t*.3+i/28)%1;
    pen.globalAlpha=(1-k)*.48;
    pen.fillRect(1619+Math.round(sin(k*11-t*2)*6+10*k),590-Math.round(80*k),5,4);
  }
  for(const [x,y] of [[1246,597],[1190,625],[1213,641],[1152,663],[1100,689],[1206,728],[1187,756]]){
    pen.globalAlpha=.45+.38*sin(t*3+x);
    pen.fillRect(x+Math.round(10*sin(y+t*1.5)),y,14+8*sin(t*2+y),2);
  }
  pen.globalAlpha=1;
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
  document.querySelectorAll('.machine').forEach(el=>running?el.unpauseAnimations():el.pauseAnimations());
}
motion.onclick=()=>{running=!running;sync()};
preference.onchange=()=>{running=!preference.matches;sync()};
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene);

// Illustrative flows, not live telemetry. Keep the text and SVG fallback without JS.
const demos=[
  ['#ba9bff','#5733ad',['Queue','Batch','Decode'],['Requests wait for a slot.','The GPU processes a batch together.','Each active request gets its next token.']],
  ['#66f3cc','#136866',['Message','Agent','Handoff'],['A customer asks about a trip.','The agent looks up the booking.','A person takes over an exception.']],
  ['#ff996b','#993c45',['Task','Sandbox','Score'],['Choose a held-out coding task.','Run the agent in an isolated environment.','Check the result against the tests.']],
  ['#8dbfff','#2e50ad',['Trip','Event','Payout'],['A booking changes after payment.','The outbox records the change.','The payout service receives the event.']]
];
function tile(x,y,w,d,light,shade){
  const h=w*.47;
  return `<g transform="translate(${x} ${y})">
  <path fill="${shade}" d="M${-w} 0 0 ${h} ${w} 0v${d}L0 ${h+d} ${-w} ${d}Z"/>
  <path fill="#07051d" opacity=".45" d="M0 ${h} ${w} 0v${d}L0 ${h+d}Z"/>
  <path fill="#12132a" stroke="${light}" stroke-width="1.5" d="M${-w} 0 0 ${-h} ${w} 0 0 ${h}Z"/>
  <path fill="${light}" opacity=".22" d="M${-w} 0 0 ${-h} ${w} 0 0 ${h}Z"/>
  <path stroke="${light}" stroke-width="2" d="M${-w+7} 8l10 5m4 2 4 2"/></g>`;
}
function icon(type,c){
  const shapes={
    Queue:'<path d="M-21-14h42m-42 14h42m-42 14h42" stroke-dasharray="9 4"/>',
    Batch:'<rect x="-16" y="-16" width="32" height="32" rx="3"/><path d="M-7-7H7V7H-7ZM-9-24v8m9-8v8m9-8v8M-9 24v-8m9 8v-8m9 8v-8M-24-9h8m-8 9h8m-8 9h8M24-9h-8m8 9h-8m8 9h-8"/>',
    Decode:'<path d="M-20-13-7 0-20 13M0 13h20"/>',
    Message:'<path d="M-20-16h40v27H-6l-10 9v-9h-4zM-10-3h20" />',
    Agent:'<rect x="-21" y="-12" width="42" height="29" rx="6"/><path d="M0-12v-10m-7 21v7m14-7v7"/>',
    Handoff:'<circle cy="-9" r="9"/><path d="M-17 18q0-14 17-14t17 14"/>',
    Task:'<path d="M-18-20h36v40h-36ZM-9-8h18m-18 8h18m-18 8h10"/>',
    Sandbox:'<path d="M0-23 21-11V11L0 23-21 11v-22ZM-21-11 0 1 21-11M0 1v22"/>',
    Score:'<circle r="21"/><path d="M-10 0-3 8 12-8"/>',
    Trip:'<path d="M-22 12V0l6-14h32l6 14v12ZM-22 0h44M-15 6h4m22 0h4m-31 6v5m32-5v5"/>',
    Event:'<path d="M4-23-16 3h14l-2 20L16-3H2Z"/>',
    Payout:'<circle r="21"/><path d="M8-9H-3q-12 0-6 8L6 1q9 9-4 9h-10M0-15v30"/>'
  };
  return `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">${shapes[type]}</g>`;
}
document.querySelectorAll('.art').forEach((art,i)=>{
  const [light,shade,names,steps]=demos[i];
  const points=[[100,140],[300,97],[500,140]];
  const route="M100 140l80 37 120-80 120 80 80-37";
  art.style.setProperty('--glow',light);
  art.style.setProperty('--tint',shade);
  art.innerHTML=`<svg class="machine" viewBox="0 0 600 235" aria-hidden="true">
    <defs><pattern id="grid${i}" width="64" height="32" patternUnits="userSpaceOnUse"><path d="M0 16 32 0 64 16 32 32Z" fill="none" stroke="${light}" opacity=".12"/></pattern></defs>
    <rect width="600" height="235" fill="url(#grid${i})"/>
    <path stroke="${light}" d="${route}" fill="none" opacity=".4" stroke-width="3"/>
    ${[0,1,2].map(j=>`<rect width="7" height="7" fill="${light}"><animateMotion path="${route}" dur="4.5s" begin="-${j*1.5}s" repeatCount="indefinite"/></rect>`).join('')}
    ${points.map(([x,y],j)=>`<g class="station" transform="translate(${x} ${y})">
    <ellipse cy="18" rx="71" ry="27" fill="${light}" opacity=".1"/>
    ${tile(0,5,63,10,light,shade)}
    <g class="floating" style="animation-delay:-${j}s">${j===1?tile(0,-9,61,8,light,shade):''}
    ${tile(0,j===1?-23:-8,59,8,light,shade)}
    <g transform="translate(0 ${j===1?-54:-40})">${icon(names[j],light)}</g></g>
    <text y="${211-y}" text-anchor="middle" font-family="Plex,monospace" font-size="19" fill="currentColor">${names[j]}</text></g>`).join('')}
    </svg><div class="walk"><span aria-live="polite"></span><button type="button">Next →</button></div>`;
  const stations=art.querySelectorAll('.station');
  const next=art.querySelector('.walk button');
  const title=art.parentElement.querySelector('h3').textContent;
  const selectors=names.map((name,k)=>{
    const button=document.createElement('button');
    button.className='select-step';
    button.style.left=(k*100/3)+'%';
    button.setAttribute('aria-label',title+' · '+name);
    button.onclick=()=>{step=k;show()};
    art.insertBefore(button,art.querySelector('.walk'));
    return button;
  });
  let step=0;
  function show(){
    selectors.forEach((button,k)=>button.setAttribute("aria-pressed",String(k===step)));
    stations.forEach((node,k)=>node.classList.toggle('active',step===k));
    art.querySelector('.walk span').textContent=steps[step];
    next.textContent=step===2?'Replay ↺':'Next →';
    next.setAttribute('aria-label',(step===2?'Replay ':'Next step in ')+title);
  }
  next.onclick=()=>{step=(step+1)%3;show()};
  show();
});
sync();
const reveal = new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
    if(running)e.target.classList.add('arrive');
    reveal.unobserve(e.target);
  }
});
document.querySelectorAll('article,.role,#about img,footer h2').forEach(el=>reveal.observe(el));
