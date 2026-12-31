'use strict';
const D=window.INSIGHT_DATA, $=id=>document.getElementById(id);
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>x==null?'—':Number(x).toLocaleString('ko-KR');
const idx=x=>x==null?'—':Number(x).toFixed(1);
const links=refs=>[...new Set(refs)].map(k=>{const q=D.sources[k];return q?'<a href="'+safe(q.url)+'" target="_blank" rel="noopener noreferrer">['+safe(k)+'] '+safe(q.label)+' ↗</a>':''}).join(' ');
const exportFile=(name,content,type='text/plain')=>{const url=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
let selected=10, city=4;
const metricConfig={index:{title:'외국인 방문지수 추이',unit:'전년 같은 누계기간 = 100',max:160,guide:'부산시 발표 전년 동기 증가율을 100에 더한 값. 검정 기준선은 100.',values:r=>[r.visitorIndex]},visitors:{title:'외국인 방문객 누계',unit:'단위: 명',max:5000000,guide:'1월 이후 누적 방문 인원.',values:r=>[r.visitors]},monthlyVisitors:{title:'외국인 방문객 단월 추이',unit:'단위: 명',max:600000,guide:'7월은 시보 단월 발표, 8~10월은 공표 누적 차분.',values:r=>[r.monthlyVisitors]}};
function chooseMonth(m,focus=false){selected=m;renderIndex();if(focus){let b=document.querySelector('#periodChoices button[data-period="'+m+'"]');b?.focus()}}
function renderIndex(){
 let row=D.monthly.find(x=>x.m===selected), config=metricConfig[$('chartMetric').value],isIndex=$('chartMetric').value==='index';
 $('periodChoices').innerHTML=D.monthly.map(r=>'<button type="button" data-period="'+r.m+'" aria-pressed="'+(r.m===selected)+'">'+r.m+'월 말</button>').join('');
 $('kpis').innerHTML=[
 ['방문지수',idx(row.visitorIndex),'전년 동기 '+(row.visitorGrowth>0?'+':'')+row.visitorGrowth.toFixed(1)+'%'],
 ['단월 방문객',fmt(row.monthlyVisitors)+'명',row.monthlyMethod],
 ['외국인 방문 누계',fmt(row.visitors)+'명',row.period]
 ].map(([title,value,detail,warning])=>'<div class="kpi"><b>'+safe(title)+'</b><strong>'+safe(value)+'</strong><small class="'+(warning?'danger':'')+'">'+safe(detail)+'</small></div>').join('');
 $('chartTitle').textContent=config.title;$('chartUnit').textContent=config.unit;
 $('graph').innerHTML=D.monthly.map(r=>{
  let bars=config.values(r).map((v,i)=>'<div class="barline '+(i===1?'alt ':'')+(v==null?'missing':'')+'"><div class="bartrack '+(isIndex?'index':'')+'"><em style="width:'+Math.min(100,Math.max(0,(v||0)/config.max*100))+'%"></em></div><span class="value">'+safe(isIndex?idx(v):fmt(v))+'</span></div>').join('');
  return '<button type="button" class="chartrow" data-chart="'+r.m+'" aria-pressed="'+(r.m===selected)+'" aria-label="'+r.m+'월 말, '+safe(config.values(r).map(x=>isIndex?idx(x):fmt(x)).join(' / '))+'"><span class="rowname">'+r.m+'월 말</span><span class="barpair">'+bars+'</span></button>'
 }).join('');
 $('chartGuide').textContent=config.guide;
 $('selectedPeriod').textContent=row.period;
 $('selectedText').textContent='누적 방문객 '+fmt(row.visitors)+'명 / 단월 방문객 '+fmt(row.monthlyVisitors)+'명 · '+row.notice;
 $('selectedSources').innerHTML=links(row.visitorSources);
 $('metricsTable').innerHTML=D.monthly.map(r=>'<tr><td>'+safe(r.period)+'</td><td>'+fmt(r.visitors)+'</td><td>'+idx(r.visitorIndex)+'</td><td>'+fmt(r.monthlyVisitors)+'</td><td><button data-period="'+r.m+'" type="button">출처</button></td></tr>').join('');

}
$('periodChoices').addEventListener('click',e=>{const b=e.target.closest('button[data-period]');if(b)chooseMonth(Number(b.dataset.period),true)});
$('graph').addEventListener('click',e=>{const b=e.target.closest('button[data-chart]');if(b){let m=Number(b.dataset.chart);chooseMonth(m);document.querySelector('#graph [data-chart="'+m+'"]')?.focus()}});
$('metricsTable').addEventListener('click',e=>{const b=e.target.closest('button[data-period]');if(b){chooseMonth(Number(b.dataset.period));$('selectedPeriod').scrollIntoView({block:'center'});}});
$('chartMetric').addEventListener('change',renderIndex);
$('coverage').innerHTML=[['방문','visitor'],['국가별 시장','market']].map(([x,k])=>'<div><b>'+x+'</b><span>'+safe(D.coverage[k])+'</span></div>').join('');
function renderCity(){const r=D.global[city],p=D.rights[r.image];$('cityTabs').innerHTML=D.global.map((v,i)=>'<button type="button" data-city="'+i+'" aria-pressed="'+(i===city)+'">'+safe(v.city)+'</button>').join('');$('cityView').innerHTML='<figure><img src="assets/'+safe(r.image)+'.jpg" alt="'+safe(p.title)+' 기록사진"><figcaption>'+safe(p.title)+' · '+safe(p.credit)+' · <a href="'+safe(p.source)+'">원본</a> · <a href="'+safe(p.license)+'">이용조건</a></figcaption></figure><div><span class="eyebrow">'+safe(r.region)+'</span><h3>'+safe(r.city)+'</h3><p class="metric">'+safe(r.metric)+'</p><p class="kind">'+safe(r.metricType)+'</p><p>'+safe(r.summary)+'</p><h4>부산에 적용할 질문</h4><p>'+safe(r.lesson)+'</p>'+links(r.refs)+'</div>'}
$('cityTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-city]');if(b){city=Number(b.dataset.city);renderCity();document.querySelector('#cityTabs [data-city="'+city+'"]')?.focus()}});
for(let m=1;m<=12;m++)$('eventMonth').insertAdjacentHTML('beforeend','<option value="'+String(m).padStart(2,'0')+'">'+m+'월</option>');
let filtered=[];
function filterEvents(){let search=$('eventSearch').value.trim().toLowerCase(),year=$('eventYear').value,month=$('eventMonth').value,type=$('eventType').value;filtered=D.events.filter(e=>(!year||e.start.startsWith(year))&&(!month||e.start.slice(5,7)===month)&&(!type||e.category===type)&&(!search||[e.title,e.venue,e.category,e.status].join(' ').toLowerCase().includes(search)));$('eventCount').textContent='조건에 맞는 행사 '+filtered.length+'건';$('events').innerHTML=filtered.length?filtered.map(e=>'<article class="eventrow"><time>'+safe(e.start)+'<br>~ '+safe(e.end)+'</time><div><h4>'+safe(e.title)+'</h4><p>'+safe(e.venue)+' · '+safe(e.category)+'</p><span class="state">'+safe(e.status)+'</span></div><div>'+links(e.refs)+'</div></article>').join(''):'<div class="empty">검색 조건에 맞는 행사가 없습니다. 검색어 또는 필터를 바꿔보세요.</div>';$('eventExport').disabled=!filtered.length}
for(const id of ['eventSearch','eventYear','eventMonth','eventType'])$(id).addEventListener(id==='eventSearch'?'input':'change',filterEvents);
$('eventReset').addEventListener('click',()=>{for(const id of ['eventSearch','eventYear','eventMonth','eventType'])$(id).value='';filterEvents()});
const quoteCSV=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
$('eventExport').addEventListener('click',()=>{const rows=[['행사','시작','종료','분야','장소','상태','출처'],...filtered.map(x=>[x.title,x.start,x.end,x.category,x.venue,x.status,x.refs.map(k=>D.sources[k].url).join(' | ')])];exportFile('busan-mice-event-search.csv','\ufeff'+rows.map(r=>r.map(quoteCSV).join(',')).join('\n'),'text/csv')});
function renderSources(){let q=$('sourceSearch').value.trim().toLowerCase(),list=Object.entries(D.sources).sort(([a],[b])=>Number(a)-Number(b)).filter(([k,r])=>(k+' '+r.label+' '+r.url).toLowerCase().includes(q));$('sourceCount').textContent=list.length+'개 / '+Object.keys(D.sources).length+'개';$('sourceList').innerHTML=list.length?list.map(([k,r])=>'<a href="'+safe(r.url)+'" target="_blank" rel="noopener noreferrer"><b>'+safe(k)+'</b><span>'+safe(r.label)+'</span>↗</a>').join(''):'<p class="empty">일치하는 출처가 없습니다.</p>'}
$('sourceSearch').addEventListener('input',renderSources);
renderIndex();renderCity();filterEvents();renderSources();
