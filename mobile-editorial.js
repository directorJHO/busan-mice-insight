(()=>{'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if($('search')){
 const cards=[...$('stories').querySelectorAll('.story-card')];
 function filter(){const q=$('search').value.trim().toLowerCase(),t=$('tag').value;let n=0;for(const a of cards){const visible=(!q||a.dataset.search.toLowerCase().includes(q))&&(!t||t===a.dataset.tag);a.hidden=!visible;n+=Number(visible)}$('count').textContent=n+'개 기사';$('empty').hidden=n>0}
 $('search').addEventListener('input',filter);$('tag').addEventListener('change',filter);filter();
}
if($('reading-content')){
 let n=19;try{n=Math.max(17,Math.min(25,Number(localStorage.getItem('miceMobileFont'))||19))}catch(_){}
 const set=()=>{document.documentElement.style.setProperty('--read-size',n+'px');$('smaller').disabled=n<=17;$('larger').disabled=n>=25;try{localStorage.setItem('miceMobileFont',String(n))}catch(_){}};
 $('smaller').onclick=()=>{n=Math.max(17,n-2);set()};$('larger').onclick=()=>{n=Math.min(25,n+2);set()};set()
}
if($('archiveSearch')&&window.ISSUE_ARCHIVE){
 const A=window.ISSUE_ARCHIVE.issues;
 if($('archiveTrend')){const entries=new Map();for(const issue of A.slice().sort((a,b)=>a.id.localeCompare(b.id)))for(const x of issue.indicators||[])entries.set(x.period,{...x,issue});const rows=[...entries.values()].sort((a,b)=>a.period.localeCompare(b.period));$('archiveTrend').innerHTML='<table><thead><tr><th>기간</th><th>누계(명)</th><th>방문지수</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.period)+'</td><td>'+Number(x.visitors).toLocaleString('ko-KR')+'</td><td>'+Number(x.visitorIndex).toFixed(1)+'</td></tr>').join('')+'</tbody></table>'; }
 if($('policyHistory')){const items=A.flatMap(i=>(i.policyHistory||[]).map(x=>({...x,issue:i.id}))).sort((a,b)=>a.date.localeCompare(b.date));$('policyHistory').innerHTML=items.map(x=>'<li><time>'+esc(x.date)+'</time><b>'+esc(x.title)+'</b><p>'+esc(x.detail)+'</p><a href="'+esc(x.href)+'">해당 발행호 기사 ↗</a></li>').join('')}

 const year=$('archiveYear');year.innerHTML='<option value="">전체</option>'+[...new Set(A.map(x=>x.year))].sort((a,b)=>b-a).map(x=>'<option>'+x+'</option>').join('');
 function render(){const q=$('archiveSearch').value.trim().toLowerCase(),y=year.value;const rows=A.filter(i=>(!y||String(i.year)===y)&&(!q||[i.id,i.title,...i.articles.map(a=>a.title+' '+a.tag)].join(' ').toLowerCase().includes(q)));
 $('archiveCount').textContent='발행 '+rows.length+'개 호';$('archiveEmpty').hidden=rows.length>0;
 $('issueList').innerHTML=rows.map(i=>'<article class="issue-card"><img src="'+esc(i.cover)+'" alt="'+esc(i.id)+' 표지"><div><small>'+esc(i.id)+' · VOL.'+esc(String(i.volume).padStart(2,'0'))+' · '+esc(i.status)+'</small><h2>'+esc(i.title)+'</h2><p>한글 '+i.koPages+'쪽 · 영문 '+i.enPages+'쪽 · Executive Brief '+i.briefPages+'쪽</p><div class="actions"><a href="'+esc(i.reader)+'">한글 전자잡지 ↗</a><a href="'+esc(i.englishReader)+'">English ↗</a><a href="'+esc(i.brief)+'">Brief PDF ↗</a></div>'+(q?'<div class="actions">'+i.articles.filter(a=>(a.title+' '+a.tag).toLowerCase().includes(q)).map(a=>'<a href="'+esc(a.href)+'">'+esc(a.title)+' ↗</a>').join('')+'</div>':'')+'</div></article>').join('')
 }$('archiveSearch').addEventListener('input',render);year.addEventListener('change',render);render()
}
const tabs=[...document.querySelectorAll('[data-role]')],panels=[...document.querySelectorAll('[data-panel]')];
if(tabs.length){function choose(k){for(const t of tabs)t.setAttribute('aria-pressed',String(t.dataset.role===k));for(const p of panels)p.hidden=p.dataset.panel!==k;try{localStorage.setItem('miceIndustryRole',k)}catch(_){}}
 let k='organiser';try{const v=localStorage.getItem('miceIndustryRole');if(tabs.some(t=>t.dataset.role===v))k=v}catch(_){};for(const t of tabs)t.addEventListener('click',()=>choose(t.dataset.role));choose(k)}
})();
