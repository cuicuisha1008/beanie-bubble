/* v2. Lightweight compositor-driven sleeve strip; no audio or scene-storage writes. */
(()=>{'use strict';
if(new URLSearchParams(location.search).get('scene')==='exterior'&&!document.body.classList.contains('shop-viewer'))return;
const albums=window.SHOP_MUSIC_ALBUMS||[];if(!albums.length)return;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+({close:'m6 6 12 12M18 6 6 18',left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6'}[name])+'"/></svg>';
const dialog=document.createElement('dialog');dialog.id='musicDialog';dialog.className='music-dialog';dialog.setAttribute('aria-label','唱片封面，左右滑动选择');
dialog.innerHTML=`<div class="music-strip"><button class="music-close" aria-label="关闭唱片，回店里">${icon('close')}</button><div class="music-viewport" tabindex="0" role="group" aria-label="唱片封套，拖动或用左右方向键切换">${albums.map((a,i)=>`<button class="music-sleeve" data-album="${i}" aria-label="选择 ${esc(a.title)}" aria-pressed="false" tabindex="-1"><img src="${esc(a.cover)}" alt="${esc(a.title)}封面" draggable="false" decoding="async"></button>`).join('')}</div><button class="music-arrow music-prev" aria-label="上一张唱片">${icon('left')}</button><button class="music-arrow music-next" aria-label="下一张唱片">${icon('right')}</button><p class="music-feedback" role="status"></p><span class="music-sr-only" aria-live="polite"></span></div>`;
document.body.append(dialog);
const $=s=>dialog.querySelector(s),host=$('.music-viewport'),cards=[...dialog.querySelectorAll('.music-sleeve')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=0,value=0,target=0,speed=0,size=250,step=160,raf=0,last=0,drag=null,wheelTimer=0,wheelStart=0,wheelActive=false,opener=null,closing=false,entrance=null,routeOwned=false,suppressClick=false;
const session='sleeves-'+Date.now(),clamp=v=>Math.max(0,Math.min(albums.length-1,v));
function paint(){for(let i=0;i<cards.length;i++){const d=i-value,ad=Math.abs(d),x=size*(d*.50+Math.tanh(d*2.2)*.22),z=-Math.min(ad,4)*size*.20,angle=-Math.tanh(d*2)*55,scale=1-Math.min(ad,2)*.07;
 cards[i].style.transform=`translate3d(calc(-50% + ${x.toFixed(2)}px),-50%,${z.toFixed(2)}px) rotateY(${angle.toFixed(2)}deg) scale(${scale.toFixed(4)})`;cards[i].style.zIndex=String(100-Math.round(ad*10));}
 dialog.dataset.position=value.toFixed(4);
}
function frame(now){raf=0;if(!dialog.open||closing)return;const dt=Math.min((now-last)/1000||1/60,.032);last=now;
 if(!drag&&!wheelActive){if(reduced.matches){value=target;speed=0;}else{const w=19,e=Math.exp(-w*dt),delta=value-target,t=(speed+w*delta)*dt;value=target+(delta+t)*e;speed=(speed-w*t)*e;}if(Math.abs(value-target)<.0008&&Math.abs(speed)<.008){value=target;speed=0;}}
 paint();if(drag||wheelActive||value!==target||speed!==0)wake();
}
function wake(){if(!raf&&dialog.open&&!closing){last=performance.now();raf=requestAnimationFrame(frame);}}
function state(){dialog.dataset.album=albums[active].id;$('.music-prev').disabled=active===0;$('.music-next').disabled=active===albums.length-1;cards.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===active)));$('.music-sr-only').textContent=`${albums[active].artist}，${albums[active].title}`;}
function route(){if(dialog.open)history.replaceState({...history.state},'',location.pathname+location.search+'#music/'+albums[active].id);}
function select(i,update=true){active=Math.round(clamp(i));target=active;state();if(update)route();if(reduced.matches){value=target;speed=0;paint();}else wake();}
function finishWheel(cancel=false){if(!wheelActive)return;clearTimeout(wheelTimer);wheelActive=false;select(cancel?wheelStart:value);}
function resize(){const r=host.getBoundingClientRect();if(!r.width||!r.height)return;size=Math.min(r.height*.92,r.width*.45,290);step=Math.max(88,size*.68);host.style.setProperty('--sleeve-size',size+'px');paint();}
new ResizeObserver(resize).observe(host);
// Size and position the whole strip within the visible shop canvas, not the browser.
function placeInShop(){
 if(!dialog.open)return;
 const canvas=document.getElementById('stage')?.getBoundingClientRect(),viewport=document.getElementById('viewport')?.getBoundingClientRect();
 const left=Math.max(0,canvas?.left||0,viewport?.left||0),right=Math.min(innerWidth,canvas?.right??innerWidth,viewport?.right??innerWidth);
 const top=Math.max(0,canvas?canvas.top+canvas.height*.08:0,viewport?.top||0),bottom=Math.min(innerHeight,canvas?canvas.bottom-canvas.height*.08:innerHeight,viewport?.bottom??innerHeight);
 const width=Math.max(0,right-left),height=Math.max(0,bottom-top);
 const w=Math.min(1160,width*.94),h=Math.min(430,height*.92);
 Object.assign(dialog.style,{left:(left+(width-w)/2)+'px',top:(top+(height-h)/2)+'px',width:w+'px',height:h+'px'});
 dialog.classList.toggle('is-compact',h<240);resize();
}
let placementFrame=0;
function queuePlacement(){cancelAnimationFrame(placementFrame);placementFrame=requestAnimationFrame(placeInShop);}
const shopObserver=new ResizeObserver(queuePlacement);
['stage','viewport','canvasShell'].forEach(id=>{const el=document.getElementById(id);if(el)shopObserver.observe(el);});
window.addEventListener('resize',queuePlacement);
window.addEventListener('scroll',queuePlacement,{passive:true,capture:true});
window.visualViewport?.addEventListener('resize',queuePlacement);

host.addEventListener('pointerdown',e=>{if(e.button!==0)return;finishWheel();drag={id:e.pointerId,start:active,x:e.clientX,y:e.clientY,value,lastX:e.clientX,lastTime:performance.now(),velocity:0,moved:0};speed=0;suppressClick=false;});
host.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(drag.moved===0&&Math.abs(dy)>Math.abs(dx)+6)return;
 if(Math.abs(dx)>4&&!host.hasPointerCapture(e.pointerId))host.setPointerCapture(e.pointerId);drag.moved=Math.max(drag.moved,Math.abs(dx));const now=performance.now(),v=(e.clientX-drag.lastX)/Math.max(1,now-drag.lastTime);drag.velocity=drag.velocity*.45+v*.55;drag.lastX=e.clientX;drag.lastTime=now;value=clamp(drag.value-dx/step);target=value;wake();});
