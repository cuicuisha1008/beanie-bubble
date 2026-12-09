/* Visitor renderer. Scene transitions stay in this document; editor storage is never touched. */
(()=>{'use strict';
const $=id=>document.getElementById(id),m=window.REDRAW_MANIFEST;
const sceneFromURL=()=>new URLSearchParams(location.search).get('scene')==='interior'?'interior':'exterior';
let sceneKey=sceneFromURL(),transition=null,noticeTimer;
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),scenes=new Map();
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('page-hidden',document.hidden));
const groups={about:['computer','about-sign','ui-person'],works:['works-rail','works-sign','works-01','works-02','works-03','works-04','ui-hanger'],memories:['memory-shelf','memory-books','memory-cases','memory-letter','memory-envelope','memory-box-pink','memory-box-lilac','memories-sign'],music:['blue-cds','radio','headphones','memory-disc','memory-stereo','ui-music','ui-bgm']};
const modules={about:'ShopProfile',works:'ShopWorks',memories:'ShopMemories',music:'ShopMusic',wardrobe:'ShopWardrobe'},names={about:'小豆的名片',works:'作品衣架',memories:'项目经历',music:'唱片集',wardrobe:'小豆的换装台'};
function notice(text){$('viewerNotice').textContent=text;$('viewerNotice').classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('viewerNotice').classList.remove('visible'),2200);}
function sceneURL(scene,hash=''){const u=new URL(location.href);u.search='?scene='+scene;u.hash=hash;return u;}
function roomFor(o){if(['shop-owner-v6','fitting-curtain'].includes(o.assetId))return'wardrobe';if(o.assetId==='ui-mail')return'about';return Object.keys(groups).find(k=>groups[k].includes(o.assetId));}
function fit(){const r=$('viewport').getBoundingClientRect(),pad=innerWidth<600?8:24,s=Math.min((r.width-pad)/m.width,(r.height-pad)/m.height,1.2);$('canvasShell').style.width=Math.max(1,m.width*s)+'px';$('canvasShell').style.height=Math.max(1,m.height*s)+'px';}
async function openRoom(room,source){if(transition)return;if(sceneKey==='exterior')await changeScene('interior');window[modules[room]].open(source?.isConnected&&!source.closest('[inert]')?source:document.querySelector(`[data-room="${room}"]`));}
function respond(o,node){const room=roomFor(o);if(room){openRoom(room,node);return;}if(sceneKey==='exterior'&&['door-left','door-right','open-sign','ui-enter'].includes(o.assetId)){changeScene('interior');return;}if(o.motion==='none'||reduced.matches)return;node.querySelector('.asset-face').animate([{transform:'translateY(0)'},{transform:'translateY(-5%)'},{transform:'translateY(0)'}],{duration:650,easing:'ease-in-out'});}
function prepareScene(key){
 if(scenes.has(key))return scenes.get(key);
 const items=structuredClone(window.REDRAW_LAYOUTS?.[key]?.items||m.scenes[key].items),layer=document.createElement('div'),images=[];
 // Visitor-only trial: keep the handed-off layout and editor storage unchanged.
 if(key==='interior'){
  const owner=window.ShopWardrobe.makeOwner();
  const chromeIndex=items.findIndex(o=>o.assetId==='ui-title');
  items.splice(chromeIndex<0?items.length:chromeIndex,0,owner);
 }
 layer.className='scene-layer';layer.dataset.scene=key;layer.inert=true;layer.setAttribute('aria-hidden','true');
 for(const o of items){if(o.hidden)continue;const node=document.createElement('div');node.className='scene-node'+(o.locked?' locked':'');node.dataset.id=o.id;node.dataset.asset=o.assetId;node.style.cssText=`left:${o.x/m.width*100}%;top:${o.y/m.height*100}%;width:${o.w/m.width*100}%;height:${o.h/m.height*100}%;transform:rotate(${o.rotation}deg) scaleX(${o.flip?-1:1});opacity:${o.opacity}`;
  const face=document.createElement('div');face.className='asset-face';face.dataset.motion=o.motion||'none';face.style.animationDelay=(-(o.x%7)*.37)+'s';const image=document.createElement('img');image.decoding='async';image.fetchPriority=key===sceneKey?'high':'low';image.src=o.src;image.alt=o.name;image.draggable=false;const meta=m.assets[o.src.startsWith('assets/')?o.src.slice(7,-4):''];if(meta){const [x,y,w,h]=meta.bounds;image.style.cssText=`width:${meta.pixelSize[0]/w*100}%;height:${meta.pixelSize[1]/h*100}%;left:${-x/w*100}%;top:${-y/h*100}%`;}else image.style.cssText='width:100%;height:100%;left:0;top:0';images.push(image);face.append(image);node.append(face);
  const room=roomFor(o),door=key==='exterior'&&['door-left','door-right','open-sign','ui-enter'].includes(o.assetId);if(!o.locked&&(room||door||o.motion!=='none')){node.tabIndex=0;node.setAttribute('role','button');node.setAttribute('aria-label',room?'打开'+names[room]+'：'+o.name:door?'开门进店':o.name);if(room){node.setAttribute('aria-haspopup','dialog');node.title='打开'+names[room];}node.onclick=()=>respond(o,node);node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();respond(o,node);}};}layer.append(node);
 }
 $('stage').append(layer);
 if(key==='interior')window.ShopWardrobe.attach({node:layer.querySelector('[data-asset="shop-owner-v6"]'),item:items.find(o=>o.assetId==='shop-owner-v6'),layer,items});
 const scene={key,items,layer,images,ready:Promise.allSettled(images.map(i=>i.decode()))};scenes.set(key,scene);return scene;
}
function activate(key){for(const [name,s]of scenes){const active=name===key;s.layer.classList.toggle('is-current',active);s.layer.inert=!active;s.layer.setAttribute('aria-hidden',String(!active));s.layer.removeAttribute('id');}scenes.get(key).layer.id='nodes';sceneKey=key;updateNav();}
function updateNav(){const a=$('sceneLink');a.textContent=sceneKey==='interior'?'回门口':'进店逛逛';a.href=sceneURL(sceneKey==='interior'?'exterior':'interior');}
function animate(el,frames,options,run){const a=el.animate(frames,{fill:'both',...options});run.animations.push(a);return a.finished.catch(()=>{});}
function cancelTransition(){if(!transition)return;transition.cancelled=true;transition.animations.forEach(a=>a.cancel());transition=null;for(const s of scenes.values()){s.layer.style.visibility='';s.layer.style.zIndex='';s.layer.style.transformOrigin='';}$('stage').classList.remove('is-travelling');$('shopNav').inert=false;activate(sceneKey);}
async function changeScene(target,{historyMode='push',instant=false}={}){
 if(target===sceneKey)return;if(transition)return transition.done;
 const from=prepareScene(sceneKey),to=prepareScene(target),run={animations:[],cancelled:false};transition=run;$('stage').classList.add('is-travelling');$('shopNav').inert=true;from.layer.inert=true;
 run.done=(async()=>{
  // Decode before starting any door/camera motion, so a cold read cannot freeze an open doorway.
  await to.ready;if(run.cancelled)return;
  const walkIn=target==='interior'&&!reduced.matches&&!instant;
  const doors=[];
  if(walkIn){const left=from.items.find(o=>o.assetId==='door-left');for(const o of from.items.filter(o=>['door-left','door-right','open-sign'].includes(o.assetId)&&!o.hidden)){const node=from.layer.querySelector(`[data-id="${CSS.escape(o.id)}"]`);if(!node)continue;const right=o.assetId==='door-right',hinge=right?o.x+o.w:(left?.x??o.x);node.style.transformOrigin=((hinge-o.x)/o.w*100)+'% 50%';doors.push(animate(node,[{transform:node.style.transform},{transform:'perspective(700px) rotateY('+(right?-82:82)+'deg)'}],{duration:760,easing:'cubic-bezier(.3,0,.2,1)'},run));}}
  to.layer.style.visibility='visible';to.layer.style.zIndex='1';
  if(walkIn){
   from.layer.style.zIndex='2';const door=from.items.find(o=>o.assetId==='door-left');from.layer.style.transformOrigin=door?`${(door.x+door.w)/m.width*100}% ${(door.y+door.h*.45)/m.height*100}%`:'50% 52%';
   await Promise.all([
    ...doors,
    animate(from.layer,[{transform:'scale(1)',opacity:1,offset:0},{transform:'scale(1.07)',opacity:1,offset:.25},{transform:'scale(1.85)',opacity:.92,offset:.63},{transform:'scale(3.4)',opacity:0,offset:1}],{duration:1500,easing:'cubic-bezier(.45,0,.18,1)'},run),
    animate(to.layer,[{transform:'scale(.9)',opacity:0,offset:0},{transform:'scale(.9)',opacity:0,offset:.3},{transform:'scale(.96)',opacity:1,offset:.72},{transform:'scale(1)',opacity:1,offset:1}],{duration:1600,easing:'cubic-bezier(.4,0,.16,1)'},run)
   ]);
  }else if(!reduced.matches&&!instant){await Promise.all([animate(from.layer,[{opacity:1},{opacity:0}],{duration:400,easing:'ease-in-out'},run),animate(to.layer,[{opacity:0},{opacity:1}],{duration:400,easing:'ease-in-out'},run)]);}
  if(run.cancelled)return;
  activate(target);run.animations.forEach(a=>a.cancel());from.layer.style.transformOrigin='';for(const s of scenes.values()){s.layer.style.visibility='';s.layer.style.zIndex='';}
  if(historyMode==='push')history.pushState({shopScene:target},'',sceneURL(target));
  $('stage').classList.remove('is-travelling');$('shopNav').inert=false;transition=null;
  if(historyMode==='push')$('sceneLink').focus({preventScroll:true});
 })();return run.done;
}
$('nodes').remove();const initial=prepareScene(sceneKey);activate(sceneKey);fit();new ResizeObserver(fit).observe($('viewport'));
initial.ready.then(()=>{$('loading').hidden=true;if(initial.images.some(i=>!i.naturalWidth))notice('部分图片未载入，请刷新重试');
 // Let the visible shop finish first; keep the destination decoded for the same-page walk-in.
 const warm=()=>prepareScene(sceneKey==='exterior'?'interior':'exterior');
 if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1200});else setTimeout(warm,150);
});
$('sceneLink').onclick=e=>{e.preventDefault();changeScene(sceneKey==='interior'?'exterior':'interior');};
for(const a of document.querySelectorAll('[data-room]')){a.href=sceneURL('interior',a.dataset.room);a.onclick=e=>{e.preventDefault();openRoom(a.dataset.room,a);};}
$('motionToggle').onclick=()=>{const paused=document.body.classList.toggle('motion-paused');$('motionToggle').setAttribute('aria-pressed',String(paused));$('motionToggle').textContent=paused?'继续动效':'暂停动效';};
$('fullScreen').hidden=!document.fullscreenEnabled;$('fullScreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notice('可以用浏览器的全屏功能观看');}};document.addEventListener('fullscreenchange',()=>{$('fullScreen').textContent=document.fullscreenElement?'退出全屏':'全屏';});
addEventListener('popstate',()=>{cancelTransition();const target=sceneFromURL();if(target!==sceneKey)changeScene(target,{historyMode:'none',instant:true});});
})();
