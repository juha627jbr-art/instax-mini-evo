const front='public/images/mini-evo-front.png', back='public/images/mini-evo-back.png', side='public/images/mini-evo-side.png', brown='public/images/mini-evo-brown-cutout.png';
const turn=document.querySelector('.turnable'), turnVideo=turn.querySelector('.turn-video');let dragActive=false,pointerStartX=0,dragStartTime=0;
const hero = document.querySelector('.hero');
const heroScene = hero.querySelector('.hero-scene');

function updateHeroCoverState() {
  const visibleHeight = hero.getBoundingClientRect().bottom;
  const sceneHeight = heroScene.clientHeight || innerHeight;
  const fade = Math.max(0, Math.min(1, (visibleHeight - sceneHeight * 0.72) / (sceneHeight * 0.28)));
  heroScene.style.setProperty('--hero-edge-opacity', fade);

}
window.addEventListener('scroll',updateHeroCoverState,{passive:true});window.addEventListener('resize',updateHeroCoverState);updateHeroCoverState();
turn.addEventListener('pointerdown',e=>{if(!Number.isFinite(turnVideo.duration)||turnVideo.duration<=0)return;dragActive=true;pointerStartX=e.clientX;dragStartTime=turnVideo.currentTime;turnVideo.pause();turn.setPointerCapture(e.pointerId)});
turn.addEventListener('pointermove',e=>{if(!dragActive||!turn.hasPointerCapture(e.pointerId))return;const duration=turnVideo.duration,delta=(e.clientX-pointerStartX)*duration/(Math.max(1,turn.clientWidth)*1.5);turnVideo.currentTime=((dragStartTime+delta)%duration+duration)%duration});
function finishTurn(){if(!dragActive)return;dragActive=false}
turn.addEventListener('pointerup',finishTurn);turn.addEventListener('pointercancel',finishTurn);turn.addEventListener('lostpointercapture',finishTurn);
// Color drag and click.
const drop=document.querySelector('.dropzone'), colorImg=document.querySelector('#color-camera-img'), colorStage=document.querySelector('.color-camera'), colorButtons=document.querySelectorAll('.swatch'), swatches=document.querySelector('.swatches');let activeTone='black';function setTone(tone){if(tone!=='brown')tone='black';if(tone===activeTone)return;activeTone=tone;const isBrown=tone==='brown';colorButtons.forEach(b=>{const selected=b.dataset.tone===tone;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});swatches.dataset.activeTone=tone;document.querySelector('#tone-name').textContent=isBrown?'Brown':'Black';colorImg.alt=`Instax mini Evo in ${tone}`;colorStage.classList.add('changing');setTimeout(()=>{colorImg.src=isBrown?brown:front;colorImg.classList.toggle('brown-camera',isBrown);requestAnimationFrame(()=>requestAnimationFrame(()=>colorStage.classList.remove('changing')))},160)}
document.querySelectorAll('.swatch').forEach(b=>{b.addEventListener('click',()=>setTone(b.dataset.tone));b.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',b.dataset.tone))});drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('dragover')});drop.addEventListener('dragleave',()=>drop.classList.remove('dragover'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('dragover');setTone(e.dataTransfer.getData('text/plain'))});
// Three scroll-led product details end in a scrubbed half-turn into the rear-camera view.
const detailSteps=[
  {title:'Lens',text:'A crisp lens brings every detail into focus.',img:'public/images/detail-reference-lens.png',alt:'Instax mini Evo 렌즈 확대 이미지'},
  {title:'Print<br>Lever',text:'Turn the lever to print a moment worth keeping.',img:'public/images/detail-reference-lever.png',alt:'Instax mini Evo 프린트 레버 확대 이미지'},
  {title:'Degree<br>Control Dial',text:'Choose the mood with ten levels of creative control.',img:'public/images/detail-reference-dial.png',alt:'Instax mini Evo 컨트롤 다이얼 확대 이미지'}
];
const detail=document.querySelector('.details'),detailLeft=document.querySelector('.detail-left'),detailRight=document.querySelector('.detail-right'),detailCircle=document.querySelector('.detail-visual'),dtImg=document.querySelector('#detail-camera'),title=document.querySelector('#detail-title'),copy=document.querySelector('#detail-text'),count=document.querySelector('#detail-count'),detailDots=[...document.querySelectorAll('.detail-dot')],detailMeter=[...document.querySelectorAll('#detail-meter i')],detailMeterWrap=document.querySelector('#detail-meter'),detailTurn=document.querySelector('#detail-turn-video'),screenCamera=document.querySelector('.back-camera');
let activeDetail=-1;
let detailTransitionTimer=0;
detailSteps.forEach(step=>{const preload=new Image();preload.src=step.img});
function scrollToDetailStep(index){const range=Math.max(1,detail.offsetHeight-innerHeight),p=(index+.5)/4;window.scrollTo({top:window.scrollY+detail.getBoundingClientRect().top+range*p,behavior:'smooth'})}
function updateDetail(){const rect=detail.getBoundingClientRect(),range=Math.max(1,detail.offsetHeight-innerHeight),p=Math.max(0,Math.min(1,-rect.top/range)),idx=Math.min(2,Math.floor(Math.min(.749999,p)*4)),turn=Math.max(0,Math.min(1,(p-.75)/.235)),handoff=Math.max(0,Math.min(1,(p-.99)/.01)),step=detailSteps[idx];document.body.classList.toggle('detail-focus',rect.top<=0&&rect.bottom>=innerHeight);document.body.style.setProperty('--detail-handoff',String(handoff));if(screenCamera)screenCamera.style.opacity=String(handoff);if(idx!==activeDetail){activeDetail=idx;detail.classList.add('detail-transitioning');clearTimeout(detailTransitionTimer);detailTransitionTimer=setTimeout(()=>{if(activeDetail!==idx)return;title.innerHTML=step.title;detail.dataset.visibleDetail=String(idx);copy.textContent=step.text;count.textContent=`0${idx+1}`;dtImg.alt=step.alt;dtImg.src=step.img;detailDots.forEach((dot,i)=>dot.classList.toggle('active',i===idx));detailMeter.forEach((bar,i)=>bar.classList.toggle('active',i===3+idx));requestAnimationFrame(()=>{detail.classList.remove('detail-transitioning');updateDetail()});},150)}detailCircle.style.opacity=String(1-turn);const transitionOpacity=detail.classList.contains('detail-transitioning')?0:1-turn;detailLeft.style.opacity=detailRight.style.opacity=String(transitionOpacity);detailMeterWrap.style.opacity=String(transitionOpacity);count.style.opacity=String(1-turn);document.querySelector('.detail-controls').style.opacity=String(1-turn);if(detailTurn){const eased=turn*turn*(3-2*turn),duration=detailTurn.duration;if(Number.isFinite(duration)&&duration>0){const target=duration*.54*eased;if(Math.abs(detailTurn.currentTime-target)>.035)detailTurn.currentTime=target}detailTurn.style.opacity=String(turn*(1-handoff));detailTurn.style.transform=`translate(-50%,-50%) scale(${.76+.24*turn})`;} }
detailTurn?.addEventListener('loadedmetadata',updateDetail);
window.addEventListener('scroll',updateDetail,{passive:true});window.addEventListener('resize',updateDetail);detailDots.forEach((dot,i)=>dot.addEventListener('click',()=>scrollToDetailStep(i)));document.querySelector('#detail-prev').addEventListener('click',()=>scrollToDetailStep(Math.max(0,activeDetail-1)));document.querySelector('#detail-next').addEventListener('click',()=>scrollToDetailStep(Math.min(2,activeDetail+1)));updateDetail();
// Lens and film effect controls for the rear-camera viewfinder.
const lensEffects=[
 {name:'Normal',key:'normal',filter:''},{name:'Vignette',key:'vignette',filter:''},{name:'Soft Focus',key:'soft-focus',filter:'blur(.7px) brightness(1.05)'},{name:'Blur',key:'blur',filter:'blur(2.4px)'},{name:'Fisheye',key:'fisheye',filter:'contrast(1.12) saturate(1.12)'},{name:'Color Shift',key:'color-shift',filter:'hue-rotate(115deg) saturate(1.25)'},{name:'Light Leak',key:'light-leak',filter:'sepia(.18) saturate(1.25)'},{name:'Mirror',key:'mirror',filter:''},{name:'Double Exposure',key:'double-exposure',filter:'contrast(1.04) saturate(1.08)'},{name:'Half-Frame',key:'half-frame',filter:'contrast(1.06)'}
];
const filters=[
 ['Normal','기본 색감으로 촬영해요.','none'],['Vivid','생생하고 선명한 색을 담아요.','saturate(1.55) contrast(1.12)'],['Pale','부드럽고 옅은 파스텔 톤이에요.','saturate(.58) brightness(1.12) contrast(.94)'],['Canvas','차분한 질감과 깊이를 더해요.','saturate(.78) contrast(1.15) sepia(.08)'],['Monochrome','흑백 필름처럼 담백하게 표현해요.','grayscale(1) contrast(1.12)'],['Sepia','따뜻한 세피아 톤으로 바꿔요.','sepia(.78) saturate(.9)'],['Yellow','노란 빛을 더해 햇살처럼 만들어요.','sepia(.28) hue-rotate(-14deg) saturate(1.25)'],['Red','붉은 색을 강조해 강렬하게 표현해요.','sepia(.18) hue-rotate(-28deg) saturate(1.55)'],['Blue','차가운 푸른 톤으로 바꿔요.','hue-rotate(175deg) saturate(.9)'],['Retro','바랜 필름 같은 빈티지 톤이에요.','sepia(.3) saturate(.78) contrast(.9) brightness(1.04)']
];
let filterIndex=0,lensIndex=0,lastTestLens=-1,lastTestFilm=-1,frontLensAngle=0;const lcdLive=document.querySelector('#lcd-live'),lcdDisplay=document.querySelector('#lcd'),filterInfo=document.querySelector('.filter-info')||document.createElement('div'),filterTestStage=document.querySelector('#filter-test-stage'),filterTestPhoto=document.querySelector('#filter-test-photo'),filterTestLensOverlay=document.querySelector('.filter-lens-overlay'),filterTestHalfFrame=document.querySelector('.filter-half-frame'),frontLensRotor=document.querySelector('#front-lens-rotor');let halfFrameLive=null,doubleExposureLive=null,halfFrameRaf=0,filterDialDrag=null;
filterInfo.classList.add('filter-info');if(!filterInfo.isConnected)document.querySelector('.screen-sticky').append(filterInfo);
filterInfo.innerHTML=`<div class="effect-block"><div class="effect-heading"><span>LENS EFFECT</span><strong id="lens-effect-name">NORMAL</strong></div><div class="effect-grid lens-effect-dots">${lensEffects.map((effect,i)=>`<button class="effect-chip${i===0?' chosen':''}" type="button" data-lens-index="${i}" aria-label="렌즈 효과 ${effect.name}" title="${effect.name}">${effect.name}</button>`).join('')}</div></div><div class="effect-block"><div class="effect-heading"><span class="filter-number" id="filter-number">FILM EFFECT 01</span><strong id="filter-name">NORMAL</strong></div><p id="filter-desc">기본 색감으로 촬영해요.</p><div class="effect-grid filter-dots">${filters.map((effect,i)=>`<button class="effect-chip${i===0?' chosen':''}" type="button" data-filter-index="${i}" aria-label="필름 효과 ${effect[0]}" title="${effect[0]}">${effect[0]}</button>`).join('')}</div></div><p class="gesture-hint">주먹을 쥐고 돌려 렌즈 효과 변경<br>손바닥을 펴고 좌우로 흔들어 필름 효과 변경</p>`;
lcdDisplay.insertAdjacentHTML('beforeend',`<div class="lcd-effects-hud" id="lcd-effects-hud" aria-live="polite"><div class="lcd-effect-readout lens-readout"><span class="lcd-effect-index" id="lcd-lens-index">LENS #01</span><strong class="lcd-effect-name" id="lcd-lens-name">Normal</strong><div class="lcd-effect-track lens-track" id="lcd-lens-track">${lensEffects.map((_,i)=>`<span aria-hidden="true"></span>`).join('')}<i></i></div></div><div class="lcd-effect-readout film-readout"><span class="lcd-effect-index" id="lcd-film-index">FILM #01</span><strong class="lcd-effect-name" id="lcd-film-name">Normal</strong><div class="lcd-effect-track film-track" id="lcd-film-track">${filters.map((_,i)=>`<span aria-hidden="true"></span>`).join('')}<i></i></div></div></div>`);
let lensHudTimer=null,filmHudTimer=null,lensAnimTimer=null,filmAnimTimer=null;
function showLcdEffect(node,type){const isLens=type==='lens';if(isLens){if(lensHudTimer)clearTimeout(lensHudTimer);if(lensAnimTimer)clearTimeout(lensAnimTimer);}else{if(filmHudTimer)clearTimeout(filmHudTimer);if(filmAnimTimer)clearTimeout(filmAnimTimer);}node.classList.remove('is-visible','is-changing');void node.offsetWidth;node.classList.add('is-visible','is-changing');const animTimer=setTimeout(()=>node.classList.remove('is-changing'),520),hide=()=>node.classList.remove('is-visible');if(isLens){lensAnimTimer=animTimer;lensHudTimer=setTimeout(hide,1250);}else{filmAnimTimer=animTimer;filmHudTimer=setTimeout(hide,1250);}}
function refreshLcdHud(lensChanged=false,filmChanged=false){const lensReadout=document.querySelector('.lens-readout'),filmReadout=document.querySelector('.film-readout');document.querySelector('#lcd-lens-index').textContent=`LENS #${String(lensIndex+1).padStart(2,'0')}`;document.querySelector('#lcd-lens-name').textContent=lensEffects[lensIndex].name;document.querySelector('#lcd-lens-track').style.setProperty('--effect-index',lensIndex);document.querySelector('#lcd-film-index').textContent=`FILM #${String(filterIndex+1).padStart(2,'0')}`;document.querySelector('#lcd-film-name').textContent=filters[filterIndex][0];document.querySelector('#lcd-film-track').style.setProperty('--effect-index',filterIndex);if(lensChanged)showLcdEffect(lensReadout,'lens');if(filmChanged)showLcdEffect(filmReadout,'film');}
function removeEffectVideo(video){if(!video)return null;if(typeof video.pause==='function')video.pause();if('srcObject'in video)video.srcObject=null;video.remove();return null;}
function makeEffectCanvas(current,id,className){if(current)return current;const canvas=document.createElement('canvas');canvas.id=id;canvas.className=className;canvas.setAttribute('aria-hidden','true');lcdDisplay.append(canvas);return canvas;}
function makeEffectVideo(current,id,className){if(current)return current;const video=document.createElement('video');video.id=id;video.className=className;video.autoplay=true;video.playsInline=true;video.muted=true;video.setAttribute('aria-hidden','true');lcdDisplay.append(video);return video;}
function drawCoverFrame(ctx,source,sourceWidth,sourceHeight,x,y,width,height){const scale=Math.max(width/sourceWidth,height/sourceHeight),cropWidth=width/scale,cropHeight=height/scale,sx=(sourceWidth-cropWidth)/2,sy=(sourceHeight-cropHeight)/2;ctx.drawImage(source,sx,sy,cropWidth,cropHeight,x,y,width,height);}
function drawHalfFrame(){if(!halfFrameLive||lensEffects[lensIndex].key!=='half-frame'||!cameraStream){halfFrameRaf=0;return;}const sourceWidth=lcdLive.videoWidth,sourceHeight=lcdLive.videoHeight,cssWidth=lcdDisplay.clientWidth,cssHeight=lcdDisplay.clientHeight;if(sourceWidth&&sourceHeight&&cssWidth&&cssHeight){const width=Math.max(640,Math.round(cssWidth*(window.devicePixelRatio||1))),height=Math.round(width*cssHeight/cssWidth);if(halfFrameLive.width!==width||halfFrameLive.height!==height){halfFrameLive.width=width;halfFrameLive.height=height;}const ctx=halfFrameLive.getContext('2d');ctx.clearRect(0,0,width,height);drawCoverFrame(ctx,lcdLive,sourceWidth,sourceHeight,0,0,width,height/2);drawCoverFrame(ctx,lcdLive,sourceWidth,sourceHeight,0,height/2,width,height/2);}halfFrameRaf=requestAnimationFrame(drawHalfFrame);}
function updateLiveEffects(){const lens=lensEffects[lensIndex],film=filters[filterIndex],combined=[lens.filter,film[2]].filter(value=>value&&value!=='none').join(' ')||'none',transform=lens.key==='mirror'?'scaleX(1)':lens.key==='fisheye'?'scaleX(-1) scale(1.24)':'scaleX(-1)';lcdDisplay.dataset.lensEffect=lens.key;lcdLive.style.filter=combined;lcdLive.style.transform=transform;lcdLive.style.borderRadius=lens.key==='fisheye'?'50%':'0';document.querySelector('.lcd-scene').style.filter=combined;if(lens.key==='half-frame'){halfFrameLive=makeEffectCanvas(halfFrameLive,'lcd-half-live','lcd-effect-live lcd-half-live');halfFrameLive.style.filter=combined;halfFrameLive.style.transform=transform;if(!halfFrameRaf)halfFrameRaf=requestAnimationFrame(drawHalfFrame);}else{if(halfFrameRaf)cancelAnimationFrame(halfFrameRaf);halfFrameRaf=0;halfFrameLive=removeEffectVideo(halfFrameLive);}if(lens.key==='double-exposure'){doubleExposureLive=makeEffectVideo(doubleExposureLive,'lcd-double-live','lcd-effect-live lcd-double-live');doubleExposureLive.srcObject=lcdLive.srcObject;doubleExposureLive.style.filter=combined;doubleExposureLive.style.transform=`${transform} translateX(8%)`;if(doubleExposureLive.srcObject)doubleExposureLive.play().catch(()=>{});}else doubleExposureLive=removeEffectVideo(doubleExposureLive);}
function markExperienceDial(dial, index, count) {
  const previous = Number(dial.dataset.effectIndex || 0);
  const forward = (index - previous + count) % count;
  const step = forward > count / 2 ? forward - count : forward;
  const position = Number(dial.dataset.effectPosition || 0) + step;
  dial.dataset.effectIndex = String(index);
  dial.dataset.effectPosition = String(position);
  dial.setAttribute('aria-valuenow', String(index + 1));
  dial.style.setProperty('--dial-angle', `${-90 + 360 * position / count}deg`);
}
function updateFilterTest(){if(!filterTestStage||!filterTestPhoto)return;const lens=lensEffects[lensIndex],film=filters[filterIndex],combined=[lens.filter,film[2]].filter(value=>value&&value!=='none').join(' ')||'none';if(lastTestLens>=0&&lastTestLens!==lensIndex)document.querySelectorAll('.lens-dial').forEach(dial=>{dial.classList.add('changing');setTimeout(()=>dial.classList.remove('changing'),360)});if(lastTestFilm>=0&&lastTestFilm!==filterIndex)document.querySelectorAll('.film-dial').forEach(dial=>{dial.classList.add('changing');setTimeout(()=>dial.classList.remove('changing'),360)});lastTestLens=lensIndex;lastTestFilm=filterIndex;filterTestStage.dataset.lensEffect=lens.key;filterTestStage.dataset.filmEffect=film[0].toLowerCase().replace(/[^a-z]+/g,'-');filterTestPhoto.style.filter=combined;filterTestPhoto.style.transform=lens.key==='mirror'?'scaleX(-1)':lens.key==='fisheye'?'scale(1.18)':'scale(1)';filterTestLensOverlay.dataset.effect=lens.key;filterTestHalfFrame.dataset.effect=lens.key;document.querySelectorAll('.lens-dial .dial-name').forEach(node=>node.textContent=lens.name.toUpperCase());document.querySelectorAll('.lens-dial .dial-count').forEach(node=>node.textContent=`${String(lensIndex+1).padStart(2,'0')} / 10`);document.querySelectorAll('.film-dial .dial-name').forEach(node=>node.textContent=film[0].toUpperCase());document.querySelectorAll('.film-dial .dial-count').forEach(node=>node.textContent=`${String(filterIndex+1).padStart(2,'0')} / 10`);document.querySelectorAll('.lens-dial').forEach(dial=>markExperienceDial(dial,lensIndex,lensEffects.length));document.querySelectorAll('.film-dial').forEach(dial=>markExperienceDial(dial,filterIndex,filters.length));}
function animateFrontLens(direction=1){if(!frontLensRotor||!screenVisible||matchMedia('(prefers-reduced-motion: reduce)').matches)return;frontLensAngle+=direction*132;frontLensRotor.style.transform=`rotate(${frontLensAngle}deg)`;}
function setFilter(n){filterIndex=(n+filters.length)%filters.length;const f=filters[filterIndex];syncCameraDial('film',filterIndex);document.querySelector('#filter-number').textContent=`FILM EFFECT ${String(filterIndex+1).padStart(2,'0')}`;document.querySelector('#filter-name').textContent=f[0].toUpperCase();document.querySelector('#filter-desc').textContent=f[1];document.querySelectorAll('.filter-dots button').forEach((b,i)=>b.classList.toggle('chosen',i===filterIndex));refreshLcdHud(false,true);updateLiveEffects();updateFilterTest();}
function setLensEffect(n){const previous=lensIndex;lensIndex=(n+lensEffects.length)%lensEffects.length;syncCameraDial('lens',lensIndex);const delta=(lensIndex-previous+lensEffects.length)%lensEffects.length,direction=delta>lensEffects.length/2?-1:1;document.querySelector('#lens-effect-name').textContent=lensEffects[lensIndex].name.toUpperCase();document.querySelectorAll('.lens-effect-dots button').forEach((b,i)=>b.classList.toggle('chosen',i===lensIndex));refreshLcdHud(true,false);updateLiveEffects();updateFilterTest();if(previous!==lensIndex)animateFrontLens(direction);}
function stepFilterDial(kind,direction){if(kind==='lens')setLensEffect(lensIndex+direction);else setFilter(filterIndex+direction);}

const cameraDials = new Map();

function syncCameraDial(kind, index) {
  const dial = cameraDials.get(kind);
  if (!dial) return;
  const count = dial.names.length;
  const forward = (index - dial.index + count) % count;
  dial.position += forward > count / 2 ? forward - count : forward;
  dial.index = index;
  dial.node.style.setProperty('--orbit-angle', `${-dial.position * dial.stepDegrees}deg`);
  dial.node.setAttribute('aria-valuenow', index + 1);
  dial.node.setAttribute('aria-valuetext', dial.names[index]);
  const countLabels = dial.labels.length;
  const selected = ((dial.position % countLabels) + countLabels) % countLabels;
  dial.labels.forEach((label, i) => {
    const offset = (i - selected + countLabels) % countLabels;
    label.classList.toggle('selected', offset === 0);
    label.hidden = offset > 3 && offset < countLabels - 3;
  });
}

document.querySelectorAll('.camera-effect-dial').forEach(node => {
  const kind = node.dataset.kind;
  const stepDegrees = kind === 'film' ? 12 : 18;
  const names = kind === 'film' ? filters.map(film => film[0]) : lensEffects.map(lens => lens.name);
  const orbit = node.querySelector('.camera-dial-orbit');
  const labels = Array.from({length: 360 / stepDegrees}, (_, step) => {
    const label = document.createElement('span');
    const index = step % names.length;
    label.textContent = names[index];
    label.dataset.effectIndex = index;
    label.style.setProperty('--label-angle', `${step * stepDegrees}deg`);
    orbit.append(label);
    return label;
  });
  const dial = {node, names, labels, stepDegrees, index: 0, position: 0};
  cameraDials.set(kind, dial);
  syncCameraDial(kind, 0);

  let drag;
  node.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag) return;
    node.focus({preventScroll:true});
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY,
      angle:pointerDialAngle(event,node), travel:0, moved:false,
      label:event.target.closest('[data-effect-index]')};
    node.setPointerCapture(event.pointerId);
    node.classList.add('dragging');
  });
  node.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX-drag.x,event.clientY-drag.y) < 5) return;
    drag.moved = true;
    const angle = pointerDialAngle(event,node);
    const delta = angle - drag.angle;
    drag.angle = angle;
    drag.travel += Math.atan2(Math.sin(delta),Math.cos(delta)) * 180 / Math.PI;
    const steps = Math.trunc(drag.travel / stepDegrees);
    if (!steps) return;
    drag.travel -= steps * stepDegrees;
    stepFilterDial(kind,-steps % names.length);
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const {label,moved} = drag;
    drag = null;
    node.classList.remove('dragging');
    if (event.type !== 'pointerup' || moved) return;
    stepFilterDial(kind,label ? Number(label.dataset.effectIndex)-dial.index : 1);
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) node.addEventListener(name,release);
  node.addEventListener('keydown', event => {
    const directions = {ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1};
    if (!Object.hasOwn(directions,event.key)) return;
    event.preventDefault();
    stepFilterDial(kind,directions[event.key]);
  });
});

