/* Personal profile v6 — accepted card design, integrated opening and closing motion. Copy sources: CONTENT_RESEARCH.md and the user's profile brief.
   This module never reads or writes the shop layout or IndexedDB. */
(()=>{'use strict';
const icon=(name)=>{const paths={heart:'<path d="M12 20S3 14.8 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C21 14.8 12 20 12 20Z"/>',star:'<path d="m12 2 2.8 6.4 7 .7-5.3 4.7 1.5 7-6-3.7L6 21l1.5-7-5.3-4.9 7-.7Z"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',window:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-14-3h1m3 0h1"/>',flower:'<path d="M12 9c-7-10-12 0-4 3-9 6 1 12 4 4 3 8 13 2 4-4 8-3 3-13-4-3Z"/><circle cx="12" cy="12" r="2"/>'};return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;};
const dialog=document.createElement('dialog');dialog.id='profileDialog';dialog.className='profile-window';dialog.setAttribute('aria-labelledby','profileTitle');
dialog.innerHTML=`
 <div class="profile-frame">
 <header class="profile-titlebar"><span class="profile-address">${icon('flower')} Beanie Bubble</span><button class="profile-close" aria-label="关闭档案，回店里" autofocus>${icon('close')}</button></header>
 <article class="profile-card-body">
  <div class="profile-portrait-column"><figure class="profile-photo"><img src="assets/profile-xiaodou-square-v5.png" alt="小豆：浅金短发、薄荷星形发夹，手持玫粉翻盖手机"></figure><div class="profile-identity-label">${icon('heart')} AI × 审美</div></div>
  <div class="profile-content">
   <section class="profile-paper"><h3 class="profile-panel-label">about me</h3><div class="profile-name"><h2 id="profileTitle">鲨鱼小豆<span>AI版</span></h2></div><p class="profile-motto">探索如何用 AI 把创意最大化。</p><p class="profile-intro">不止复现，也会加入很多思考。</p></section>
   <section class="profile-paper profile-work-paper"><h3 class="profile-panel-label">我在做什么</h3><dl class="profile-facts"><div><dt>创作</dt><dd>互动作品 · 视觉再创作</dd></div><div><dt>分享</dt><dd>图文 / 视频 / 教程 / Skills</dd></div></dl></section>
  </div>
 </article>
 <footer class="profile-footer"><span>小豆的个人名片</span><div><a class="profile-gloss" href="https://www.xiaohongshu.com/user/profile/66e5d69b000000001d03321d" target="_blank" rel="noopener noreferrer" aria-label="去我的小红书，新窗口打开">我的小红书 ${icon('arrow')}</a><button class="profile-return">回店里</button></div></footer>
 </div>`;
document.body.append(dialog);
let opener=null,pushed=false,transition=null,epoch=0,closeRequested=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const routes={about:'#about',creating:'#about-creating',method:'#about-method'};
const pageFromHash=()=>Object.keys(routes).find(k=>routes[k]===location.hash);
// Position against the visible shop canvas, excluding editor toolbars and side panels.
function positionInShop(){
 if(!dialog.open)return;
 const viewport=document.getElementById('viewport')?.getBoundingClientRect();
 const stage=document.getElementById('stage')?.getBoundingClientRect();
 const area=viewport&&viewport.width>0?viewport:{left:0,top:0,right:innerWidth,bottom:innerHeight};
 const left=Math.max(8,area.left),right=Math.min(innerWidth-8,area.right);
 const top=Math.max(8,area.top),bottom=Math.min(innerHeight-8,area.bottom);
 const centerX=Math.max(left,Math.min(right,stage?.width?stage.left+stage.width/2:(left+right)/2));
 const centerY=Math.max(top,Math.min(bottom,stage?.height?stage.top+stage.height/2:(top+bottom)/2));
 const width=Math.min(730,Math.max(1,2*Math.min(centerX-left,right-centerX)-12));
 dialog.classList.toggle('is-compact',width<720);
 dialog.style.width=width+'px';
 dialog.style.maxHeight=Math.max(1,2*Math.min(centerY-top,bottom-centerY)-12)+'px';
 // offset sizes stay stable while WAAPI transforms animate the card.
 dialog.style.left=Math.max(left,Math.min(right-dialog.offsetWidth,centerX-dialog.offsetWidth/2))+'px';
 dialog.style.top=Math.max(top,Math.min(bottom-dialog.offsetHeight,centerY-dialog.offsetHeight/2))+'px';
}
let positionFrame=0;
function queuePosition(){cancelAnimationFrame(positionFrame);positionFrame=requestAnimationFrame(positionInShop);}
const shopResize=new ResizeObserver(queuePosition);
for(const id of ['viewport','canvasShell']){const el=document.getElementById(id);if(el)shopResize.observe(el);}
shopResize.observe(dialog);
shopResize.observe(dialog.querySelector('.profile-frame'));
const stageElement=document.getElementById('stage');if(stageElement)shopResize.observe(stageElement);
window.addEventListener('resize',queuePosition);
document.getElementById('viewport')?.addEventListener('scroll',queuePosition,{passive:true});
function clearTransition(){epoch++;transition?.cancel();transition=null;}
function finishClose(){dialog.close();dialog.dataset.phase='closed';if(opener?.isConnected&&!document.querySelector('dialog[open]'))opener.focus({preventScroll:true});opener=null;pushed=false;closeRequested=false;}
function arrive(){
 clearTransition();closeRequested=false;dialog.dataset.phase='opening';
 if(reduced.matches){dialog.dataset.phase='open';return;}
 const target=dialog.getBoundingClientRect(),from=opener?.getBoundingClientRect();
 const dx=from?.width?Math.max(-110,Math.min(110,(from.left+from.width/2-target.left-target.width/2)*.3)):0;
 const dy=from?.width?Math.max(-85,Math.min(85,(from.top+from.height/2-target.top-target.height/2)*.3)):24;
 // A short light response connects the object in the shop to its card.
 if(opener?.matches('.scene-node'))opener.querySelector('.asset-face')?.animate([{filter:'brightness(1)'},{filter:'brightness(1.28)',offset:.35},{filter:'brightness(1)'}],{duration:340,easing:'ease-out'});
 const token=epoch;
 transition=dialog.animate([
  {transform:`translate(${dx}px,${dy}px) scale(.82)`,opacity:0,easing:'cubic-bezier(.16,1,.3,1)'},
  {transform:'translate(0,-3px) scale(1.012)',opacity:1,offset:.72,easing:'ease-out'},
  {transform:'translate(0,0) scale(1)',opacity:1}
 ],{duration:460,easing:'linear'});
 transition.finished.then(()=>{if(token!==epoch)return;transition=null;dialog.dataset.phase='open';}).catch(()=>{});
}
function depart(){
 if(dialog.dataset.phase==='closing')return;
 const current=getComputedStyle(dialog),start={transform:current.transform,opacity:current.opacity};
 clearTransition();dialog.dataset.phase='closing';
 if(reduced.matches){finishClose();return;}
 const token=epoch;
 transition=dialog.animate([start,{transform:'translateY(16px) scale(.92)',opacity:0}],{duration:210,easing:'cubic-bezier(.4,0,1,1)'});
 transition.finished.then(()=>{if(token!==epoch)return;transition=null;finishClose();}).catch(()=>{});
}
function sync(){
 if(pageFromHash()){
  if(!dialog.open){opener=opener||document.activeElement;dialog.showModal();dialog.scrollTop=0;positionInShop();arrive();}
  else if(dialog.dataset.phase==='closing')arrive();
 }else if(dialog.open)depart();
}
function open(trigger){
 if(dialog.open&&dialog.dataset.phase!=='closing')return;
 opener=trigger||document.activeElement;
 if(!pageFromHash()){history.pushState(null,'',routes.about);pushed=true;}
 sync();
}
function close(){
 if(closeRequested||dialog.dataset.phase==='closing')return;
 closeRequested=true;
 if(pushed)history.back();
 else{history.replaceState(history.state,'',location.pathname+location.search);sync();}
}
reduced.addEventListener('change',()=>{if(reduced.matches)transition?.finish();});
dialog.querySelector('.profile-close').onclick=close;dialog.querySelector('.profile-return').onclick=close;
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);window.ShopProfile={open};sync();
})();
