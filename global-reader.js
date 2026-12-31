(function(){
'use strict';
const data=window.MAGAZINE;
if(!data || !Array.isArray(data.pages) || !data.pages.length){document.getElementById('spreadTitle').textContent='Pages could not be loaded. Please use the PDF or articles.';return;}
const pages=data.pages,total=pages.length,by=id=>document.getElementById(id);
const stage=by('stage'),book=by('book'),toc=by('toc'),range=by('pageRange'),pos=by('position'),layout=by('layout');
const narrow=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
const Z=[100,125,150,175,200,250];let zi=0,preferSingle=false;
const clamp=n=>Math.min(total,Math.max(1,Number.isFinite(n)?Math.trunc(n):1));
const normalize=n=>Math.min(total,Math.max(1,n===1?1:n-n%2));
function parseHash(){let m=location.hash.match(/^#page=(\d+)$/);return m?clamp(Number(m[1])):1;}
let requested=parseHash(),current=1;
const single=()=>narrow.matches||preferSingle;
function active(n){return single()?clamp(n):normalize(clamp(n));}
function sheetPages(p){return single()||p===1||p===total?[p]:[p,p+1].filter(n=>n<=total);}
function titleFor(p){return pages[p-1]?.title||('Page '+p);}
function widthBook(){
 const two=sheetPages(current).length===2;
 const styles=getComputedStyle(stage),avail=stage.clientWidth-parseFloat(styles.paddingLeft)-parseFloat(styles.paddingRight)-2;
 const h=Math.max(360,window.innerHeight-330);
 // On a narrow phone fill its width; on desktop fit height and available spread.
 const base=narrow.matches?avail:Math.min(avail/(two?2:1),h*210/297);
 book.style.setProperty('--sheet-width',Math.max(130,Math.floor(base*Z[zi]/100))+'px');
 by('zoomLabel').textContent=Z[zi]+'%';
 by('zoomOut').disabled=zi===0;by('zoomIn').disabled=zi===Z.length-1;by('zoomReset').disabled=zi===0;
}
function updateControls(){
 const p=sheetPages(current),lastVisible=p.at(-1);
 by('first').disabled=current===1;by('prev').disabled=current===1;
 by('last').disabled=lastVisible>=total;by('next').disabled=lastVisible>=total;
 pos.textContent=p.length===2?p[0]+'–'+p[1]+' / '+total:current+' / '+total;
 by('spreadTitle').textContent=p.length===2?titleFor(p[0])+' · '+titleFor(p[1]):titleFor(p[0]);
 range.value=String(requested);toc.value=String(requested);
 layout.textContent=single()?'Two-page spread':'Single page';layout.setAttribute('aria-pressed',String(single()));
}
function preload(n){if(n<1||n>total)return;const img=new Image();img.src=pages[n-1].src;}
let renderSerial=0;
async function render(nextRequested,{direction='',writeHash=true}={}){
 const serial=++renderSerial,targetRequested=clamp(nextRequested),targetCurrent=active(targetRequested),shown=sheetPages(targetCurrent);
 book.setAttribute('aria-busy','true');
 const figures=shown.map((n,i)=>{
  const info=pages[n-1],el=document.createElement('figure'),im=document.createElement('img');
  el.className='sheet '+(shown.length===1?'single':i===0?'left':'right');
  el.dataset.page=String(n);im.src=info.src;im.alt=n+' · '+info.title;im.width=info.width;im.height=info.height;im.decoding='async';
  el.append(im);return {el,im};
 });
 // Keep previous spread visible until the replacement images decode. Avoid white flashes.
 const statuses=await Promise.all(figures.map(({im})=>im.decode().then(()=>true).catch(()=>Boolean(im.complete&&im.naturalWidth))));
 if(serial!==renderSerial)return;
 if(statuses.some(x=>!x)){book.setAttribute('aria-busy','false');by('spreadTitle').textContent='Page failed to load. Choose again or open the PDF.';return;}
 requested=targetRequested;current=targetCurrent;
 book.className='book'+(shown.length===2&&[4,8,14].includes(shown[0])?' panorama-joined':'');book.replaceChildren(...figures.map(x=>x.el));book.setAttribute('aria-busy','false');
 widthBook();updateControls();
 if(direction&&!reduced.matches){void book.offsetWidth;book.classList.add('turn-'+direction);}
 stage.scrollLeft=0;stage.scrollTop=0;
 if(writeHash && location.hash!=='#page='+requested)history.replaceState(null,'','#page='+requested);
 shown.forEach(n=>{preload(n-1);preload(n+1);});
}
function step(dir){
 if(dir>0){const seen=sheetPages(current).at(-1);if(seen>=total)return;render(seen+1,{direction:'next'});}
 else {if(current<=1)return;render(current===2?1:current-(single()?1:2),{direction:'prev'});}
}
function jump(n){let k=clamp(Number(n));render(k,{direction:k>=current?'next':'prev'});}
function zoom(d){zi=Math.min(Z.length-1,Math.max(0,zi+d));widthBook();}
toc.replaceChildren(...pages.map(p=>{let o=document.createElement('option');o.value=String(p.n);o.textContent=String(p.n).padStart(2,'0')+'  '+p.title;return o;}));
range.max=total;by('first').onclick=()=>jump(1);by('prev').onclick=()=>step(-1);by('next').onclick=()=>step(1);by('last').onclick=()=>jump(total);toc.onchange=()=>jump(toc.value);range.onchange=()=>jump(range.value);
layout.onclick=()=>{preferSingle=!preferSingle;render(requested,{writeHash:false})};by('zoomOut').onclick=()=>zoom(-1);by('zoomIn').onclick=()=>zoom(1);by('zoomReset').onclick=()=>{zi=0;widthBook();stage.scrollLeft=0;stage.scrollTop=0};
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)||document.activeElement?.isContentEditable)return;const key=e.key;if(key==='ArrowLeft'){e.preventDefault();step(-1)}else if(key==='ArrowRight'){e.preventDefault();step(1)}else if(key==='Home'){e.preventDefault();jump(1)}else if(key==='End'){e.preventDefault();jump(total)}else if(key==='+'||key==='='){e.preventDefault();zoom(1)}else if(key==='-'){e.preventDefault();zoom(-1)}});
let touch=null;stage.addEventListener('touchstart',e=>{if(e.touches.length!==1||zi!==0){touch=null;return}touch={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});stage.addEventListener('touchend',e=>{if(!touch||!e.changedTouches.length)return;let dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>1.5*Math.abs(dy))step(dx<0?1:-1)},{passive:true});
narrow.addEventListener('change',()=>render(requested,{writeHash:false}));window.addEventListener('resize',()=>widthBook());window.addEventListener('hashchange',()=>render(parseHash(),{writeHash:false}));
render(requested);
})();