let cameraHandSwipe = null;
function updateCameraHandSwipe(kind, x, now) {
  if (!kind) {
    cameraHandSwipe = null;
    return;
  }
  if (cameraHandSwipe?.kind !== kind) {
    cameraHandSwipe = {kind,x,lastStep:now};
    return;
  }
  const delta = x - cameraHandSwipe.x;
  if (Math.abs(delta) < .095 || now - cameraHandSwipe.lastStep < 240) return;
  cameraHandSwipe.x = x;
  cameraHandSwipe.lastStep = now;
  stepFilterDial(kind,-Math.sign(delta));
  const name = kind === 'film' ? filters[filterIndex][0] : lensEffects[lensIndex].name;
  cameraStatus.textContent = `${kind === 'film' ? '필름' : '렌즈'} 효과 · ${name}`;
}

function pointerDialAngle(event,dial){const rect=dial.getBoundingClientRect();return Math.atan2(event.clientY-(rect.top+rect.height/2),event.clientX-(rect.left+rect.width/2))}
document.querySelectorAll('.effect-dial').forEach(dial=>{dial.addEventListener('pointerdown',event=>{event.preventDefault();const angle=pointerDialAngle(event,dial);filterDialDrag={id:event.pointerId,kind:dial.dataset.kind,dial,lastAngle:angle,travel:0};dial.setPointerCapture(event.pointerId);dial.classList.add('dragging')});dial.addEventListener('pointermove',event=>{if(!filterDialDrag||filterDialDrag.id!==event.pointerId)return;const angle=pointerDialAngle(event,dial);let delta=angle-filterDialDrag.lastAngle;if(delta>Math.PI)delta-=Math.PI*2;if(delta< -Math.PI)delta+=Math.PI*2;filterDialDrag.lastAngle=angle;filterDialDrag.travel+=delta;const stepSize=Math.PI*2/(filterDialDrag.kind==='lens'?lensEffects.length:filters.length);while(Math.abs(filterDialDrag.travel)>=stepSize){const direction=Math.sign(filterDialDrag.travel);stepFilterDial(filterDialDrag.kind,direction);filterDialDrag.travel-=direction*stepSize;}});const release=event=>{if(!filterDialDrag||filterDialDrag.id!==event.pointerId)return;filterDialDrag=null;dial.classList.remove('dragging')};dial.addEventListener('pointerup',release);dial.addEventListener('pointercancel',release);dial.addEventListener('lostpointercapture',release);dial.addEventListener('keydown',event=>{if(event.key==='ArrowUp'||event.key==='ArrowRight'||event.key==='ArrowDown'||event.key==='ArrowLeft'){event.preventDefault();stepFilterDial(dial.dataset.kind,event.key==='ArrowUp'||event.key==='ArrowRight'?1:-1)}})});
updateFilterTest();
document.querySelectorAll('.filter-dots button').forEach((b,i)=>b.onclick=()=>setFilter(i));document.querySelectorAll('.lens-effect-dots button').forEach((b,i)=>b.onclick=()=>setLensEffect(i));document.querySelectorAll('.lcd-controls button').forEach((b,i)=>b.onclick=()=>setFilter(filterIndex+(i===0?-1:1)));document.querySelector('#lens-plus-hit')?.addEventListener('click',()=>setLensEffect(lensIndex+1));

