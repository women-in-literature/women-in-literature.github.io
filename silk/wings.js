// Each room supplies its own butterfly, including a high-contrast pointer for small controls.
(() => {
  const script = document.currentScript
  const room = Number(script.dataset.chapter)
  const art = new URL('wings/', script.src)
  const $ = s => document.querySelector(s)
  const seen = new WeakSet()
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const style = document.createElement('style')
  style.textContent = `
    @media(any-pointer:fine) {
      html.wing-loading:not(.using-wings), html.wing-loading:not(.using-wings) body,
      html.wing-loading:not(.using-wings) body * {cursor:var(--wing-idle) !important}
    }
    html.using-wings,html.using-wings body,html.using-wings body *,
    html.using-wings body *::after,html.using-wings body *::before,html.using-wings dialog::backdrop{
      cursor:none!important
    }
    #ink-pointer{
      position:fixed;top:0;left:0;z-index:2147483647;width:42px;height:42px;
      margin:0;padding:0;pointer-events:none;user-select:none;will-change:transform;
      filter:drop-shadow(0 1px 1px #ffefc0e0) drop-shadow(0 2px 2px #250e0f76);
    }
    #ink-pointer[hidden]{display:none}
    #ink-pointer img{position:static;display:block;width:100%;height:100%;object-fit:contain;
      pointer-events:none;transform-origin:50% 50%;animation:flit .24s ease-in-out infinite alternate}
    #ink-pointer.resting img{animation-duration:.65s;animation-name:alight}
    #ink-pointer.pressed img{animation:none;transform:scale(.66,.86)}
    @keyframes flit{from{transform:scaleX(.51) rotate(-6deg)}to{transform:scaleX(1.04) rotate(3deg)}}
    @keyframes alight{from{transform:scaleX(.74)}to{transform:scaleX(1)}}
    @media(prefers-reduced-motion:reduce){#ink-pointer img{animation:none}}
    #ink-pointer.still img{animation:none}
    .flight-layer {position:fixed;inset:0;z-index:18000;pointer-events:none;overflow:hidden}
    .flight-layer .silk-moth {
      position:absolute;left:0;top:0;pointer-events:none;
      width:clamp(43px,4.4vw,66px);height:clamp(43px,4.4vw,66px);
      filter:drop-shadow(0 2px 1.3px #301c1373) drop-shadow(0 0 1px #fff1c6) drop-shadow(0 .6px .8px #4a291a73);
      transform:translate(-50%,-50%);
    }
    .flight-layer .silk-moth[hidden]{display:none}
    .silk-moth .flight-art{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
    .silk-moth .flutter{width:100%;height:100%;transform:rotate(var(--tilt));perspective:130px}
    .silk-moth .flight-art{animation:wing-rest 5.3s ease-in-out infinite;transform-origin:50% 55%}
    .silk-moth.airborne .flight-art{animation:wing-stroke .24s ease-in-out infinite alternate}
    @keyframes wing-stroke{from{transform:scaleX(.52) rotateY(24deg)}to{transform:scaleX(1) rotateY(-4deg)}}
    @keyframes wing-rest{0%,15%,27%,100%{transform:scaleX(1)}7%,22%{transform:scaleX(.74) rotateY(12deg)}}
    @media(max-width:650px){.flight-layer .silk-moth{width:39px;height:39px}}
    @media(prefers-reduced-motion:reduce){.silk-moth .flight-art{animation:none!important}}
    .flight-layer.still .flight-art{animation:none!important}
  `
  document.head.append(style)
  const layer = document.createElement('div')
  layer.className = 'flight-layer'
  layer.setAttribute('aria-hidden','true')
  document.body.append(layer)
  // The four transparent cutouts, in order of their original file suffix.
  const chapters=[3,2,4,1,3]
  const wingURL = (id,rest=false) => art+'wing'+id+(rest?'-rest':'')+'.png'
  let species
  function chooseWings(){
    const next = room===4 && location.hash==='#readings' ? 4 : chapters[room]
    if(species === next) return
    species = next
    pointerImage.src=wingURL(next)
    document.documentElement.style.setProperty('--wing-idle','url("'+wingURL(next,true)+'") 16 16, auto')
    document.documentElement.classList.add('wing-loading')
  }
  const pointer=document.createElement('div')
  pointer.id='ink-pointer'
  pointer.hidden=true
  pointer.setAttribute('aria-hidden','true')
  const pointerImage=new Image()
  pointerImage.alt=''
  pointerImage.draggable=false
  pointer.append(pointerImage)
  document.body.append(pointer)
  chooseWings()
  const tour = Array.from(document.body.children).find(el=>el.shadowRoot?.querySelector('#tab'))?.shadowRoot

  const root=document.documentElement
  // Native modal dialogs paint above every z-index, including their backdrops.
  function pointerHost(){
    return tour?.querySelector('dialog[open]') || document.querySelector('dialog[open]') || document.body
  }
  if(tour) {
    const shadowStyle=document.createElement('style')
    shadowStyle.textContent=`
      :host-context(.using-wings) *,:host-context(.using-wings) dialog::backdrop{cursor:none!important}
      #ink-pointer{position:fixed;top:0;left:0;z-index:2147483647;width:42px;height:42px;pointer-events:none;filter:drop-shadow(0 1px 1px #ffefcc)}
      #ink-pointer img{display:block;width:100%;height:100%;object-fit:contain;animation:flit .25s infinite alternate ease-in-out}
      #ink-pointer.still img{animation:none}
      @keyframes flit{from{transform:scaleX(.45)}to{transform:scaleX(1)}}
    `
    tour.append(shadowStyle)
  }
  // Scatter by distance so a slow pointer never builds up a bright pool of gold.
  const gilding = (() => {
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;pointer-events:none;z-index:2147483646'
    document.body.append(canvas)
    const pen = canvas.getContext('2d')
    if(!pen)return {fly(){},move(){},stop(){},pause(){}}
    const foil = []
    const flights = new Map()
    const hand = {}
    const paints = ['#9c681b','#cb902b','#dca839','#edc45f','#ffe7a3']
    let frame = 0, disabled = quiet.matches, scale
    const rand = (a,b) => a + Math.random()*(b-a)
    function fit(){
      scale = Math.min(devicePixelRatio || 1,2)
      canvas.width = Math.round(innerWidth*scale)
      canvas.height = Math.round(innerHeight*scale)
      pen.setTransform(scale,0,0,scale,0,0)
      hand.x = undefined
    }
    function speck(x,y,time,tiny){
      const angle = rand(0,Math.PI*2)
      const side = rand(1, tiny ? 10 : 6)
      foil.push({
        x:x+Math.sin(angle)*side,y:y+Math.cos(angle)*side,
        size:tiny?rand(.7,1.28):rand(1.55,3.65),
        born:time, life:rand(850,1550), drift:rand(-9,9), fall:rand(6,20),
        color:paints[Math.floor(Math.random()*paints.length)], angle
      })
      if(foil.length>130)foil.shift()
    }
    function mark(source,x,y,now){
      const distance=Math.hypot(x-source.x,y-source.y)
      if(source.x===undefined || now-source.time>165 || distance>innerWidth*.6){
        Object.assign(source,{x,y,time:now,step:rand(8,16)})
        return
      }
      if(distance<1)return
      let step=source.step
      while(step<distance){
        const t=step/distance, a=source.x+(x-source.x)*t, b=source.y+(y-source.y)*t
        speck(a,b,now,Math.random()<.35)
        if(Math.random()<.48)speck(a,b,now,true)
        step+=rand(9,21)
      }
      Object.assign(source,{x,y,time:now,step:step-distance})
    }
    function paint(now){
      frame=0
      for(const [el,trail] of flights){
        if(el.hidden || trail.animation.playState!=='running'){
          flights.delete(el)
          continue
        }
        const progress=trail.animation.effect.getComputedTiming().progress
        if(progress<.05 || progress>.96 || el.style.opacity==='0')continue
        const box=el.getBoundingClientRect()
        mark(trail,box.left+box.width/2,box.top+box.height/2,now)
      }
      pen.clearRect(0,0,innerWidth,innerHeight)
      for(let i=foil.length-1;i>=0;i--){
        const f=foil[i], t=Math.max(0,(now-f.born)/f.life)
        if(t>=1){foil.splice(i,1);continue}
        const glint=Math.pow(Math.sin(t*5+f.angle),6)
        pen.save()
        pen.translate(f.x+t*f.drift,f.y+t*t*f.fall)
        pen.rotate(f.angle+t*1.7)
        pen.globalAlpha=(.8+.2*glint)*(1-t*t)
        const r=f.size
        pen.fillStyle='#72430d7d'
        pen.fillRect(-r*.54,-r*.28,r*1.12,r*.89)
        pen.fillStyle=glint>.75?'#ffdf75':f.color
        pen.fillRect(-r*.5,-r*.48,r,r*.83)
        if(r>1.45){
          pen.fillStyle='#fff0b8'
          pen.fillRect(-r*.5,-r*.48,r*.81,.67)
        }
        pen.restore()
      }
      if(foil.length || flights.size)wake()
    }
    function wake(){
      if(!frame)frame=requestAnimationFrame(paint)
    }
    function clear(){
      flights.clear()
      foil.length=0
      hand.x=undefined
      cancelAnimationFrame(frame)
      frame=0
      pen.clearRect(0,0,innerWidth,innerHeight)
    }
    window.addEventListener('resize',fit)
    document.addEventListener('visibilitychange',clear)
    window.addEventListener('pagehide',clear)
    fit()
    return {
      fly(el,animation){
        if(disabled || !pen)return
        flights.set(el,{animation})
        wake()
      },
      move(e){
        if(disabled || !pen || e.type!=='pointermove')return
        mark(hand,e.clientX,e.clientY,performance.now())
        if(foil.length)wake()
      },
      stop(){hand.x=undefined},
      pause(value){
        if(disabled!==value){
          disabled=value
          if(disabled)clear()
        }
      }
    }
  })()
  function resetPointer(){
    gilding.stop()
    pointer.hidden=true
    for (const hint of layer.children)hint.style.opacity=''
    pointer.classList.remove('pressed')
    root.classList.remove('using-wings')
  }
  let locationX=0,locationY=0
  function track(e){
    locationX=e.clientX
    locationY=e.clientY
    if(e.pointerType!=='mouse' || !pointerImage.naturalWidth || !pointerImage.complete) {
      resetPointer()
      return
    }
    gilding.move(e)
    const el=e.composedPath().find(x=>x instanceof Element) || document.body
    const host=pointerHost()
    if(pointer.parentNode!==host)host.append(pointer)
    const clickable=el.closest('a,button,select,summary,[role=button],input[type=button]')
    pointer.classList.toggle('resting',!!clickable)
    pointer.classList.toggle('pressed',!!e.buttons)
    // Keep the thorax at the exact point of contact, including transformed dialogs.
    pointer.hidden=false
    const wrapper=pointer.offsetParent
    const box=wrapper?.getBoundingClientRect()
    const x=e.clientX-(box?box.left+wrapper.clientLeft-wrapper.scrollLeft:0)
    const y=e.clientY-(box?box.top+wrapper.clientTop-wrapper.scrollTop:0)
    pointer.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
    pointer.hidden=false
    if(!root.classList.contains('using-wings'))root.classList.add('using-wings')
    for (const hint of layer.children){
      hint.style.opacity=(!hint.hidden && Math.hypot(e.clientX-parseFloat(hint.style.left),e.clientY-parseFloat(hint.style.top))<36)?'0':''
    }
  }
  for(const event of ['pointermove','pointerdown','pointerup','pointerover'])document.addEventListener(event,track,{capture:true,passive:true})
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)resetPointer()},true)
  window.addEventListener('blur',resetPointer)
  document.addEventListener('visibilitychange',resetPointer)
  pointerImage.addEventListener('error',()=>{resetPointer();root.classList.remove('wing-loading')})
  function visible(el){
    if (!el || !el.isConnected || el.disabled || el.closest('[hidden],[inert]')) return false
    const r=el.getBoundingClientRect()
    if(!r.width || !r.height || r.bottom<5 || r.top>innerHeight-12 || r.right<1 || r.left>innerWidth-1) return false
    const css=getComputedStyle(el)
    if(css.visibility!=='visible'||css.pointerEvents==='none')return false
    return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
  }
  const pick=(...selectors)=>{
    for (const selector of selectors){
      const hit=Array.from(document.querySelectorAll(selector)).find(visible)
      if(hit)return hit
    }
  }
  const fresh=selector=>Array.from(document.querySelectorAll(selector)).find(el=>!seen.has(el) && visible(el))
  function suggestion(){
    if(tour?.querySelector('dialog[open]') || document.querySelector('dialog[open]')) return
    switch(room){
      case 0: return pick('.start-link a')
      case 1: return fresh('#readers button,#slips button') || pick('footer .next')
      case 2:
        if(pick('#prefs:not([hidden]) button'))return
        if(visible($('#enter')))return $('#enter')
        if($('#playback')?.dataset.type==='pause' && !pick('#actions [data-direct]'))return
        return pick('#actions [data-direct]', '#actions .source-btn:not([data-reviewed])', '#toggleDream[aria-pressed=false]', '#next:not(:disabled)', '#act1')
      case 3:
        return pick('main .enter') || fresh('a.tour, a[href="index.html#read"]') || fresh('main .hot:not(.seen),.five button:not(.read),#all') ||
               pick('.actions .primary','.actions a[href*="compare"]')
      case 4:
        if($('.hero')?.getBoundingClientRect().bottom>innerHeight*.6)return
        return fresh('.term[aria-expanded=false],.hotspots [data-scene]') ||
          pick('a[href$="#exit"]','nav [data-page="readings"]:not([aria-current=page])')
    }
  }

  function makeGuide(boat=false){
    const perch=document.createElement('div')
    perch.className='silk-moth'
    perch.hidden=true
    perch.innerHTML='<div class="flutter"><img class="flight-art" alt="" draggable="false"></div>'
    const picture=perch.querySelector('img')
    layer.append(perch)
    let last, landing, flight
    function rest(){
      perch.classList.remove('airborne')
      if(flight)flight.cancel()
      flight=null
    }
    function update(target,still){
      const kind=boat?4:species
      const previous=landing
      if(!target){
        rest();perch.hidden=true;last=null
        return
      }
      const b=target.getBoundingClientRect()
      const side=b.right+38<innerWidth
      const r=innerWidth<=650?18:Math.min(32,Math.max(20,innerWidth*.02))
      let x=side?b.right+4:b.left-6, y=b.top+3
      if(boat){x=b.left+b.width*.49;y=b.bottom-b.height*.58-17}
      if(target.matches('.hot,.door')){x=b.left+b.width*.5;y=b.top-10}
      if(target.matches('#readers button')){x=b.left+Math.min(29,b.width*.11);y=b.top+3}
      if(target.matches('#actions button,.actions button,.actions a,.five button')){
        x=b.left+3;y=b.top-9
      }
      if(target.matches('nav a,.term,#slips button')){
        x=b.left+3;y=b.top-7
      }
      if(target.matches('#next,.next')){x=b.left+1;y=b.top+3}
      x=Math.max(r,Math.min(innerWidth-r,x))
      y=Math.max(r,Math.min(innerHeight-r,y))
      const change=last!==target || picture.dataset.kind!==String(kind)
      if(!change && Math.abs(x-landing.x)<.5 && Math.abs(y-landing.y)<.5 && !still)return
      if(change){
        picture.dataset.kind=kind
        picture.src=wingURL(kind)
        perch.style.setProperty('--tilt',boat?'14deg':side?'-14deg':'10deg')
      }
      const first=!previous
      const before=perch.getBoundingClientRect()
      const startX=perch.hidden?previous?.x:before.left+before.width/2
      const startY=perch.hidden?previous?.y:before.top+before.height/2
      perch.style.opacity=''
      perch.anchoredTo=target
      last=target;landing={x,y}
      rest()
      perch.style.left=x+'px';perch.style.top=y+'px';perch.hidden=false
      if(still || !change || !perch.animate)return
      const route=[]
      function at(a,b,off,angle,opacity=1){
        route.push({offset:off,transform:'translate(-50%,-50%) translate('+(a-x)+'px,'+(b-y)+'px) rotate('+angle+'deg)',opacity})
      }
      if(first && room===0){
        const h=$('.ink-title').getBoundingClientRect()
        if(boat){
          at(innerWidth*.64,y-62,0,15,0)
          at(innerWidth*.55,y-94,.23,-24)
          at(x-124,y-34,.46,-35)
          at(x-114,y+34,.62,-8)
          at(x-58,y+23,.73,14)
          at(x-34,y-17,.85,8)
        }else{
          at(h.right+48,h.top+8,0,8,0)
          at(h.left+h.width*.63,h.top-32,.26,-24)
          at(h.left+h.width*.42,h.bottom+5,.48,-55)
          at(x+62,y-30,.7,9)
          at(x+21,y+12,.85,20)
        }
      }else{
        const a=startX??Math.min(innerWidth-r,x+innerWidth*.33)
        const b=startY??Math.max(r,y-innerHeight*.28)
        at(a,b,0,20,first?0:.65)
        at(.72*a+.28*x,Math.max(r,.7*b+.3*y-55),.33,-18)
        at(.3*a+.7*x,Math.max(r,.25*b+.75*y-16),.66,13)
      }
      at(x,y,1,0)
      perch.classList.add('airborne')
      flight=perch.animate(route,{duration:first&&room===0?boat?2150:2600:1050,
        delay:first?(room===0?boat?820:350:400):80,fill:'backwards',easing:'ease-in-out'})
      gilding.fly(perch,flight)
      flight.onfinish=()=>perch.classList.remove('airborne')
    }
    return update
  }
  const guide=makeGuide()
  const ferry=room===0?makeGuide(true):null
  function refresh(){
    chooseWings()
    const still=quiet.matches||document.body.matches('.paused,.reduced') || !!$('.motion[aria-pressed=false]')||!!$('#reduce:checked')
    gilding.pause(still)
    layer.classList.toggle('still',still)
    pointer.classList.toggle('still',still)
    if(pointer.parentNode!==pointerHost()){
      pointerHost().append(pointer)
      if (!pointer.hidden) {
        pointer.style.transform='translate3d('+locationX+'px,'+locationY+'px,0) translate(-50%,-50%)'
      }
    }
    const target=tour?.querySelector('#journey') ? null : suggestion()
    guide(target,still)
    if(ferry)ferry(target?$('.to-boat'):null,still)
  }
  let scheduled
  function queue(){
    if(scheduled)return
    scheduled=requestAnimationFrame(()=>{scheduled=0;refresh()})
  }
  const observer=new MutationObserver(records=>{
    if(records.some(e=>!layer.contains(e.target) && e.target!==pointer && e.target!==pointerImage))queue()
  })
  const opts={attributes:true,attributeFilter:['open','hidden','class','aria-current','aria-pressed','aria-expanded','disabled','data-type','data-reviewed'],childList:true,subtree:true}
  observer.observe(document.body,opts)
  if(tour)observer.observe(tour,opts)
  // A tap directly on a resting wing beside a label should follow that same link.
  document.addEventListener('click',e=>{
    if(!e.isTrusted || !e.detail || e.defaultPrevented || e.target.closest('a,button,input,select,textarea,summary,label,[role=button],dialog') || document.querySelector('dialog[open]'))return
    for(const hint of layer.children){
      if(hint.hidden || hint.classList.contains('airborne') || !hint.anchoredTo)continue
      const b=hint.getBoundingClientRect()
      const dx=(e.clientX-b.left)/b.width-.5, dy=(e.clientY-b.top)/b.height-.5
      if(Math.hypot(dx,dy)<.41 && visible(hint.anchoredTo)){
        e.preventDefault()
        e.stopPropagation()
        hint.anchoredTo.click()
        return
      }
    }
  },true)
  document.addEventListener('click',e=>{
    const chosen=e.target.closest('button,a')
    if(chosen)seen.add(chosen)
    if(chosen?.closest('dialog') && room===1){
      const items=[...document.querySelectorAll('#readers button,#slips button')]
      const current=items.find(el=>el.textContent.includes($('dialog h2')?.textContent||'---'))
      if(current)seen.add(current)
    }
    if(chosen?.matches('.source-btn'))chosen.setAttribute('data-reviewed','')
    queue()
  },true)
  for(const event of ['resize','scroll','hashchange','pageshow','load','transitionend','animationend'])window.addEventListener(event,queue,true)
  quiet.addEventListener('change',queue)
  document.fonts.ready.then(queue)
  queue()
})()
