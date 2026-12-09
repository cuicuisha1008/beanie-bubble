/* Works demo v3. Front-facing original-style rail with four existing hanging cards.
   Published videos are bundled locally; optional file previews live in this tab only. Never writes shop layouts. */
(()=>{'use strict';
const projects=[
 {id:'phone',name:'3D 翻盖手机',tag:'互动作品',line:'MAGIC DUO · 互动演示',note:'一部粉色的 3D 翻盖手机，可以换照片、转动视角，也可以换个场景。',asset:'phone'},
 {id:'stage',name:'3D 舞台',tag:'场景作品',line:'Attention / Hype Boy',note:'把喜欢的舞台做成 3D 场景。'},
 {id:'tutorials',name:'自媒体教程',tag:'一起动手',line:'用 AI 做自媒体',note:'分享我怎么用 AI 找选题、写内容、剪视频，以及做自媒体的一些体会。',asset:'camera'},
 {id:'skills',name:'我的 Skills',tag:'创作方法',line:'把创作方法，收进一个小工具袋。',note:'这里留给想分享的 Skills。',asset:'star-book'}
];
const tutorials=['用 AI 做自媒体'];
const publishedMedia=new Map([
 ['phone:0',{file:'phone',title:'3D 翻盖手机',ratio:972/1920,stats:{"likes":1968,"saves":1553,"comments":72,"asOf":"2026.11.17"},time:0}],
 ['stage:0',{file:'attention',title:'Attention',ratio:9/16,stats:{"likes":3759,"saves":944,"comments":85,"asOf":"2026.11.17"},time:0,note:'把 Attention 的舞台做成了 3D 场景，和原舞台画面放在一起看。'}],
 ['stage:1',{file:'hype-boy',title:'Hype Boy',ratio:9/16,stats:{"likes":69,"saves":17,"comments":5,"asOf":"2026.11.17"},time:0,note:'把 Hype Boy 的表演放进云朵、水流和聊天气泡组成的 3D 场景。'}],
 ['tutorials:0',{file:'tutorial',title:'用 AI 做自媒体',ratio:9/16,stats:{"likes":479,"saves":455,"comments":38,"asOf":"2026.11.17"},time:0}]
].map(([key,value])=>[key,{...value,url:'media/works-v1/'+value.file+'.mp4',poster:'media/works-v1/'+value.file+'.jpg'}]));
const icons={heart:'<path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4V3Z"/>',comment:'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9H13a8.5 8.5 0 0 1 8 8v.5Z"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',left:'<path d="m14 5-7 7 7 7M7 12h14"/>',right:'<path d="m10 5 7 7-7 7M17 12H3"/>',plus:'<path d="M12 5v14M5 12h14"/>',hanger:'<path d="M9 6a3 3 0 1 1 4 3v3l8 6a1 1 0 0 1-.6 2H3.6a1 1 0 0 1-.6-2l10-6"/>'};
const sparkle='<svg viewBox="0 0 160 28" fill="none" aria-hidden="true"><path d="m17 3 3 7 7 3-7 3-3 7-3-7-7-3 7-3Zm69 2 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm48-4 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="currentColor"/><circle cx="48" cy="8" r="3" fill="currentColor"/><circle cx="62" cy="21" r="2" fill="currentColor"/><circle cx="107" cy="18" r="2.5" fill="currentColor"/></svg>';
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const sprite=(id,cls='')=>{const m=id==='works-front-rail-v3'?{"pixelSize": [2172, 724], "bounds": [89, 244, 1994, 234]}:window.REDRAW_MANIFEST.assets[id];const [x,y,w,h]=m.bounds;return `<span class="work-sprite ${cls}" style="aspect-ratio:${w}/${h}" aria-hidden="true"><img src="assets/${id}.png" alt="" draggable="false" style="width:${m.pixelSize[0]/w*100}%;height:${m.pixelSize[1]/h*100}%;left:${-x/w*100}%;top:${-y/h*100}%"></span>`;};
function cover(p){return sprite('works-0'+(projects.indexOf(p)+1),'work-original-card');}
const rackHTML=`<div class="works-front-rail">${sprite('works-front-rail-v3')}</div><div class="works-front-cards">${projects.map((p,i)=>`<div class="work-hanging" style="--order:${i};--sway:${i%2?1:-1}deg"><button class="work-card work-${p.id}" data-project="${p.id}" aria-label="展开${p.name}" title="${p.name}"><span class="work-cover">${cover(p)}</span><span class="work-card-label">${p.name}</span></button></div>`).join('')}</div>`;
const dialog=document.createElement('dialog');dialog.id='worksDialog';dialog.className='works-dialog';dialog.setAttribute('aria-labelledby','worksTitle');
dialog.innerHTML=`<div class="works-surface"><header class="works-header"><span class="work-window-sparkles" aria-hidden="true">${sparkle}</span><button class="works-back" aria-label="返回作品架">${icon('left')}<span>返回衣架</span></button><h2 id="worksTitle">Beanie Bubble <span>/ works</span></h2><div class="works-window-controls"><span aria-hidden="true"></span><span aria-hidden="true"></span><button class="works-close" aria-label="关闭作品，回店里">${icon('close')}</button></div></header><div class="works-location"><span>${icon('hanger')} 个人作品</span><span class="works-address">beanie bubble / my works</span></div><section class="works-gallery" aria-label="作品衣架"><div class="works-rack-canvas">${rackHTML}</div></section><section class="works-detail" hidden aria-label="作品详情"><div class="work-media"></div><div class="work-description"><div class="work-detail-heading"><span class="work-window-sparkles" aria-hidden="true">${sparkle}</span><span class="work-detail-number"></span><h3></h3></div><p class="work-summary"></p><div class="work-variants" role="group" aria-label="选择作品内容"></div><div class="work-description-copy"><p class="work-note"></p></div><div class="work-social" aria-label="小红书互动数据"></div><div class="work-project-nav"><button data-step="-1">${icon('left')} 上一件</button><button data-step="1">下一件 ${icon('right')}</button></div></div></section><footer class="works-footer"><span>BEANIE BUBBLE / MY WORKS</span><span class="work-counter">点击挂卡查看作品</span></footer></div><input type="file" accept="video/*" id="workVideoInput" hidden>`;
document.body.append(dialog);
const $=s=>dialog.querySelector(s),gallery=$('.works-gallery'),detail=$('.works-detail'),media=$('.work-media'),surface=$('.works-surface');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const session=String(Date.now()),uploads=new Map(),variants={stage:0,tutorials:0};
let soundOn=false;
let active=null,opener=null,ghost=null,epoch=0,closingToShop=false,exiting=false,animations=new Set(),pendingUploadKey=null;
const parse=()=>{const match=location.hash.match(/^#works(?:\/(phone|stage|tutorials|skills))?$/);return match?{id:match[1]||null}:null;};
const depth=()=>history.state?.worksDemo?.session===session?history.state.worksDemo.depth:0;
const card=id=>$(`[data-project="${id}"]`);
function clearMotion(){epoch++;for(const a of animations)a.cancel();animations.clear();if(ghost){ghost.remove();ghost=null;}media.style.opacity='';}
function animate(el,frames,options={}){const a=el.animate(frames,{easing:'cubic-bezier(.16,1,.3,1)',...options,duration:reduced.matches?0:(options.duration??560),delay:reduced.matches?0:(options.delay??0)});animations.add(a);a.finished.catch(()=>{}).finally(()=>animations.delete(a));return a;}
function fly(from,to,html,onDone){if(reduced.matches||!from.width||!to.width){onDone();return;}const token=epoch;const g=document.createElement('div');g.className='work-flying work-'+active;g.innerHTML=html;g.style.cssText=`left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px;`;dialog.append(g);ghost=g;const a=animate(g,[{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width},${from.height/to.height})`,borderRadius:'12px'},{transform:'translate(0,0) scale(1,1)',borderRadius:'16px'}],{duration:620});a.finished.then(()=>{if(token!==epoch)return;g.remove();ghost=null;onDone();}).catch(()=>{});}
function mediaKey(){return active+':'+(variants[active]||0);}

const mediaFrames=new Map();
function currentVideo(){return media.querySelector('.work-media-item:not([hidden]) video');}
function pauseMedia(){const v=currentVideo();if(v){const saved=uploads.get(v.dataset.mediaKey)||publishedMedia.get(v.dataset.mediaKey);if(saved)saved.time=v.currentTime;v.autoplay=false;v.pause();}}
function playCurrent(v){
 if(!dialog.open||detail.hidden||currentVideo()!==v||parse()?.id!==active)return;
 v.play().catch(error=>{
  if(error.name==='NotAllowedError'&&!v.muted&&dialog.open&&!detail.hidden&&currentVideo()===v&&parse()?.id===active){v.muted=true;v.play().catch(()=>{});}
 });
}
function mediaFrame(key,saved,p){
 let record=mediaFrames.get(key);
 if(record?.url===saved.url)return record.frame;
 if(record){record.frame.querySelector('video').pause();record.frame.remove();}
 const frame=document.createElement('div');frame.className='work-media-item';frame.hidden=true;

 frame.innerHTML=`<video controls playsinline preload="metadata" aria-label="${saved.title||p.name}的视频"></video><div class="work-media-error" role="status" hidden><span>视频暂时没加载出来。</span><button type="button">重试播放</button></div>`;
 const v=frame.querySelector('video');
 v.muted=!soundOn;v.dataset.mediaKey=key;if(saved.poster)v.poster=saved.poster;
 v.addEventListener('volumechange',()=>{if(!frame.hidden)soundOn=!v.muted;});
 frame.querySelector('.work-media-error button').onclick=()=>{frame.querySelector('.work-media-error').hidden=true;v.load();playCurrent(v);};
 v.addEventListener('loadedmetadata',()=>{
  if(!frame.hidden){dialog.style.setProperty('--work-video-ratio',v.videoWidth/v.videoHeight);placeWorks();}
  if(saved.time)v.currentTime=Math.min(saved.time,v.duration||saved.time);
 });
 v.addEventListener('error',()=>{frame.querySelector('.work-media-error').hidden=false;});
 v.addEventListener('loadeddata',()=>{frame.querySelector('.work-media-error').hidden=true;});
 media.append(frame);mediaFrames.set(key,{frame,url:saved.url});v.src=saved.url;
 return frame;
}
function warmProject(id){
 const key=id+':'+(variants[id]||0),saved=uploads.get(key)||publishedMedia.get(key);
 if(!saved)return;
 mediaFrame(key,saved,projects.find(p=>p.id===id)).querySelector('video').preload='auto';
}
function renderMedia(){
 pauseMedia();
 for(const child of media.children)child.hidden=true;
 const p=projects.find(x=>x.id===active),key=mediaKey(),saved=uploads.get(key)||publishedMedia.get(key);
 media.className='work-media work-'+p.id;dialog.classList.toggle('has-work-video',!!saved);dialog.style.setProperty('--work-video-ratio',saved?.ratio||9/16);
 if(saved){
  const frame=mediaFrame(key,saved,p),v=frame.querySelector('video');frame.hidden=false;
  v.muted=!soundOn;v.preload='auto';v.autoplay=true;
  if(v.ended)v.currentTime=0;
  playCurrent(v);
  return;
 }
 let empty=media.querySelector('.work-media-empty');
 if(!empty){empty=document.createElement('div');empty.className='work-media-item work-media-empty';media.append(empty);}
 empty.hidden=false;
 let art=cover(p);if(active==='stage')art+=`<span class="work-stage-type"><strong>${variants.stage?'Hype Boy':'Attention'}</strong></span>`;
 empty.innerHTML=`<div class="work-media-art">${art}<span class="work-sample">作品内容待放入</span></div><div class="work-media-placeholder"><strong>${active==='skills'?'XXXX · 内容待填':active==='tutorials'?tutorials[variants.tutorials]:'作品视频待放入'}</strong><span>${active==='skills'?'Skill 名称、效果与用法':'可以先放一段视频，看看展示效果'}</span>${active!=='skills'?`<button class="work-add-video">${icon('plus')} 放入视频</button>`:''}</div>`;
 if(empty.querySelector('.work-add-video'))empty.querySelector('.work-add-video').onclick=chooseVideo;
}
function chooseVideo(){pendingUploadKey=mediaKey();$('#workVideoInput').click();}
$('#workVideoInput').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f||!pendingUploadKey)return;if(!f.type.startsWith('video/'))return;const old=uploads.get(pendingUploadKey);if(old)URL.revokeObjectURL(old.url);uploads.set(pendingUploadKey,{url:URL.createObjectURL(f),time:0});if(dialog.open&&active&&pendingUploadKey===mediaKey())renderMedia();};
function fillDetail(id){const p=projects.find(x=>x.id===id),index=projects.indexOf(p);$('.work-detail-number').textContent=`0${index+1}`;$('.work-detail-heading h3').textContent=p.name;$('.work-summary').textContent=p.line;$('.work-note').textContent=publishedMedia.get(mediaKey())?.note||p.note;
 const entry=publishedMedia.get(mediaKey()),social=$('.work-social');social.hidden=!entry;
 social.innerHTML=entry?`<div class="work-social-counts">${[['heart','点赞','likes'],['bookmark','收藏','saves'],['comment','评论','comments']].map(([symbol,label,key])=>`<span>${icon(symbol)}<strong>${entry.stats?.[key]??'—'}</strong><small>${label}</small></span>`).join('')}</div><p>${entry.stats?'小红书 · '+entry.stats.asOf:'小红书数据待补'}</p>`:'';
 $('.work-counter').textContent=`0${index+1} / 04`;$('.works-address').textContent='beanie bubble / works / '+id;
 const names=id==='stage'?['Attention','Hype Boy']:id==='tutorials'&&tutorials.length>1?tutorials:[];
 $('.work-variants').innerHTML=names.map((name,i)=>`<button aria-pressed="${variants[id]===i}" data-variant="${i}">${name}</button>`).join('');$('.work-variants').hidden=!names.length;
 renderMedia();
 $('.work-variants').querySelectorAll('button').forEach(b=>b.onclick=()=>{pauseMedia();variants[id]=Number(b.dataset.variant);fillDetail(id);placeWorks();detail.scrollTop=0;$('.work-variants').querySelector(`[data-variant="${variants[id]}"]`).focus({preventScroll:true});animate(media,[{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260});});
}
function showDetail(id){pauseMedia();clearMotion();active=id;gallery.inert=true;gallery.setAttribute('aria-hidden','true');detail.hidden=false;dialog.classList.add('has-detail');fillDetail(id);surface.scrollTop=0;detail.scrollTop=0;placeWorks();$('.works-back').disabled=false;$('.works-back').focus({preventScroll:true});}
// Size the rack against the visible shop canvas, not the browser window.
function placeWorks(){
 if(!dialog.open)return;
 const stage=document.getElementById('stage')?.getBoundingClientRect(),view=document.getElementById('viewport')?.getBoundingClientRect();
 const left=Math.max(0,stage?.left||0,view?.left||0),right=Math.min(innerWidth,stage?.right??innerWidth,view?.right??innerWidth);
 const top=Math.max(0,stage?.top||0,view?.top||0),bottom=Math.min(innerHeight,stage?.bottom??innerHeight,view?.bottom??innerHeight);
 const w=Math.max(1,right-left),h=Math.max(1,bottom-top),pad=Math.min(24,h*.06);
 if(dialog.classList.contains('has-detail')){
  const availableW=Math.max(1,w-2*pad),availableH=Math.max(1,h-2*pad);
  const ratio=Number(dialog.style.getPropertyValue('--work-video-ratio'))||9/16;
  const stacked=availableW<540;
  const videoH=Math.max(1,Math.min(600,availableH-46,(stacked?availableW-18:availableW-330)/ratio));
  const videoW=videoH*ratio;
  dialog.classList.toggle('is-stacked',stacked);
  dialog.style.setProperty('--work-video-height',videoH+'px');
  dialog.style.setProperty('--work-video-width',videoW+'px');
  dialog.style.setProperty('--works-detail-width',(stacked?Math.min(400,availableW):Math.min(availableW,videoW+330))+'px');
  dialog.style.setProperty('--works-detail-height',availableH+'px');
  dialog.style.setProperty('--works-detail-x',(left+right)/2+'px');
  dialog.style.setProperty('--works-detail-y',(top+bottom)/2+'px');
  return;
 }
 const reserve=matchMedia('(max-width:700px)').matches?40:76;
 const width=Math.max(1,Math.min(780,w*.82,(h-2*pad-reserve)*2));
 dialog.style.setProperty('--works-rack-width',width+'px');
 dialog.style.setProperty('--works-rack-x',(left+right)/2+'px');
 dialog.style.setProperty('--works-rack-y',(top+bottom)/2+'px');
}
let rackPlacement=0;
function scheduleRack(){cancelAnimationFrame(rackPlacement);rackPlacement=requestAnimationFrame(placeWorks);}
const rackObserver=new ResizeObserver(scheduleRack);
['stage','viewport'].forEach(id=>{const el=document.getElementById(id);if(el)rackObserver.observe(el);});
window.addEventListener('resize',scheduleRack);
document.getElementById('viewport')?.addEventListener('scroll',scheduleRack,{passive:true});
function showGallery(){const was=active;pauseMedia();clearMotion();detail.hidden=true;dialog.classList.remove('has-detail');gallery.inert=false;gallery.removeAttribute('aria-hidden');surface.scrollTop=0;$('.works-back').disabled=true;$('.work-counter').textContent='点击挂卡查看作品';$('.works-address').textContent='beanie bubble / my works';active=null;placeWorks();warmProject(was||'phone');card(was||'phone').focus({preventScroll:true});}
function sync(){const route=parse();if(route){
 if(exiting){clearMotion();exiting=false;}
 const justOpened=!dialog.open;
 if(justOpened){clearMotion();active=null;detail.hidden=true;dialog.classList.remove('has-detail');gallery.inert=false;gallery.removeAttribute('aria-hidden');dialog.showModal();}
 if(route.id){if(active!==route.id)showDetail(route.id);}else if(active||justOpened)showGallery();
 }else if(dialog.open&&!exiting){exiting=true;pauseMedia();clearMotion();const token=epoch;const a=animate(surface,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(18px) scale(.96)'}],{duration:reduced.matches?0:240});a.finished.then(()=>{if(token!==epoch)return;dialog.close();exiting=false;active=null;detail.hidden=true;dialog.classList.remove('has-detail');if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;}).catch(()=>{});}}
function writeRoute(id,replace=false){const hash='#works'+(id?'/'+id:'');const state={...history.state,worksDemo:{session,depth:replace?depth():depth()+1}};history[replace?'replaceState':'pushState'](state,'',hash);sync();}
function open(trigger){if(parse())return;opener=trigger||document.activeElement;writeRoute(null);}
function back(){if(!active)return close();if(depth()>0){history.back();}else{history.replaceState(null,'','#works');sync();}}
function close(){if(depth()>0){closingToShop=true;history.go(-depth());}else{history.replaceState(null,'',location.pathname+location.search);sync();}}
window.addEventListener('popstate',()=>{if(closingToShop){closingToShop=false;history.replaceState(null,'',location.pathname+location.search);}sync();});window.addEventListener('hashchange',sync);
$('.works-back').onclick=back;$('.works-close').onclick=close;
gallery.querySelectorAll('[data-project]').forEach(b=>{b.onclick=()=>writeRoute(b.dataset.project);b.addEventListener('pointerenter',()=>warmProject(b.dataset.project),{passive:true});b.addEventListener('focus',()=>warmProject(b.dataset.project));});
$('.work-project-nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=projects.findIndex(p=>p.id===active);writeRoute(projects[(i+Number(b.dataset.step)+projects.length)%projects.length].id,true);});
dialog.addEventListener('cancel',e=>{if(e.target!==dialog)return;e.preventDefault();back();});
dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();back();}});
dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
window.ShopWorks={open};sync();
})();
