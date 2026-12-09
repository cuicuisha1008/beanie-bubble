/* v2: one physical folder, three project sheets. No scene or storage writes. */
(()=>{'use strict';
if(new URLSearchParams(location.search).get('scene')==='exterior'&&!document.body.classList.contains('shop-viewer'))return;
const dialog=document.createElement('dialog');
dialog.id='memoriesDialog';dialog.className='memories-dialog';dialog.setAttribute('aria-label','项目经历文件夹');
const cross='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
dialog.innerHTML=`<div class="memory-stage"><button class="memory-close" aria-label="收起文件夹，回店里">${cross}</button><div class="memory-folder"><div class="memory-back" aria-hidden="true"><span>PROJECTS</span></div><div class="memory-papers" id="memoryPapers" inert>${[1,2,3].map(i=>`<button class="memory-paper" data-project="${i}" aria-label="抽出第${i}个项目" aria-pressed="false" tabindex="-1"><span class="memory-paper-tab">项目 0${i}</span><span class="memory-paper-content"><span class="memory-paper-heading">XXXX 项目</span><span class="memory-paper-rule"></span><span class="memory-paper-field">项目介绍</span><span class="memory-paper-copy">XXXX XXXX<br>XXXX XXXX XXXX</span><span class="memory-paper-field">我做的部分</span><span class="memory-paper-copy">XXXX XXXX<br>XXXX XXXX XXXX</span><span class="memory-paper-foot">内容占位<span>0${i} / 03</span></span></span></button>`).join('')}</div><button class="memory-cover" aria-expanded="false" aria-controls="memoryPapers" aria-label="打开项目经历文件夹"><span class="memory-cover-inset"></span><span class="memory-cover-label"><svg viewBox="0 0 32 28" aria-hidden="true"><path d="M16 25S2 17 2 9a7 7 0 0 1 14-2A7 7 0 0 1 30 9c0 8-14 16-14 16Z"/></svg><strong>项目经历</strong><span>Beanie Bubble</span></span><span class="memory-cover-rivet" aria-hidden="true"></span></button></div><div class="memory-bottom"><button class="memory-fold" hidden>合上文件夹</button><p class="memory-hint" role="status">点一下，打开文件夹</p></div></div>`;
document.body.append(dialog);
const $=s=>dialog.querySelector(s),stage=$('.memory-stage'),folder=$('.memory-folder'),cover=$('.memory-cover'),papers=[...dialog.querySelectorAll('.memory-paper')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
const session='folder-'+Date.now();let opener=null,origin=null,animation=null,epoch=0,closing=false,pending=false,exitHistory=false;
const route=()=>{const h=location.hash;if(h==='#memories')return 0;if(/^#memories\/(open|project|work|notes)$/.test(h))return 1;const m=h.match(/^#memories\/(?:project\/)?([1-3])$/);return m?Number(m[1])+1:null;};
const depth=()=>history.state?.memories?.session===session?history.state.memories.depth:0;
// Anchor to the visible shop artwork, excluding editor tools and sidebars.
function positionAtShop(){
 if(!dialog.open)return;
 const canvas=document.getElementById('stage')?.getBoundingClientRect();
 const viewport=document.getElementById('viewport')?.getBoundingClientRect();
 const bounds=canvas?.width&&viewport?{
  left:Math.max(0,canvas.left,viewport.left),right:Math.min(innerWidth,canvas.right,viewport.right),
  top:Math.max(0,canvas.top,viewport.top),bottom:Math.min(innerHeight,canvas.bottom,viewport.bottom)
 }: {left:0,right:innerWidth,top:0,bottom:innerHeight};
 const w=dialog.offsetWidth,h=dialog.offsetHeight;
 const x=bounds.right>bounds.left?(bounds.left+bounds.right)/2:innerWidth/2;
 const y=bounds.bottom>bounds.top?(bounds.top+bounds.bottom)/2:innerHeight/2;
 // At narrow/zoomed viewports keep controls on screen; never change the scene.
 const safeX=Math.max(w/2+10,Math.min(innerWidth-w/2-10,x));
 const safeY=Math.max(h/2+10,Math.min(innerHeight-h/2-10,y));
 dialog.style.left=safeX+'px';dialog.style.top=safeY+'px';
}
let placementFrame=0;
function schedulePlacement(){cancelAnimationFrame(placementFrame);placementFrame=requestAnimationFrame(positionAtShop);}
const placementObserver=new ResizeObserver(schedulePlacement);
['stage','viewport'].forEach(id=>{const el=document.getElementById(id);if(el)placementObserver.observe(el);});
window.addEventListener('resize',schedulePlacement);
document.getElementById('viewport')?.addEventListener('scroll',schedulePlacement,{passive:true});
function sourceRect(){const node=document.querySelector('.scene-node[data-asset="memory-books"]')||document.querySelector('.scene-node[data-asset="memory-cases"]');const r=node?.getBoundingClientRect();return r?.width?r:origin;}
function travel(reverse=false){animation?.cancel();const r=sourceRect(),f=folder.getBoundingClientRect();const dx=r?r.left+r.width*.16-(f.left+f.width/2):0,dy=r?r.top+r.height/2-(f.top+f.height/2):24;const small=`translate(${dx}px,${dy}px) scale(${r?Math.min(.2,r.width/f.width):.93}) rotate(-7deg)`;const frames=[{transform:small,opacity:0},{transform:'none',opacity:1}];animation=stage.animate(reverse?frames.reverse():frames,{duration:reduced.matches?1:reverse?430:650,easing:reverse?'cubic-bezier(.65,0,.35,1)':'cubic-bezier(.16,1,.3,1)',fill:'both'});return animation;}
function display(value){const opened=value>0,selected=value>1?value-1:0;stage.classList.toggle('is-open',opened);folder.classList.toggle('is-open',opened);folder.classList.toggle('has-selection',!!selected);cover.setAttribute('aria-expanded',String(opened));cover.setAttribute('aria-label',opened?'合上项目经历文件夹':'打开项目经历文件夹');$('.memory-papers').inert=!opened;let side=0;papers.forEach((p,i)=>{p.classList.remove('is-left','is-right');if(selected&&selected!==i+1)p.classList.add(side++===0?'is-left':'is-right');p.tabIndex=opened?0:-1;p.classList.toggle('is-selected',selected===i+1);p.setAttribute('aria-pressed',String(selected===i+1));p.setAttribute('aria-label',selected===i+1?`放回第${i+1}个项目`:`抽出第${i+1}个项目`);});$('.memory-fold').hidden=!opened;$('.memory-fold').textContent=selected?'放回这张纸':'合上文件夹';$('.memory-hint').textContent=selected?'再点纸张放回，或选另一份项目':opened?'三张纸，三个项目 · 点一张抽出来':'点一下，打开文件夹';}
function sync(){pending=false;const value=route();if(value!==null){epoch++;closing=false;if(!dialog.open){dialog.showModal();display(value);positionAtShop();dialog.focus({preventScroll:true});requestAnimationFrame(()=>{if(dialog.open&&!closing){positionAtShop();travel();}});}else{animation?.cancel();display(value);}}else if(dialog.open&&!closing){closing=true;const ticket=++epoch;display(0);setTimeout(()=>{if(ticket!==epoch)return;travel(true).finished.then(()=>{if(ticket!==epoch)return;dialog.close();closing=false;animation?.cancel();opener?.isConnected&&opener.focus({preventScroll:true});opener=null;}).catch(()=>{});},reduced.matches?0:260);}}
function navigate(value,replace=false){if(pending)return;const hash=value===0?'#memories':value===1?'#memories/open':'#memories/'+(value-1);history[replace?'replaceState':'pushState']({...history.state,memories:{session,depth:replace?depth():depth()+1}},'',hash);sync();}
function close(){if(pending||closing)return;if(depth()){pending=true;exitHistory=true;history.go(-depth());}else{history.replaceState(history.state,'',location.pathname+location.search);sync();}}
function back(){const value=route();if(value>1)navigate(1,true);else if(value===1)navigate(0,true);else close();}
cover.onclick=()=>route()>0?navigate(0):navigate(1);
papers.forEach((p,i)=>p.onclick=()=>navigate(route()===i+2?1:i+2,route()>1));
$('.memory-fold').onclick=back;$('.memory-close').onclick=close;
dialog.addEventListener('cancel',e=>{e.preventDefault();back();});
dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();back();}if(route()>0&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const current=Math.max(0,route()-2);const index=(current+(e.key==='ArrowRight'?1:2))%3;navigate(index+2,true);papers[index].focus({preventScroll:true});}});
dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===stage)close();});
window.addEventListener('popstate',()=>{if(exitHistory){exitHistory=false;history.replaceState(history.state,'',location.pathname+location.search);}sync();});window.addEventListener('hashchange',sync);
window.ShopMemories={open(trigger){if(route()!==null)return;opener=trigger||document.activeElement;origin=trigger?.getBoundingClientRect();navigate(0);}};sync();
})();
