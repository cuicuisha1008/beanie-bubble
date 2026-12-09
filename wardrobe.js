/* Visitor wardrobe. Only this character's position and outfit are saved.
   The editor's layouts and IndexedDB are never read or written. */
(()=>{'use strict';
const KEY='beanie-bubble-visitor-wardrobe-v1';
const outfits=[
 {id:'wide',name:'蓝色阔腿',detail:'印花抹胸 · 粉色腰带',src:'assets/shop-owner-wide-v13.png'},
 {id:'flare',name:'波点喇叭',detail:'挂脖上衣 · 粉色头巾',src:'assets/shop-owner-flare.png'},
 {id:'dots',name:'波点猫耳',detail:'波点帽衫 · 格纹短裙',src:'assets/shop-owner-v6.png'},
 {id:'yellow',name:'黄色相机',detail:'黄色吊带 · 灰色阔腿 · 银色耳机',src:'assets/shop-owner-yellow-v13.png'}
];
const defaults={version:1,x:1034,y:390,outfit:'dots'},bounds={w:1672,h:941,ownerW:220,ownerH:440};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let state={...defaults},storageOK=true;
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved?.version===1){
 if(Number.isFinite(saved.x))state.x=clamp(saved.x,0,bounds.w-bounds.ownerW);
 if(Number.isFinite(saved.y))state.y=clamp(saved.y,56,871-bounds.ownerH);
 if(outfits.some(o=>o.id===saved.outfit))state.outfit=saved.outfit;
}}catch{storageOK=false;}
const selected=()=>outfits.find(o=>o.id===state.outfit)||outfits[0];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const icon=(kind)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${kind==='close'?'<path d="m6 6 12 12M18 6 6 18"/>':kind==='hanger'?'<path d="M9 6a3 3 0 1 1 3 3v3L3 18v2h18v-2l-9-6"/>':kind==='check'?'<path d="m5 12 4 4L19 6"/>':'<path d="m14 5-7 7 7 7M7 12h14"/>'}</svg>`;
const dialog=document.createElement('dialog');dialog.id='wardrobeDialog';dialog.className='wardrobe-window';dialog.setAttribute('aria-labelledby','wardrobeTitle');
dialog.innerHTML=`<div class="wardrobe-frame">
 <header class="wardrobe-titlebar"><span>${icon('hanger')} Beanie Bubble · Dressing room</span><button type="button" class="wardrobe-close" aria-label="关闭换装台，回店里">${icon('close')}</button></header>
 <div class="wardrobe-toolbar"><h2 id="wardrobeTitle">小豆的换装台</h2><span>Mix &amp; match</span></div>
 <div class="wardrobe-body">
  <section class="wardrobe-stage" aria-label="当前穿搭预览">
   <div class="wardrobe-spark wardrobe-spark-one" aria-hidden="true"></div><div class="wardrobe-spark wardrobe-spark-two" aria-hidden="true"></div>
   <div class="wardrobe-pedestal" aria-hidden="true"><i></i></div>
   <img class="wardrobe-model" src="${selected().src}" alt="小豆穿着${selected().name}" draggable="false">
   <p class="wardrobe-look-name">${selected().name}</p>
  </section>
  <section class="wardrobe-closet" aria-label="选择整套穿搭"><h3>今天穿哪套？</h3>
   <div class="wardrobe-outfits">${outfits.map(o=>`<button type="button" class="wardrobe-outfit" data-outfit="${o.id}" aria-pressed="${o.id===state.outfit}" aria-label="换上${o.name}：${o.detail}"><span class="wardrobe-medallion"><img src="${o.src}" alt="" draggable="false"><span class="wardrobe-tick">${icon('check')}</span></span><span>${o.name}</span></button>`).join('')}</div>
   <p class="wardrobe-status" role="status" aria-live="polite">点一套，试试看</p>
  </section>
 </div>
 <footer class="wardrobe-footer"><button type="button" class="wardrobe-reset">人物回柜台旁</button><button type="button" class="wardrobe-done">穿这套回店里 ${icon('back')}</button></footer>
 <p class="wardrobe-tip">也可以把店里的小豆拖到左侧更衣室</p>
 </div>`;
document.body.append(dialog);
const preview=dialog.querySelector('.wardrobe-model'),status=dialog.querySelector('.wardrobe-status');
let actor=null,opener=null,pushed=false,closing=false,drag=null,suppressClickUntil=0,entering=false,enterAnimation=null,selectionEpoch=0,positionFrame=0;
const imageCache=new Map();
function loadOutfit(o){if(imageCache.has(o.id))return imageCache.get(o.id);const img=new Image();img.src=o.src;const ready=img.decode().then(()=>img).catch(error=>{imageCache.delete(o.id);throw error;});imageCache.set(o.id,ready);return ready;}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;status.textContent='已换好；当前浏览器无法保存，下次打开需重新选择。';}}
function place(x,y){state.x=clamp(x,0,bounds.w-bounds.ownerW);state.y=clamp(y,56,871-bounds.ownerH);if(!actor)return;actor.item.x=state.x;actor.item.y=state.y;actor.node.style.left=state.x/bounds.w*100+'%';actor.node.style.top=state.y/bounds.h*100+'%';}
function updateLook(){const o=selected();preview.src=o.src;preview.alt='小豆穿着'+o.name;dialog.querySelector('.wardrobe-look-name').textContent=o.name;
 for(const b of dialog.querySelectorAll('[data-outfit]'))b.setAttribute('aria-pressed',String(b.dataset.outfit===o.id));
 if(actor){actor.image.src=o.src;actor.item.src=o.src;actor.node.dataset.outfit=o.id;}
}
async function choose(id){const o=outfits.find(o=>o.id===id);if(!o)return;const token=++selectionEpoch;status.textContent='正在试穿…';dialog.setAttribute('aria-busy','true');
 try{await loadOutfit(o);if(token!==selectionEpoch)return;state.outfit=id;updateLook();status.textContent='已穿上：'+o.name;persist();
 if(!reduced.matches)preview.animate([{opacity:.45,transform:'translateX(-7px)'},{opacity:1,transform:'translateX(0)'}],{duration:210,easing:'ease-out'});
 }catch{if(token===selectionEpoch)status.textContent='这套暂时没载入，再点一次试试。';}finally{if(token===selectionEpoch)dialog.removeAttribute('aria-busy');}
}
function positionDialog(){if(!dialog.open)return;const v=document.getElementById('viewport').getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect();
 const left=Math.max(8,v.left),right=Math.min(innerWidth-8,v.right),top=Math.max(8,v.top),bottom=Math.min(innerHeight-8,v.bottom);
 dialog.style.width=Math.min(760,right-left)+'px';dialog.style.maxHeight=Math.max(120,bottom-top)+'px';
 const x=clamp(s.left+s.width/2-dialog.offsetWidth/2,left,Math.max(left,right-dialog.offsetWidth));
 const y=clamp(s.top+s.height/2-dialog.offsetHeight/2,top,Math.max(top,bottom-dialog.offsetHeight));dialog.style.left=x+'px';dialog.style.top=y+'px';
}
const queuePosition=()=>{cancelAnimationFrame(positionFrame);positionFrame=requestAnimationFrame(positionDialog);};
const resize=new ResizeObserver(queuePosition);resize.observe(dialog);resize.observe(document.getElementById('viewport'));
function finishEntry(){enterAnimation?.cancel();enterAnimation=null;entering=false;if(actor){actor.node.classList.remove('is-entering-fitting','is-in-fitting');actor.layer.classList.remove('is-fitting-entry');}}
function sync(){if(location.hash==='#wardrobe'&&actor){if(!dialog.open){opener=opener||actor.node;updateLook();dialog.showModal();positionDialog();dialog.querySelector('.wardrobe-close').focus({preventScroll:true});}}
 else if(dialog.open){selectionEpoch++;dialog.removeAttribute('aria-busy');dialog.close();finishEntry();if(opener?.isConnected&&!opener.closest('[inert]'))opener.focus({preventScroll:true});opener=null;pushed=false;closing=false;}}
function open(trigger){if(!actor)return;cancelDrag();opener=trigger||actor.node;if(location.hash!=='#wardrobe'){history.pushState(null,'','#wardrobe');pushed=true;}sync();
 for(const o of outfits)loadOutfit(o).catch(()=>{});
 if(!storageOK)status.textContent='当前浏览器无法保存，关页后不会保留。';
}
function close(){if(!dialog.open||closing)return;closing=true;if(pushed){history.back();}else{history.replaceState(history.state,'',location.pathname+location.search);sync();}}
function clearDrop(){if(!actor)return;actor.layer.classList.remove('is-owner-dragging','is-over-fitting');actor.zone.classList.remove('is-active');}
function cancelDrag(){if(!drag)return;const d=drag;drag=null;place(d.x,d.y);clearDrop();actor.node.classList.remove('is-dragging');if(actor.node.hasPointerCapture(d.pointer))actor.node.releasePointerCapture(d.pointer);}
function hitFitting(clientX,clientY){const r=actor.fitting.getBoundingClientRect();return clientX>=r.left-12&&clientX<=r.right+12&&clientY>=r.top-18&&clientY<=r.bottom+18;}
async function enterFitting(){if(entering||!actor)return;entering=true;actor.layer.classList.add('is-fitting-entry');actor.node.classList.add('is-entering-fitting');
 const n=actor.node.getBoundingClientRect(),r=actor.fitting.getBoundingClientRect();
 if(!reduced.matches){enterAnimation=actor.node.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${r.left+r.width/2-n.left-n.width/2}px,${r.top+r.height/2-n.top-n.height/2}px) scale(.48)`,opacity:0}],{duration:360,easing:'ease-in',fill:'forwards'});await enterAnimation.finished.catch(()=>{});}
 if(!entering)return;
 // Emerge just to the right of the fitting room after changing.
 actor.node.classList.add('is-in-fitting');place(345,365);persist();open(actor.fitting);
}
function bindDrag(node){
 node.onpointerdown=e=>{if(e.button!==0||!e.isPrimary||entering||dialog.open||actor.layer.inert||document.getElementById('stage').classList.contains('is-travelling'))return;
  const r=document.getElementById('stage').getBoundingClientRect();drag={pointer:e.pointerId,clientX:e.clientX,clientY:e.clientY,x:state.x,y:state.y,scale:r.width/bounds.w,moved:false,over:false};node.focus({preventScroll:true});node.setPointerCapture(e.pointerId);e.preventDefault();};
 node.onpointermove=e=>{if(!drag||e.pointerId!==drag.pointer)return;const dx=e.clientX-drag.clientX,dy=e.clientY-drag.clientY;if(!drag.moved&&Math.hypot(dx,dy)<6)return;drag.moved=true;node.classList.add('is-dragging');actor.layer.classList.add('is-owner-dragging');place(drag.x+dx/drag.scale,drag.y+dy/drag.scale);
  drag.over=hitFitting(e.clientX,e.clientY);actor.layer.classList.toggle('is-over-fitting',drag.over);actor.zone.classList.toggle('is-active',drag.over);};
 node.onpointerup=e=>{if(!drag||e.pointerId!==drag.pointer)return;const d=drag;drag=null;suppressClickUntil=performance.now()+600;node.classList.remove('is-dragging');clearDrop();if(node.hasPointerCapture(e.pointerId))node.releasePointerCapture(e.pointerId);
  if(!d.moved){open(node);return;}if(d.over){enterFitting();return;}persist();};
 node.onpointercancel=cancelDrag;node.onlostpointercapture=()=>{if(drag)cancelDrag();};
 node.onclick=e=>{if(performance.now()<suppressClickUntil||entering){e.preventDefault();return;}open(node);};
 node.onkeydown=e=>{if(entering)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();open(node);return;}const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(dirs[e.key]){e.preventDefault();const [x,y]=dirs[e.key],step=e.shiftKey?40:12;place(state.x+x*step,state.y+y*step);persist();}};
}
function attach({node,item,layer,items}){const fitting=layer.querySelector('[data-asset="fitting-curtain"]');if(!fitting)return;const f=items.find(o=>o.assetId==='fitting-curtain');const zone=document.createElement('div');zone.className='wardrobe-drop-zone';zone.setAttribute('aria-hidden','true');zone.style.cssText=`left:${(f.x+f.w/2-22)/bounds.w*100}%;top:${(f.y+f.h*.42-22)/bounds.h*100}%;width:${44/bounds.w*100}%;height:${44/bounds.h*100}%`;layer.append(zone);
 actor={node,item,layer,items,fitting,zone,image:node.querySelector('img')};node.classList.add('wardrobe-owner');node.title='点我换装，或拖我到左侧更衣室';node.setAttribute('aria-label','小豆：点开换装，拖动可移动');node.setAttribute('aria-describedby','wardrobeMoveHelp');node.setAttribute('aria-haspopup','dialog');node.setAttribute('role','button');node.tabIndex=0;
 const help=document.createElement('span');help.id='wardrobeMoveHelp';help.className='wardrobe-sr';help.textContent='按方向键移动人物，Shift加速，Enter打开换装台。拖到左侧粉色更衣室后松开也能换装。';document.body.append(help);
 place(state.x,state.y);updateLook();bindDrag(node);new MutationObserver(()=>{if(layer.inert){cancelDrag();finishEntry();}}).observe(layer,{attributes:true,attributeFilter:['inert']});sync();
}
dialog.querySelector('.wardrobe-close').onclick=close;dialog.querySelector('.wardrobe-done').onclick=close;
dialog.querySelector('.wardrobe-reset').onclick=()=>{finishEntry();place(defaults.x,defaults.y);persist();status.textContent='小豆已回到柜台旁';};
for(const b of dialog.querySelectorAll('[data-outfit]'))b.onclick=()=>choose(b.dataset.outfit);
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){e.preventDefault();cancelDrag();}});addEventListener('blur',cancelDrag);addEventListener('resize',()=>{cancelDrag();queuePosition();});
addEventListener('popstate',()=>{cancelDrag();if(location.hash!=='#wardrobe'&&!dialog.open)finishEntry();sync();});addEventListener('hashchange',sync);
reduced.addEventListener('change',()=>{if(reduced.matches)enterAnimation?.finish();});
window.ShopWardrobe={open,attach,makeOwner:()=>({id:'visitor-shop-owner-v6',assetId:'shop-owner-v6',name:'小豆店主',src:selected().src,x:state.x,y:state.y,w:220,h:440,rotation:0,opacity:1,flip:false,hidden:false,locked:false,motion:'none'})};
})();
