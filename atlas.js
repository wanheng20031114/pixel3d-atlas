'use strict';
const $ = (sel,root=document)=>root.querySelector(sel);
const $$ = (sel,root=document)=>Array.from(root.querySelectorAll(sel));
const icon = name=>'<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>';
const two = n=>String(n).padStart(2,'0');
const limit = (x,a,b)=>Math.min(b,Math.max(x,a));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide=$('#wide'), pano=$('#panorama'), movie=$('#video'), film=$('.coverfilm');
const directory=$('#directory'), notes=$('#notes'), cinema=$('#cinema');
const isNarrow=matchMedia('(max-width:600px)');
const buttons=(name,key,cls='')=>'<button class="square '+cls+'" data-tip="'+key+'">'+icon(name)+'</button>';
function playerIcon(btn,on,subject){
  const key=(on?'pause':'play')+subject;
  const label=t(key);
  btn.dataset.tip=key;
  btn.innerHTML=icon(on?'pause':'play');
  btn.setAttribute('aria-label',label);
  btn.title=label;
};
function bar(input){
  input.style.setProperty('--p',(100*input.valueAsNumber/+input.max)+'%');
}
function cut(box,input){
  box.style.setProperty('--cut',input.value+'%');
  input.setAttribute('aria-valuetext',t('leftPercent',{n:Math.round(input.valueAsNumber)}));
}
function loadImage(path) {
  const img=new Image();
  img.src=path;
  return img.decode().then(()=>img);
}
function viewed(el,threshold=0){
  const bounds=el.getBoundingClientRect();
  return bounds.bottom>threshold && bounds.top<innerHeight-threshold;
}