// Request webcam access on page entry; browsers still require permission.
const cameraStatus=document.querySelector('#camera-status');
const backgroundVideo=document.querySelector('#camera-background');
const screenSection=document.querySelector('#screen');
let cameraStream=null,screenVisible=false,filterTestVisible=false;
function stopCamera(updateStatus=true){
 gestureLoop=false;lastV=false;vStartAt=null;cameraHandSwipe=null;fistLastAngle=null;fistRotationAccum=0;waveSide=0;waveChanges=0;waveStartedAt=0;if(countdownTimer){clearInterval(countdownTimer);countdownTimer=null;}if(captureResetTimer){clearTimeout(captureResetTimer);captureResetTimer=null;}countdown.textContent='';gestureBusy=false;
 if(halfFrameRaf)cancelAnimationFrame(halfFrameRaf);halfFrameRaf=0;
 if(cameraStream){cameraStream.getTracks().forEach(track=>track.stop());cameraStream=null;}
 backgroundVideo.srcObject=null;lcdLive.srcObject=null;halfFrameLive=removeEffectVideo(halfFrameLive);doubleExposureLive=removeEffectVideo(doubleExposureLive);screenSection.classList.remove('camera-active');
 if(updateStatus)cameraStatus.textContent='카메라가 꺼졌어요.';
}
async function startCamera(){
 if(!navigator.mediaDevices?.getUserMedia){cameraStatus.textContent='이 브라우저에서는 카메라를 사용할 수 없어요. HTTPS 또는 localhost에서 열어주세요.';return;}
 cameraStatus.textContent='카메라 권한을 확인하고 있어요…';
 try{
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:1920},height:{ideal:1080}},audio:false});
  cameraStream=stream;stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{if(cameraStream===stream)stopCamera();},{once:true}));backgroundVideo.srcObject=stream;lcdLive.srcObject=stream;
  await Promise.all([backgroundVideo.play(),lcdLive.play()]);updateLiveEffects();
  screenSection.classList.add('camera-active');screenSection.classList.remove('photo-captured');lcdCaptured.removeAttribute('src');cameraStatus.textContent='카메라가 켜져 있어요.';await initHandTracking();if(screenVisible||filterTestVisible){gestureLoop=true;detectGestures();}
 }catch(error){
  if(cameraStream){cameraStream.getTracks().forEach(track=>track.stop());cameraStream=null;}
  backgroundVideo.srcObject=null;lcdLive.srcObject=null;halfFrameLive=removeEffectVideo(halfFrameLive);doubleExposureLive=removeEffectVideo(doubleExposureLive);screenSection.classList.remove('camera-active');
  cameraStatus.textContent=error.name==='NotAllowedError'?'브라우저에서 카메라 권한을 허용해주세요.':error.name==='NotFoundError'?'사용할 수 있는 카메라를 찾지 못했어요.':'카메라를 시작하지 못했어요. 브라우저 권한과 연결을 확인해주세요.';
 }
}
const lcdCaptured=document.querySelector('#lcd-captured'),countdown=document.querySelector('#lcd-countdown');
let handLandmarker=null,gestureLoop=false,gestureBusy=false,lastV=false,vStartAt=null,countdownTimer=null,captureResetTimer=null;
let fistLastAngle=null,fistRotationAccum=0,lastLensGestureAt=0,waveSide=0,waveChanges=0,waveStartedAt=0,waveLastChangeAt=0,lastWaveFilterAt=0;
async function initHandTracking(){
 if(handLandmarker)return handLandmarker;
 cameraStatus.textContent='손동작 인식 준비 중…';
 const vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/vision_bundle.mjs');
 const files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm');
 handLandmarker=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.55,minHandPresenceConfidence:.5,minTrackingConfidence:.5});
 return handLandmarker;
}
function fingerUp(points,tip,pip){return points[tip].y<points[pip].y-.025}
let activePrintCard=null,activePrintGallery=null,printStartScrollY=0;
function bindPolaroidRowDrag(row,direction){
 let drag=null;
 row.addEventListener('pointerdown',event=>{
  const animation=row.getAnimations().find(item=>item.animationName?.startsWith('polaroid-drift-'));if(!animation)return;
  drag={animation,startX:event.clientX,startTime:Number(animation.currentTime)||0,duration:Number(animation.effect?.getTiming().duration)||24000,groupWidth:Math.max(1,row.scrollWidth/2),direction,moved:false};
 });
 row.addEventListener('pointermove',event=>{if(!drag)return;if(!drag.moved&&Math.abs(event.clientX-drag.startX)>8){drag.moved=true;drag.animation.pause();row.setPointerCapture(event.pointerId);row.classList.add('dragging');}if(!drag.moved)return;const time=drag.startTime+(event.clientX-drag.startX)*drag.duration/drag.groupWidth*drag.direction;drag.animation.currentTime=((time%drag.duration)+drag.duration)%drag.duration;});
 const release=event=>{if(!drag)return;drag.animation.play();if(drag.moved){row.dataset.dragged='true';setTimeout(()=>delete row.dataset.dragged,350);}drag=null;row.classList.remove('dragging');if(row.hasPointerCapture(event.pointerId))row.releasePointerCapture(event.pointerId);};
 row.addEventListener('pointerup',release);row.addEventListener('pointercancel',release);row.addEventListener('lostpointercapture',()=>{if(drag){drag.animation.play();drag=null;row.classList.remove('dragging');}});
}
const frameThemes=[
 {key:'white',name:'White',asset:'white.png',size:[286,432],crop:[46,45,195,306],photo:[61,72,166,222]},
 {key:'black',name:'Black',asset:'black.png',size:[314,485],crop:[47,52,190,302],photo:[59,81,166,231]},
 {key:'soft-lavender',name:'Soft Lavender',asset:'soft-lavender.png',size:[349,487],crop:[66,46,196,307],photo:[80,73,167,255]},
 {key:'pink-lemonade',name:'Pink Lemonade',asset:'pink-lemonade.png',size:[269,430],crop:[53,41,190,300],photo:[66,66,163,216]},
 {key:'pastel-galaxy',name:'Pastel Galaxy',asset:'pastel-galaxy.png',size:[326,457],crop:[61,47,194,304],photo:[79,70,162,257]},
 {key:'soft-glitter',name:'Soft Glitter',asset:'soft-glitter.png',size:[291,404],crop:[40,22,196,308],photo:[55,47,167,230]},
 {key:'photo-slide',name:'Photo Slide',asset:'photo-slide.png',size:[255,448],crop:[36,51,194,309],photo:[50,78,166,224]},
 {key:'sprinkles',name:'Sprinkles',asset:'sprinkles.png',size:[283,462],crop:[36,63,194,307],photo:[51,90,164,228]},
 {key:'contact-sheet',name:'Contact Sheet',asset:'contact-sheet.png',size:[317,421],crop:[58,36,196,310],photo:[74,61,166,255]},
 {key:'mermaid-tail',name:'Mermaid Tail',asset:'mermaid-tail.png',size:[372,446],crop:[69,40,190,305],photo:[85,64,161,251]},
 {key:'confetti',name:'Confetti',asset:'confetti.png',size:[323,419],crop:[73,34,192,304],photo:[88,59,162,256]},
 {key:'rainbow',name:'Rainbow',asset:'rainbow.png',size:[275,401],crop:[38,47,190,303],photo:[49,70,168,227]},
 {key:'macaron',name:'Macaron',asset:'macaron.png',size:[265,397],crop:[38,21,193,305],photo:[53,79,163,224]},
 {key:'hello-kitty',name:'Hello Kitty',asset:'hello-kitty.png',size:[233,378],crop:[22,17,190,304],photo:[36,44,159,219]},
 {key:'kiki-lala',name:'Kiki & Lala',asset:'kiki-lala.png',size:[247,430],crop:[34,43,190,304],photo:[47,68,164,198]},
 {key:'spray-art',name:'Spray Art',asset:'spray-art.png',size:[244,414],crop:[28,33,194,307],photo:[42,58,164,226]},
 {key:'heart-sketch',name:'Heart Sketch',asset:'heart-sketch.png',size:[274,418],crop:[38,36,194,305],photo:[52,59,167,224]}
];
let activeFrameStudio=null,activeMarkerStudio=null,finalPolaroidPage=null,selectedGalleryCard=null,selectedFrameTheme='white',markerHistory=[];
function frameWindowStyle(theme){const [cx,cy,cw,ch]=theme.crop,[x,y,w,h]=theme.photo;return `--photo-left:${(x-cx)/cw*100}%;--photo-top:${(y-cy)/ch*100}%;--photo-width:${w/cw*100}%;--photo-height:${h/ch*100}%;--frame-ratio:${cw}/${ch}`;}
function setFrameStudioTheme(themeKey){const theme=frameThemes.find(item=>item.key===themeKey)||frameThemes[0];selectedFrameTheme=theme.key;if(!activeFrameStudio)return;activeFrameStudio.dataset.selectedFrame=theme.key;activeFrameStudio.querySelector('.frame-choice-name').textContent=theme.name;activeFrameStudio.querySelectorAll('.frame-carousel-card,.frame-selector-dot').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.frameTheme===theme.key)));}
function frameCarouselCardMarkup(theme){return `<button class="frame-carousel-card" type="button" data-frame-theme="${theme.key}" aria-label="${theme.name} 프레임 선택 후 사진 꾸미기" aria-pressed="false"><span class="frame-option-preview" style="${frameWindowStyle(theme)}"><img class="frame-option-reference" src="public/images/frame-references/${theme.asset}" alt=""><span class="frame-option-photo"></span></span></button>`;}
function applyFrameToGalleryCard(card,themeKey,imageUrl){const theme=frameThemes.find(item=>item.key===themeKey)||frameThemes[0],row=card.closest('.polaroid-gallery-row'),cards=card.dataset.row!==undefined&&row?[...row.querySelectorAll(`.gallery-polaroid[data-row="${card.dataset.row}"][data-col="${card.dataset.col}"]`)]:[card];if(!cards.includes(card))cards.push(card);for(const item of cards){item.classList.add('exact-reference-frame');item.dataset.frameTheme=theme.key;item.style.cssText=frameWindowStyle(theme);item.setAttribute('aria-label',`${theme.name} 프레임 폴라로이드 선택`);const slot=item.closest('.captured-collage-slot');if(slot)slot.style.aspectRatio=`${theme.crop[2]}/${theme.crop[3]}`;item.innerHTML=`<img class="gallery-frame-reference" src="public/images/frame-references/${theme.asset}" alt="${theme.name} 프레임"><span class="gallery-frame-photo" style="background-image:url(&quot;${imageUrl}&quot;)"></span>`;}}
function bindMarkerControls(studio) {
  const palette = studio.querySelector('.marker-palette');
  const area = studio.querySelector('.marker-palette-area');
  const hue = studio.querySelector('.marker-palette-hue');
  const opacity = studio.querySelector('.marker-palette-opacity');
  const swatches = [...studio.querySelectorAll('[data-pen-color]')];
  let saturation = 0;
  let brightness = 9;

  function renderColor(swatch = null) {
    const h = Number(hue.value);
    const s = saturation / 100;
    const v = brightness / 100;
    const channel = offset => {
      const phase = (offset + h / 60) % 6;
      return Math.round(255 * v * (1 - s * Math.max(0, Math.min(phase, 4 - phase, 1))));
    };
    const rgb = `${channel(5)}, ${channel(3)}, ${channel(1)}`;
    studio.dataset.penColor = `rgba(${rgb}, ${Number(opacity.value) / 100})`;
    palette.style.setProperty('--marker-hue', `hsl(${h} 100% 50%)`);
    palette.style.setProperty('--marker-solid', `rgb(${rgb})`);
    palette.style.setProperty('--marker-saturation', `${saturation}%`);
    palette.style.setProperty('--marker-darkness', `${100 - brightness}%`);
    area.setAttribute('aria-valuenow', String(Math.round(brightness)));
    area.setAttribute('aria-valuetext', `채도 ${Math.round(saturation)}%, 명도 ${Math.round(brightness)}%`);
    swatches.forEach(button => button.classList.toggle('selected', button === swatch));
  }

  function selectPreset(swatch) {
    const hex = swatch.dataset.penColor.slice(1);
    const [r, g, b] = hex.match(/../g).map(value => parseInt(value, 16) / 255);
    const max = Math.max(r, g, b);
    const delta = max - Math.min(r, g, b);
    let h = 0;
    if (delta) h = max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
    hue.value = Math.round((h * 60 + 360) % 360);
    opacity.value = 100;
    saturation = max ? delta / max * 100 : 0;
    brightness = max * 100;
    renderColor(swatch);
  }

  swatches.forEach(button => button.addEventListener('click', () => selectPreset(button)));
  [hue, opacity].forEach(input => input.addEventListener('input', () => renderColor()));
  const clamp = number => Math.min(100, Math.max(0, number));
  function pickAt(event) {
    const rect = area.getBoundingClientRect();
    saturation = clamp(100 * (event.clientX - rect.left) / rect.width);
    brightness = clamp(100 - 100 * (event.clientY - rect.top) / rect.height);
    renderColor();
  }
  area.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    area.setPointerCapture(event.pointerId);
    pickAt(event);
  });
  area.addEventListener('pointermove', event => {
    if (area.hasPointerCapture(event.pointerId)) pickAt(event);
  });
  area.addEventListener('keydown', event => {
    const step = event.shiftKey ? 10 : 2;
    const axes = {ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step]};
    if (!Object.hasOwn(axes, event.key)) return;
    event.preventDefault();
    const [x, y] = axes[event.key];
    saturation = clamp(saturation + x);
    brightness = clamp(brightness + y);
    renderColor();
  });
  studio._resetPalette = () => {
    palette.open = false;
    selectPreset(swatches[0]);
  };

  studio.querySelector('[data-marker-action="undo"]').addEventListener('click', () => {
    studio._endStroke();
    const snapshot = markerHistory.pop();
    if (snapshot) studio._canvas.getContext('2d').putImageData(snapshot, 0, 0);
  });
  studio.querySelector('[data-marker-action="clear"]').addEventListener('click', () => {
    studio._endStroke();
    const canvas = studio._canvas;
    const context = canvas.getContext('2d');
    context.save();
    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.restore();
    markerHistory.length = 0;
  });
  studio.querySelector('[data-marker-action="back"]').addEventListener('click', () => {
    openFrameStudio(studio.dataset.photoUrl, selectedGalleryCard);
    studio.classList.remove('open');
  });
}

