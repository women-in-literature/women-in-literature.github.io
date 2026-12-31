const notes={"自然知道": ["她一定会懂。", "「自然」两字说得笃定，宝玉省去了说明。", "他相信两人的默契，也把领会帕意的余地留给黛玉。"], "不解何意": ["想不明白用意。", "晴雯回去时还在想，反衬黛玉已经会意。", "她怕好心送礼反倒惹恼黛玉。"], "细心搜求": ["仔细揣摩。", "「搜求」写反复思量，「方」点出此刻才懂。", "黛玉自己把探病时的泪与眼前的帕联系起来。"], "空": ["徒然，白白地。", "一字重现，贯穿蓄泪与落泪。", "心意有人懂，未来却仍无着落。"], "为谁": ["为谁而流泪？", "问句停在「谁」，下一句才引出赠帕之人。", "她把名字留给读诗的人去想。"], "鲛绡": ["传说中鲛人织成的丝绢。", "以「鲛绡」称帕，让人联想到鲛人泣珠的传说。", "寻常的旧帕也带上了她的泪意。"], "惠赠": ["敬称对方赠予。", "上句问「谁」，这里用谢赠的口吻回应。", "读者知道她在向谁道谢，也听出她的伤悲。"]},feelings=["自己的苦意，宝玉竟能领会。", "彼此已经知心，两人的将来又会如何？", "若不懂其中深意，平白送两块旧帕，想来也有些可笑。", "这份往来若落在旁人眼里，便可能被说成私相传递。", "想到自己动不动就哭，她也觉得无味，有些难为情。"];const $=s=>document.querySelector(s),m=$('main'),d=$('dialog'),quiet=matchMedia('(prefers-reduced-motion:reduce)')
let at=0,pending,auto,ctx,volume,muted=false,seen=new Set()
const names=['竹径叩门','晴雯送帕','一帕五情','掌灯','烛下题帕','隔窗有影','月下离馆']
function btn(label,action,c=''){return '<button class="'+c+'" onclick="'+action+'">'+label+'</button>'}
function goBtn(label,n,c=''){return btn(label,'go('+n+')',c)}
function bar(line,actions){return '<div class="bar"><p>'+line+'</p><div class="actions">'+actions+'</div></div>'}
function pop(title,html){d.innerHTML='<button class="close" aria-label="关闭" onclick="d.close()">×</button><h2>'+title+'</h2>'+html;if(!d.open)d.showModal();d.scrollTop=0}
d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left||e.target===d&&e.clientX>d.getBoundingClientRect().right)d.close()}
$('#home').onclick=()=>go(0)
const previous='<a class="previous" href="../peony/index.html#xunmeng">上一展区 · 牡丹亭</a>'
const link='<a href="../compare/index.html#compare">下一展区 · 三种情感</a>'
$('#menu').onclick=()=>pop('夜游潇湘馆','<p>黛玉如何回应宝玉的心意？这份回应又为何留在了潇湘馆？</p><a href="../index.html">返回展览导览</a>'+previous+names.map((s,i)=>goBtn((i<4?'读帕　':'题帕　')+s+(i===at?'　· 此处':''),i)).join('')+'<h3>展览导读</h3><a href="guide.html#read">第六页　读帕原文与分析</a><a href="guide.html#write">第七页　题帕诗与细读</a>'+btn('旧帕有忆','study(1)')+btn('黛玉真的放心了吗？','study(2)')+btn('两种读法 · 喜与惧','study(4)')+btn('延伸阅读 · 焚帕','study(6)')+''+btn('引文与参考文献','refs()')+link)
function flies(){return Array.from({length:19},(_,i)=>'<span class="flies" style="left:'+((i*37)%96+2)+'%;top:'+(36+i*19%63)+'%;animation-delay:-'+i*.71+'s"></span>').join('')}
function enter(){
 if(pending)return
  knock()
 m.classList.add('opening');pending=setTimeout(()=>go(1),quiet.matches?10:1980)
}
function hot(x,y,title,act){return '<button style="left:'+x+'%;top:'+y+'%" class="hot '+(seen.has(title)?'seen':'')+'" onclick="'+act+'"><span>'+title+'</span></button>'}
const facts=[
 ['晴雯 · 递帕','不解何意','宝玉挨打后，黛玉去探望，哭肿了双眼。她走后，宝玉支开袭人，托晴雯送去两方旧帕。晴雯怕黛玉以为他存心打趣。'],
 ['宝玉 · 送帕','你放心，他自然知道。','说一句「自然知道」，宝玉就省去了对晴雯的解释。旧帕在旁人看来难登大雅之堂，在他眼里却足以传情。'],
 ['黛玉 · 读帕','细心搜求，一时方大悟过来','宝玉说得轻巧，黛玉却想了又想。一个「方」字，写出她把自己的泪和送来的帕联系起来，才明白他已领会自己的苦心。'],
 ['后院 · 避见凤姐','谁会看见她的眼泪？','回到探病那一刻。黛玉一听凤姐来了，便急着从后院离开，怕哭肿的眼睛惹人取笑。她的泪让宝玉知心，也可能让旁人说笑。',2],
 ['屏风 · 袭人进言','人多口杂','小说另写袭人向王夫人进言，劝她让宝玉搬出园子。连日常往来都可能被人议论，何况私下传帕？这场谈话为读者交代了黛玉所处的环境。',3],
 ['书案 · 掌灯题帕','想不起嫌疑避讳等事','手帕原本用来拭泪，黛玉却用它写下了自己为何流泪。小说写她一气题了三首绝句，没有写她把帕子送回。她能选择怎样写下心意，却不能独自决定两人的婚事。',0]
]
function fact(i,b){
 seen.add(b.innerText);b.classList.add('seen')
 let [name,q,p,img]=facts[i];pop(name,(img!=null?'<img src="scene'+img+'.webp" alt="'+name+'">':'')+'<h3>'+(i==3?q:'「'+q+'」')+'</h3><p>'+p+'</p>'+btn(['栏杆上晾着什么？','旧帕有忆 · 揩拭、甩、摔','黛玉真的放心了吗？','掌灯之前','喜与惧 · 两种读法','湘妃与心愿 · 读张新之'][i],'study('+i+')')+btn('回到内室','d.close()')+goBtn(i<3?'展帕 · 读五情':'推窗 · 月下离馆',i<3?2:6))
}
function lamp(){
 if(pending)return
 m.classList.remove('dim');m.classList.add('shine');$('.hot').hidden=true;$('.hot').style.display='none';$('.bar p').textContent='灯下，黛玉提笔，在旧帕上连题三绝。'
 pending=setTimeout(()=>go(4),quiet.matches?30:1560)
}
function go(n){
 clearTimeout(pending);pending=null;clearInterval(auto);auto=null;d.close();at=n;mix();cancelAnimationFrame(frame)
 m.className='';m.innerHTML='';void m.offsetWidth
 $('#chapter').textContent=n?(n<=3?'读帕':'题帕')+' · '+names[n]:'红楼梦 · 第三十四回'
 if(n===0){
 m.innerHTML='<div class="art gate"><button class="door" aria-label="轻叩院门" onclick="enter()"><span></span><span></span><em class="knock"></em></button>'+flies()+'</div><div class="title"><h1>帕影与诗泪</h1><div class="subtitle">夜游潇湘馆</div></div>'+btn('叩门入馆','enter()','enter')+previous
 }else if([1,3,5].includes(n)){
 m.className='indoor'+(n===3?' dim':'')
 let marks=n===1?hot(21,48,'晴雯递帕','fact(0,this)')+hot(48,82,'两方旧帕','fact(1,this)')+hot(74,54,'黛玉心语','fact(2,this)'):n===3?hot(36.4,57,'轻触掌灯','lamp()'):hot(20,33,'后院小门','fact(3,this)')+hot(69,35,'竹影屏风','fact(4,this)')+hot(46,70,'案上诗帕','fact(5,this)')
 m.innerHTML='<div class="art room room'+n+'"><div class="light"></div><div class="flame"></div>'+marks+'</div>'+bar(n===1?'同样两方旧帕，晴雯为何不解，黛玉又读懂了什么？':n===3?'读懂旧帕之后，黛玉要写些什么？':'她盼宝玉读懂的心意，也正是她怕旁人看见的。',goBtn(n===1?'回院':n===3?'再读五情':'重看诗帕',n-1)+(n===3?btn('掌灯题帕','lamp()','primary'):goBtn(n===1?'展开旧帕':'推窗赏月',n+1,'primary')))
 }else if(n===2||n===4){
 m.className='table';m.innerHTML='<div class="desk"><div class="sheet"></div></div>'
 if(n===2){
 garden()
 }else write()
 }else{
 m.innerHTML='<div class="art" style="background-image:url(lantern.webp);background-size:cover;background-position:center">'+flies()+'</div><div class="outro"><p>《氓》的女子作别，杜丽娘寻梦，黛玉题帕。</p><p>她们各自作出的选择，改变了什么？</p></div>'+bar('',btn('有字的 · 焚帕','study(6)')+btn('查阅文献','refs()')+link)
 }
}
notes['泪泪']=['从蓄泪到垂泪。','「蓄泪」的末字又领起「泪空垂」，构成句内顶真。','眼泪再也藏不住了，下一句却仍要「暗洒」。']
// Each vertical line has eight equal cells, including its final punctuation.
function placeInk(verse, poemIndex) {
 verse.querySelectorAll(':scope > div').forEach((column, index) => {
  const line = poemIndex * 4 + index + 1
  column.classList.add('ink-column')
  column.style.setProperty('--calligraphy', 'url("poems/xingkai-' + line + '.svg?v=3")')
  column.querySelectorAll('b').forEach((glyph, i) => {
   glyph.style.top = i * 12.5 + '%'
   glyph.style.backgroundPosition = 'center ' + (i / 7 * 100) + '%'
  })
 })
}
function write(){
 let count=0,start=null,dist=0
 const words=verses[poem]
 Object.assign(notes,{'难拂拭':['泪痕落在枕上、袖边，想拭也难。'],'任他':['从「难拂拭」到「任他」，她索性由着泪水落下。'],'点点':['「点点」与「斑斑」相应，把眼泪写成了看得见的痕迹。'],'湘江':['娥皇、女英泪染斑竹的传说，引出窗前的千竿竹。'],'亦':['一个「亦」字，将湘江边的竹与潇湘馆窗前的竹并在了一起。'],'不识':['湘妃的旧迹尚在，自己的眼泪会留下痕迹吗？','末句仍是疑问。读出黛玉的心愿容易，说她已经放心，却还要再想想。']})
  $('.sheet').innerHTML='<div class="tabs">'+['其一','其二','其三'].map((t,i)=>'<button aria-pressed="'+(i===poem)+'" onclick="turn('+i+')">'+t+'</button>').join('')+'</div><section class="verse">'+words.map(s=>'<div>'+s.replace(/难拂拭|任他|点点|湘江|亦|不识|空|泪泪|为谁|鲛绡|惠赠|./gu,k=>[...k].map(c=>'<b '+(notes[k]?'data-word="'+k+'"':'')+'>'+c+'</b>').join(''))+'</div>').join('')+'<button id="brush" aria-label="提笔自动题诗" onclick="play()"></button></section><span class="note" id="hint">滑动题诗，或轻点毛笔</span>'
 m.insertAdjacentHTML('beforeend',bar(['暗洒闲抛却为谁？','枕上袖边，泪痕何在？','窗前的竹，也有泪痕吗？'][poem],goBtn('烛前',3)+btn('自动题诗','play()','primary')+goBtn('隔窗有影',5)))
 const v=$('.verse'),chars=[...v.querySelectorAll('b')],brush=$('#brush')
 placeInk(v,poem)
 function paint(){
 let x=chars[Math.min(count,31)];brush.style.left=(x.parentNode.offsetLeft+x.parentNode.offsetWidth/2)+'px';brush.style.top=(x.offsetTop+8)+'px'
 }
 function step(){
 if(count>=32)return
 chars[count++].classList.add('written')
 paint()
 if(count===32){
 clearInterval(auto);auto=null;brush.hidden=true;v.classList.add('ready')
 $('#hint').textContent='轻点朱色字词，展开细读'
 $('.bar p').textContent='手帕原本用来拭泪，黛玉却用它写下了自己为何流泪。'
 if(poem) $('.bar p').textContent=poem===1?'拭不去的泪，落在枕上，也落在袖边。':'一问为谁落泪，再问泪痕可还在。'
 $('.actions').innerHTML=btn('重新落笔','go(4)')+btn('逐句读','study('+(7+poem)+')')+(poem<2?btn('题其'+['二','三'][poem],'turn('+(poem+1)+')','primary'):goBtn('隔窗有影',5,'primary'))
 const keys=new Set()
 v.querySelectorAll('[data-word]').forEach(b=>{
 const key=b.dataset.word
 b.onclick=()=>{chars.forEach(x=>x.classList.toggle('selected',x.dataset.word===key));pop('字词细读 · '+key,notes[key].map(t=>'<p>'+t+'</p>').join('')+btn('回看诗帕','d.close()'))}
 if(!keys.has(key)){keys.add(key);b.tabIndex=0;b.role='button';b.ariaLabel=key;b.onkeydown=e=>{if(['Enter',' '].includes(e.key))b.click()}}
 })
 }
 }
 window.play=()=>{
 if(count===32)return
 if(auto){clearInterval(auto);auto=null;$('.primary').textContent='继续题诗';return}
 $('.primary').textContent='暂停落笔';auto=setInterval(step,quiet.matches?10:175)
 }
 v.onpointerdown=e=>{if(e.target===brush)return;if(count>=32)return;e.preventDefault();v.setPointerCapture(e.pointerId);if(auto)play();start=e;step()}
 v.onpointermove=e=>{if(!start||count===32)return;dist+=Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY);start=e;while(dist>13){step();dist-=13}}
 v.onlostpointercapture=v.onpointerup=v.onpointercancel=()=>start=null
 requestAnimationFrame(paint)
}
function routeWalk(){if(/^#write[123]$/.test(location.hash))return turn(Number(location.hash.slice(-1))-1);go(location.hash==='#five'?2:location.hash==='#write'?4:location.hash==='#read'?1:0)}
soundSetup();window.onhashchange=routeWalk;routeWalk()
for(let src of ['room.webp','desk.webp','lantern.webp']){let im=new Image();im.src=src}
