const one=s=>document.querySelector(s)
const hero=one('.hero'), stage=document.createElement('div')
stage.className='night'
stage.setAttribute('aria-hidden','true')
stage.innerHTML='<div class="branch upper"></div><div class="branch inner"></div><div class="branch lower"></div><div class="branch lake"></div><canvas class="ember" width="68" height="140"></canvas><div class="window"></div>'
hero.prepend(stage)
const motion=document.createElement('button')
motion.className='motion'
hero.append(motion)
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
function fit(){
 const w=hero.clientWidth,h=hero.clientHeight
 if(!w)return
 const ratio=1,small=innerWidth<=540
 const height=small?h*.79:Math.max(h,w/ratio),width=height*ratio
 Object.assign(stage.style,{width:width+'px',height:height+'px',left:(w-width)*(small?.84:innerWidth<=760?.75:.5)+'px',top:(small?0:(h-height)/2)+'px'})
}
new ResizeObserver(fit).observe(hero)
fit()
function wind(on){
 stage.classList.toggle('quiet',!on)
 motion.innerHTML=(on?'Ⅱ　暂停动效':'▷　开启动效')
 motion.setAttribute('aria-pressed',String(on))
}
wind(!reduce.matches)
motion.onclick=()=>wind(stage.classList.contains('quiet'))
reduce.addEventListener('change',()=>wind(!reduce.matches))
one('.verse div').innerHTML=['眼空蓄泪泪空垂，','暗洒闲抛却为谁？','尺幅鲛绡劳惠赠，','叫人焉得不伤悲！'].map((s,i)=>'<span class="segment">'+s.replace(/空|为谁|鲛绡|惠赠/g,k=>'<button class="term" aria-controls="poemNote" aria-expanded="false">'+k+'</button>')+'</span>'+(i===1?'<br>':'')).join('')
one('.verse aside').id='poemNote'
const lines=all('.segment')
const comments=[
['蓄泪 · 泪空垂','把两个「泪」字连起来读。前一个字收住「蓄泪」，后一个又领起「泪空垂」。一句诗的停顿之间，眼泪已从眼中落下。'],
['暗洒 · 却为谁','「暗」把读者带回探病的那一刻。她怕凤姐看见红肿的眼睛，却盼着有一个人能看懂。问到「谁」，诗声停了一停。'],
['尺幅 · 劳惠赠','「谁」的答案就在「赠」字里。试想读者手里也拿着这方帕子，便能看出诗里省去的名字，正是把帕子送来的人。'],
['焉得 · 不伤悲','把「焉得不伤悲」换成「我很伤悲」，语气有什么不同？反问中多了一层无可奈何。她知道自己为谁流泪，仍不知道两人将来如何。']
]
const pairs=all('.two article')
one('.two').insertAdjacentHTML('beforebegin','<div class="hint">点开前两句或后两句，逐句读。选中一句，帕上的诗也会随之标亮。</div>')
function light(i){
 lines.forEach((l,n)=>l.classList.toggle('lit',i===n))
}
pairs.forEach((a,j)=>{
 const title=a.querySelector('h3').textContent,txt=a.querySelector('p').textContent
 a.innerHTML='<h3><button class="openPair" aria-controls="pair'+j+'" aria-expanded="false">'+title+'<span>＋</span></button></h3><p>'+txt+'</p><div class="more" id="pair'+j+'" hidden><div class="choose"></div><div class="explain" aria-live="polite"></div><button class="back">回看帕上原句</button></div>'
 const head=a.querySelector('button'),more=a.querySelector('.more'),box=a.querySelector('.choose')
 function pick(i){
  if(from && !lines[i].contains(from))closeNote()
  light(i)
  box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.n===i)))
  a.querySelector('.explain').innerHTML='<b>'+comments[i][0]+'</b>'+comments[i][1]
  a.querySelector('.back').onclick=()=>{light(i);one('.verse').scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'})}
 }
 for(let i=j*2;i<j*2+2;i++){
  const b=document.createElement('button')
  b.dataset.n=i;b.textContent=lines[i].textContent;b.onclick=()=>pick(i);box.append(b)
 }
 a.togglePair=(open,i=j*2)=>{
  more.hidden=!open
  head.setAttribute('aria-expanded',String(open))
  head.querySelector('span').textContent=open?'−':'＋'
  if(open){pairs.forEach(p=>{if(p!==a)p.togglePair(false)});pick(i)}
 }
 head.onclick=()=>{const before=head.getBoundingClientRect?.().top;closeNote();if(!more.hidden)light(-1);a.togglePair(more.hidden);if(before!=null&&window.scrollBy)window.scrollBy(0,head.getBoundingClientRect().top-before)}
})
all('.verse .term').forEach(t=>{
 const i=lines.indexOf(t.parentNode)
 function read(){show(t);pairs[Math.floor(i/2)].togglePair(true,i)}
 t.onfocus=()=>{if(keyboard&&!skip)read()}
 t.onclick=()=>{if(from===t&&!keyboard)closeNote();else read()}
})
const proof=[
 ['避见凤姐','「你瞧瞧我的眼睛，又该他们取笑儿开心了。」','黛玉想从后院离开。她还没有说出心事，一双哭红的眼睛就可能替她泄露心事。'],
 ['袭人进言','「虽说是姊妹们，到底是男女之分」','这是袭人对王夫人说的话。读者听见了这番议论，黛玉并不在场。她所担心的闲话，在旁人的谈论里已有了回声。'],
 ['掌灯题帕','「也想不起嫌疑避讳等事」','方才还怕「私相传递」，此刻却顾不得避嫌。她一时能把心事写下来，却未必能让这首诗再经旁人的手送出去。']
]
const evidence=document.createElement('div')
evidence.className='evidence'
evidence.innerHTML='<b>回到第三十四回</b><div class="choose"></div><div aria-live="polite" class="compare"></div>'
one('#write section:last-of-type h2').after(evidence)
proof.forEach(([label,quote,idea],i)=>{
 const b=document.createElement('button');b.textContent=label
 b.onclick=()=>{
  all('.evidence button').forEach(k=>k.setAttribute('aria-pressed',String(k===b)))
  evidence.querySelector('.compare').innerHTML='<blockquote>'+quote+'</blockquote>'+idea
 }
 evidence.querySelector('.choose').append(b)
 if(!i)b.click()
})