function openMarkerStudio(imageUrl,card){selectedGalleryCard=card;if(!activeMarkerStudio){activeMarkerStudio=document.createElement('section');activeMarkerStudio.className='marker-studio-page';activeMarkerStudio.setAttribute('aria-label','네임펜으로 폴라로이드 꾸미기');activeMarkerStudio.innerHTML=`<div class="marker-studio-shell"><header class="frame-studio-header"><div><p class="eyebrow">MAKE IT YOURS</p><h2>Draw Your Moment</h2><p>사진 위에 네임펜으로 직접 그려보세요.</p></div><button class="frame-studio-back" type="button" data-marker-action="back">← FRAME</button></header><div class="marker-studio-layout"><div class="marker-card-stage"><div class="marker-card-preview"></div></div><aside class="marker-tools"><span class="marker-tools-label">COLOR</span><div class="marker-colors"><button class="marker-color selected" type="button" data-pen-color="#171717" aria-label="검정 네임펜"></button><button class="marker-color" type="button" data-pen-color="#ff7e83" aria-label="코랄 네임펜"></button><button class="marker-color" type="button" data-pen-color="#ffffff" aria-label="흰색 네임펜"></button><button class="marker-color" type="button" data-pen-color="#72efd0" aria-label="민트 네임펜"></button><button class="marker-color" type="button" data-pen-color="#ffff69" aria-label="노랑 네임펜"></button><details class="marker-palette"><summary aria-label="색상환 열기"><img src="public/images/marker-color-wheel.jpg" alt=""></summary><div class="marker-palette-panel"><div class="marker-palette-area" role="slider" tabindex="0" aria-label="채도와 명도. 좌우 방향키로 채도, 상하 방향키로 명도 조절" aria-valuemin="0" aria-valuemax="100"><span aria-hidden="true"></span></div><input class="marker-palette-hue" type="range" min="0" max="359" value="0" aria-label="색상"><input class="marker-palette-opacity" type="range" min="0" max="100" value="100" aria-label="불투명도"></div></details></div><label class="marker-size-label" for="marker-size">WIDTH <input id="marker-size" type="range" min="2" max="16" value="5"></label><div class="marker-actions"><button type="button" data-marker-action="undo">Undo</button><button type="button" data-marker-action="clear">Clear</button></div><button class="frame-apply-button marker-finish-button" type="button" data-marker-action="print">Print Your Moment <span>→</span></button></aside></div></div>`;
 bindMarkerControls(activeMarkerStudio);
 const canvas = document.createElement('canvas');
 canvas.className = 'marker-drawing-canvas';
 canvas.setAttribute('aria-label', '사진에 네임펜으로 그리는 영역');
 let stroke = null;
 const point = event => {
   const rect = canvas.getBoundingClientRect();
   return [event.clientX - rect.left, event.clientY - rect.top];
 };
 function paintStroke() {
   const context = canvas.getContext('2d');
   context.putImageData(stroke.base, 0, 0);
   const [first, ...rest] = stroke.points;
   context.beginPath();
   context.moveTo(...first);
   context.lineTo(first[0] + .01, first[1] + .01);
   rest.forEach(next => context.lineTo(...next));
   context.lineCap = context.lineJoin = 'round';
   context.strokeStyle = stroke.color;
   context.lineWidth = stroke.width;
   context.stroke();
 }
 canvas.addEventListener('pointerdown', event => {
   if (stroke || event.button !== 0) return;
   event.preventDefault();
   const base = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
   markerHistory.push(base);
   if (markerHistory.length > 20) markerHistory.shift();
   stroke = {id: event.pointerId, base, points: [point(event)],
     color: activeMarkerStudio.dataset.penColor || '#171717',
     width: Number(activeMarkerStudio.querySelector('#marker-size').value) || 5};
   canvas.setPointerCapture(event.pointerId);
   paintStroke();
 });
 canvas.addEventListener('pointermove', event => {
   if (stroke?.id !== event.pointerId) return;
   stroke.points.push(point(event));
   paintStroke();
 });
 for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
   canvas.addEventListener(name, event => {
     if (stroke?.id === event.pointerId) stroke = null;
   });
 }
 activeMarkerStudio._canvas = canvas;
 activeMarkerStudio._endStroke = () => { stroke = null; };
 activeMarkerStudio.querySelector('.marker-finish-button').addEventListener('click',event=>{event.preventDefault();event.stopPropagation();finishPolaroidDecoration();});}
 if(activeFrameStudio?.parentElement)activeFrameStudio.after(activeMarkerStudio);else if(activePrintGallery?.parentElement)activePrintGallery.after(activeMarkerStudio);activeMarkerStudio.dataset.photoUrl=imageUrl;const preview=activeMarkerStudio.querySelector('.marker-card-preview');preview.replaceChildren();const art=card.cloneNode(true);art.classList.remove('gallery-captured','gallery-in-place','collage-polaroid','is-laying');art.classList.add('marker-preview-polaroid');art.removeAttribute('role');art.removeAttribute('tabindex');art.removeAttribute('data-captured');art.style.removeProperty('transform');art.style.removeProperty('transition');art.style.removeProperty('width');art.style.removeProperty('height');preview.append(art);const oldDrawing=card.querySelector('.gallery-frame-drawing');art.querySelector('.gallery-frame-drawing')?.remove();const canvas=activeMarkerStudio._canvas;preview.append(canvas);markerHistory=[];activeMarkerStudio._resetPalette();requestAnimationFrame(()=>{const rect=art.getBoundingClientRect(),dpr=window.devicePixelRatio||1;canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));canvas.style.width=`${rect.width}px`;canvas.style.height=`${rect.height}px`;const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);if(oldDrawing?.complete&&oldDrawing.naturalWidth)ctx.drawImage(oldDrawing,0,0,rect.width,rect.height);activeMarkerStudio.classList.add('open');});}
