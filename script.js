'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
document.body.classList.add('is-enhanced');
const menuButton=$('.menu-toggle'),menu=$('#mobile-menu');
function closeMenu(){menu.hidden=true;menuButton.setAttribute('aria-expanded','false');}
menuButton.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const enquiry=$('#enquiry-dialog');
$$('[data-enquire]').forEach(b=>b.addEventListener('click',()=>{closeMenu();enquiry.showModal();}));
$('.dialog-close').addEventListener('click',()=>enquiry.close());
const pillars=[
['Health','The foundation of a fulfilled life.'],['Wellness','A sense of balance, within.'],['Tribe','Shared values. Meaningful connections.'],['Purpose','Every day, lived with intention.'],['Flow','Life, in a natural rhythm.']
];
const tabs=$$('.pillar-tab'),backs=$$('.pillar-backdrops img');
let activePillar=0,manualPillarScroll=null;
function selectPillar(index){if(index===activePillar)return;activePillar=index;tabs.forEach((t,i)=>{t.classList.toggle('active',i===index);t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1;backs[i].classList.toggle('active',i===index);});$('#pillar-panel').setAttribute('aria-labelledby','pillar-tab-'+index);$('.pillar-counter').textContent=String(index+1).padStart(2,'0');$('#pillar-name').textContent=pillars[index][0];$('#pillar-title').innerHTML=pillars[index][1];$('.pillar-story').classList.remove('changing');requestAnimationFrame(()=>$('.pillar-story').classList.add('changing'));}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>{manualPillarScroll=scrollY;selectPillar(i);});t.addEventListener('keydown',e=>{let n=i;if(e.key==='ArrowRight')n=(i+1)%5;else if(e.key==='ArrowLeft')n=(i+4)%5;else if(e.key==='Home')n=0;else if(e.key==='End')n=4;else return;e.preventDefault();manualPillarScroll=scrollY;selectPillar(n);tabs[n].focus();});});
const preference=matchMedia('(prefers-reduced-motion: reduce)'),film=$('.hero-film');let motionOff=preference.matches;
let filmManuallyPaused=false;
film.muted=true;
film.defaultMuted=true;
film.addEventListener('playing',()=>film.classList.add('playing'));
film.addEventListener('error',()=>film.classList.remove('playing'));
function playFilm(){film.muted=true;film.play().catch(()=>{});}
new IntersectionObserver(entries=>{if(!entries[0].isIntersecting){film.pause();}else if(!filmManuallyPaused){playFilm();}},{threshold:.1}).observe($('.hero'));
playFilm();
function applyMotion(){document.body.classList.toggle('motion-off',motionOff);scheduleUpdate();}
preference.addEventListener('change',e=>{motionOff=e.matches;applyMotion();});
const reading=$('.reading-text');reading.innerHTML=reading.innerHTML.split(/<br\s*\/?>/i).map(line=>line.split(' ').map(word=>'<span class="reading-word">'+word+'</span>').join(' ')).join('<br>');
const words=$$('.reading-word'),chapters=$$('.chapter');let queued=false;
function update(){queued=false;const y=scrollY,h=innerHeight,desktop=innerWidth>700,max=document.documentElement.scrollHeight-h,progress=max>0?y/max:0,m=$('.manifesto').getBoundingClientRect(),p=$('.pillar-journey').getBoundingClientRect();let chapter=chapters[0].dataset.chapter;chapters.forEach(c=>{if(c.getBoundingClientRect().top<h*.48)chapter=c.dataset.chapter;});document.body.style.setProperty('--reading',progress);const readingProgress=Math.max(0,(h*.35-m.top)/Math.max(1,m.height-h*.7));words.forEach((w,i)=>w.classList.toggle('lit',motionOff||!desktop||i/words.length<readingProgress*1.65));if(manualPillarScroll!==null&&Math.abs(y-manualPillarScroll)>90)manualPillarScroll=null;if(desktop&&!motionOff&&manualPillarScroll===null&&p.top<=h*.1&&p.bottom>=h*.7){const amount=Math.max(0,Math.min(1,-p.top/(p.height-h)));selectPillar(Math.min(4,Math.floor(amount*5)));}}
function scheduleUpdate(){if(!queued){queued=true;requestAnimationFrame(update);}}
addEventListener('scroll',scheduleUpdate,{passive:true});addEventListener('resize',scheduleUpdate);applyMotion();

const contactBanner=document.querySelector('.contact-banner');
contactBanner.classList.add('reveal-ready');
const contactReveal=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){contactBanner.classList.add('revealed');contactReveal.disconnect();}},{threshold:.18});contactReveal.observe(contactBanner);

// Preview only: do not transmit subscriber data without a connected service.
// Homepage preview. The mobile menu provides the only Enquire entry on phones.
document.querySelectorAll('a:not(.skip):not(.footer-return):not([href^="#"])').forEach(link => {
  link.removeAttribute('href');
  link.removeAttribute('target');
  link.setAttribute('aria-disabled', 'true');
  link.style.cursor = 'pointer';
});
document.querySelectorAll('button:not([data-enquire], .dialog-close, .menu-toggle, .pillar-tab, #callback15 button)').forEach(button => {
  button.setAttribute('aria-disabled', 'true');
  button.tabIndex = -1;
});
function blockPreviewAction(event) {
  if (!event.target.closest('[aria-disabled="true"]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}
document.addEventListener('click', blockPreviewAction, true);
document.addEventListener('keydown', blockPreviewAction, true);
document.querySelector('.footer-subscribe').addEventListener('submit', event => event.preventDefault());
document.querySelector('.footer-subscribe').noValidate = true;
$('#callback15').addEventListener('submit',e=>{
 e.preventDefault();
 $('#callback15 small').textContent='Preview only. This request has not been sent.';
});
const feature=$('.feature15'),founder=$('.founder15'),photos=$$('.portraits img');
function ease15(v){
 const x=Math.max(0,Math.min(1,v));
 return x*x*(3-2*x);
}
function progress15(el){
 const r=el.getBoundingClientRect();
 return motionOff?1:-r.top/Math.max(1,r.height-el.firstElementChild.offsetHeight);
}
function refresh15(){
 const f=progress15(feature),p=progress15(founder);
 feature.style.setProperty('--inset',(1-ease15((f+.28)/.85))*32+'%');
 feature.style.setProperty('--show',ease15((f-.48)/.26));
 const reveal=ease15((p-.48)/.32);
 founder.style.setProperty('--show',reveal);
 $('.founder-intro').style.opacity=1-ease15((p-.39)/.17);
 photos.forEach((photo,i)=>{
  const t=ease15((p+.12-i*.045)/.17);
  const a=i*Math.PI/4-(1-t)*.55;
  photo.style.left=50+Math.cos(a)*(34+reveal*24)+'%';
  photo.style.top=50+Math.sin(a)*(35+reveal*24)+'%';
  photo.style.opacity=t*(1-reveal);
  photo.style.transform='translate(-50%,-50%) scale('+(0.55+t*.45)+')';
 });
}
addEventListener('scroll',refresh15,{passive:true});
addEventListener('resize',refresh15);
preference.addEventListener('change',refresh15);
refresh15();
