const menu=document.querySelector('.menu-toggle');
const nav=document.querySelector('#navigation');
const media=window.matchMedia('(max-width:900px)');
function closeMenu(returnFocus=false){
 nav.classList.remove('open');menu.setAttribute('aria-expanded','false');
 if(returnFocus&&media.matches)menu.focus();
}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){e.preventDefault();closeMenu(true)}});
media.addEventListener('change',()=>closeMenu());