function release(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;const g=drag;drag=null;if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);suppressClick=g.moved>4;
 if(cancel){speed=0;select(g.start);return;}if(g.moved>4){const fresh=performance.now()-g.lastTime<90?g.velocity:0;speed=-fresh*1000/step;const projection=clamp(value-fresh*125/step);select(projection);}else{target=active;wake();}setTimeout(()=>suppressClick=false,0);}
window.addEventListener('pointerup',e=>release(e));window.addEventListener('pointercancel',e=>release(e,true));
host.addEventListener('lostpointercapture',e=>release(e,true));
window.addEventListener('blur',()=>{if(drag)release({pointerId:drag.id},true);});
host.addEventListener('click',e=>{if(suppressClick)return;const b=e.target.closest('[data-album]');if(b)select(Number(b.dataset.album));});
host.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<Math.abs(e.deltaY)||Math.abs(e.deltaX)<.1)return;e.preventDefault();if(!wheelActive){wheelStart=active;wheelActive=true;speed=0;}const units=e.deltaMode===1?16:e.deltaMode===2?host.clientWidth:1;value=clamp(value+e.deltaX*units/step);target=value;wake();clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>finishWheel(),110);},{passive:false});
function visible(){closing=false;entrance?.cancel();if(!dialog.open){dialog.showModal();placeInShop();value=target;paint();entrance=dialog.animate([{opacity:0,transform:'translateY(12px) scale(.97)'},{opacity:1,transform:'none'}],{duration:reduced.matches?0:300,easing:'cubic-bezier(.16,1,.3,1)'});$('.music-close').focus({preventScroll:true});}wake();}
function hide(){if(!dialog.open||closing)return;closing=true;drag=null;wheelActive=false;clearTimeout(wheelTimer);cancelAnimationFrame(raf);raf=0;entrance?.cancel();entrance=dialog.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(8px) scale(.98)'}],{duration:reduced.matches?0:160,easing:'ease-in'});entrance.finished.then(()=>{if(!closing)return;dialog.close();closing=false;opener?.focus?.({preventScroll:true});}).catch(()=>{});}
function close(){if(closing)return;hide();if(routeOwned&&history.state?.musicRoom===session)history.back();else history.replaceState(history.state,'',location.pathname+location.search);routeOwned=false;}
function syncRoute(){const m=location.hash.match(/^#music(?:\/([a-z-]+))?$/);if(m){const i=albums.findIndex(a=>a.id===m[1]);if(i>=0)select(i,false);visible();}else hide();}
window.ShopMusic={open(source){opener=source||document.activeElement;if(!location.hash.startsWith('#music')){history.pushState({...history.state,musicRoom:session},'',location.pathname+location.search+'#music/'+albums[active].id);routeOwned=true;}visible();},close};
$('.music-close').onclick=close;$('.music-prev').onclick=()=>{finishWheel();select(active-1);};$('.music-next').onclick=()=>{finishWheel();select(active+1);};
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
dialog.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();finishWheel();select(e.key==='Home'?0:e.key==='End'?albums.length-1:active+(e.key==='ArrowLeft'?-1:1));}});
for(const img of host.querySelectorAll('img'))img.addEventListener('error',()=>{$('.music-feedback').textContent='封面加载失败，请刷新重试';});
addEventListener('popstate',syncRoute);addEventListener('hashchange',syncRoute);reduced.addEventListener('change',()=>{if(reduced.matches){value=target;speed=0;paint();}});state();syncRoute();
})();
