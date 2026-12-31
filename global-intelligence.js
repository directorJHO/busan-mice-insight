'use strict';
const D=window.INSIGHT_DATA, $=id=>document.getElementById(id);
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>x==null?'—':Number(x).toLocaleString('en-US');
const idx=x=>x==null?'—':Number(x).toFixed(1);
const links=refs=>[...new Set(refs)].map(k=>{const q=D.sources[k];return q?'<a href="'+safe(q.url)+'" target="_blank" rel="noopener noreferrer">['+safe(k)+'] '+safe(q.label)+' ↗</a>':''}).join(' ');
const exportFile=(name,content,type='text/plain')=>{const url=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
let selected=10, city=4;
const metricConfig={index:{title:'International visitor index',unit:'Prior corresponding period = 100',max:160,guide:'100 + published YoY change. Reference line = 100.',values:r=>[r.visitorIndex]},visitors:{title:'Cumulative international visits',unit:'Unit: visits',max:5000000,guide:'Cumulative visits since January.',values:r=>[r.visitors]},monthlyVisitors:{title:'Monthly international visits',unit:'Unit: visits',max:600000,guide:'July: city newspaper; August–October: cumulative differences.',values:r=>[r.monthlyVisitors]}};
function chooseMonth(m,focus=false){selected=m;renderIndex();if(focus){let b=document.querySelector('#periodChoices button[data-period="'+m+'"]');b?.focus()}}
function renderIndex(){
 let row=D.monthly.find(x=>x.m===selected), config=metricConfig[$('chartMetric').value],isIndex=$('chartMetric').value==='index';
 $('periodChoices').innerHTML=D.monthly.map(r=>'<button type="button" data-period="'+r.m+'" aria-pressed="'+(r.m===selected)+'">'+r.m+' month-end</button>').join('');
 $('kpis').innerHTML=[
 ['Visitor index',idx(row.visitorIndex),'YoY '+(row.visitorGrowth>0?'+':'')+row.visitorGrowth.toFixed(1)+'%'],
 ['Monthly visits',fmt(row.monthlyVisitors)+' visits',row.monthlyMethod],
 ['Cumulative visits',fmt(row.visitors)+' visits',row.period]
 ].map(([title,value,detail,warning])=>'<div class="kpi"><b>'+safe(title)+'</b><strong>'+safe(value)+'</strong><small class="'+(warning?'danger':'')+'">'+safe(detail)+'</small></div>').join('');
 $('chartTitle').textContent=config.title;$('chartUnit').textContent=config.unit;
 $('graph').innerHTML=D.monthly.map(r=>{
  let bars=config.values(r).map((v,i)=>'<div class="barline '+(i===1?'alt ':'')+(v==null?'missing':'')+'"><div class="bartrack '+(isIndex?'index':'')+'"><em style="width:'+Math.min(100,Math.max(0,(v||0)/config.max*100))+'%"></em></div><span class="value">'+safe(isIndex?idx(v):fmt(v))+'</span></div>').join('');
  return '<button type="button" class="chartrow" data-chart="'+r.m+'" aria-pressed="'+(r.m===selected)+'" aria-label="'+r.m+' month-end, '+safe(config.values(r).map(x=>isIndex?idx(x):fmt(x)).join(' / '))+'"><span class="rowname">'+r.m+' month-end</span><span class="barpair">'+bars+'</span></button>'
 }).join('');
 $('chartGuide').textContent=config.guide;
 $('selectedPeriod').textContent=row.period;
 $('selectedText').textContent='Cumulative visits '+fmt(row.visitors)+' visits / Monthly visits '+fmt(row.monthlyVisitors)+' visits · '+row.notice;
 $('selectedSources').innerHTML=links(row.visitorSources);
 $('metricsTable').innerHTML=D.monthly.map(r=>'<tr><td>'+safe(r.period)+'</td><td>'+fmt(r.visitors)+'</td><td>'+idx(r.visitorIndex)+'</td><td>'+fmt(r.monthlyVisitors)+'</td><td><button data-period="'+r.m+'" type="button">Source</button></td></tr>').join('');

}
$('periodChoices').addEventListener('click',e=>{const b=e.target.closest('button[data-period]');if(b)chooseMonth(Number(b.dataset.period),true)});
$('graph').addEventListener('click',e=>{const b=e.target.closest('button[data-chart]');if(b){let m=Number(b.dataset.chart);chooseMonth(m);document.querySelector('#graph [data-chart="'+m+'"]')?.focus()}});
$('metricsTable').addEventListener('click',e=>{const b=e.target.closest('button[data-period]');if(b){chooseMonth(Number(b.dataset.period));$('selectedPeriod').scrollIntoView({block:'center'});}});
$('chartMetric').addEventListener('change',renderIndex);
$('coverage').innerHTML=[['Visitors','visitor'],['Source markets','market']].map(([x,k])=>'<div><b>'+x+'</b><span>'+safe(D.coverage[k])+'</span></div>').join('');
function renderCity(){const r=D.global[city],p=D.rights[r.image];$('cityTabs').innerHTML=D.global.map((v,i)=>'<button type="button" data-city="'+i+'" aria-pressed="'+(i===city)+'">'+safe(v.city)+'</button>').join('');$('cityView').innerHTML='<figure><img src="assets/'+safe(r.image)+'.jpg" alt="'+safe(p.title)+' archival photograph"><figcaption>'+safe(p.title)+' · '+safe(p.credit)+' · <a href="'+safe(p.source)+'">Original</a> · <a href="'+safe(p.license)+'">Licence</a></figcaption></figure><div><span class="eyebrow">'+safe(r.region)+'</span><h3>'+safe(r.city)+'</h3><p class="metric">'+safe(r.metric)+'</p><p class="kind">'+safe(r.metricType)+'</p><p>'+safe(r.summary)+'</p><h4>Implication for Busan</h4><p>'+safe(r.lesson)+'</p>'+links(r.refs)+'</div>'}
$('cityTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-city]');if(b){city=Number(b.dataset.city);renderCity();document.querySelector('#cityTabs [data-city="'+city+'"]')?.focus()}});
for(let m=1;m<=12;m++)$('eventMonth').insertAdjacentHTML('beforeend','<option value="'+String(m).padStart(2,'0')+'">'+m+'</option>');
let filtered=[];
function filterEvents(){let search=$('eventSearch').value.trim().toLowerCase(),year=$('eventYear').value,month=$('eventMonth').value,type=$('eventType').value;filtered=D.events.filter(e=>(!year||e.start.startsWith(year))&&(!month||e.start.slice(5,7)===month)&&(!type||e.category===type)&&(!search||[e.title,e.venue,e.category,e.status].join(' ').toLowerCase().includes(search)));$('eventCount').textContent='Matching events: '+filtered.length+'';$('events').innerHTML=filtered.length?filtered.map(e=>'<article class="eventrow"><time>'+safe(e.start)+'<br>~ '+safe(e.end)+'</time><div><h4>'+safe(e.title)+'</h4><p>'+safe(e.venue)+' · '+safe(e.category)+'</p><span class="state">'+safe(e.status)+'</span></div><div>'+links(e.refs)+'</div></article>').join(''):'<div class="empty">No matching events. Change the search or filters.</div>';$('eventExport').disabled=!filtered.length}
for(const id of ['eventSearch','eventYear','eventMonth','eventType'])$(id).addEventListener(id==='eventSearch'?'input':'change',filterEvents);
$('eventReset').addEventListener('click',()=>{for(const id of ['eventSearch','eventYear','eventMonth','eventType'])$(id).value='';filterEvents()});
const quoteCSV=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
$('eventExport').addEventListener('click',()=>{const rows=[['Event','Start','End','Category','Venue','Status','Source'],...filtered.map(x=>[x.title,x.start,x.end,x.category,x.venue,x.status,x.refs.map(k=>D.sources[k].url).join(' | ')])];exportFile('busan-mice-event-search.csv','\ufeff'+rows.map(r=>r.map(quoteCSV).join(',')).join('\n'),'text/csv')});
function renderSources(){let q=$('sourceSearch').value.trim().toLowerCase(),list=Object.entries(D.sources).sort(([a],[b])=>Number(a)-Number(b)).filter(([k,r])=>(k+' '+r.label+' '+r.url).toLowerCase().includes(q));$('sourceCount').textContent=list.length+' / '+Object.keys(D.sources).length+'';$('sourceList').innerHTML=list.length?list.map(([k,r])=>'<a href="'+safe(r.url)+'" target="_blank" rel="noopener noreferrer"><b>'+safe(k)+'</b><span>'+safe(r.label)+'</span>↗</a>').join(''):'<p class="empty">No matching sources.</p>'}
$('sourceSearch').addEventListener('input',renderSources);
renderIndex();renderCity();filterEvents();renderSources();

const comp=D.comparisons;
$('benchmarkRows').innerHTML=comp.icca.map(r=>'<tr><td>'+safe(r.city)+'</td><td>'+r.rank+'</td><td>'+r.meetings+'</td><td>'+links(r.refs)+'</td></tr>').join('');
$('benchmarkBars').innerHTML=comp.icca.map(r=>'<div class="chartrow"><span class="rowname">'+safe(r.city)+'</span><span class="barpair"><span class="barline"><span class="bartrack"><em style="width:'+(r.meetings/160*100)+'%"></em></span><span class="value">'+r.meetings+'</span></span></span></div>').join('');
$('dubaiRefs').innerHTML=links(comp.dubai.refs);$('uiaRefs').innerHTML=links(comp.uia.refs);
$('benchmarkExport').addEventListener('click',()=>exportFile('icca-2025-meetings-held.csv','\ufeff'+[['City','World rank','Meetings held','Period and measure','Sources'],...comp.icca.map(r=>[r.city,r.rank,r.meetings,'2025 ICCA association meetings held',r.refs.map(k=>D.sources[k].url).join(' | ')])].map(r=>r.map(quoteCSV).join(',')).join('\n'),'text/csv'));