async function createPolaroidPng(print, theme, photoUrl) {
  const frame = new Image();
  const photo = new Image();
  const drawing = print.querySelector('.gallery-frame-drawing');
  frame.src = location.protocol === 'file:'
    ? localFramePngs[theme.asset]
    : `public/images/frame-references/${theme.asset}`;
  photo.src = photoUrl;
  await Promise.all([frame.decode(), photo.decode(), drawing?.decode()]);

  const [cx, cy, cw, ch] = theme.crop;
  const [px, py, pw, ph] = theme.photo;
  const canvas = document.createElement('canvas');
  canvas.width = cw * 3;
  canvas.height = ch * 3;
  const ctx = canvas.getContext('2d');
  ctx.scale(3, 3);
  ctx.fillStyle = '#f5f4ef';
  ctx.fillRect(0, 0, cw, ch);

  const scale = Math.max(pw / photo.naturalWidth, ph / photo.naturalHeight);
  const sw = pw / scale;
  const sh = ph / scale;
  ctx.drawImage(photo, (photo.naturalWidth - sw) / 2, (photo.naturalHeight - sh) / 2,
    sw, sh, px - cx, py - cy, pw, ph);
  ctx.drawImage(frame, 0, 0, cw, ch);
  if (drawing) ctx.drawImage(drawing, 0, 0, cw, ch);

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('PNG encoding failed'));
    }, 'image/png');
  });
}

function removeFinalPolaroidPage() {
  finalPolaroidPage?._dispose();
  finalPolaroidPage?.remove();
  finalPolaroidPage = null;
}