// The full-width shot uses one clock for four camera passes. Canvas crops
// avoid decoding four independent movies. The still also works without H.264.
let poster, heroVisible=false, heroRun=!reduced, unavailable=false;
let framesQueued=false;
const seek=$('#seek'), divider=$('#sunCut');
const selects=[0,1].map((n)=>{
  const label=document.createElement('label');
  label.innerHTML=icon(weatherIcons[n])+'<select data-a="'+(n?'right':'left')+'">'+sceneKeys.map((key,j)=>'<option value="'+j+'" data-t="'+key+'"></option>').join('')+'</select>'+icon('down');
  if(n) $('.choice').insertAdjacentHTML('beforeend',buttons('swap','swap','swap'));
  $('.choice').append(label);
  const pick=$('select',label);
  pick.value=n;
  pick.onchange=()=>choose(n,Number(pick.value));
  return pick;
});
let sides=[0,1];
function describePanorama(){
  wide.setAttribute('aria-label',t('sceneDescription',{left:t(sceneKeys[sides[0]]),right:t(sceneKeys[sides[1]])}));
}
function translatePanorama(){
  describePanorama();
  cut(pano,divider);
  playerIcon($('#coverPlay'),heroRun,'Scene');
  seek.setAttribute('aria-valuetext',t('timeValue',{n:Math.floor(seek.valueAsNumber/24)}));
}
function choose(n,id,flip=false){
  if(flip || id===sides[1-n]) sides.reverse();
  else sides[n]=id;
  selects.forEach((pick,i)=>{
    pick.value=sides[i];
    $('use',pick.parentNode).setAttribute('href','#'+weatherIcons[sides[i]]);
  });
  describePanorama();
  if(+divider.value<3 || +divider.value>97) divider.value=57;
  drawPanorama();
}
$('.swap').onclick=()=>choose(0,0,true);
function drawPanorama(){
  cut(pano,divider);
  const src=movie.readyState>=2?movie:poster;
  if(!src || !pano.clientWidth) return;
  const aspect=pano.clientWidth/pano.clientHeight;
  const w=Math.min(1280,Math.round(720*aspect)), h=Math.min(720,Math.round(1280/aspect));
  if(wide.width!==w || wide.height!==h){wide.width=w;wide.height=h}
  const paint=wide.getContext('2d',{alpha:false});
  const split=Math.round(w*divider.valueAsNumber/100);
  sides.forEach((which,i)=>{
    const left=i?split:0, width=i?w-split:split;
    if(!width) return;
    const x=(which%2)*1280+Math.round((1280-w)*.48)+left;
    const y=Math.floor(which/2)*720+Math.round((720-h)*.44);
    paint.drawImage(src,x,y,width,h,left,0,width,h);
  });
  if(!movie.seeking){
    const f=limit(Math.floor((movie.currentTime||0)*24+.01),0,191);
    seek.value=f;
    seek.setAttribute('aria-valuetext',t('timeValue',{n:Math.floor(f/24)}));
    $('#second').textContent='00:'+two(Math.floor(f/24));
    bar(seek);
  }
}
function videoFrame(){
  framesQueued=false;
  drawPanorama();
  if(!movie.paused) requestVideo();
}
function requestVideo(){
  if(framesQueued) return;
  framesQueued=true;
  if(movie.requestVideoFrameCallback) movie.requestVideoFrameCallback(videoFrame);
  else requestAnimationFrame(videoFrame);
}
function active(el){
  return !document.hidden && !notes.open && !directory.open && (!cinema.open || cinema.contains(el));
}
function movieState(){
  if(unavailable) return;
  const go=heroRun && heroVisible && active(film);
  if(go && movie.paused) movie.play().catch(err=>{
    if(err.name!=='AbortError'){heroRun=false;playerIcon($('#coverPlay'),false,'Scene')}
  });
  if(!go) movie.pause();
  playerIcon($('#coverPlay'),heroRun,'Scene');
}
function stillOnly(){
  unavailable=true;
  film.classList.add('still');
  $('.panotip').dataset.t='still';
  $('.panotip').textContent=t('still');
  drawPanorama();
}
movie.onloadeddata=drawPanorama;
movie.onseeked=drawPanorama;
movie.onplay=requestVideo;
movie.onpause=drawPanorama;
movie.onerror=stillOnly;
movie.muted=true;
movie.src=assetURL('scene.mp4');
loadImage(assetURL('scene.webp')).then(img=>{poster=img;drawPanorama()});
new ResizeObserver(drawPanorama).observe(pano);
new IntersectionObserver(([e])=>{heroVisible=e.isIntersecting;movieState()}).observe(pano);
divider.oninput=drawPanorama;
$('#coverPlay').onclick=()=>{heroRun=!heroRun;movieState()};
seek.oninput=()=>{
  heroRun=false;movieState();bar(seek);
  movie.currentTime=seek.valueAsNumber/24+.002;
  $('#second').textContent='00:'+two(Math.floor(seek.valueAsNumber/24));
};

// The source and its enlarged view are the same DOM node. This preserves the
// frame, region, speed, focus and split when opening or leaving the lightbox.
let anchor, large, trigger;
function cinemaTitle(){
  if(large===film) return t('panorama');
  return copy.items[sections.find(section=>section.fig===large).p.key].tab;
}
function enlarge(el,button){
  if(cinema.open){cinema.close();return}
  trigger=button;large=el;
  anchor=document.createComment('viewer');
  el.before(anchor);
  $('#cinema h2').textContent=cinemaTitle();
  cinema.append(el);
  openDialog(cinema);
  document.documentElement.classList.add('theatre');
  refresh();
}
$('#coverZoom').onclick=function(){enlarge(film,this)};
cinema.onclose=()=>{
  anchor.replaceWith(large);
  document.documentElement.classList.remove('theatre');
  trigger.focus({preventScroll:true});
  refresh();
};
for(const d of [cinema,directory,notes]){
  $('.close',d).onclick=()=>d.close();
  d.addEventListener('close',()=>{restoreLanguageControl(d);refresh()});
}
let noteKey;
function renderNote(key){
  const meta=copy.items[key];
  $('h2',notes).textContent=meta.title;
  const body=$('.content',notes);
  body.replaceChildren();
  for(const [heading,paragraph] of [['look',meta.detail],['conditions',meta.how]]){
    const h=document.createElement('h3'), p=document.createElement('p');
    h.textContent=t(heading);
    p.textContent=paragraph;
    body.append(h,p);
  }
}
function note(p){
  noteKey=p.key;
  renderNote(noteKey);
  openDialog(notes);
  notes.scrollTop=0;
  refresh();
}

