import {registry} from './vendor/tipcore-0.4.0/registry/products.generated.mjs';
import {registryForHost} from './vendor/tipcore-0.4.0/registry/preview-routing.mjs';
import {mountProductHeader} from './vendor/tipcore-0.4.0/components/product-menu/product-menu.mjs';

const menu=document.querySelector('.menu-toggle');
const nav=document.querySelector('#navigation');
const header=document.querySelector('.header');
// Measure the actual sticky header, including safe-area and wrapped branding.
function updateHeaderHeight(){header.style.setProperty('--website-header-height',header.getBoundingClientRect().height+'px')}
updateHeaderHeight();
if('ResizeObserver' in window)new ResizeObserver(updateHeaderHeight).observe(header);
window.addEventListener('resize',updateHeaderHeight);
const media=window.matchMedia('(max-width:1200px)');
function closeMenu(returnFocus=false){
 nav.classList.remove('open');menu.setAttribute('aria-expanded','false');
 if(returnFocus&&media.matches)menu.focus({preventScroll:true});
}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));if(open){shared.close();updateHeaderHeight();nav.scrollTop=0}});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){e.preventDefault();closeMenu(true)}});
media.addEventListener('change',()=>{closeMenu();shared.close()});

// Use TIPCore's exact shared renderer, without mounting a duplicate application
// identity in the master-brand marketing header. Page navigation remains separate.
const detached=document.createElement('div');
const projected=registryForHost(registry);
const shared=mountProductHeader(detached,{currentId:registry.brand.homeId,registryData:projected,homeHref:'./'});
const root=document.querySelector('#product-switcher');
const toggle=shared.header.querySelector('.tip-app-header__menu');
const panel=shared.header.querySelector('.tip-product-nav');
// The shared grid control remains unchanged; the marketing wrapper labels it on small screens.
const productLabel=document.createElement('span');productLabel.className='switcher-label';productLabel.textContent='Products';productLabel.setAttribute('aria-hidden','true');toggle.append(productLabel);
const clubhouse=document.createElement('a');
clubhouse.className='tip-product-nav__link tip-switcher-home';
clubhouse.href='https://gavinolearygh.github.io/TIPClubhouse/';
const labels=document.createElement('span');
labels.append(document.createTextNode('TIPClubhouse'));
const descriptor=document.createElement('small');descriptor.textContent='Your everyday golf home';labels.append(descriptor);
clubhouse.append(labels);const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');clubhouse.append(arrow);
panel.querySelector('.tip-product-nav__head').after(clubhouse);
root.append(toggle,panel);
toggle.addEventListener('click',()=>{if(toggle.getAttribute('aria-expanded')==='true')closeMenu()});
