(()=>{
"use strict";
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
const nav=all('nav a'),tasks=all('.task'),drawer=$('aside'),menu=$('#menu'),theme=$('#theme');
const narrow=matchMedia('(max-width:900px)');
function dark(on){
 document.documentElement.classList.toggle('dark',on);
 theme.setAttribute('aria-pressed',String(on));
 theme.title=on?'Use light mode':'Use dark mode';
}
try{dark(localStorage.getItem('compsec.h03.theme')==='dark')}catch{}
theme.onclick=()=>{
 const on=!document.documentElement.classList.contains('dark');
 dark(on);
 try{localStorage.setItem('compsec.h03.theme',on?'dark':'light')}catch{}
};
function toggleMenu(open,focus=true){
 menu.setAttribute('aria-expanded',String(open));
 document.body.classList.toggle('menu-open',open);
 $('#shade').hidden=!open;
 $('main').inert=open;
 $('.mobile').inert=open;
 if(open)drawer.querySelector('a').focus();
 else if(focus)menu.focus({preventScroll:true});
}
menu.onclick=()=>toggleMenu(true);
$('#shade').onclick=()=>toggleMenu(false);
narrow.addEventListener('change',()=>toggleMenu(false,false));
document.addEventListener('keydown',e=>{
 if($('#shade').hidden)return;
 if(e.key==='Escape')toggleMenu(false);
 if(e.key==='Tab'){
  const links=Array.from(drawer.querySelectorAll('a,button'));
  if(e.shiftKey&&document.activeElement===links[0]){e.preventDefault();links.at(-1).focus()}
  else if(!e.shiftKey&&document.activeElement===links.at(-1)){e.preventDefault();links[0].focus()}
 }
});
function jump(hash,focus){
 const el=document.getElementById(hash.slice(1));
 if(!el)return;
 if(!$('#shade').hidden)toggleMenu(false,false);
 for(let n=el;n;n=n.parentElement)if(n.matches('details'))n.open=true;
 if(focus){const target=el.matches('details')?el.querySelector('summary'):el;target.tabIndex=el.matches('details')?0:-1;target.focus({preventScroll:true})}
 el.scrollIntoView({block:'start'});
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 jump(a.hash,true);
});
window.addEventListener('hashchange',()=>jump(location.hash,false));
if(location.hash)jump(location.hash,false);
function mark(){
 let active=nav[0];
 for(const a of nav)if($(a.hash).getBoundingClientRect().top<Math.max(135,innerHeight*.24))active=a;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)active=nav.at(-1);
 if(active.hasAttribute('aria-current'))return;
 nav.forEach(a=>a.removeAttribute('aria-current'));active.setAttribute('aria-current','location');
 if(!narrow.matches){
  const rect=active.getBoundingClientRect();
  if(rect.top<0||rect.bottom>innerHeight)drawer.scrollTop+=rect.top-innerHeight/2;
 }
}
window.addEventListener('scroll',mark,{passive:true});
window.addEventListener('resize',mark);
new ResizeObserver(mark).observe($('main'));mark();
const update=()=>$('#expand').textContent=tasks.every(d=>d.open)?'Collapse all':'Expand all';
tasks.forEach(d=>d.addEventListener('toggle',update));
$('#expand').onclick=()=>{
 const state=!tasks.every(d=>d.open);
 tasks.forEach(d=>d.open=state);
 update();
};
for(const b of all('.copybtn')){
 const block=b.closest('.cmd'),label=b.querySelector('span'),code=block.querySelector('code');
 label.setAttribute('aria-live','polite');
 b.onclick=async()=>{
  try{await navigator.clipboard.writeText(code.textContent);label.textContent='Copied'}
  catch{
   const sel=getSelection(),range=document.createRange();range.selectNodeContents(code);
   sel.removeAllRanges();sel.addRange(range);
   let copied=false;
   try{copied=document.execCommand('copy')}catch{}
   label.textContent=copied?'Copied':'Selected';
  }
  clearTimeout(b.restore);b.restore=setTimeout(()=>label.textContent='Copy',1800);
 };
}
const compare=()=>{
 const pair=['A','B'].map(k=>{
  const el=$('#label-'+k);
  return {level:Number(el.querySelector('select').value),cats:Array.from(el.querySelectorAll('input:checked'),x=>x.value)};
 });
 function reason(a,b){
  const need=b.cats.filter(c=>!a.cats.includes(c)),reasons=[];
  if(a.level<b.level)reasons.push('has a lower level');
  if(need.length)reasons.push('lacks '+need.join(', '));
  return reasons.join(' and ');
 }
 const a=reason(pair[0],pair[1]),b=reason(pair[1],pair[0]);
 let title,text;
 if(a&&b){title='The labels are incomparable.';text='A '+a+'. B '+b+'.'}
 else if(a||b){title=a?'B dominates A.':'A dominates B.';text=(a?'A ':'B ')+(a||b)+'.'}
 else{title='The labels are equal.';text='Both have the same level and compartments.'}
 const strong=document.createElement('strong');strong.textContent=title;
 $('#relation').replaceChildren(strong,document.createTextNode(text));
};
$('form').onchange=compare;$('form').onreset=()=>requestAnimationFrame(compare);compare();
let closed=[],isDark=false;
window.addEventListener('beforeprint',()=>{closed=all('details:not([open])');closed.forEach(d=>d.open=true);isDark=document.documentElement.classList.contains('dark');dark(false)});
window.addEventListener('afterprint',()=>{closed.forEach(d=>d.open=false);dark(isDark)});
})();