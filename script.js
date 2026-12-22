'use strict';

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
function toggle(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click',e => { if (!menu.contains(e.target)) toggle(false); });
document.addEventListener('keydown',e => {
  if (e.key==='Escape' && nav.classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
menu.addEventListener('click',()=>{if(nav.classList.contains('open'))nav.firstElementChild.focus()});
nav.addEventListener('focusout',e=>{if(e.relatedTarget && !nav.contains(e.relatedTarget) && !menu.contains(e.relatedTarget)) toggle(false)});

const stars = document.querySelector('.stars');
for(let i=0;i<60;i++){
  const dot = document.createElement('b');
  dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*26+'%;animation-delay:-'+Math.random()*8+'s';
  stars.append(dot);
}

// Original, opt-in ambient loop. Schedule notes against the audio clock.
const sound = document.querySelector('#sound');
let audio, timer;
function stop(){
  clearInterval(timer);
  audio?.close();
  audio=null;
  sound.setAttribute('aria-pressed','false');
  sound.lastChild.textContent='Sound off';
}
function play(){
  audio=new AudioContext();
  audio.resume();
  let next=audio.currentTime+.04, bar=0;
  const chords=[[50,57,61,66],[45,52,59,64],[47,54,57,62],[43,50,57,59]];
  function note(key,time,duration,gain){
    const voice=audio.createOscillator(), envelope=audio.createGain();
    voice.frequency.value=440*2**((key-69)/12);
    envelope.gain.setValueAtTime(0,time);
    envelope.gain.linearRampToValueAtTime(gain,time+duration*.13);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+duration);
    voice.connect(envelope).connect(audio.destination);
    voice.start(time);
    voice.stop(time+duration);
  }
  function schedule(){
    if(next>audio.currentTime+1)return;
    next=Math.max(next,audio.currentTime);
    const chord=chords[bar++%4];
    chord.forEach((n,i)=>note(n,next+i*.09,7,.046));
    [2,1,3,2,0].forEach((i,j)=>note(chord[i]+12,next+j*.8,2.8,.024));
    next+=4.8;
  }
  schedule();
  timer=setInterval(schedule,500);
  sound.setAttribute('aria-pressed','true');
  sound.lastChild.textContent='Sound on';
}
if(!window.AudioContext)sound.hidden=true;
sound.onclick=()=>audio?stop():play();
document.addEventListener('visibilitychange',()=>{if(document.hidden && audio)stop()});