// Resample a single continuous patch of the painted flame. The wick stays at y=435.
function lightWick(){
 const patch=one('.ember'),ctx=patch.getContext?.('2d')
 if(!ctx)return
 const art=new Image()
 art.onload=()=>{
  let raf=0,prev=-100,elapsed=0
  function draw(t){
   const height=43+1.6*Math.sin(t*2.9)+1.05*Math.sin(t*5.7)+.55*Math.cos(t*8.2)
   const tilt=1.5*Math.sin(t*2.15)+.7*Math.sin(t*4.3+.9)+.32*Math.cos(t*7.9)
   const top=435-height
   // Monotone mapping keeps the painted tip, core and base in one silhouette.
   for(let j=0;j<140;j++){
    const y=300+j,u=Math.min(1,Math.max(0,(435-y)/height))
    const sy=y>=435?y:y<top?300+(y-300)*58/(top-300):435-77*u
    const dx=tilt*u*u*Math.min(1,j/60)
    ctx.drawImage(art,1210-dx,sy,68,1,0,j,68,1)
   }
  }
  function frame(now){
   if(now-prev>45){elapsed+=Math.min(now-prev,80);draw(elapsed/1000);prev=now}
   raf=requestAnimationFrame(frame)
  }
  function resume(){
   cancelAnimationFrame(raf)
   if(!document.hidden&&!one('#read').hidden&&!stage.classList.contains('quiet')&&hero.getBoundingClientRect().bottom>0)raf=requestAnimationFrame(frame)
  }
  draw(0);resume()
  motion.addEventListener('click',resume)
  window.addEventListener('hashchange',resume)
  document.addEventListener('visibilitychange',resume)
  reduce.addEventListener('change',resume)
  new IntersectionObserver(resume).observe(hero)
 }
 art.src='lantern.webp'
}
lightWick()
// Illustrated readings
function picture(n,alt){
 const im=document.createElement('img')
 im.className='painting';im.src='scene'+n+'.webp';im.alt=alt;im.width=619;im.height=619
 return im
}
function fold(node,title){
 const details=document.createElement('details')
 details.innerHTML='<summary>'+title+'</summary>'
 node.before(details);details.append(node)
}
const heart=one('#read section:nth-of-type(2)')
const silk=document.createElement('div')
silk.className='album'
const feelingsBox=document.createElement('div')
heart.prepend(silk)
silk.append(picture(1,'月下竹影，两方旧帕叠在窗边'),feelingsBox)
;[...heart.children].filter(a=>a!==silk).forEach(a=>feelingsBox.append(a))
fold(feelingsBox.querySelector('p'),'细读「自然知道」与「细心搜求」')
buttons.forEach(b=>b.addEventListener('click',()=>{
 const f=one('#feeling')
 if(!reduce.matches&&f.animate)f.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:380})
}))
const verse=one('.verse'),folio=document.createElement('div')
folio.className='folio'
verse.before(folio)
folio.append(picture(0,'黛玉在窗下执笔题帕'),verse)
const replay=document.createElement('button')
replay.className='replay'
replay.textContent='重看落笔'
verse.append(replay)
function ink(){
 if(reduce.matches||!lines[0].animate)return
 lines.forEach((line,i)=>{
  line.getAnimations().forEach(x=>x.cancel())
  line.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:720,delay:640*i,fill:'backwards',easing:'ease-in-out'})
 })
}
replay.onclick=ink
if(typeof IntersectionObserver!=='undefined'){
 const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){ink();observer.disconnect()}},{threshold:.25})
 observer.observe(verse)
}
function stopInk(){lines.forEach(l=>l.getAnimations?.().forEach(x=>x.cancel()))}
verse.addEventListener('pointerdown',stopInk)
verse.addEventListener('focusin',stopInk)
fold(one('#write section .grid + p'),'学者视角 · 欧丽娟谈「泪」与「悲」')
const panel=document.createElement('div')
panel.className='story'
evidence.before(panel)
const plates=document.createElement('div')
plates.className='plates'
panel.append(evidence,plates)
const scenes=[picture(2,'黛玉掩面，从月洞门离开'),picture(3,'袭人向王夫人进言'),picture(0,'黛玉在帕上落笔')]
scenes.forEach(im=>plates.append(im))
function turn(i){
 scenes.forEach((im,j)=>{im.classList.toggle('visible',i===j);im.setAttribute('aria-hidden',String(j!==i))})
}
all('.evidence button').forEach((b,i)=>b.addEventListener('click',()=>turn(i)))
turn(0)
fold(one('#write section:last-of-type > p'),'再读袭人的顾虑')
