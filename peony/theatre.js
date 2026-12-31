'use strict';
const $=id=>document.getElementById(id);
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const stage=$('hall'),screen=$('matte'),detail=$('detail'),paper=$('paper'),folio=$('folio'),rail=$('seek'),words=$('words'),reduced=$('reduce'),music=$('music'),birds=$('birds');

const starts=[0,17,34,51,0,17,34,53],total=[69,73];
let act=0,pos=[0,0],begun=[false,false],playing=false,sound=true,hold=false,toggled=false,holdPointer=null,lastVisual='',lastContent='',lastActions='',lastSection=-1,lastClock=0,direction=0;
let savedView=[],returnView='',stack=[],reading='',readScroll={},getShotAfter=0,onceMotion=-1,pausedTime=0;
const prefer=window.matchMedia('(prefers-reduced-motion: reduce)');
function setting(key,val){
 try{if(val!==undefined){localStorage.setItem('peony_'+key,String(val));return val;}return localStorage.getItem('peony_'+key);}catch{return null}
}
reduced.checked=setting('reduce')===null?prefer.matches:setting('reduce')==='true';
words.checked=setting('words')!=='false';$('manual').checked=setting('manual')==='true';
function applyMotion(){stage.classList.toggle('reduced',reduced.checked);document.body.classList.toggle('reduced',reduced.checked)}
applyMotion();
const split=id=>[Math.floor(id/10),id%10],nameOf=j=>exhibits[j>>2]+' · '+chapterNames[j];
function where(){
 let j=act*4;while(j<act*4+3 && pos[act]>=starts[j+1])j++;
 let elapsed=Math.round((pos[act]-starts[j])*100000)/100000,k=0;while(k<chapters[j].length-1&&elapsed>=chapters[j][k+1][0])k++;
 let cue=chapters[j][k];return {j,k,id:10*j+k,cue,elapsed,part:elapsed-cue[0],ending:pos[act]>=total[act],prologue:!begun[act]}
}
function timeOf(id){const [j,k]=split(id);return starts[j]+chapters[j][k][0]}
// One independently composed leaf for each narrative beat.
const leaves={
 a0:'enter',a1:'peony',a2:'bloom',a3:'study',a4:'sleep',a5:'wake',
 b0:'return',b1:'skirt',b2:'explain',b3:'alone',b4:'empty',b5:'plum',
 w0:'dream',w1:'absent',gaze:'mirror',flower:'peony',sleep:'sleep',
 offer:'dream',walk:'skirt',explain:'explain',reach:'absent',leave:'plum'
};
const fileOf=v=>leaves[v]||v;
const preload={};function prepare(v){const file=fileOf(v);if(preload[file])return preload[file];const im=new Image();im.src='art/'+file+'.webp';preload[file]=im;return im}
const foci={a0:.46,a1:.57,a2:.5,a3:.48,a4:.51,a5:.44,b0:.4,b1:.53,b2:.43,b3:.49,b4:.38,b5:.53,w0:.5,w1:.46,mirror:.69};
function makeFrame(v){
 const root=document.createElement('div');root.className='frame'+(v[0]==='w'&&v.length===2?' wide':'');root.dataset.art=v;
 const plate=document.createElement('div');plate.className='plate';root.append(plate);
 plate.style.backgroundImage='url(art/'+fileOf(v)+'.webp)';
 plate.style.backgroundPosition=(v==='w1'?'45%':v==='w0'?'49%':((foci[v]||.5)*100)+'%')+' center';
 return root
}
function plateHTML(v){return '<div class="plates" role="img" aria-label="'+paintings[v]+'">'+makeFrame(v).outerHTML+'</div>'}

