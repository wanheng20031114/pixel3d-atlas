'use strict';

// All three entries share one set of assets. Keep paths stable as the URL changes.
const rootURL = new URL('./', document.currentScript.src);
// Resolve icon paths once, before a language switch changes the document URL.
for(const link of document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]')){
  link.href=new URL(link.getAttribute('href'),document.baseURI).href;
}
const assetURL = name => new URL('assets/' + name, rootURL).href;
const editions = {zh:zhCopy, en:enCopy, ja:jaCopy};
const preferenceKey = 'pixel3d-atlas.language';
const localFile = location.protocol === 'file:';
const validLanguage = value => Object.hasOwn(editions, value);
const languagePath = key => key === 'zh' ? './' : key + '/';
const sceneKeys = ['dusk','night','rain','sun'];

function routeLanguage(usePreference){
  const requested = new URL(location.href).searchParams.get('lang');
  if(validLanguage(requested)) return requested;
  const directory = location.pathname.slice(rootURL.pathname.length).split('/')[0];
  if(validLanguage(directory)) return directory;
  if(usePreference){
    try {
      const saved=localStorage.getItem(preferenceKey);
      if(validLanguage(saved)) return saved;
    } catch { /* Storage may be disabled. Explicit language URLs still work. */ }
  }
  return 'zh';
}
let language = routeLanguage(true);
let copy = editions[language];
function t(key,values){
  const result=copy.ui[key];
  return values ? result.replace(/\{(\w+)\}/g,(_,name)=>values[name]) : result;
}
const langControl=document.querySelector('#language');
const langButton=document.querySelector('#globe');
const langMenu=document.querySelector('#languages');
const langLinks=Array.from(langMenu.querySelectorAll('a'));
const langDock=langControl.parentElement;
let hoverTimer, hideTimer;

function siteURL(key){
  const url=new URL(languagePath(key),rootURL);
  if(localFile) url.pathname+='index.html';
  url.search=location.search;
  url.searchParams.delete('lang');
  url.hash=location.hash;
  return url;
}
function updateAddresses(){
  for(const link of langLinks){
    const url=siteURL(link.dataset.lang);
    // Make a copied Chinese link unambiguous for readers who saved a different language.
    if(link.dataset.lang==='zh') url.searchParams.set('lang','zh');
    link.href=url.href;
    if(link.dataset.lang===language) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
}
function translatePage(){
  document.documentElement.lang=copy.tag;
  document.title=t('brand')+' · '+t('heading');
  document.querySelector('noscript').textContent=t('noScript');
  const canonical=document.querySelector('link[rel="canonical"]');
  canonical.href=document.querySelector('link[hreflang="'+copy.tag+'"]').href;
  document.querySelector('meta[property="og:url"]').content=canonical.href;
  document.querySelector('meta[property="og:locale"]').content=copy.locale;
  document.querySelector('meta[property="og:title"]').content=document.title;
  for(const el of document.querySelectorAll('meta[name="description"],meta[property="og:description"]')) el.content=t('description');
  for(const el of document.querySelectorAll('[data-t]')) el.textContent=t(el.dataset.t);
  for(const el of document.querySelectorAll('[data-a]')) el.setAttribute('aria-label',t(el.dataset.a));
  for(const el of document.querySelectorAll('[data-tip]')){
    el.title=t(el.dataset.tip);
    el.setAttribute('aria-label',el.title);
  }
  updateAddresses();
  translatePanorama();
  for(const section of sections) section.translate();
  if(directory.open) showList();
  else document.querySelector('#list').replaceChildren();
  if(notes.open) renderNote(noteKey);
  else {
    notes.querySelector('h2').textContent='';
    notes.querySelector('.content').replaceChildren();
  }
  cinema.querySelector('h2').textContent=cinema.open ? cinemaTitle() : '';
}

// Keep the visible comparison in place even when the translated labels wrap.
function switchLanguage(key,remember){
  if(!validLanguage(key)) return;
  const pivot=innerHeight*.36;
  const candidates=Array.from(document.querySelectorAll('main .chapter,main .pictures,main aside,main .toolbar'));
  const anchor=scrollY>100 && candidates.filter(el=>el.getBoundingClientRect().top<=pivot).pop();
  const top=anchor && anchor.getBoundingClientRect().top;
  language=key;
  copy=editions[key];
  if(remember){
    try {localStorage.setItem(preferenceKey,key)} catch { /* Optional preference. */ }
  }
  const target=siteURL(key);
  if(!remember && key==='zh' && new URL(location.href).searchParams.get('lang')==='zh') target.searchParams.set('lang','zh');
  if(!localFile && target.href!==location.href) history.replaceState(history.state,'',target);
  translatePage();
  if(anchor) window.scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
  observeView();
}
function setLanguages(open,focus=false){
  clearTimeout(hoverTimer);
  clearTimeout(hideTimer);
  langMenu.hidden=!open;
  langButton.setAttribute('aria-expanded',String(open));
  if(open) updateAddresses();
  if(focus) (open?langMenu.querySelector('[aria-current]'):langButton).focus({preventScroll:true});
}
function openDialog(dialog){
  setLanguages(false);
  dialog.querySelector('.close').before(langControl);
  dialog.showModal();
}
function restoreLanguageControl(dialog){
  if(dialog.contains(langControl)){
    setLanguages(false);
    langDock.append(langControl);
  }
}
function initLanguages(){
  let openedByHover=false;
  langControl.addEventListener('pointerenter',e=>{
    clearTimeout(hideTimer);
    if(e.pointerType==='mouse' && langMenu.hidden && matchMedia('(hover:hover)').matches){
      hoverTimer=setTimeout(()=>{openedByHover=true;setLanguages(true)},150);
    }
  });
  langControl.addEventListener('pointerleave',()=>{
    clearTimeout(hoverTimer);
    if(openedByHover && !langMenu.contains(document.activeElement)){
      hideTimer=setTimeout(()=>setLanguages(false),230);
    }
  });
  langButton.onclick=e=>{
    const open=langMenu.hidden || openedByHover;
    openedByHover=false;
    setLanguages(open,open && e.detail===0);
  };
  for(const link of langLinks) link.onclick=e=>{
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openedByHover=false;
    setLanguages(false,true);
    switchLanguage(link.dataset.lang,true);
  };
  document.addEventListener('pointerdown',e=>{
    if(!langControl.contains(e.target)) setLanguages(false);
  });
  document.addEventListener('focusin',e=>{
    if(!langControl.contains(e.target)) setLanguages(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !langMenu.hidden){
      e.preventDefault();
      e.stopPropagation();
      openedByHover=false;
      setLanguages(false,true);
    }
  },true);
  langControl.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key)) return;
    e.preventDefault();
    openedByHover=false;
    setLanguages(true);
    const n=langLinks.indexOf(document.activeElement);
    const last=langLinks.length-1;
    const next=e.key==='Home'?0:e.key==='End'?last:e.key==='ArrowDown'?(n+1)%langLinks.length:n<=0?last:n-1;
    langLinks[next].focus({preventScroll:true});
  });
  window.addEventListener('popstate',()=>{
    if(!localFile && routeLanguage(false)!==language) switchLanguage(routeLanguage(false),false);
  });
  window.addEventListener('hashchange',updateAddresses);
  switchLanguage(language,false);
}
