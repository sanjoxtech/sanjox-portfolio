'use strict';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const demo=$('#demo'), projects=$$('.info'), buttons=$$('#choices button');
const captions=['Continuous batching','Booking assistant','Agent execution','Service recovery','Post-training'];
let demoTimer;
function loadLab(index){
  clearInterval(demoTimer);
  projects.forEach((node,i)=>{node.hidden=i!==index;buttons[i].setAttribute('aria-pressed',i===index)});
  demo.innerHTML='<div class="cap"><b>'+captions[index]+'</b><small>'+(index===4?'Recorded eval':'Simulation')+'</small></div><div class="stage"></div><div class="controls"></div>';
  const stage=$('.stage'), controls=$('.controls');
  stage.setAttribute('aria-live','polite');
  const action=(label,fn)=>{
    const b=document.createElement('button');b.textContent=label;b.onclick=fn;controls.append(b);return b
  };
  if(index===0){
    let tick=2,cache=true;
    function draw(){
      const lanes=[5,3,8,6];
      const letters=['A','B','C','D','E','F','G','H'];
      stage.innerHTML='<div class="memory">'+lanes.map((end,i)=>{
        const next=tick>=end;
        const size=next?tick-end:tick;
        const id=next?i+4:i;
        return '<div style="--tone:'+['#c1a5ff','#64e5d0','#ffb571','#84baff','#fa89ab','#8df685','#f2dc7a','#aca1ff'][id]+'"><b>'+letters[id]+'</b>'+Array.from({length:12},(_,j)=>'<i class="'+(j<3?(cache?'cached':'used'):j<size+3?'used':'')+'"></i>').join('')+'</div>'
      }).join('')+'</div><p>Step '+tick+'/8 · '+(cache?'Three shared prefix blocks stored once.':'Each lane keeps its own prefix.')+' '+(tick>=3?'E has taken B’s slot.':'B finishes first at step 3.')+'</p>';
    }
    action('Step +1',()=>{tick=(tick+1)%9;draw()});
    const cacheButton=action('KV reuse on',()=>{cache=!cache;cacheButton.textContent='KV reuse '+(cache?'on':'off');draw()});
    const play=action(running?'Play':'Jump to end',()=>{if(play.textContent==='Pause'){clearInterval(demoTimer);play.textContent='Play';return}
      if(!running){tick=tick===8?0:8;play.textContent=tick===8?'Reset':'Jump to end';draw();return}
      if(tick===8)tick=0;
      play.textContent='Pause';demoTimer=setInterval(()=>{if(!running||document.hidden||tick>=8){clearInterval(demoTimer);play.textContent='Play';return}tick++;draw()},780)});
    draw()
  }else if(index===1){
    function conversation(exception){
      stage.innerHTML='<div class="bubble user">'+(exception?'Can you waive my cancellation fee?':'When do I return the car?')+'</div><small>✓ Booking found · Demo trip 108</small><div class="bubble">'+(exception?'I need a teammate to approve that exception. I’ve sent them your booking and fee details.':'Your return is due at 6 pm today at the original pickup point.')+'</div><small>'+(exception?'→ Human handoff':'✓ Resolved by agent')+'</small>'
    }
    action('Check return',()=>conversation(false));action('Request waiver',()=>conversation(true));conversation(false)
  }else if(index===2){
    const lines=['$ task   handle an empty cart','plan     reproduce failing case','test     total([]) → TypeError','patch    reduce(add, 0)','verify   total([]) → 0','✓        regression check passed'];
    let n=3;
    const draw=()=>{stage.innerHTML='<pre>'+lines.slice(0,n).join('\n')+'<span> ▌</span></pre>'};
    action('Next line',()=>{clearInterval(demoTimer);n=n%lines.length+1;draw()});
    action('Replay',()=>{clearInterval(demoTimer);n=1;draw();if(!running){n=lines.length;draw();return}demoTimer=setInterval(()=>{if(!running)n=lines.length;else n++;draw();if(n>=lines.length)clearInterval(demoTimer)},650)});
    draw()
  }else if(index===3){
    let down=false,pending=0,delivered=0;
    function draw(){
      stage.innerHTML='<div class="network '+(down?'offline':'')+'"><b>Trip</b><i></i><b>Outbox</b><i></i><b>Payout</b></div><p>'+ (down?'Payout unavailable. Events wait for retry.':'Service healthy. Events flow to payout.')+'</p><small>'+pending+' waiting · '+delivered+' delivered</small>'
    }
    const fail=action('Stop payout',()=>{down=!down;if(!down){delivered+=pending;pending=0}fail.textContent=down?'Recover payout':'Stop payout';draw()});
    action('Change trip',()=>{if(down)pending++;else delivered++;draw()});draw()
  }else{
    function draw(after){
      stage.innerHTML='<div class="pipeline">Qwen3.5-2B → GRPO + LoRA → Eval</div><small>60 unseen coding tasks</small><div class="dots">'+Array.from({length:60},(_,i)=>'<i class="'+(i<(after?41:13)?'pass':'')+'"></i>').join('')+'</div><p>'+(after?'41 / 60 passed after GRPO with LoRA':'13 / 60 passed before reinforcement learning')+'</p><small>Aggregate counts · one square per task</small>'
    }
    action('Before',()=>draw(false));action('After training',()=>draw(true));
    action('Example',()=>{stage.innerHTML='<small>Illustrative outputs · not a model trace</small><p>Task: write mean(xs), returning 0 for an empty list.</p><pre>Before · fails on []<br>return sum(xs) / len(xs)<br>After · handles []<br>return sum(xs) / len(xs) if xs else 0</pre>'});draw(true)
  }
}
buttons.forEach((b,i)=>b.onclick=()=>loadLab(i));
loadLab(0);

