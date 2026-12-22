'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], {films,scenes}=catalog;
const paths={
 mark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.3L5 21V4a1 1 0 0 1 1-1Z',
 info:'M12 11v6m0-10v.5M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 lens:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 3.5 14 12M3.5 9h10M5.6 18.4 10 10M15 20.5 10 12M20.5 15h-10M18.4 5.6 14 14',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 down:'m6 9 6 6 6-6', grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 close:'M5 5l14 14M19 5 5 19',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',copy:'M8 8h13v13H8zM16 5V3H3v13h2',download:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6'
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const search=$('#search'),dialog=$('#details'),hero=$('#feature');
const featured=[2,1,4,8,18,7,6,5,0], rotation=[0,2,1,4];
const picture=(id,detail=false)=>'<img class="still" decoding="async" src="'+stills[id].src+'" alt="'+(detail?esc(stills[id].caption):'')+'">';
const sourceLine=id=>'<div class="origin"><span>'+esc(stills[id].caption)+'</span><a href="'+esc(stills[id].source)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" title="查看静帧出处">'+esc(stills[id].credit)+' ↗</a></div>';
const names=['景别','光线','构图'],facets=['','',''];
let page='home',view='grid',slide=0,genre='',notice,active=null,book=new Set(),persistent=true;
const key='scene-vault.demo.v1';
try{book=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(i=>Number.isInteger(i)&&scenes[i]))}catch{persistent=false}
$('#magnify').innerHTML=icon('search');$('[data-about]').innerHTML=icon('info');
$$('[data-view]').forEach(b=>b.innerHTML=icon(b.dataset.view));
const saveBtn=(id,c='pin')=>'<button class="'+c+'" data-save="'+id+'">'+icon('mark')+'</button>';
function refresh(){
 $('#saved').innerHTML=icon('mark')+'<span>我的收藏</span>'+(book.size?' '+book.size:'');
 $('#saved').setAttribute('aria-label','我的收藏 '+book.size);
 $$('[data-save]').forEach(b=>{const id=+b.dataset.save,yes=book.has(id);b.classList.toggle('liked',yes);b.setAttribute('aria-pressed',yes);b.title=(yes?'取消收藏':'收藏')+' · '+scenes[id].scene;b.setAttribute('aria-label',b.title)})
}
function drawHero(){
 const id=rotation[slide],s=scenes[id],f=films[s.f];
 hero.innerHTML='<div class="heroBg" data-still="'+id+'">'+picture(id)+'</div>'+
 '<div class="wrap featureContent"><div class="kicker">精选拆解</div><h1>'+esc(f.zh)+'</h1><div class="original">'+esc(f.en)+'</div><div class="cue">'+[f.year,f.creator,s.problem].map(esc).join('<i></i>')+'</div>'+
 '<div class="hbuttons"><button class="solid" data-detail="'+id+'">'+icon('lens')+'查看场面拆解</button>'+saveBtn(id,'soft')+'</div>'+
 '<span class="source">电影静帧</span><div class="arrows">0'+(slide+1)+'<div class="meter"><b style="width:'+((slide+1)*25)+'%"></b></div><span>04</span><button class="round" data-slide="-1" aria-label="上一场面">'+icon('prev')+'</button><button class="round" data-slide="1" aria-label="下一场面">'+icon('next')+'</button></div></div>';
 refresh()
}
function options(label,values,selected,index){
 return '<label class="filter '+(selected?'chosen':'')+'"><span>'+esc(selected||label)+'</span>'+icon('down')+'<select aria-label="'+label+'" data-facet="'+index+'"><option value="">全部'+label+'</option>'+[...new Set(values)].map(v=>'<option '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
}
function drawFilters(){
 $('#filters').innerHTML=page==='films'?options('题材',films.map(f=>f.genre),genre,3):names.map((n,i)=>options(n,scenes.map(s=>s.filter[i]),facets[i],i)).join('')
}
function clear(){facets.fill('');genre='';search.value=''}
function navigate(to){
 page=to;view=to==='home'?'grid':'list';clear();dialog.close();window.scrollTo(0,0);
 $$('[data-page]').forEach(b=>{let on=b.dataset.page===to;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
 const headers={scenes:['全部场面','37 部影片中的 61 个场面，可按镜头特征组合检索。'],films:['影片索引','100 部影片的观看笔记。点开片名，查看摄影与叙事上的观察重点。'],saved:['我的收藏',persistent?'收藏保存在当前浏览器，随时可以移除。':'当前浏览器不允许持久保存，收藏仅在本次访问有效。']};
 $('#heading').innerHTML=to==='home'?'':'<h1>'+headers[to][0]+'</h1><p>'+headers[to][1]+'</p>';
 search.placeholder=to==='films'?'搜索片名、导演、年份或题材':'搜索片名、导演、场面关键词';
 search.setAttribute('aria-label',search.placeholder);
 if(to==='home')drawHero();drawFilters();render()
}
function tile(s){
 const f=films[s.f];
 return '<article class="tile"><button class="open" data-detail="'+s.id+'"><span class="thumb">'+picture(s.id)+'<span class="hint">'+s.filter[0]+'</span></span><span class="row"><strong>'+esc(f.zh)+'</strong><time>'+f.year+'</time></span><span class="tagrow">'+[f.creator,s.filter[1],s.filter[2]].map(esc).join('<i></i>')+'</span></button>'+saveBtn(s.id)+'</article>'
}
function line(s){
 const f=films[s.f],mini=picture(s.id);return '<article class="indexCard"><button class="open" data-detail="'+s.id+'"><span class="mini">'+mini+'</span><small>'+esc(f.zh)+' · '+f.year+'</small><strong>'+esc(s.scene)+'</strong><span class="dim">'+s.filter.join(' · ')+'</span></button>'+saveBtn(s.id)+'</article>'
}
function filmLine(f){
 return '<article class="indexCard"><button class="open" data-film="'+f.id+'"><span class="mini">'+picture(f.ref)+'</span><small>'+f.year+' · '+esc(f.genre)+'</small><strong>'+esc(f.zh)+'</strong><span class="dim">'+esc(f.creator)+'</span></button></article>'
}
function render(){
 const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean),filtered=!!(words.length||facets.some(Boolean)||genre),home=page==='home'&&!filtered,filmMode=page==='films';
 const match=str=>words.every(w=>str.toLowerCase().includes(w));
 hero.hidden=!home;
 const items=filmMode?films.filter(f=>(!genre||genre===f.genre)&&match([f.en,f.zh,f.creator,f.focus,f.genre,f.year].join(' '))):
 (home?featured.map(i=>scenes[i]):page==='saved'?[...book].reverse().map(i=>scenes[i]):scenes).filter(s=>{
 const f=films[s.f];return facets.every((a,i)=>!a||a===s.filter[i])&&match([f.en,f.zh,f.year,f.creator,s.scene,s.cue,stills[s.id]?.caption,s.method,s.problem,s.emotion,s.camera,s.composition,s.light,s.shot,...s.tags,...s.filter].join(' '))
 });
 $$('[data-view]').forEach(b=>{let flag=b.dataset.view===view;b.classList.toggle('on',flag);b.setAttribute('aria-pressed',flag)})
 $('#summary').innerHTML=!filtered?'':'<span>'+((page==='home')?'全部场面中找到 ':'找到 ')+items.length+(filmMode?' 部影片':' 个场面')+'</span><button class="link" data-reset>清空筛选</button>';
 const results=$('#results');
 results.className=view==='list'?'list':(home?'grid':'index');
 results.innerHTML=items.map(filmMode?filmLine:home&&view==='grid'?tile:line).join('');
 if(!items.length)results.innerHTML='<div class="empty">'+(page==='saved'&&!book.size?'<h2>还没有收藏场面</h2><p>点按画面右上角的书签，保存你想回看的镜头。</p><button class="solid" data-page="home">浏览精选</button>':'<h2>没有找到匹配的'+(filmMode?'影片':'场面')+'</h2><p>试试其他关键词，或减少筛选条件。</p><button class="solid" data-reset>清空筛选</button>')+'</div>';
 $('#end').innerHTML=home?'<button class="outlined" data-page="scenes">浏览全部 61 个场面</button><p>电影静帧的出处见各场面详情。</p>':items.length>10?'<button class="outlined" data-top>回到顶部</button>':'';
 refresh()
}

function show(contents,pic=''){
 dialog.innerHTML='<button class="close round" aria-label="关闭" data-close>'+icon('close')+'</button>'+pic+'<section class="content">'+contents+'</section>';if(!dialog.open)dialog.showModal();dialog.scrollTop=0;refresh()
}
function openScene(id){
 active=id;const s=scenes[id],f=films[s.f];
 const pic='<div class="visual">'+picture(id,true)+'<button class="guide" data-guide aria-pressed="false">三分线</button></div>'+sourceLine(id);
 const fields=[['摄影机位',s.shot+' · '+s.camera],['光线',s.light],['构图',s.composition],['人物调度',s.performance],['剪辑与声音',s.editSound]];
 show('<div class="split"><button data-film="'+s.f+'" class="link">'+esc(f.zh)+' · '+f.year+' · '+esc(f.creator)+'</button>'+saveBtn(id,'soft')+'</div><h2 id="name">'+esc(s.scene)+'</h2><p class="sub">'+esc(s.cue)+'</p>'+'<p>'+esc(s.method)+'</p><dl>'+fields.map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><h3>三拍分镜练习</h3><ol class="steps">'+s.storyboard.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><button data-copy class="solid">'+icon('copy')+'复制分镜任务</button><button class="outlined" data-download>'+icon('download')+'保存为文本</button><div id="feedback" role="status"></div><textarea aria-label="分镜任务文字" hidden readonly></textarea>',pic)
}
function openFilm(id){
 const f=films[id],matches=scenes.filter(s=>s.f===id)
 show('<small>影片索引</small><h2 id="name">'+esc(f.zh)+'</h2><div class="original">'+esc(f.en)+'</div><p class="sub">'+[f.year,f.creator,f.genre].map(esc).join(' · ')+'</p><h3>观看重点</h3><p>'+esc(f.focus)+'</p>'+(matches.length?'<h3>场面拆解</h3>'+matches.map(s=>'<button class="related" data-detail="'+s.id+'">'+esc(s.scene)+'</button>').join(''):'<p class="sub">这部影片目前仅收录观看笔记。</p>'),'<div class="visual">'+picture(f.ref,true)+'<button class="guide" data-guide aria-pressed="false">三分线</button></div>'+sourceLine(f.ref))
}
function about(){
 show('<small>CINEMA REFERENCE VAULT</small><h2 id="name">关于场面库</h2><p>董墨涵 · 个人影像工具</p><p>筹备分镜时，我常常知道一场戏需要怎样的动作和情绪，却想不起可以参考哪部片子。我把观看笔记整理成场面卡，从具体的拍摄问题开始查找。</p><h3>从一个动作开始</h3><p>试着搜“偷看”，比较不同的机位如何安排观众和人物的视线。选一张卡片，查看光线、调度和剪辑，再把分镜练习复制到自己的拍摄计划里。</p><button class="outlined" data-example>试搜「偷看」</button><h3>内容与图像</h3><p>收录 37 部影片的 61 个场面，另有 100 部影片的观看笔记。场面拆解是创作解读，机位与分镜建议供练习使用。100 部影片和 61 条拆解均附电影静帧。点击图片下方的来源名称可查看出处。静帧仅用于对应的镜头分析与学习。电影画面版权归各自权利人所有。</p><h3>数据与收藏</h3><p>无需登录。搜索在本地完成，书签只保存在本浏览器。</p>')
}
function task(){
 const s=scenes[active],f=films[s.f];return ['分镜任务 · '+f.zh+'（'+f.year+'）','参考场面：'+s.scene,'希望表达：'+s.problem+' / '+s.emotion,'我的人物与地点：________','关键动作：________','场地和设备限制：________','','摄影：'+s.camera,'构图：'+s.composition,'光线：'+s.light,'表演：'+s.performance,'剪辑与声音：'+s.editSound,'','三拍分镜练习',...s.storyboard.map((x,i)=>(i+1)+'. '+x),'','按自己的场景调整人物走位、镜头时长和切点。','场面库 · Cinema Reference Vault'].join('\n')
}
async function copy(){
 const area=$('dialog textarea'), feedback=$('#feedback');area.value=task();
 try{await navigator.clipboard.writeText(area.value);feedback.textContent='分镜任务已复制'}catch{area.hidden=false;area.focus();area.select();feedback.textContent='分镜文字已选中，请手动复制。'}
}
function download(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+task()],{type:'text/plain;charset=utf-8'}));a.download=films[scenes[active].f].zh+'-分镜任务.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);$('#feedback').textContent='已生成分镜文本'
}
function toggle(id){
 const adding=!book.has(id);if(adding)book.add(id);else book.delete(id);
 try{localStorage.setItem(key,JSON.stringify([...book]))}catch{persistent=false}
 if(page==='saved')render();else refresh();
 if(!dialog.open){$('#toast').textContent=(adding?'已加入我的收藏':'已取消收藏')+(persistent?'':' · 仅本次有效');clearTimeout(notice);notice=setTimeout(()=>$('#toast').textContent='',1700)}
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 const d=button.dataset;
 if('page' in d)navigate(d.page);
 if('about' in d)about();
 if('reset' in d){clear();drawFilters();render()}
 if('top' in d)window.scrollTo(0,0);
 if('example' in d){navigate('scenes');search.value='偷看';render()}
 if('view' in d){view=d.view;render()}
 if('close' in d)dialog.close();
 if('save' in d)toggle(+d.save);
 if('slide' in d){slide=(slide+rotation.length+Number(d.slide))%rotation.length;drawHero();$('#feature [data-slide="'+d.slide+'"]').focus({preventScroll:true})}
 if('detail' in d)openScene(+d.detail);
 if('film' in d)openFilm(+d.film);
 if('guide' in d)button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
 if('copy' in d)copy();
 if('download' in d)download()
})
dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}})
$('#filters').addEventListener('change',e=>{const i=+e.target.dataset.facet;if(i===3)genre=e.target.value;else facets[i]=e.target.value;drawFilters();render();$('[data-facet="'+i+'"]').focus({preventScroll:true})})
search.addEventListener('input',()=>{render();if(page==='home')window.scrollTo(0,0)})
document.addEventListener('keydown',e=>{if(dialog.open)return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();search.select()}if(e.key==='Escape'&&search.value){e.preventDefault();search.value='';render()}})
navigate('home')
