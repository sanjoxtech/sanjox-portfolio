'use strict';
const stories = {
 marketplace: {context:'LEADERSHIP CASE STUDY / DRIVE LAH',title:'A marketplace that can evolve.',lead:'The challenge: change a complex trip lifecycle without losing clarity about data, contracts or ownership.',sections:[['My role','Directed platform architecture and engineering standards as Head of Engineering, alongside people leadership, roadmap decisions and infrastructure budget ownership.'],['Key engineering decisions',['Split the trip lifecycle into domain-aligned services covering reservations, trips, pricing, deposits and payments.','Use gRPC for explicit service contracts and Kafka events with transactional outbox patterns for asynchronous workflows.','Build reusable Terraform, ECS Fargate and Aurora PostgreSQL foundations rather than reinventing deployment per service.']],['Delivery status','The TMS rollout progressed through development and UAT, with documented production migration steps. This is a staged transformation, not a claim that every domain completed production migration.'],['The leadership lesson','Architecture is also a coordination problem. Contracts, ownership and delivery standards help multiple engineers move in the same direction.']]},
 agents:{context:'LEADERSHIP CASE STUDY / PRODUCTION AI',title:'Agents that fit the operation.',lead:'A useful agent needs to work with the business process around it—not just produce a good answer in isolation.',sections:[['My role','Led delivery of AI-assisted support, sales, verification and collections workflows across Singapore and Australia.'],['What the system needed',['Model and tool integration using Claude/OpenAI capabilities, MCP tools and retrieval.','Conversation state so workflows can continue across interactions.','Human escalation for cases that need judgment or operational intervention.']],['The operating principle','Introduce AI around an existing workflow with clear boundaries, observable behavior and a path to a human. Keep the business process and its failure modes in view.'],['What I can discuss','Architecture, workflow boundaries and engineering trade-offs. Employer source code, internal customer data and credentials remain private.']]},
 delivery:{context:'LEADERSHIP CASE STUDY / DEVELOPER EXPERIENCE',title:'From issue to reviewable change.',lead:'Engineering automation is valuable when it shortens a feedback loop without removing responsibility for the result.',sections:[['The workflow',['A Jira event initiates a workflow through AWS Lambda and GitHub Actions.','A coding agent prepares implementation work and a pull request.','Validation gates, review and operational runbooks keep delivery inspectable.']],['My contribution','Built the automation connecting the ticket, execution and review stages, alongside broader engineering delivery work.'],['The important boundary','A generated pull request is a reviewable artifact—not evidence that a change is correct, approved or ready for production.']]},
 foundry:{context:'INDEPENDENT PROJECT / ACTIVE DEVELOPMENT',title:'Model Foundry',lead:'Make model adaptation traceable—from the starting artifact to the recipe and evaluation context.',sections:[['The problem','Model experiments become difficult to compare when weights, datasets, recipes and evaluations are disconnected.'],['Implemented building blocks',['Model inspection and an immutable artifact registry with lineage.','Dataset and benchmark controls.','Training-recipe compilation for adaptation and post-training backends.']],['How it connects','Model artifacts can feed serving experiments in InferStack. Task execution and evaluation in FactoryOS provide evidence for the next iteration. This is the architectural direction of the connected system; not a claim of a fully autonomous production training loop.'],['Measured result','A Qwen3.5-2B coding agent trained with GRPO and LoRA went from 13/60 to 41/60 on unseen tasks. After SFT on 1,115 distilled teacher trajectories, it scored 180/180 on three held-out slices of internal tasks.'],['Techniques','SFT, GRPO, distillation, LoRA, QLoRA, DoRA and rsLoRA, compared under a regression gate; speculative decoding on vLLM for faster evaluation.'],['Project access','An independent project under active development. The source repository is currently private; architecture and implementation trade-offs are available to discuss.']]},
 inferstack:{context:'INDEPENDENT PROJECT / ACTIVE DEVELOPMENT',title:'InferStack',lead:'Understand what makes a serving change better—and what evidence is needed before trusting it.',sections:[['The problem','A faster kernel is not automatically a better serving system. Correctness, liveness, latency, throughput and workload all matter.'],['Implemented building blocks',['A Qwen-oriented serving runtime with continuous batching and prefix caching.','Triton kernel experiments and an inference experiment/release control plane.','A100 kernel-equivalence and native-liveness checks, with separate correctness and performance gates.']],['Measured result','On one NVIDIA L4 with Qwen3.5-2B, a fair 3-round scorecard put InferStack ahead of both vLLM and SGLang in 12 of 16 cells (1.13–1.55×), with single-stream decode at about 10 ms vs 16 ms per token.'],['Evidence and its limits','It still trails on prefill-heavy load. All published numbers come from one GPU and one model family. Run the scorecard yourself rather than trusting the table.'],['How it connects','InferStack runs model candidates. FactoryOS exercises their behavior on tasks, while Model Foundry manages model artifacts and adaptation context.'],['Project access','Open source under Apache-2.0: github.com/sanjoxtech/inferstack.']]},
 factoryos:{context:'INDEPENDENT PROJECT / ACTIVE DEVELOPMENT',title:'FactoryOS',lead:'Treat agent execution as a system that must survive interruption, explain its work and be tested repeatedly.',sections:[['The problem','An agent demo can succeed once. A dependable runtime needs explicit task state, execution boundaries and recovery after failure.'],['Implemented building blocks',['SQL-backed work graphs, dependencies and worker leases.','Separate planning, execution and verification stages.','Docker/Kubernetes sandbox backends and immutable harness revisions.','Repeatable evaluation campaigns, PostgreSQL recovery checks and local Kubernetes execution.']],['The engineering focus','Capture traces and failures as evidence, compare revisions on matched tasks, and make recovery behavior inspectable.'],['Measured result','On the same model, tasks and checker, FactoryOS reached 99.8% success vs 52–66% for three open-source agent harnesses. One harness change added 28 points on 270 unseen coding tasks (95% CI +22 to +34) and held on sealed held-out and out-of-distribution splits. These are internal suites, not public benchmarks.'],['How it connects','FactoryOS uses served models on practical tasks. The resulting evaluations and failures can inform serving choices and adaptation experiments.'],['Project access','An independent project under active development. The source repository is currently private; architecture and implementation trade-offs are available to discuss.']]}
};
const systems={foundry:{kind:'MODEL LIFECYCLE & ADAPTATION',question:'What exactly changed between two models?',description:'Model Foundry brings model inspection, immutable artifacts, lineage, dataset controls and training recipes into a single workflow. The aim: make adaptation experiments inspectable and repeatable.',tags:['Artifact lineage','Adaptation recipes','Dataset controls']},inferstack:{kind:'INFERENCE & QUALIFICATION',question:'Is it faster—and is it still correct?',description:'InferStack is an open-source inference engine with CUDA-graph decode, continuous batching, prefix caching and speculative decoding. On one L4 it is ahead of vLLM and SGLang in 12 of 16 benchmark cells, and every change must pass a numerical-equivalence check.',tags:['Continuous batching','Prefix caching','Correctness gates']},factoryos:{kind:'AGENT RUNTIME & EVALUATION',question:'What happens when the agent fails?',description:'FactoryOS makes task state, worker ownership and verification explicit. SQL-backed work graphs, sandboxed execution and repeatable evaluation help turn isolated runs into inspectable engineering evidence.',tags:['Durable execution','Sandboxed tools','Recovery & evaluation']}};
const dialog=document.getElementById('story-dialog');
function openStory(key){const story=stories[key];if(!story)return;document.getElementById('story-context').textContent=story.context;document.getElementById('story-title').textContent=story.title;document.getElementById('story-lead').textContent=story.lead;const content=document.getElementById('story-content');content.replaceChildren();for(const [title,body]of story.sections){const section=document.createElement('section');section.className='story-section';const heading=document.createElement('h3');heading.textContent=title;section.append(heading);if(Array.isArray(body)){const list=document.createElement('ul');body.forEach(text=>{const item=document.createElement('li');item.textContent=text;list.append(item)});section.append(list)}else{const p=document.createElement('p');p.textContent=body;section.append(p)}content.append(section)}dialog.showModal();dialog.scrollTop=0;document.body.classList.add('modal-open')}
document.querySelectorAll('[data-story]').forEach(button=>button.addEventListener('click',()=>openStory(button.dataset.story)));
document.getElementById('close-story').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));dialog.addEventListener('click',event=>{if(event.target===dialog){const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close()}});
const tabs=[...document.querySelectorAll('[data-system]')];
function selectSystem(tab){const key=tab.dataset.system,data=systems[key];tabs.forEach(button=>{const selected=button===tab;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1});document.getElementById('system-kind').textContent=data.kind;document.getElementById('system-question').textContent=data.question;document.getElementById('system-description').textContent=data.description;document.getElementById('system-panel').setAttribute('aria-labelledby',tab.id);const tags=document.getElementById('system-tags');tags.replaceChildren(...data.tags.map(text=>{const span=document.createElement('span');span.textContent=text;return span}));document.getElementById('system-more').dataset.story=key}
tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectSystem(tab));tab.addEventListener('keydown',event=>{let next;if(['ArrowRight','ArrowDown'].includes(event.key))next=(index+1)%tabs.length;else if(['ArrowLeft','ArrowUp'].includes(event.key))next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;if(next!==undefined){event.preventDefault();selectSystem(tabs[next]);tabs[next].focus()}})});
const menu=document.querySelector('.menu-toggle'),nav=document.getElementById('navigation');function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
document.querySelector('.copy-email').addEventListener('click',async()=>{const status=document.querySelector('.copy-status');try{await navigator.clipboard.writeText('sanjox.tech@gmail.com');status.textContent='Email copied.'}catch{status.textContent='sanjox.tech@gmail.com'} });document.getElementById('year').textContent=String(new Date().getFullYear());

