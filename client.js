'use strict';
const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const lang=document.documentElement.dataset.language;
if(location.pathname==='/esacoustic-showcase/'||location.pathname==='/index.html'){
 const preferred=document.cookie.match(/(?:^|;\s*)es_lang=(en|ar|de|fr|es|zh)(?:;|$)/)?.[1];
 const auto=navigator.language.toLowerCase().split('-')[0];
 const selected=preferred||(['de','fr','es','ar','zh'].includes(auto)?auto:'en');
 if(selected!=='en')location.replace('/esacoustic-showcase/'+selected+'/'+location.search+location.hash);
}
const toggle=one('.toggle'),nav=one('#nav'),language=one('.language');
function menu(open){
  toggle.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
  if(open) language.open=false;
}
toggle.addEventListener('click',()=>menu(!nav.classList.contains('open')));
language.addEventListener('toggle',()=>{if(language.open)menu(false)});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){
  if(language.open)language.querySelector('summary').focus();
  if(nav.classList.contains('open'))toggle.focus();
  language.open=false;menu(false);
 }
});
document.addEventListener('click',event=>{
 if(!language.contains(event.target))language.open=false;
 if(!toggle.contains(event.target))menu(false);
});
for(const a of all('.language a')){
 a.addEventListener('click',()=>{
  const l=a.dataset.language;
  document.cookie='es_lang='+l+'; Path=/esacoustic-showcase/; Max-Age='+(l==='auto'?0:31536000)+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
 });
}
const track=one('.track');
if(track){
 const slides=all('.slide'),label=one('.current'),num=one('.reelno');
 for(const slide of slides.slice(0,3)){
  const copy=slide.cloneNode(true);copy.setAttribute('aria-hidden','true');copy.tabIndex=-1;copy.classList.add('loop');copy.querySelector('img').loading='lazy';track.append(copy);
 }
 const step=()=>slides[1].offsetLeft-slides[0].offsetLeft;
 const index=()=>Math.round(track.scrollLeft/step());
 let raf;
 const update=()=>{
  const i=Math.min(slides.length-1,Math.max(0,index()));
  num.textContent=String(i+1).padStart(2,'0');
  label.textContent=slides[i].dataset.room;
  label.href=slides[i].href;
 };
 track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(update)},{passive:true});
 for(const button of all('.arrows button')){
  button.addEventListener('click',()=>{
   const last=slides.length-1;
   const desired=index()+Number(button.dataset.dir);
   track.scrollTo({left:(desired<0?last:desired>last?0:desired)*step()});
  });
 }
 window.addEventListener('resize',update);
 update();
}
if(one('.filters')){
 one('.filters').hidden=false;
 for(const btn of all('.filters button'))btn.addEventListener('click',()=>{
  const value=btn.dataset.filter;
  for(const other of all('.filters button'))other.setAttribute('aria-pressed',String(other===btn));
  for(const a of all('[data-group]'))a.hidden=value!=='0'&&a.dataset.group!==value;
 });
}
if(one('.find')){
 one('.find').hidden=false;
 const search=one('.find input');
 function find(){
  const term=search.value.trim().toLowerCase();
  let count=0;
  for(const block of all('.faq-group')){
   let hits=0;
   for(const row of block.querySelectorAll('details')){
    row.hidden=!row.textContent.toLowerCase().includes(term);
    if(!row.hidden)hits++;
   }
   block.hidden=!hits;count+=hits;
  }
  one('.empty').hidden=!!count;one('.find output').value=count;
 }
 search.addEventListener('input',find);find();
}
const form=one('#brief');
if(form){
 const params=new URLSearchParams(location.search);
 for(const field of ['space','material']){
  const el=form.elements.namedItem(field);
  if([...el.options].some(o=>o.value===params.get(field)))el.value=params.get(field);
 }
 const update=()=>{
  const values=[form.dataset.intro+' '+form.dataset.subject];
  for(const el of form.querySelectorAll('input,select,textarea')){
   if(!el.value.trim())continue;
   const value=el.tagName==='SELECT'?el.selectedOptions[0].text:el.value.trim();
   values.push(el.parentNode.firstChild.textContent+' — '+value);
  }
  const msg=encodeURIComponent(values.join('\n'));
  one('[data-wa=brief]').href='https://wa.me/8618824685469?text='+msg;
  one('#email').href='mailto:info@esacoustic.com?subject='+encodeURIComponent(form.dataset.subject)+'&body='+msg;
 };
 form.addEventListener('submit',e=>e.preventDefault());
 form.addEventListener('input',update);form.addEventListener('change',update);update();
}