const figureControls='<div class="modes" role="group" data-a="mode">'+
  ['both','slider','diff'].map(id=>'<button data-mode="'+id+'" data-tip="'+id+'Label">'+icon(id)+'<span data-t="'+id+'"></span></button>').join('')+'</div>'+
  '<div class="gain"><span></span><label><input type="checkbox" checked><span data-t="base"></span></label></div>'+buttons('zoom','magnify','magnify')+buttons('expand','enlarge','enlarge');
const playback=buttons('play','playClip','run')+buttons('prev','prevFrame','back')+
  '<input type="range" min="0" max="47" step="1" value="0" data-a="frameSelect" class="track">'+
  buttons('next','nextFrame','step')+'<output class="mono"></output><select data-a="speed">'+
  [0.25,0.5,1,1.5,2].map(n=>'<option value="'+n+'">'+n+'×</option>').join('')+'</select>';
const sections=[];
class Chapter {
  constructor(c){
    const name=t('chapter'+(c+1));
    this.c=c;
    this.items=plates.filter(p=>p.c===c);
    this.active=false;
    this.running=!reduced;
    this.motion=!reduced;
    this.mode=isNarrow.matches?'slider':'both';
    this.diagramTime=0;
    const node=this.node=document.createElement('section');
    node.className='chapter';
    node.id='part'+(c+1);
    node.setAttribute('aria-label',name);
    node.innerHTML='<div class="ch-title"><span class="number">'+two(c+1)+'</span><h2>'+name+'</h2><div class="grow"></div>'+
      '<div class="paging">'+buttons('left','prevItem','prev-item')+'<span class="mono"></span>'+buttons('right','nextItem','next-item')+'</div></div>'+
      '<div class="topics" role="group">'+this.items.map(()=>'<button></button>').join('')+'</div>'+
      '<div class="spread"><div class="mount"><figure class="compare">'+
        '<div class="key"><span><b>A</b><strong></strong></span><span><b>B</b><strong></strong></span></div>'+
        '<div class="pictures"><canvas class="a" role="img"></canvas><canvas class="b" role="img"></canvas>'+
          '<div class="handle"><span>'+icon('grip')+'</span></div><input class="wipe" type="range" min="0" max="100" step=".1" value="50" data-a="dragPlate">'+
          '<div class="busy" role="status" data-t="loading" hidden></div></div>'+
        '<div class="transport">'+playback+'</div><div class="toolbar">'+figureControls+'</div></figure></div>'+
      '<aside><h3 aria-live="polite"></h3><p></p><div class="schema"><div class="scheme-head"><span data-t="diagram"></span>'+buttons('pause','pauseDiagram','diagramToggle')+'</div>'+
      '<canvas class="diagram" width="640" height="266" aria-hidden="true"></canvas><div class="terms"></div></div>'+
      '<button class="details">'+icon('info')+'<span data-t="notes"></span></button></aside></div>';
    $('#chapters').append(node);
    this.find=sel=>$(sel,node);
    const q=this.find;
    const link=document.createElement('a');
    link.href='#'+node.id;
    link.dataset.t='nav'+(c+1);
    this.link=link;
    $('#chapterLinks').append(link);
    this.fig=q('.compare');
    this.board=q('.pictures');
    this.tabs=$$('.topics button',node);
    this.canvasA=q('.a');this.canvasB=q('.b');this.diagram=q('.diagram');
    this.split=q('.wipe');this.timeline=q('.track');
    this.runBtn=q('.run');
    this.speed=q('.transport select');
    this.modeBtns=$$('[data-mode]',node);
    this.backing=q('.gain input');
    this.backing.onchange=()=>this.paint();
    this.fig.classList.add('with-base');
    this.info=q('aside');
    this.tabs.forEach((b,i)=>b.onclick=()=>this.select(i,true));
    q('.prev-item').onclick=()=>this.select((this.p.i+this.items.length-1)%this.items.length,true);
    q('.next-item').onclick=()=>this.select((this.p.i+1)%this.items.length,true);
    this.modeBtns.forEach(btn=>btn.onclick=()=>{this.chosenMode=true;this.setMode(btn.dataset.mode)});
    isNarrow.addEventListener('change',()=>{if(!this.chosenMode) this.setMode(isNarrow.matches?'slider':'both')});
    q('.details').onclick=()=>note(this.p);
    this.split.oninput=()=>this.paint();
    this.timeline.oninput=()=>this.seek(+this.timeline.value);
    q('.step').onclick=()=>this.seek((this.frame+1)%48);
    q('.back').onclick=()=>this.seek((this.frame+47)%48);
    q('.magnify').onclick=()=>this.zoom(!this.magnified);
    q('.enlarge').onclick=e=>enlarge(this.fig,e.currentTarget);
    this.runBtn.onclick=()=>{
      this.running=!this.running;
      if(this.p.key==='box') this.motion=this.running;
      this.updateButtons();
      start();
    };
    q('.diagramToggle').onclick=()=>{
      this.motion=!this.motion;
      this.updateButtons();
      start();
    };
    for(const canvas of [this.canvasA,this.canvasB]){
      const aim=e=>{
        if(!this.magnified || this.mode==='slider') return;
        const rect=canvas.getBoundingClientRect();
        this.point=[100*(e.clientX-rect.x)/rect.width,100*(e.clientY-rect.y)/rect.height];
        this.paint();
      };
      canvas.onpointermove=e=>{if(e.pointerType==='mouse') aim(e)};
      canvas.onpointerdown=aim;
    }
    this.select(0);
    this.watch=new IntersectionObserver(([e])=>{
      this.active=e.isIntersecting;
      if(this.active){this.load();this.sketch();start()}
      else if(!cinema.contains(this.fig)) this.evict=setTimeout(()=>{
        if(!this.active && !cinema.contains(this.fig)) this.image=null;
      },5000);
    },{rootMargin:'100px 0px'});
    this.watch.observe(this.node);
  }
  updateButtons(){
    playerIcon(this.runBtn,this.running,'Clip');
    playerIcon(this.find('.diagramToggle'),this.motion,'Diagram');
  }
  translate(){
    const name=t('chapter'+(this.c+1));
    this.node.setAttribute('aria-label',name);
    this.find('h2').textContent=name;
    this.find('.topics').setAttribute('aria-label',t('topics',{name}));
    this.tabs.forEach((tab,i)=>tab.textContent=copy.items[this.items[i].key].tab);
    this.translatePlate();
    this.updateButtons();
    this.describeMode();
    this.describeFrame();
    cut(this.board,this.split);
  }
  translatePlate(){
    const item=copy.items[this.p.key];
    this.find('h3').textContent=item.title;
    this.find('aside p').textContent=item.note;
    this.find('.terms').replaceChildren(...[item.u,item.v].map(text=>{
      const el=document.createElement('span');
      el.textContent=text;
      return el;
    }));
    this.fig.querySelectorAll('.key strong').forEach((el,n)=>el.textContent=n?item.b:item.a);
    this.fig.querySelectorAll('.key b').forEach((el,n)=>el.dataset.position=' '+t(n?'bottom':'top'));
    this.fig.querySelector('.gain span').textContent=t('gain',{n:this.p.gain});
  }
  describeFrame(){
    this.timeline.setAttribute('aria-valuetext',t('frame',{n:this.frame+1}));
  }
  describeMode(){
    const item=copy.items[this.p.key];
    const alt=this.mode==='both' ? item.a : this.mode==='slider' ? t('compareAlt',item) : t('diffAlt',{name:item.tab});
    this.canvasA.setAttribute('aria-label',alt);
    this.canvasB.setAttribute('aria-label',item.b);
  }
  select(i,bookmark=false){
    const p=this.p=this.items[i];
    const q=this.find;
    this.image=null;
    this.frame=p.initial;this.fract=0;
    this.diagramTime=p.key==='box' ? p.initial/p.fps : .25;
    this.point=p.focus;
    this.split.value=50;
    this.speed.value=['raincover','rainpace','impact','exposure'].includes(p.key) ? .5 : 1;
    this.tabs.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
    q('.paging .mono').textContent=two(i+1)+' / '+two(this.items.length);
    this.translatePlate();
    this.fig.querySelector('.transport').hidden=!p.fps;
    this.fig.style.setProperty('--ratio',p.ratio);
    const busy=this.fig.querySelector('.busy');
    busy.dataset.t='loading';
    busy.textContent=t('loading');
    busy.hidden=false;
    this.zoom(false);
    this.setMode(this.mode);
    this.updateButtons();
    this.sketch();
    if(bookmark) history.replaceState(null,'','#'+p.key);
    if(this.active || bookmark) this.load();
    start();
  }
  async load(){
    clearTimeout(this.evict);
    const p=this.p;
    if(this.image || this.loading===p) return;
    this.loading=p;
    const busy=$('.busy',this.fig);
    try {
      const img=await loadImage(p.path);
      if(this.p!==p || (!this.active && !cinema.contains(this.fig) && !viewed(this.node))) return;
      this.image=img;
      this.w=img.naturalWidth/(p.fps?12:2);
      this.h=img.naturalHeight/(p.fps?8:1);
      this.fig.style.setProperty('--ratio',this.w/this.h);
      busy.hidden=true;
      this.paint();start();
    } catch(error){
      busy.dataset.t='loadFail';
      busy.textContent=t('loadFail');
      console.error(p.key,error);
    } finally {
      if(this.loading===p) this.loading=null;
    }
  }
  seek(n){
    this.running=false;this.frame=n;this.fract=0;
    if(this.p.key==='box') this.motion=false;
    this.updateButtons();this.paint();
    if(this.p.key==='box'){this.diagramTime=n/this.p.fps;this.sketch()}
  }
  zoom(on){
    this.magnified=on;
    this.point=this.p.focus;
    this.fig.classList.toggle('magnified',on);
    $('.magnify',this.fig).setAttribute('aria-pressed',on);
    this.paint();
  }
  setMode(mode){
    this.mode=mode;
    this.fig.dataset.layout=mode;
    this.modeBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
    this.describeMode();
    this.canvasA.style.filter=mode==='diff'?'brightness('+this.p.gain+')':'';
    this.paint();
  }
  paint(){
    cut(this.board,this.split);
    this.timeline.value=this.frame;
    bar(this.timeline);
    this.describeFrame();
    $('output',this.fig).textContent=two(this.frame+1)+' / 48';
    if(!this.image) return;
    const {w,h,frame:f,image}=this;
    const r=this.magnified ? .44 : 1;
    const cw=Math.round(w*r),ch=Math.round(h*r);
    const x=(f%6)*w*2+limit(Math.round(w*this.point[0]/100-cw/2),0,w-cw);
    const y=Math.floor(f/6)*h+limit(Math.round(h*this.point[1]/100-ch/2),0,h-ch);
    const layer=(canvas,side,combine=false)=>{
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
      const ctx=canvas.getContext('2d',{alpha:false});
      ctx.imageSmoothingEnabled=false;
      ctx.save();
      if(combine && this.mode==='slider'){
        const start=Math.round(this.split.valueAsNumber*w/100);
        ctx.beginPath();ctx.rect(start,0,w-start,h);ctx.clip();
      }
      if(combine && this.mode==='diff') ctx.globalCompositeOperation='difference';
      ctx.drawImage(image,x+w*side,y,cw,ch,0,0,w,h);
      ctx.restore();
    };
    layer(this.canvasA,0);
    const base=this.mode==='diff' && this.backing.checked;
    this.fig.classList.toggle('with-base',base);
    this.canvasB.setAttribute('aria-hidden',this.mode!=='both');
    if(this.mode==='both' || base) layer(this.canvasB,1);
    if(this.mode!=='both') layer(this.canvasA,1,true);
  }
  sketch(){
    drawPrinciple(this.diagram,this.p.key,this.diagramTime);
  }
  tick(dt){
    let work=false;
    if(this.active && active(this.info) && this.motion && viewed(this.diagram)){
      if(this.p.key==='box' && this.running) this.diagramTime=this.frame/this.p.fps;
      else this.diagramTime+=dt;
      this.sketch();work=true;
    }
    if(this.running && this.image && this.p.fps && active(this.fig) && viewed(this.board)){
      this.fract+=dt*this.p.fps*Number(this.speed.value);
      const advance=Math.floor(this.fract);
      if(advance){this.frame=(this.frame+advance)%48;this.fract-=advance;this.paint()}
      work=true;
    }
    return work;
  }
}