function finishPolaroidDecoration() {
  if (!selectedGalleryCard) return;
  const canvas = activeMarkerStudio._canvas;
  if (canvas) {
    const drawing = document.createElement('img');
    drawing.className = 'gallery-frame-drawing';
    drawing.src = canvas.toDataURL('image/png');
    drawing.alt = '네임펜으로 꾸민 폴라로이드';
    selectedGalleryCard.querySelector('.gallery-frame-drawing')?.remove();
    selectedGalleryCard.append(drawing);
  }
  const photoUrl = activeMarkerStudio.dataset.photoUrl;
  const theme = frameThemes.find(item => item.key === selectedGalleryCard.dataset.frameTheme) || frameThemes[0];
  removeFinalPolaroidPage();

  const page = document.createElement('section');
  finalPolaroidPage = page;
  page.className = 'final-polaroid-page';
  page.setAttribute('aria-label', '카메라에서 완성된 폴라로이드가 나오는 장면');
  page.innerHTML = '<div class="final-polaroid-stage"><div class="final-hero-copy"><p class="final-hero-overline">Instax</p><h2>MINI Evo</h2><p>See how you see the world</p></div><div class="final-camera"><img class="final-camera-body" src="public/images/mini-evo-back-cutout.png" alt="instax mini Evo 뒷면"><div class="final-lcd-photo"></div></div><div class="final-print-slot"></div><div class="final-download" hidden><a>PNG 다운로드</a></div><p class="final-download final-download-error" role="status" hidden>PNG를 만들지 못했습니다.</p></div>';
  page.dataset.photoUrl = photoUrl;
  page.dataset.frameTheme = theme.key;
  page.querySelector('.final-lcd-photo').style.backgroundImage = `url("${photoUrl}")`;

  const print = selectedGalleryCard.cloneNode(true);
  print.className = 'final-polaroid-card gallery-polaroid exact-reference-frame';
  for (const attribute of ['role', 'tabindex', 'data-captured', 'aria-label']) print.removeAttribute(attribute);
  for (const property of ['transform', 'transition', 'width', 'height']) print.style.removeProperty(property);
  page.querySelector('.final-print-slot').append(print);

  const stage = page.querySelector('.final-polaroid-stage');
  const camera = page.querySelector('.final-camera');
  const download = page.querySelector('.final-download a');
  const listeners = new AbortController();
  let downloadUrl;
  let completed = false;
  const png = createPolaroidPng(print, theme, photoUrl).catch(error => {
    console.error('Polaroid export failed', error);
    return null;
  });

  function reveal() {
    if (!page.isConnected || !page.classList.contains('open')) return;
    const rect = page.getBoundingClientRect();
    const viewport = document.documentElement.clientHeight;
    const distance = Math.max(1, page.offsetHeight - viewport);
    const scroller = document.scrollingElement;
    const atBottom = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= 2;
    const progress = atBottom ? 1 : Math.max(0, Math.min(1, -rect.top / distance));
    const cameraTravel = Math.max(0, stage.clientHeight - camera.offsetTop + camera.offsetHeight / 2 + 16);
    page.style.setProperty('--reveal-progress', String(progress));
    page.style.setProperty('--reveal-y', `${-progress * innerHeight * .2}px`);
    page.style.setProperty('--reveal-clip', `${(1 - progress) * 100}%`);
    page.style.setProperty('--camera-drop', `${progress * cameraTravel}px`);

    if (!atBottom || completed) return;
    completed = true;
    png.then(blob => {
      if (!page.isConnected) return;
      if (!blob) {
        page.querySelector('.final-download-error').hidden = false;
        return;
      }
      downloadUrl = URL.createObjectURL(blob);
      download.href = downloadUrl;
      download.download = `my-instax-moment-${Date.now()}.png`;
      download.parentElement.hidden = false;
      download.click();
    });
  }

  const options = {passive: true, signal: listeners.signal};
  window.addEventListener('scroll', reveal, options);
  window.addEventListener('resize', reveal, options);
  page._dispose = () => {
    listeners.abort();
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  };
  document.body.append(page);
  page.classList.add('open');
  const destination = Math.max(0, page.getBoundingClientRect().top + scrollY);
  window.scrollTo({top: destination, behavior: 'instant'});
  activeMarkerStudio.classList.remove('open');
  reveal();
}
function openFrameStudio(imageUrl,card){selectedGalleryCard=card;if(!activeFrameStudio){activeFrameStudio=document.createElement('section');activeFrameStudio.className='frame-studio-page';activeFrameStudio.setAttribute('aria-label','폴라로이드 프레임 선택');const frameCards=frameThemes.map(frameCarouselCardMarkup).join('');activeFrameStudio.innerHTML=`<button class="frame-studio-back" type="button" data-studio-action="back" aria-label="사진 모음으로 돌아가기">←</button><div class="frame-studio-shell"><header class="frame-studio-header"><div><p class="eyebrow">FRAME COLLECTION</p><h2>Pick Your Moment</h2><p>Choose a frame, then make it yours.</p></div></header><div class="frame-carousel-window"><div class="frame-carousel-track">${frameCards}${frameCards}</div></div><p class="frame-choice-name">White</p><div class="frame-selector-dots" aria-label="프레임 선택점">${frameThemes.map(theme=>`<button class="frame-selector-dot" type="button" data-frame-theme="${theme.key}" aria-label="${theme.name} 프레임" aria-pressed="false"></button>`).join('')}</div><p class="frame-picker-hint">Hover to lift · Select a frame to draw</p></div>`;activeFrameStudio.addEventListener('click',event=>{const cardButton=event.target.closest('.frame-carousel-card');if(cardButton&&selectedGalleryCard){setFrameStudioTheme(cardButton.dataset.frameTheme);applyFrameToGalleryCard(selectedGalleryCard,selectedFrameTheme,activeFrameStudio.dataset.photoUrl);activeFrameStudio.classList.remove('open');openMarkerStudio(activeFrameStudio.dataset.photoUrl,selectedGalleryCard);return;}const dot=event.target.closest('.frame-selector-dot');if(dot){if(activeFrameStudio._skipDotClick){activeFrameStudio._skipDotClick=false;return;}setFrameStudioTheme(dot.dataset.frameTheme);return;}if(event.target.closest('[data-studio-action="back"]'))activeFrameStudio.classList.remove('open');});const dots=activeFrameStudio.querySelector('.frame-selector-dots');let dotDrag=null;dots.addEventListener('pointerdown',event=>{dotDrag={id:event.pointerId,x:event.clientX,index:Math.max(0,frameThemes.findIndex(theme=>theme.key===selectedFrameTheme)),moved:false};dots.setPointerCapture(event.pointerId)});dots.addEventListener('pointermove',event=>{if(!dotDrag||event.pointerId!==dotDrag.id)return;const delta=event.clientX-dotDrag.x,steps=Math.round(-delta/22);if(Math.abs(delta)>8)dotDrag.moved=true;const index=(dotDrag.index+steps%frameThemes.length+frameThemes.length)%frameThemes.length;setFrameStudioTheme(frameThemes[index].key)});const endDotDrag=event=>{if(!dotDrag||event.pointerId!==dotDrag.id)return;if(dotDrag.moved){activeFrameStudio._skipDotClick=true;setTimeout(()=>{if(activeFrameStudio)activeFrameStudio._skipDotClick=false},0)}dotDrag=null};dots.addEventListener('pointerup',endDotDrag);dots.addEventListener('pointercancel',endDotDrag);}
 if(activePrintGallery&&activeFrameStudio.parentElement!==activePrintGallery.parentElement)activePrintGallery.after(activeFrameStudio);else if(activePrintGallery&&activeFrameStudio.previousElementSibling!==activePrintGallery)activePrintGallery.after(activeFrameStudio);activeFrameStudio.dataset.photoUrl=imageUrl;activeFrameStudio.style.setProperty('--frame-photo',`url("${imageUrl}")`);setFrameStudioTheme(card.dataset.frameTheme||'white');activeFrameStudio.classList.add('open');}