const filters=$$('#filters select');
function compare(){
 const [work,conc,metric]=filters;
 const col=metric.selectedIndex,unit=['tok/s','ms','ms','ms/token'][col];
 const rows=Object.entries(measurements[work.value][conc.value]).map(([name,values])=>[name,...values[col]]);
 const high=Math.max(...rows.map(r=>r[1]));
 rows.sort((a,b)=>col?a[1]-b[1]:b[1]-a[1]);
 $('#bars').innerHTML=rows.map(([name,val,lo,hi])=>'<div class="bar"><b>'+name+'</b><div><i style="width:'+val/high*100+'%;background:'+({InferStack:'var(--accent)',vLLM:'#bb9bfb',SGLang:'#65d6c0'})[name]+'"></i></div><span>'+val.toFixed(1)+' '+unit+'<small>'+lo.toFixed(1)+' – '+hi.toFixed(1)+'</small></span></div>').join('');
 $('#reading').textContent=rows.filter(r=>r[1]===rows[0][1]).map(r=>r[0]).join(' + ')+' · Best reported '+metric.value.toLowerCase()+'. '+(col?'Lower':'Higher')+' is better.';
}
filters.forEach(el=>el.onchange=compare);
$('#loss').onclick=()=>{filters[0].value='prefill_heavy';filters[1].value='16';filters[2].selectedIndex=0;compare()};
compare();
const metrics=new IntersectionObserver(([e])=>{
 if(!e.isIntersecting)return;
 metrics.disconnect();
 if(!running)return;
 $$('.stats strong').forEach(el=>{
   const original=el.textContent,start=performance.now();
   function count(t){
     const fraction=running?Math.min(1,(t-start)/950):1;
     el.textContent=original.replace(/\d+/g,x=>Math.round(Number(x)*(1-(1-fraction)**3)));
     if(fraction<1)requestAnimationFrame(count)
   }
   requestAnimationFrame(count)
 })
});
metrics.observe($('.stats'));

const dialog=$('#palette'),query=$('#query');
const commands={'whoami':'#about','projects':'#work',experience:'#experience',benchmarks:'#benchmarks',writing:'#writing',now:'#now',contact:'#contact',resume:'assets/Sanjay-Kumar-Resume.pdf',github:'https://github.com/sanjoxtech',home:'#home','easter-egg':()=>{location.hash='home';meteorShower()}};
['sunrise','sunset','night','auto'].forEach(name=>commands['theme '+name]=()=>{setScene(name);location.hash='home'});
function list(){
 const q=query.value.trim().toLowerCase().replace(/^\$\s*/,'');
 const panel=$('#options');panel.replaceChildren();
 for(const [label,target] of Object.entries(commands)){
  if(!label.includes(q))continue;
  const option=document.createElement(typeof target==='string'?'a':'button');
  if(typeof target==='string')option.href=target;
  option.textContent=label;
  option.onclick=()=>{dialog.close();if(typeof target==='function')target()};
  panel.append(option)
 }
 if(!panel.children.length)panel.textContent='No matching command.'
}
function openPalette(){query.value='';list();dialog.showModal();query.focus()}
$('#cmd').onclick=openPalette;
$('#dismiss').onclick=()=>dialog.close();
query.oninput=list;
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.open?dialog.close():openPalette();return}
 if(!dialog.open)return;
 const opts=$$('#options > *'),current=opts.indexOf(document.activeElement);
 if(e.key==='Enter'&&document.activeElement===query){e.preventDefault();opts[0]?.click()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();opts[e.key==='ArrowDown'?(current+1)%opts.length:current<=0?opts.length-1:current-1]?.focus()}
});