let raf=0, previous=0;
function animate(now){
  raf=0;
  const dt=limit((now-previous)/1000,0,.12); previous=now;
  let again=false;
  for(const section of sections) if(section.tick(dt)) again=true;
  if(again) raf=requestAnimationFrame(animate);
}
function start(){
  if(!raf && !document.hidden){
    previous=performance.now();raf=requestAnimationFrame(animate);
  }
}
function refresh(){
  movieState();
  drawPanorama();
  for(const section of sections) if(cinema.contains(section.fig) || section.active) section.load();
  start();
}
for(let c=0;c<chapters.length;c++) sections.push(new Chapter(c));
function showList(){
  const list=$('#list');
  list.replaceChildren();
  for(const chapter of sections){
    const links=chapter.items.filter(p=>!$('#animatedOnly').checked || p.fps);
    if(!links.length) continue;
    const group=document.createElement('section');
    group.innerHTML='<h3><b>'+two(chapter.c+1)+'</b>'+t('chapter'+(chapter.c+1))+'</h3>';
    for(const item of links){
      const a=document.createElement('a');
      a.href='#'+item.key;
      a.textContent=copy.items[item.key].tab;
      if(item.fps) a.insertAdjacentHTML('beforeend','<span role="img" aria-label="'+t('animation')+'">'+icon('play')+'</span>');
      a.onclick=e=>{
        e.preventDefault();
        directory.close();
        history.pushState(null,'',a.getAttribute('href'));
        go(true);
      };
      group.append(a);
    }
    list.append(group);
  }
}
$('#animatedOnly').onchange=showList;
$('#catalog').onclick=()=>{showList();openDialog(directory);directory.scrollTop=0;refresh()};
function go(focus=false){
  const item=plates.find(p=>'#'+p.key===location.hash);
  if(!item) return;
  const ch=sections[item.c];
  ch.select(item.i);
  ch.load();
  ch.node.scrollIntoView({block:'start',behavior:'instant'});
  if(focus) ch.tabs[item.i].focus({preventScroll:true});
}
function observeView(){
  const pos=Math.min(innerHeight*.42,420);
  for(const ch of sections){
    const r=ch.node.getBoundingClientRect();
    if(r.top<=pos && r.bottom>pos) ch.link.setAttribute('aria-current','location');
    else ch.link.removeAttribute('aria-current');
  }
  start();
}
window.addEventListener('hashchange',()=>go());
window.addEventListener('scroll',observeView,{passive:true});
window.addEventListener('resize',observeView);
document.addEventListener('visibilitychange',refresh);
document.addEventListener('keydown',e=>{
  if(e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,select,button,a') || directory.open || notes.open) return;
  if(cinema.open && cinema.contains(film) && e.code==='Space'){
    e.preventDefault();$('#coverPlay').click();return;
  }
  const ch=sections.find(x=>cinema.open?cinema.contains(x.fig):x.link.hasAttribute('aria-current'));
  if(ch && ch.p.fps){
    if(e.code==='Space'){e.preventDefault();ch.runBtn.click()}
    if(e.key==='ArrowLeft' || e.key==='ArrowRight') ch.seek((ch.frame+(e.key==='ArrowLeft'?47:1))%48);
  }
});
initLanguages();
go();
observeView();