const holdName=()=>hold||toggled;
const fadedFrames=new Map();
function swapPlate(v){
 const old=screen.querySelector('.shown');
 if(!old||old.dataset.art!==v){
  let frame=fadedFrames.get(v);
  if(!frame){frame=makeFrame(v);fadedFrames.set(v,frame);screen.append(frame)}
  if(old)old.classList.remove('shown');
  frame.getBoundingClientRect();
  frame.classList.add('shown');
 }
}
function paint(v,frame){
 const close=!!moving[v];
 if(lastVisual!==v){
  lastVisual=v;const base=close?({gaze:'mirror',flower:'a1',sleep:'a4',offer:'w0',walk:'b1',explain:'b2',reach:'w1',leave:'b5'}[v]):v;
  $('air').style.setProperty('--amb','url(art/'+fileOf(base)+'.webp)');
  $('painting').setAttribute('aria-label',moving[v]||paintings[base]);
  swapPlate(base);
  detail.classList.remove('show');
  screen.classList.toggle('near',close&&!reduced.checked);
 }
}
function ui(btn,name,title){const tag=$(btn);if(tag.title===title&&tag.dataset.type===name)return;tag.innerHTML=icon(name);tag.dataset.type=name;tag.title=title;tag.setAttribute('aria-label',title)}
function setNavigation(){
 for(let i=0;i<2;i++){
  if(act===i)$('act'+i).setAttribute('aria-current','page');else $('act'+i).removeAttribute('aria-current');
 }
 document.title=exhibits[act]+' · 春色与梦痕 · 牡丹亭';
 $('episodes').innerHTML=chapterNames.slice(act*4,act*4+4).map((name,n)=>'<button data-at="'+(act*4+n)*10+'" style="--mark:'+starts[act*4+n]*100/total[act]+'%">'+name+'</button>').join('');
 rail.max=total[act];lastSection=-1;
}
function address(){
 const {prologue,j}=where();const hash=prologue?'#jingmeng':'#'+routes[act]+'/'+(j%4+1);
 if(location.hash!==hash){try{history.replaceState(null,'',hash)}catch{}}
}
function labelAction(label,attributes,cls=''){return '<button '+attributes+' class="'+cls+'">'+label+'</button>'}
function openAction(label,id){return labelAction(label,'data-view="'+id+'"')}
function instant(label,id){return labelAction(label,'data-at="'+id+'"')}
function excerpt(id,text){return labelAction(text||icon('book')+'细读此句','data-view="line'+id+'"','source-btn')}
function controls(w,rerender=false){
 const {id,j,ending}=w;
 let key=(ending?'end'+act:j===6?'stone':id)+'_'+!!returnView+'_'+words.checked;
 if(lastActions!==key||rerender){
  lastActions=key;let html='';
  if(ending){
   if(act===0)html=labelAction('次日，再入园','data-direct="continue"','prominent')+openAction('幕间小注','interlude');
   else html=openAction('对看两声“去罢”','parallel')+labelAction('回到梅下','data-at="70"')+labelAction('走进潇湘馆 →','data-direct="honglou"','prominent');
  } else if(j===6){
   html='<div class="fullrow"><button id="dream" class="hold" aria-pressed="false">按住回到梦里</button><button id="toggleDream" aria-label="单击切换梦中与此刻" aria-pressed="false">切到梦中</button></div>'+openAction('湖山石','stone')+openAction('牡丹亭','pavilion')+excerpt(id,'细读此句');
  } else if(j===0)html=openAction('她读过的诗','poem')+excerpt(id);
  else if(j===1&&id!==13)html=instant('原来',10)+instant('都付与',12)+excerpt(id);
  else if(id===13)html=openAction('谁先离园','parallel')+excerpt(id);
  else if(j===2)html=openAction('“二八”何意','age')+instant('回看花墙',12)+excerpt(id);
  else if(j===3)html=openAction('她为什么没答','line31')+excerpt(id);
  else if(j===4)html=(id===41?instant('悄向',41)+instant('偶然',51)+instant('正好',53):openAction('为何“背却”','line41'))+excerpt(id);
  else if(j===5)html=instant('悄向',41)+instant('偶然',51)+instant('正好',53)+excerpt(id);
  else if(j===7)html=(id>=72?openAction('对看两声“去罢”','parallel'):openAction('未题的诗','line71'))+excerpt(id);
  if(returnView)html+=labelAction('继续阅读','data-direct="return"','recall');
  $('actions').innerHTML=html;
  if(j===6&&!ending)mountDream();
 }
 if(j===6&&!ending){
  const btn=$('dream'),single=$('toggleDream');btn.setAttribute('aria-pressed',holdName());single.setAttribute('aria-pressed',holdName());
  single.textContent=holdName()?'切回此刻':'切到梦中';
  $('actions').querySelector('.source-btn').dataset.view='line'+(holdName()?30:id);
 }
}
function refresh(){
 const w=where(),{j,id,prologue,cue,elapsed,part,ending}=w;const vision=j===6&&holdName();
 const visual=prologue?'mirror':ending?(act?'b5':'wake'):vision?'w0':onceMotion>=0?'reach':cue[1];
 stage.classList.toggle('cover',prologue);
 if(prologue)$('painting').setAttribute('aria-label',paintings.mirror);
 $('painting').classList.toggle('inspect',j===6&&!vision&&visual==='w1');
 if(!prologue){
  const frame=Math.min(11,Math.max(0,Math.floor(((onceMotion>=0?onceMotion:part)-.16)*5.2)));
  paint(visual,frame);
 }
 $('caption').hidden=prologue;$('hero').hidden=!prologue;$('firstLine').hidden=!words.checked;
 if(lastSection!==j){
  lastSection=j;[...$('episodes').children].forEach((b,i)=>{if(i===j%4)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  $('status').textContent=nameOf(j);address();
  prepare(hand[j]);prepare(chapters[j][0][1]);prepare(chapters[j].at(-1)[1]);
  if(j<7){prepare(chapters[j+1][0][1]);prepare(hand[j+1])}
  if(j===6)prepare('w0');
 }
 rail.value=pos[act];rail.setAttribute('aria-valuetext',chapterNames[j]+'，第'+Math.floor(pos[act])+'秒，共'+total[act]+'秒');
 $('timeline').style.setProperty('--progress',pos[act]/total[act]*100+'%');
 if(!prologue){
  const strKey=[id,ending,words.checked,vision].join('_');
  if(lastContent!==strKey){
   lastContent=strKey;
   const info=vision?chapters[3][0]:cue;
   const src=vision?'梦中 · 惊梦':exhibits[act]+' · '+acts[act];
   const head=vision?'柳枝未题':chapterNames[j];
   let slip='<div class="chapter-kicker" data-title="'+head+'">'+src+'<i></i></div>';
   if(ending){
    slip=act?'<div class="speaker">策展提问</div><h2 class="ending">心里有了话，<br>一个女子能把它<br>写在哪里？</h2><div class="speaker">下一展项　黛玉题帕</div>':'<div class="speaker">〈惊梦〉终</div><p class="ending">这一夜，<br>她没睡好。</p>';
   }else{
    slip+='<h2>'+head+'</h2>';
    if(words.checked)slip+='<div class="'+(info[2].includes('科介')?'kj':'')+'"><div class="speaker">'+info[2]+'</div><button class="verse" data-view="line'+(vision?30:id)+'" title="细读这一句">'+info[3].replaceAll('|','<br>')+'</button></div>';
   }
   $('slip').innerHTML=slip;
  }
  controls(w);
 }
 $('previous').disabled=prologue;
 $('next').disabled=ending&&act===1;
 ui('playback',playing?'pause':ending?'repeat':'play',playing?'暂停':ending?'重看本出':prologue?'播放':'继续');
}
function soundLevels(){
 const {id,ending,j}=where();
 let quiet=(id===12&&pos[0]-starts[1]>11.7)||id===13||(id===71&&pos[1]-starts[7]>7.5)||id>=72||j===6&&!holdName();
 return [quiet||ending?0:.62,(id===72||id===73&&pos[1]-starts[7]<14.2)?0:(j===6?.76:.46)];
}
let mix=0,pendingBoundary=null;
const playTrack=exhibitionAudio($('sound'),audioSync);
function audioSync(){
 let live=sound&&(where().prologue||playing||holdName()||getShotAfter>0||onceMotion>=0)&&!paper.open&&!document.hidden;
 cancelAnimationFrame(mix);
 if(!live){[music,birds].forEach(a=>a.pause());return;}
 for(const a of [music,birds]){if(a.paused){a.volume=0;playTrack(a)}}
 const adjust=()=>{let cont=false;const levels=soundLevels();[music,birds].forEach((a,i)=>{let d=levels[i]-a.volume;if(Math.abs(d)<.015)a.volume=levels[i];else{a.volume=Math.min(1,Math.max(0,a.volume+d*.087));cont=true}});if(cont)mix=requestAnimationFrame(adjust)};
 adjust();
}
function toggleSound(){
 sound=!sound;syncSoundButton();audioSync();
}
function syncSoundButton(){
 ui('sound',sound?'audio':'mute',sound?'静音':'开启声音');$('sound').setAttribute('aria-pressed',sound);
}
function resetDream(){hold=toggled=false;holdPointer=null;getShotAfter=0;onceMotion=-1;pausedTime=0}
function setPlay(value){
 if(value){resetDream();if(pendingBoundary!==null&&Math.abs(pendingBoundary-pos[act]-.04)<.001)pos[act]=pendingBoundary;pendingBoundary=null}playing=value;lastClock=performance.now();refresh();audioSync()
}
function begin(value=true){begun[act]=true;lastSection=-1;setPlay(value)}
function togglePlay(){
 if(where().prologue){begin();return}
 if(where().ending){pos[act]=0;lastSection=-1}
 setPlay(!playing)
}
function jump(id,go=false,keepReading=false){
 const [j]=split(id);if(j<0||j>7)return;
 if(!keepReading)returnView='';
 const other=j>>2;
 resetDream();
 if(act!==other){act=other;setNavigation()}
 begun[act]=true;pos[act]=timeOf(id);lastSection=-1;lastContent='';lastActions='';
 setPlay(go);address()
}
function turn(next,override=false){
 if(next===act&&!override){if(where().prologue)begin();return}
 resetDream();act=next;setNavigation();
 if(override)pos[act]=0;
 if(act===1||override)begun[act]=true;
 setPlay(override);address();
}
function step(d){
 const {j,prologue,ending}=where();
 if(prologue){jump(10,playing);return}
 if(ending&&d<0){jump(j*10);return}
 if(j===3&&d===1){if(ending){turn(1,true);return}pos[act]=total[act];setPlay(false);return}
 if(j===7&&d===1){pos[act]=total[act];setPlay(false);return}
 if(j===0&&d<0){resetDream();begun[0]=false;pos[0]=0;setPlay(false);address();return}
 jump((j+d)*10,playing,true)
}
function mountDream(){
 const el=$('dream');
 const down=e=>{
  if(hold||e.pointerType==='mouse'&&e.button!==0)return;
  if(e.pointerId!==undefined){holdPointer=e.pointerId;el.setPointerCapture(e.pointerId)}
  hold=true;toggled=false;getShotAfter=0;onceMotion=-1;setPlay(false);
 };
 const release=e=>{
  if(!hold||e.pointerId!==undefined&&e.pointerId!==holdPointer)return;
  hold=false;holdPointer=null;getShotAfter=reduced.checked?0:performance.now()+2000;pos[1]=starts[6];refresh();audioSync();
 };
 el.oncontextmenu=e=>e.preventDefault();
 el.onpointerdown=down;
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=release;
 el.onpointermove=e=>{if(!hold||e.pointerId!==holdPointer)return;const z=el.getBoundingClientRect();if(e.clientX<z.left||e.clientY<z.top||e.clientX>z.right||e.clientY>z.bottom)release(e)};
 el.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)down(e)}};
 el.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();release(e)}};
 el.onblur=release;
 $('toggleDream').onclick=()=>{toggled=!holdName();hold=false;onceMotion=-1;if(!toggled)pos[1]=starts[6];getShotAfter=toggled||reduced.checked?0:performance.now()+2000;setPlay(false)};
}
function ticker(t){
 if(playing&&!paper.open&&!document.hidden){
  let old=where(),oldLev=soundLevels();
  pos[act]=Math.min(total[act],pos[act]+Math.min(.24,Math.max(0,(t-lastClock)*.001)));
  let w=where();
  if(w.ending){setPlay(false)}
  else if(w.j!==old.j&&$('manual').checked){pos[act]=starts[w.j]-.04;pendingBoundary=starts[w.j];setPlay(false)}
  else if(w.id!==old.id||oldLev.some((level,i)=>level!==soundLevels()[i])){refresh();audioSync()}
  else if(moving[w.cue[1]]||t-direction>=80){refresh();direction=t}
 }
 if(getShotAfter&&t>=getShotAfter){getShotAfter=0;onceMotion=0;pausedTime=t}
 if(onceMotion>=0&&!paper.open){onceMotion=(t-pausedTime)/1000;if(onceMotion>3.3){onceMotion=-1;audioSync()}refresh()}
 lastClock=t;requestAnimationFrame(ticker)
}
const sourceLink=i=>'<a href="https://zh.wikisource.org/zh-hans/牡丹亭/'+editions[i][2]+'" target="_blank" rel="noopener noreferrer">'+editions[i][0]+'〈'+editions[i][1]+'〉</a>';
const inlineLink=(label,key)=>'<button class="inline" data-view="'+key+'">'+label+'</button>';
const jumpbar=(ids,short=false)=>'<div class="jumpbar">'+ids.map(id=>{
 const [j,k]=split(id);
 let label=chapters[j][k][3].replaceAll('|','').replace(/^（|）$|[，。！？]$/g,'');
 const shortCues={0:'梦回莺啭',1:'菱花偷人半面',2:'三春好处无人见',3:'不到园林',10:'原来',12:'都付与',13:'杜丽娘说“去罢”',20:'二八',21:'光阴如过隙',22:'怀人',23:'伏几而眠',30:'持柳邀诗',31:'欲言又止',32:'如花美眷',34:'母亲叮嘱',40:'早膳',41:'悄向',42:'独自过门',51:'偶然',52:'俺随后便来',53:'正好',60:'可是与似',61:'垂杨线',62:'寻来寻去',71:'悔不与题笺',72:'春香说“去罢”',73:'作行又住'};label=shortCues[id]||label;
 return '<button class="jump" data-shot="'+id+'">'+icon('play')+(short?'看这一幕':exhibits[j>>2]+' · '+label)+'</button>'
}).join('')+'</div>';
const src=s=>'<div class="source">'+s+'</div>';
const note=s=>'<p class="imprint">'+s+'</p>';
const lineHTML=id=>{const [j,k]=split(id),cue=chapters[j][k];return src('〈'+exhibits[j>>2]+'〉　'+cue[2])+'<blockquote>'+cue[3].replaceAll('|','')+'</blockquote><p>'+cue[4]+'</p>'};
function references(ids){return '<h4>剧本文本</h4>'+note('汤显祖《牡丹亭》，维基文库简体显示本。唱词与说白节选依展览分行，标点略作调整。括号内为科介，提示台上动作。')+'<div class="edition-links">'+ids.map(sourceLink).join('')+'</div>'}
const pageTitle=s=>'<h2>'+s+'</h2>';
const themeIntro=['她从什么时候开始，为自己的年岁着急？','哪些话她要等春香走后才肯说？','那一枝柳，为什么偏偏要她题诗？','同样是去花园，第二回她多做了什么？'];
function readingPage(key){
 let title='春色与梦痕',html='';
 if(key==='themes'){
  title='按主题读';html=pageTitle('四读《牡丹亭》')+
  '<div class="contents">'+motifs.map((label,i)=>'<button data-view="topic'+i+'">'+label+'<small>'+themeIntro[i]+'</small></button>').join('')+'</div>'+note('文学中的女性　从《诗经》到《红楼梦》');
 } else if(key.startsWith('topic')){
  let i=+key.slice(5);title='按主题读';html=pageTitle(motifs[i])+'<p>'+themeIntro[i]+'</p>'+
  topicEssays[i].map(([heading,text,ids])=>'<h3>'+heading+'</h3><p>'+text+'</p>'+jumpbar(ids)).join('')+
  '<hr><div class="jumpbar">'+inlineLink('四个主题','themes')+inlineLink('接着读 · '+motifs[(i+1)%4],'topic'+((i+1)%4))+'</div>'+references(i===1?[0,1,3,4,5]:i===3?[2,3,5]:[3,5]);
 } else if(key==='full'){
  title='读全文 · 策展读本';
  html=src('文学中的女性　从《诗经》到《红楼梦》')+pageTitle('春色与梦痕')+
  '<p>在《牡丹亭》里，杜丽娘两次从园中出来，都有一句“去罢”。第一次是她催春香，第二次却是春香催她。隔着一场梦，同一条归路，怎么忽然变得这样难走？</p>'+
  '<div class="jumpbar"><button class="inline" data-scroll="chapter0">第十出　惊梦</button><button class="inline" data-scroll="chapter4">第十二出　寻梦</button><button class="inline" data-scroll="editions">剧本原文</button></div>';
  for(let j=0;j<8;j++){
   const i=j>>2;html+='<article id="chapter'+j+'">';
   if(j%4===0)html+=src(acts[i]+'　'+exhibits[i])+plateHTML(i?'w1':'a0');
   html+='<h3>'+chapterNames[j]+'</h3><p>'+chaptersEssay[j]+'</p>'+jumpbar([10*j],true)+
    '<details><summary>细读本节曲文与宾白</summary>'+chapters[j].map((_,k)=>lineHTML(j*10+k)+jumpbar([10*j+k],true)).join('')+'</details>';
   if(j===0)html+=inlineLink('她读过的诗','poem');
   if(j===3)html+=inlineLink('幕间 · 春香也挨了训','interlude');
   if(j===7)html+=inlineLink('对看两声“去罢”','parallel');
   html+='</article>';
  }
  html+='<hr>'+src('策展提问')+'<blockquote>'+question+'</blockquote>'+note('下一展项　《红楼梦》黛玉题帕')+'<hr><div id="editions">'+references([0,1,2,3,4,5])+'</div>'+note('展画与人物片段为艺术创作。为便于对照两次游园，展中将邀诗时的柳枝、亭栏和湖山石置于同一幅画中。')+inlineLink('按主题再读一遍','themes');
 } else if(key.startsWith('line')){
  const id=+key.slice(4),[j]=split(id);
  title='曲文细读 · '+exhibits[j>>2];
  html=pageTitle(chapterNames[j])+lineHTML(id)+jumpbar([id],true)+'<h4>这一幕里</h4><p>'+chaptersEssay[j]+'</p>';
  if(j===0)html+=inlineLink('她读过的诗','poem');
  if(j===2)html+=inlineLink('“二八”何意','age');
  if(id===13||id===72||id===73)html+=inlineLink('对看两声“去罢”','parallel');
  
  let i=[0,0,0,2,1,3,2,3][j];
  html+='<hr><div class="jumpbar">'+inlineLink('读主题 · '+motifs[i],'topic'+i)+inlineLink('读全文','full')+'</div>'+references([j<4?3:5]);
 } else if(key==='age'){
  title='词语小注 · 惊梦';html=pageTitle('“二八”是十六岁')+lineHTML(20)+'<p>她第一次明白说出年岁，放在由园中折回闺房的那一段独白里。重看她方才在园中惋惜的花，便多了一层意思。</p>'+plateHTML('a2')+jumpbar([12,20])+references([3]);
 } else if(key==='poem'){
  title='前情 · 训女、闺塾、肃苑';html=pageTitle('她读过的诗')+
  '<h3>先生怎样讲〈关雎〉</h3><p>杜宝请先生来，盼女儿读了书，日后好和丈夫谈论。陈最良为她讲《诗经》的开篇，把〈关雎〉里的情意归到后妃之德和宜室宜家上。</p>'+
  '<h3>谁最先提起花园</h3><p>春香从学堂溜出去，回来告诉杜丽娘，宅后原来有一座花园。小姐当时还责怪她。到〈肃苑〉，却从春香口中得知，提议游园的是自己，亲手翻历书拣日子的是小姐。</p>'+
  '<h3>独处时，她想起什么</h3><p>游园回来，杜丽娘记起读过的诗词乐府。古时女子逢春也会动情，如今读来，竟像在讲自己的遭遇。书中教女儿如何与丈夫相处，她先读出了自己盼望相逢的心。</p>'+jumpbar([2,20])+references([0,1,2,3]);
 } else if(key==='interlude'){
  title='幕间 · 第十一出';html=pageTitle('春香也挨了训')+'<p>杜母先嘱咐女儿少去后园，又在〈慈戒〉里把春香叫到跟前，追问是谁领小姐去的。春香跟着游了一回园，从此又得担起劝阻小姐的责任。</p><p>到第二天，春香端来早饭，提起夫人的吩咐。杜丽娘心里却还搁着另一件事。</p>'+jumpbar([34,40])+references([3,4,5]);
 } else if(key==='stone'||key==='pavilion'){
  const s=key==='stone';title='石边空处 · 寻梦';html=pageTitle(s?'那一答可是湖山石边':'这一答似牡丹亭畔')+plateHTML(s?'w0':'w1')+'<p>'+(s?'“可是”带着试探。那块石头和梦中的位置仿佛相合，她却还要向自己问一句。昨天是书生领路，今天她只能靠那几句话辨认。':'“似”比认定多留了一分迟疑。近处有栏，远处是亭，她愈认得眼前的地方，愈想起昨日指给她看的人。')+'</p>'+jumpbar([30,60])+references([3,5]);
 } else if(key==='parallel'){
  title='人物行动 · 两次离园';html=pageTitle('两声“去罢”')+
  plateHTML('a0')+src('第十出〈惊梦〉　杜丽娘 · 宾白')+'<blockquote>去罢。</blockquote><p>春香还没有看够，先催着回去的却是杜丽娘。满园春色带给她的疑问，她要等回到房中才说。</p>'+jumpbar([13],true)+
  plateHTML('b5')+src('第十二出〈寻梦〉　春香 · 宾白')+'<blockquote>去罢。</blockquote>'+src('杜丽娘 · 科介')+'<blockquote>（作行又住介）</blockquote><p>昨天想留下的人催着走了。杜丽娘本来已经迈步，却又停下。她说起了那首未写的诗，春香还不知道那是写给谁的。</p>'+jumpbar([72,73])+inlineLink('回到梅下','endmeadow')+references([3,5]);
 }
 return {title,html};
}
const rememberDetails={};
function saveRead(){
 if(!reading)return;
 readScroll[reading]=folio.scrollTop;
 rememberDetails[reading]=[...folio.querySelectorAll('details')].map(x=>x.open);
}
function read(key,back=false){
 if(key==='endmeadow'){dismiss();jump(70);return}
 if(paper.open){saveRead();if(!back&&key!==reading)stack.push(reading)}
 else{
  if(!back)stack=[];getShotAfter=0;hold=false;setPlay(false);$('prefs').hidden=true;$('settings').setAttribute('aria-expanded',false);
 }
 const page=readingPage(key);reading=key;
 $('paperName').textContent=page.title;folio.innerHTML=page.html;
 [...folio.querySelectorAll('details')].forEach((d,i)=>{d.open=!!rememberDetails[key]?.[i]});
 $('backRead').hidden=!stack.length;
 $('backRead').textContent=stack.at(-1)==='themes'?'四个主题':stack.at(-1)==='full'?'返回读本':'返回上文';
 if(!paper.open)paper.showModal();audioSync();
 folio.focus({preventScroll:true});folio.scrollTop=readScroll[key]||0;
}
function dismiss(remember=false){
 if(!paper.open)return;
 saveRead();if(remember){returnView=reading;savedView=stack.slice()}else{returnView='';savedView=[]}
 reading='';paper.close();lastActions='';if(onceMotion>=0)pausedTime=performance.now()-onceMotion*1000;refresh()
}
$('backRead').onclick=()=>{if(stack.length)read(stack.pop(),true)};
$('backScene').onclick=$('close').onclick=()=>dismiss();
paper.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
paper.addEventListener('click',e=>{if(e.target===paper&&e.clientX<paper.getBoundingClientRect().left)dismiss()});
$('themes').onclick=()=>read('themes');$('read').onclick=()=>read('full');$('firstLine').onclick=()=>read('line0');
$('painting').addEventListener('click',e=>{
 if(!$('painting').classList.contains('inspect'))return;
 const image=screen.querySelector('.shown.wide');if(!image)return;
 const r=image.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;
 if(x<0||x>1||y<0||y>1)return;
 if(y<.47&&x>.38&&x<.96)read('pavilion');
 else if(y>=.4&&x>.32&&x<.77)read('stone');
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(btn){
  let d=btn.dataset;
  if(d.at!==undefined)jump(+d.at,false,true);
  if(d.shot!==undefined){dismiss(true);jump(+d.shot,false,true)}
  if(d.view)read(d.view);
  if(d.scroll){let dest=$(d.scroll);if(dest)folio.scrollTo({top:dest.offsetTop-folio.offsetTop-10,behavior:reduced.checked?'instant':'smooth'})}
  if(d.direct==='honglou')document.getElementById('toHonglou').click();if(d.direct==='continue')turn(1,true);
  if(d.direct==='start')jump(0,true);
  if(d.direct==='return'&&returnView){stack=savedView.slice();read(returnView,true)}
 }
 if(!e.target.closest('#prefs,#settings')&&!$('prefs').hidden)showPrefs(false)
});
function showPrefs(yes){$('prefs').hidden=!yes;$('settings').setAttribute('aria-expanded',yes);if(yes){resetDream();setPlay(false);$('closePrefs').focus()}}
$('settings').onclick=()=>showPrefs($('prefs').hidden);$('closePrefs').onclick=()=>{showPrefs(false);$('settings').focus()};
$('replay').onclick=()=>{showPrefs(false);if(act===0){pos[0]=0;begun[0]=false;lastSection=-1;setPlay(false);address()}else jump(40,true)};
for(const selection of [reduced,words,$('manual')])selection.onchange=()=>{setting(selection.id,selection.checked);applyMotion();if(reduced.checked){getShotAfter=0;onceMotion=-1}lastContent='';refresh();audioSync()};
$('enter').onclick=()=>{pos[0]=4.7;begin()};$('playback').onclick=togglePlay;$('sound').onclick=toggleSound;
$('act0').onclick=()=>turn(0);$('act1').onclick=()=>turn(1);
$('previous').onclick=()=>step(-1);$('next').onclick=()=>step(1);
rail.oninput=()=>{begun[act]=true;pos[act]=+rail.value;resetDream();setPlay(false);address()};
$('fs').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('fs').hidden=true}};
if(!document.fullscreenEnabled)$('fs').hidden=true;
document.addEventListener('fullscreenchange',()=>ui('fs',document.fullscreenElement?'unfull':'full',document.fullscreenElement?'退出全屏':'全屏'));
document.addEventListener('keydown',e=>{
 if(paper.open||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'){if(!$('prefs').hidden){showPrefs(false);$('settings').focus()}else if(holdName()){resetDream();refresh();audioSync()}return}
 if(e.target.closest('input,#prefs,#dream')||!$('prefs').hidden)return;
 if(e.key===' '&&(!e.target.closest('button')||!e.target.matches(':focus-visible'))){e.preventDefault();if(!e.repeat)togglePlay()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
});
function blurPause(){if(holdName()||getShotAfter||onceMotion>=0)resetDream();if(playing||sound)setPlay(false);else refresh();cancelAnimationFrame(mix);birds.pause();music.pause()}
window.addEventListener('blur',blurPause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurPause();else if(where().prologue)audioSync()});
function route(){
 const m=location.hash.match(/^#(jingmeng|xunmeng)(?:\/([1-4]))?$/);
 if(m&&(m[1]==='xunmeng'||m[2]))jump(((m[1]==='xunmeng'?4:0)+(+(m[2]||1))-1)*10);
 else{pos[0]=0;begun[0]=false;act=0;setNavigation();setPlay(false)}
}
window.addEventListener('hashchange',route);
window.addEventListener('focus',()=>{if(where().prologue)audioSync()});
function light(){
 const canvas=$('dust'),ctx=canvas.getContext('2d'),fill=()=>{canvas.width=innerWidth;canvas.height=innerHeight};
 fill();window.addEventListener('resize',fill);
 const motes=Array.from({length:33},(_,i)=>[Math.random(),Math.random(),.4+.98*Math.random(),i*19,4+Math.random()*11]);
 let last=0;
 function scene(t){
  requestAnimationFrame(scene);
  if(t-last<50)return;
  const w=canvas.width,h=canvas.height;
  if(!stage.classList.contains('cover')||reduced.checked||paper.open){if(last!==-1){ctx.clearRect(0,0,w,h);last=-1}return}
  last=t;ctx.clearRect(0,0,w,h);let s=t/1000;
  for(let [x,y,r,n,speed] of motes){
   const op=(.5+.48*Math.sin(s*.55+n))*.43;
   ctx.fillStyle='rgba(250,222,161,'+op+')';ctx.beginPath();
   ctx.arc((x*w+Math.cos(s*.25+n)*12+2*s)%w,(y*h-s*speed%h+h)%h,r,0,Math.PI*2);ctx.fill();
  }
 }
 requestAnimationFrame(scene)
}
syncSoundButton();setNavigation();route();light();requestAnimationFrame(ticker);