function createPrintGallery(imageUrl){
 const gallery=document.createElement('section');gallery.className='polaroid-gallery-page';gallery.dataset.capturedImage=imageUrl;gallery.setAttribute('aria-label','폴라로이드 갤러리');gallery.innerHTML='<div class="polaroid-gallery-sticky"><h2 class="polaroid-gallery-title">Click<br>Your Moment</h2><div class="polaroid-gallery-wall"></div></div>';
 const wall=gallery.querySelector('.polaroid-gallery-wall');
 const collage=[
  [49,17,22,1.10,4,7],[64,7,36,.78,11,2],[39,32,39,.92,8,1],[56,39,-35,1.12,14,6],
  [48,59,24,1.18,3,8],[36,69,-30,.96,6,3],[69,55,27,1.02,16,9],[72,83,13,.82,12,5],
  [57,82,-13,.95,9,7],[31,47,-39,.92,1,2],[76,36,-25,.82,10,4],[45,21,-38,.88,5,3],
  [66,24,20,.94,15,5],[55,60,-16,.82,0,8],[83,66,14,.80,13,4]
 ];
 const cards=collage.map(([x,y,rotation,scale,themeIndex,z],index)=>{const card=document.createElement('article'),theme=frameThemes[themeIndex%frameThemes.length];card.className='gallery-polaroid collage-polaroid';card.setAttribute('aria-hidden','true');card.innerHTML='<div class="gallery-polaroid-art"></div><div class="gallery-polaroid-caption"></div>';const art=card.querySelector('.gallery-polaroid-art'),[sw,sh]=theme.size,[px,py,pw,ph]=theme.photo;art.style.backgroundImage=`url("public/images/frame-references/originals/${theme.asset}")`;art.style.backgroundSize=`${sw/pw*100}% ${sh/ph*100}%`;art.style.backgroundPosition=`${px/(sw-pw)*100}% ${py/(sh-ph)*100}%`;card.style.cssText=`--collage-x:${x}%;--collage-y:${y}%;--collage-rotation:${rotation}deg;--collage-scale:${scale};--collage-z:${z};--photo-aspect:${pw}/${ph}`;card.dataset.revealOrder=String(index);wall.append(card);return card;});
 const slot=document.createElement('div');slot.className='captured-collage-slot';slot.dataset.capturedSlot='true';wall.append(slot);
 gallery._revealCards=cards;gallery._revealCount=cards.length;gallery._capturedSlot=slot;
 gallery.addEventListener('click',event=>{const card=event.target.closest('.gallery-captured[data-captured="true"]');if(card&&gallery.contains(card))openFrameStudio(imageUrl,card);});
 gallery.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('.gallery-captured[data-captured="true"]')){event.preventDefault();openFrameStudio(imageUrl,event.target);}});
 activePrintGallery=gallery;screenSection.after(gallery);return gallery;
}
function updateScrollPrint(){
 if(!activePrintCard)return;
 if(scrollY<printStartScrollY-12){activePrintCard.remove();activePrintCard=null;activePrintGallery?.remove();activePrintGallery=null;activeFrameStudio?.remove();activeFrameStudio=null;activeMarkerStudio?.remove();activeMarkerStudio=null;removeFinalPolaroidPage();selectedGalleryCard=null;screenSection.style.removeProperty('height');screenSection.style.removeProperty('--print-camera-y');document.body.classList.remove('print-scroll-active');screenSection.classList.remove('print-scroll-active','photo-captured');document.body.style.removeProperty('--print-progress');document.body.style.removeProperty('--print-text-rise');document.querySelectorAll('.front-camera,.back-camera,.screen-effect-dials').forEach(node=>{node.style.removeProperty('transform');node.style.removeProperty('opacity')});lcdCaptured.removeAttribute('src');cameraStatus.textContent='실시간 프리뷰 중';return;}
 const progress=Math.max(0,Math.min(1,(scrollY-printStartScrollY)/Math.max(1,innerHeight*.92)));
 screenSection.style.setProperty('--print-camera-y',`${progress*innerHeight*1.38}px`);
 const dials=document.querySelector('.screen-effect-dials');dials.style.transform=`translateY(${-progress*innerHeight*.28}px)`;dials.style.opacity=String(1-progress);
 activePrintCard.style.setProperty('--print-paper-offset', String(1 - progress));
 activePrintCard.style.setProperty('--print-paper-opacity', String(Math.min(1, progress / .22)));
 const printImage=activePrintCard.querySelector('.photo-art'),clarity=progress;
 printImage.style.filter=`blur(${(1-clarity)*16}px) saturate(${.08+clarity*.92}) brightness(${.48+clarity*.52}) contrast(${.78+clarity*.22})`;
 printImage.style.opacity=String(.08+clarity*.92);
 let galleryProgress=0,galleryEngaged=false;
 if(activePrintGallery){const rect=activePrintGallery.getBoundingClientRect();galleryProgress=Math.max(0,Math.min(1,(innerHeight*.55-rect.top)/Math.max(1,innerHeight*1.45)));galleryEngaged=galleryProgress>=1;activePrintGallery._revealCards.forEach(card=>card.classList.toggle('revealed',galleryProgress>=(Number(card.dataset.revealOrder)+1)/activePrintGallery._revealCount));}
 if(galleryEngaged&&!activePrintCard.classList.contains('gallery-in-place')){const layingCard=activePrintCard,from=layingCard.getBoundingClientRect();activePrintGallery._capturedSlot.append(layingCard);layingCard.classList.remove('scroll-print-polaroid','handoff-fixed');layingCard.classList.add('gallery-polaroid','gallery-captured','gallery-in-place','is-laying');layingCard.setAttribute('data-captured','true');layingCard.setAttribute('role','button');layingCard.tabIndex=0;layingCard.setAttribute('aria-label','촬영한 폴라로이드 선택하여 꾸미기');layingCard.style.removeProperty('opacity');layingCard.style.removeProperty('--print-paper-offset');layingCard.style.removeProperty('--print-paper-opacity');layingCard.style.removeProperty('width');layingCard.style.removeProperty('padding');layingCard.style.removeProperty('transform');const to=layingCard.getBoundingClientRect(),dx=from.left+from.width/2-(to.left+to.width/2),dy=from.top+from.height/2-(to.top+to.height/2),sx=from.width/Math.max(1,to.width),sy=from.height/Math.max(1,to.height);layingCard.style.transformOrigin='center';layingCard.style.transition='none';layingCard.style.transform=`translate(${dx}px,${dy}px) scale(${sx},${sy})`;void layingCard.offsetWidth;requestAnimationFrame(()=>{if(!layingCard.isConnected)return;layingCard.style.transition='';layingCard.style.transform='rotate(-6deg)';});}
 else if(!galleryEngaged&&activePrintCard.classList.contains('gallery-in-place')){document.body.append(activePrintCard);activePrintCard.classList.remove('gallery-polaroid','gallery-captured','gallery-in-place','is-laying');activePrintCard.classList.add('scroll-print-polaroid','handoff-fixed');activePrintCard.removeAttribute('data-captured');activePrintCard.removeAttribute('role');activePrintCard.removeAttribute('tabindex');activePrintCard.style.opacity='1';}
 if(galleryProgress>0&&!activePrintCard.classList.contains('gallery-in-place')){
  const mix=galleryProgress,fromWidth=Number(activePrintCard.dataset.printBaseWidth)||activePrintCard.getBoundingClientRect().width,toWidth=activePrintGallery._capturedSlot.offsetWidth;
  const fromPadding=(activePrintCard.dataset.printBasePadding||'12,12,40,12').split(',').map(Number),toPadding=getComputedStyle(activePrintGallery._revealCards[0]).padding.split(' ').map(value=>parseFloat(value));
  activePrintCard.style.width=`${fromWidth+(toWidth-fromWidth)*mix}px`;activePrintCard.style.padding=fromPadding.map((value,index)=>`${value+((toPadding[index]||value)-value)*mix}px`).join(' ');activePrintCard.style.transform=`translate(-50%, calc(-50% + ${innerHeight*.14*mix}px))`;
 }else if(!galleryProgress&&!activePrintCard.classList.contains('gallery-in-place')){activePrintCard.style.removeProperty('width');activePrintCard.style.removeProperty('padding');activePrintCard.style.removeProperty('transform');}
 if(!activePrintCard.classList.contains('gallery-in-place')){
  if(progress>=1&&!activePrintCard.classList.contains('handoff-fixed')){document.body.append(activePrintCard);activePrintCard.classList.add('handoff-fixed');}
  else if(progress<1&&activePrintCard.classList.contains('handoff-fixed')){screenSection.querySelector('.screen-sticky').append(activePrintCard);activePrintCard.classList.remove('handoff-fixed');}
 }
 document.body.style.setProperty('--print-progress',String(progress));
 document.body.style.setProperty('--print-text-rise',`${-progress*innerHeight*1.2}px`);
}
function beginScrollPrint(imageUrl){
 if(activePrintCard)activePrintCard.remove();
 const needsSectionExtension=!activePrintGallery;
 activeFrameStudio?.remove();activeFrameStudio=null;activeMarkerStudio?.remove();activeMarkerStudio=null;removeFinalPolaroidPage();markerHistory=[];selectedGalleryCard=null;
 activePrintGallery?.remove();activePrintGallery=null;
 if(needsSectionExtension)screenSection.style.height=`${screenSection.offsetHeight+innerHeight*1.4}px`;
 createPrintGallery(imageUrl);
 const card=document.createElement('div');card.className='scroll-print-polaroid';
 card.innerHTML='<div class="photo-art"></div><div class="instant-caption">a moment to keep</div>';
 card.querySelector('.photo-art').style.backgroundImage=`url("${imageUrl}")`;
 document.querySelector('.screen-sticky').append(card);card.dataset.printBaseWidth=String(card.getBoundingClientRect().width);card.dataset.printBasePadding=getComputedStyle(card).padding.split(' ').map(value=>parseFloat(value)).join(',');activePrintCard=card;printStartScrollY=scrollY;document.body.classList.add('print-scroll-active');screenSection.classList.add('print-scroll-active');updateScrollPrint();
}
window.addEventListener('scroll',updateScrollPrint,{passive:true});
window.addEventListener('resize',updateScrollPrint);
function takeGesturePhoto(){
 if(gestureBusy||!cameraStream)return;
 gestureBusy=true;let remaining=3;countdown.textContent=String(remaining);
 countdownTimer=setInterval(()=>{
  remaining--;if(remaining>0){countdown.textContent=String(remaining);return;}
  clearInterval(countdownTimer);countdownTimer=null;countdown.textContent='';
  if(!lcdLive.videoWidth){gestureBusy=false;return;}
  const lens=lensEffects[lensIndex],film=filters[filterIndex],combined=[lens.filter,film[2]].filter(value=>value&&value!=='none').join(' ')||'none',canvas=document.createElement('canvas');if(lens.key==='half-frame'){canvas.width=Math.max(900,lcdDisplay.clientWidth*2);canvas.height=Math.round(canvas.width*lcdDisplay.clientHeight/lcdDisplay.clientWidth);}else{canvas.width=lcdLive.videoWidth;canvas.height=lcdLive.videoHeight;}const ctx=canvas.getContext('2d');
  if(lens.key!=='mirror'){ctx.translate(canvas.width,0);ctx.scale(-1,1);}
  ctx.filter=combined;
  if(lens.key==='half-frame'){drawCoverFrame(ctx,lcdLive,lcdLive.videoWidth,lcdLive.videoHeight,0,0,canvas.width,canvas.height/2);drawCoverFrame(ctx,lcdLive,lcdLive.videoWidth,lcdLive.videoHeight,0,canvas.height/2,canvas.width,canvas.height/2);}
  else ctx.drawImage(lcdLive,0,0,canvas.width,canvas.height);
  if(lens.key==='double-exposure'){ctx.save();ctx.globalAlpha=.48;ctx.filter=[combined,'hue-rotate(14deg)'].filter(value=>value&&value!=='none').join(' ');ctx.drawImage(lcdLive,canvas.width*.08,0,canvas.width,canvas.height);ctx.restore();}
  ctx.setTransform(1,0,0,1,0,0);ctx.filter='none';ctx.globalAlpha=1;
  if(lens.key==='vignette'){const radius=Math.max(canvas.width,canvas.height)*.76,g=ctx.createRadialGradient(canvas.width/2,canvas.height/2,Math.min(canvas.width,canvas.height)*.2,canvas.width/2,canvas.height/2,radius);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.65)');ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);}
  if(lens.key==='light-leak'){const g=ctx.createLinearGradient(0,0,canvas.width*.72,canvas.height);g.addColorStop(0,'rgba(255,188,98,.66)');g.addColorStop(.22,'rgba(238,89,58,.3)');g.addColorStop(.62,'rgba(255,255,255,0)');ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-over';}
  if(lens.key==='half-frame'){ctx.fillStyle='rgba(248,245,236,.9)';ctx.fillRect(0,canvas.height/2-3,canvas.width,6);}
  lcdCaptured.src=canvas.toDataURL('image/jpeg',.98);screenSection.classList.add('photo-captured');beginScrollPrint(lcdCaptured.src);cameraStatus.textContent='사진이 멈췄어요. 스크롤해 출력하세요.';captureResetTimer=setTimeout(()=>{captureResetTimer=null;gestureBusy=false;},1000);
 },1000);
}
function detectsVictorySign(points) {
  const aspect = lcdLive.videoWidth / lcdLive.videoHeight;
  const wrist = points[0];
  const palm = Math.hypot((points[9].x - wrist.x) * aspect, points[9].y - wrist.y);
  const extended = (mcp, pip, tip) => {
    const a = points[mcp], b = points[pip], c = points[tip];
    const ax = (b.x - a.x) * aspect, ay = b.y - a.y;
    const bx = (c.x - b.x) * aspect, by = c.y - b.y;
    const length = Math.hypot(ax, ay) * Math.hypot(bx, by);
    return length > 0 && (ax * bx + ay * by) / length > .76
      && Math.hypot((c.x - wrist.x) * aspect, c.y - wrist.y)
        > Math.hypot((b.x - wrist.x) * aspect, b.y - wrist.y) + palm * .12;
  };
  const spread = Math.hypot((points[8].x - points[12].x) * aspect, points[8].y - points[12].y);
  return palm > 0 && spread > palm * .28
    && extended(5, 6, 8) && extended(9, 10, 12)
    && !extended(13, 14, 16) && !extended(17, 18, 20);
}

function updateVictoryCapture(visible, points, now) {
  if (!visible || !points || !detectsVictorySign(points)) {
    vStartAt = null;
    lastV = false;
    return;
  }
  if (lastV || gestureBusy || screenSection.classList.contains('photo-captured')) return;
  vStartAt ??= now;
  if (now - vStartAt < 280) return;
  lastV = true;
  takeGesturePhoto();
}

function detectGestures(){
 if(!gestureLoop||(!screenVisible&&!filterTestVisible)||!handLandmarker||!cameraStream)return;
 if (!lcdLive.videoWidth || !lcdLive.videoHeight) { requestAnimationFrame(detectGestures); return; }
 try{const result=handLandmarker.detectForVideo(lcdLive,performance.now()),points=result.landmarks?.[0],now=performance.now();if(points){const index=fingerUp(points,8,6),middle=fingerUp(points,12,10),ring=fingerUp(points,16,14),pinky=fingerUp(points,20,18);const open=index&&middle&&ring&&pinky,fist=!index&&!middle&&!ring&&!pinky;
  const rect = screenSection.getBoundingClientRect();
  const inCameraScene = screenVisible && rect.top < innerHeight * .5 && rect.bottom > innerHeight * .5;
  updateVictoryCapture(inCameraScene, points, now);
  if (inCameraScene) {
    const kind = screenSection.classList.contains('photo-captured') ? null : fist ? 'film' : open ? 'lens' : null;
    updateCameraHandSwipe(kind, (points[0].x + points[9].x) / 2, now);
    fistLastAngle = null; fistRotationAccum = 0; waveSide = 0; waveChanges = 0;
  } else {
  cameraHandSwipe = null;
  if(fist){const angle=Math.atan2(points[17].y-points[5].y,points[17].x-points[5].x);if(fistLastAngle!==null){let delta=angle-fistLastAngle;if(delta>Math.PI)delta-=Math.PI*2;if(delta< -Math.PI)delta+=Math.PI*2;if(Math.abs(delta)<.42)fistRotationAccum+=delta;else fistRotationAccum=0;if(Math.abs(fistRotationAccum)>.68&&now-lastLensGestureAt>520){setLensEffect(lensIndex+Math.sign(fistRotationAccum));cameraStatus.textContent=`렌즈 효과 · ${lensEffects[lensIndex].name}`;fistRotationAccum=0;lastLensGestureAt=now;}}fistLastAngle=angle;}else{fistLastAngle=null;fistRotationAccum=0;}
  if(open){const palmX=(points[0].x+points[9].x)/2,side=palmX<.43?-1:palmX>.57?1:0;if(now-waveStartedAt>1700){waveStartedAt=now;waveSide=0;waveChanges=0;}if(side&&!waveSide){waveSide=side;waveStartedAt=now;waveLastChangeAt=now;}else if(side&&waveSide!==side&&now-waveLastChangeAt>130){waveSide=side;waveLastChangeAt=now;waveChanges++;if(waveChanges>=2&&now-lastWaveFilterAt>700){setFilter(filterIndex+1);cameraStatus.textContent=`필름 효과 · ${filters[filterIndex][0]}`;waveChanges=0;waveStartedAt=now;lastWaveFilterAt=now;}}}
  else{waveSide=0;waveChanges=0;waveStartedAt=0;waveLastChangeAt=0;}
 }
 }else{lastV=false;vStartAt=null;cameraHandSwipe=null;fistLastAngle=null;fistRotationAccum=0;waveSide=0;waveChanges=0;waveStartedAt=0;waveLastChangeAt=0;}}catch(error){console.warn('Hand tracking frame skipped',error);}
 requestAnimationFrame(detectGestures);
}
const cameraShutterHit=document.querySelector('#camera-shutter-hit'),filterLeverHit=document.querySelector('#filter-lever-hit');
cameraShutterHit.addEventListener('click',()=>{if(!cameraStream){cameraStatus.textContent='카메라 권한을 허용하면 촬영할 수 있어요.';return;}takeGesturePhoto();});
let leverPointer=null,leverLastY=0,leverRemainder=0;
filterLeverHit.addEventListener('pointerdown',event=>{event.preventDefault();leverPointer=event.pointerId;leverLastY=event.clientY;leverRemainder=0;filterLeverHit.setPointerCapture(event.pointerId);filterLeverHit.classList.add('dragging')});
filterLeverHit.addEventListener('pointermove',event=>{if(leverPointer!==event.pointerId)return;leverRemainder+=event.clientY-leverLastY;leverLastY=event.clientY;while(Math.abs(leverRemainder)>=20){const direction=Math.sign(leverRemainder);setFilter(filterIndex+direction);leverRemainder-=direction*20;cameraStatus.textContent=`${filters[filterIndex][0]} 필터`;}});
function endLeverDrag(event){if(leverPointer!==event.pointerId)return;leverPointer=null;filterLeverHit.classList.remove('dragging')}
filterLeverHit.addEventListener('pointerup',endLeverDrag);filterLeverHit.addEventListener('pointercancel',endLeverDrag);
new IntersectionObserver(entries=>{screenVisible=entries[0].isIntersecting;if(!screenVisible&&!filterTestVisible){gestureLoop=false;}else if(cameraStream&&handLandmarker&&!gestureLoop){gestureLoop=true;detectGestures();}},{threshold:0}).observe(screenSection);
new IntersectionObserver(entries=>{filterTestVisible=entries[0].isIntersecting;if(!screenVisible&&!filterTestVisible){gestureLoop=false;}else if(cameraStream&&handLandmarker&&!gestureLoop){gestureLoop=true;detectGestures();}},{threshold:.12}).observe(document.querySelector('#filter-lab'));
window.addEventListener('pagehide',()=>stopCamera(false));
startCamera();
// Shared cinematic scroll atmosphere and restrained chapter motion.
const colorChapter=document.querySelector('.color-section'), screenChapter=document.querySelector('.screen-section');
function cinematicScroll(){const vh=innerHeight||800;const colorRect=colorChapter.getBoundingClientRect();const colorP=Math.max(0,Math.min(1,(-colorRect.top)/(colorChapter.offsetHeight-vh)));const y=Math.sin(scrollY/850)*5;document.body.style.setProperty('--scene-y',`${y}%`);document.body.style.setProperty('--scene-x',`${Math.sin(scrollY/1100)*4}%`);document.body.style.setProperty('--scene-hue',`${Math.sin(scrollY/1700)*7}deg`);const colorHead=colorChapter.querySelector('.color-copy'), colorCamera=colorChapter.querySelector('.color-camera'), swatches=colorChapter.querySelector('.swatches');colorHead.style.transform=`translateY(${-colorP*22}px)`;colorHead.style.opacity=String(1-Math.max(0,colorP-.35)*.7);colorCamera.style.transform=`translateY(${Math.sin(colorP*Math.PI)*-10}px) scale(${1+Math.sin(colorP*Math.PI)*.025})`;swatches.style.transform=`translateY(${(colorP-.5)*-22}px)`;}
window.addEventListener('scroll',cinematicScroll,{passive:true});window.addEventListener('resize',cinematicScroll);cinematicScroll();

// The on-screen shutter uses the same real camera capture flow.
const shutterButton=document.querySelector('#shutter-button');
shutterButton?.addEventListener('click',()=>{if(cameraStream)takeGesturePhoto();else cameraStatus.textContent='카메라 권한을 허용하면 촬영할 수 있어요.';});

// Scroll the second chapter through a forward and reverse assembly sequence.
const explodeSection=document.querySelector('.exploded-section');
const explodeStage=document.querySelector('.explode-stage');
const explodeVideo=document.querySelector('.explode-video');
let explodeTarget=0,explodeFrame=0;
function updateExplodedTarget(){
  const range=Math.max(1,explodeSection.offsetHeight-innerHeight);
  const p=Math.max(0,Math.min(1,-explodeSection.getBoundingClientRect().top/range));
  const arrival=Math.max(0,Math.min(1,p/.18));
  const mobile=innerWidth<=700;
  const startY=mobile?0:70,dropY=mobile?25:35;
  explodeStage.style.transform=`translateY(${startY+dropY*arrival}px) scale(${1.02+.04*arrival})`;
  const headingFade=Math.max(0,Math.min(1,(p-.08)/.2));
  const smoothFade=headingFade*headingFade*(3-2*headingFade);
  const heading=explodeSection.querySelector('.exploded-heading');
  heading.style.opacity=String(1-smoothFade);
  heading.style.transform=`translateY(calc(-50% - ${smoothFade*18}px))`;
  if(Number.isFinite(explodeVideo.duration)&&explodeVideo.duration>0){
    const filmProgress=Math.max(0,Math.min(1,(p-.08)/.82));
    explodeTarget = filmProgress * Math.max(0, explodeVideo.duration - .04);
    if(!explodeFrame)explodeFrame=requestAnimationFrame(scrubExplodedVideo);
  }
}
function scrubExplodedVideo(){
  if(!Number.isFinite(explodeVideo.duration)||explodeVideo.duration<=0){explodeFrame=0;return}
  if (explodeVideo.seeking) {
    explodeFrame = requestAnimationFrame(scrubExplodedVideo);
    return;
  }
  const delta = explodeTarget - explodeVideo.currentTime;
  if (Math.abs(delta) < .035) {
    if (Math.abs(delta) > .002) explodeVideo.currentTime = explodeTarget;
    explodeFrame = 0;
    return;
  }
  explodeVideo.currentTime += delta * .095;
  explodeFrame=requestAnimationFrame(scrubExplodedVideo);
}
explodeVideo.pause();
explodeVideo.addEventListener('loadedmetadata',updateExplodedTarget);
window.addEventListener('scroll',updateExplodedTarget,{passive:true});
window.addEventListener('resize',updateExplodedTarget);
updateExplodedTarget();

// Let the scroll position blend full-screen scenes across each chapter boundary.
(() => {
  const tourChapters = [
    ['#home', '.hero-scene'],
    ['#disassembly', '.exploded-sticky'],
    ['#details', '.detail-sticky'],
    ['#filter-lab', '.filter-test-sticky'],
    ['#screen', '.screen-sticky']
  ].map(([section, scene]) => ({
    section: document.querySelector(section),
    scene: document.querySelector(scene)
  }));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = [];

  function clearScene({scene}) {
    scene.classList.remove('chapter-blend', 'chapter-blend-in');
    scene.style.removeProperty('--chapter-opacity');
  }

  function updateChapterBlend() {
    const viewport = document.documentElement.clientHeight;
    const chapters = [...tourChapters];
    if (activePrintGallery?.isConnected) {
      chapters.push({section: activePrintGallery, scene: activePrintGallery.querySelector('.polaroid-gallery-sticky')});
    }
    if (finalPolaroidPage?.isConnected && finalPolaroidPage.classList.contains('open')) {
      chapters.push({section: finalPolaroidPage, scene: finalPolaroidPage.querySelector('.final-polaroid-stage')});
    }
    let next = [];
    let progress = 0;
    if (!reducedMotion.matches) {
      const index = chapters.findIndex(({section}, i) => {
        if (!i) return false;
        const top = section.getBoundingClientRect().top;
        return top > 0 && top < viewport;
      });
      if (index > 0) {
        next = [chapters[index - 1], chapters[index]];
        progress = 1 - next[1].section.getBoundingClientRect().top / viewport;
        progress = progress * progress * (3 - 2 * progress);
      }
    }

    active.filter(chapter => !next.some(entry => entry.scene === chapter.scene)).forEach(clearScene);
    next.forEach(({scene}, index) => {
      scene.classList.add('chapter-blend');
      scene.classList.toggle('chapter-blend-in', index === 1);
      // The incoming opaque scene fades over the outgoing one without dimming the whole frame.
      scene.style.setProperty('--chapter-opacity', index ? progress : 1);
    });
    active = next;
  }

  window.addEventListener('scroll', updateChapterBlend, {passive: true});
  window.addEventListener('resize', updateChapterBlend);
  window.addEventListener('pageshow', updateChapterBlend);
  reducedMotion.addEventListener('change', updateChapterBlend);
  updateChapterBlend();
})();

const siteHeader = document.querySelector('.site-header');
const touchNavigation = matchMedia('(hover: none)');

siteHeader.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) {
    if (touchNavigation.matches) siteHeader.classList.toggle('is-revealed');
    return;
  }
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;
  event.preventDefault();

  activeFrameStudio?.classList.remove('open');
  activeMarkerStudio?.classList.remove('open');
  siteHeader.classList.remove('is-revealed');
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  section.setAttribute('tabindex', '-1');
  section.focus({preventScroll: true});
  section.scrollIntoView({block: 'start', behavior: 'instant'});
});

document.addEventListener('pointerdown', event => {
  if (!siteHeader.contains(event.target)) siteHeader.classList.remove('is-revealed');
});