// Motion is progressive enhancement. Content stays visible if any setup fails.
(() => {
 const root = document.documentElement;
 const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
 const toggle = document.querySelector('.motion-toggle');
 let choice = null;
 try { choice = localStorage.getItem('portfolio-motion'); } catch {}
 let enabled = choice === null ? !preference.matches : choice === 'on' && !preference.matches;
 let observer;
 const revealItems = [...document.querySelectorAll('.section-heading, .work-card, .system-status, .system-map, .loop-caption, .system-panel, .principles article, .about-copy, .timeline article, .public-heading, .repo-links, .contact-section h2, .contact-row')];
 function revealAll() { revealItems.forEach(item => item.classList.add('is-visible')); }
 function applyMotion() {
  root.dataset.motion = enabled ? 'on' : 'off';
  toggle.setAttribute('aria-pressed', String(enabled));
  toggle.querySelector('.motion-state').textContent = enabled ? 'on' : 'off';
  root.classList.toggle('motion-enabled', enabled);
  if (observer) observer.disconnect();
  if (!enabled || !('IntersectionObserver' in window)) { revealAll(); return; }
  observer = new IntersectionObserver(entries => {
   entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
  }, { threshold: .08, rootMargin: '0px 0px -15px 0px' });
  revealItems.forEach(item => { item.classList.add('reveal-target'); observer.observe(item); });
 }
 toggle.addEventListener('click', () => {
  enabled = !enabled;
  if (preference.matches) enabled = false;
  choice = enabled ? 'on' : 'off';
  try { localStorage.setItem('portfolio-motion', choice); } catch {}
  applyMotion();
 });
 preference.addEventListener('change', () => { enabled = !preference.matches && choice !== 'off'; applyMotion(); });
 try { applyMotion(); } catch { root.classList.remove('motion-enabled'); revealAll(); }
 let scheduled = false;
 const header = document.querySelector('.site-header');
 function updateScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  root.style.setProperty('--read-progress', String(max > 0 ? scrollY / max : 0));
  header.classList.toggle('scrolled', scrollY > 20);
  scheduled = false;
 }
 window.addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }, { passive: true });
 window.addEventListener('resize', updateScroll, { passive: true });
 updateScroll();
 const navLinks = [...document.querySelectorAll('#navigation a[href^="#"]')];
 if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => {
   entries.forEach(entry => { if (entry.isIntersecting) navLinks.forEach(link => link.setAttribute('aria-current', String(link.hash === '#' + entry.target.id))); });
  }, { rootMargin: '-15% 0px -55% 0px' });
  navLinks.forEach(link => { const section = document.querySelector(link.hash); if (section) navObserver.observe(section); });
 }
 const portrait = document.querySelector('.portrait');
 if (window.matchMedia('(pointer: fine)').matches) {
  portrait.addEventListener('pointermove', event => {
   if (!enabled) return;
   const bounds = portrait.getBoundingClientRect();
   portrait.style.setProperty('--portrait-x', ((event.clientX - bounds.left) / bounds.width * 6 - 3).toFixed(2) + 'px');
   portrait.style.setProperty('--portrait-y', ((event.clientY - bounds.top) / bounds.height * 6 - 3).toFixed(2) + 'px');
  }, { passive: true });
  portrait.addEventListener('pointerleave', () => { portrait.style.setProperty('--portrait-x','0px'); portrait.style.setProperty('--portrait-y','0px'); });
 }
 tabs.forEach(tab => tab.addEventListener('click', () => {
  if (enabled) document.getElementById('system-panel').animate([{ opacity:.35, transform:'translateY(7px)' }, { opacity:1, transform:'translateY(0)' }], { duration:280, easing:'cubic-bezier(.16,1,.3,1)' });
 }));
})();
