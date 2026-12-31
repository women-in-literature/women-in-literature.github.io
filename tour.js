(()=>{
const i=+document.currentScript.dataset.room, base=new URL('./',document.currentScript.src), paths=['index.html','meng/index.html','peony/index.html','honglou/index.html','compare/index.html#compare','index.html#exit'],names=['首页','淇水之畔','春色与梦痕','帕影与诗泪','情痕与辞声','出园回望'],cues=['','听她回望淇水那一岸','随杜丽娘两入花园','在潇湘馆，读两方旧帕','听三种心声，辨两种读法','']
const node=document.createElement('div');document.body.append(node)
const ui=node.attachShadow({mode:'open'}),get=x=>ui.querySelector(x)
const params = new URLSearchParams(location.search)
function url(n, enter = false) {
  const target = new URL(paths[n], base)
  if (enter && n >= 1 && n <= 4) target.searchParams.set('enter', '1')
  return target.href
}
if (i) {
ui.innerHTML=`<style>
:host{all:initial;font:16px/1.6 "Songti SC","Noto Serif CJK SC",serif}*{box-sizing:border-box}button,a{cursor:pointer;font:inherit;text-decoration:none;color:inherit;background:none;padding:0;border:none}#tab{position:fixed;z-index:10010;top:50%;left:0;transform:translateY(-50%);padding:13px 6px;writing-mode:vertical-rl;letter-spacing:.22em;border:1px solid #c6aa72;background:#16382fea;color:#fbe8c5;box-shadow:0 3px 12px #0003;border-radius:0 5px 5px 0;font-size:14px}#tab:hover{background:#8a4228}dialog{color:#233d34;background:#fff6e4;border:1px solid #b89b69;width:min(400px,92vw);max-height:86dvh;padding:24px;overflow:auto;box-shadow:0 12px 80px #0006}dialog::backdrop{background:#081a18a8}#close{float:right;font-size:26px;line-height:1.1}strong{font-size:21px;font-weight:500}a{display:block;padding:10px 0;border-bottom:1px solid #ab8b5644}a:hover,a[aria-current]{color:#963720}
#journey{position:fixed;inset:0;z-index:20000;overflow:hidden;background:#c8ad83;color:#fff2d2;user-select:none}
#journey .painting{position:absolute;top:0;left:0;width:1536px;height:1024px;max-width:none;transform-origin:0 0;will-change:transform}
#journey img{width:100%;height:100%;display:block;filter:url(#ink-detail) contrast(1.055) saturate(.96)}
#journey::before,#journey::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:1}
#journey::before{background:linear-gradient(160deg,#ffd58612,transparent 68%,#6b310d18)}
#journey::after{background:linear-gradient(0deg,#221b13aa,transparent 40%),radial-gradient(ellipse at bottom left,#3423128c,transparent 45%)}
#journey .words{position:absolute;z-index:2;left:7%;bottom:12%;letter-spacing:.2em;text-shadow:0 2px 9px #261608}
#journey small{display:flex;align-items:center;gap:14px;font-size:14px;letter-spacing:.32em}
#journey small::before{content:"";width:36px;height:1px;background:#efd198}
#journey b{display:block;font-size:clamp(32px,4.5vw,70px);font-weight:400;line-height:1.45;letter-spacing:.15em;margin:.1em 0}
#journey .verse{position:relative;height:2em;font-size:clamp(15px,1.45vw,22px);letter-spacing:.16em}
#journey .verse{white-space:nowrap}
#journey .rule{position:absolute;z-index:2;bottom:0;left:0;height:2px;width:100%;background:#ffe3a6;transform-origin:left}
#journey button{position:absolute;z-index:3;right:5%;bottom:5%;font-size:14px;letter-spacing:.18em;padding:10px;text-shadow:0 1px 5px #231309}
#journey button:hover,#journey button:focus-visible{color:white;text-decoration:underline;text-underline-offset:6px}
#journey button:focus:not(:focus-visible){outline:none}
@media(max-width:600px){#journey .words{bottom:16%}#journey::after{background:linear-gradient(0deg,#221b13ba,transparent 48%)}}
@media(max-width:600px){#tab{padding:9px 3px;font-size:13px;top:42%}}</style>
<button id="tab">游园</button>
<dialog>
  <button id="close" aria-label="关闭">×</button>
  <strong>游园导览</strong>
  ${names.map((s,k)=>'<a data-id="'+k+'" href="'+url(k)+'" '+(i===k?'aria-current="page"':'')+'>'+['返回　','壹　','贰　','叁　','肆　','终　'][k]+s+(i===k?'　· 此处':k===i+1?'　→':'')+'</a>').join('')}
</dialog>`
const dialog = get('dialog')
get('#tab').onclick = () => dialog.showModal()
get('#close').onclick = () => dialog.close()
}
document.addEventListener('click',e=>{
 const a=e.composedPath().find(x=>x.tagName==='A');if(!a||e.ctrlKey||e.metaKey||a.target==='_blank'||a.getAttribute('href')?.startsWith('#'))return
 const u=new URL(a.href)
 const k=paths.findIndex((p,k)=>new URL(p,base).pathname===u.pathname&&(k===5?u.hash==='#exit':k!==0||u.hash!=='#exit'))
 if(k<0||u.origin!==base.origin)return
 if(k===i&&a.dataset.id!==undefined){e.preventDefault();get('dialog').close();return}
 if(k===i || k<1 || k>4)return
 e.preventDefault();const target=new URL(url(k,true));if(u.hash)target.hash=u.hash;location.href=target.href
},true)
if (params.has('enter')) {
  const dest = new URL(location.href)
  dest.searchParams.delete('enter')
  try { history.replaceState(history.state, '', dest) } catch {}
  if (i >= 1 && i <= 4 && !matchMedia('(prefers-reduced-motion: reduce)').matches) enterRiver()
}

function enterRiver() {
  const scene = document.createElement('section')
  scene.id = 'journey'
  scene.setAttribute('aria-label',names[i])
  scene.innerHTML = `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <filter id="ink-detail" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feConvolveMatrix order="3" kernelMatrix="0 -1 0 -1 12 -1 0 -1 0" divisor="8" preserveAlpha="true"/>
      </filter>
    </svg><div class="painting"><img alt="" draggable="false" src="${new URL('silk/river-scroll.png',base).href}"></div>
    <div class="words"><small>第${'一二三四'[i-1]}展区</small><b>${names[i]}</b>
      <div class="verse">${cues[i]}</div>
    </div><button>跳过　→</button><div class="rule"></div>`
  ui.append(scene)
  const image = scene.querySelector('img')
  const painting = scene.querySelector('.painting')
  const skip = scene.querySelector('button')
  const page = document.documentElement
  const overflow = page.style.overflow
  page.style.overflow = 'hidden'
  const behind = [...document.body.children].filter(el=>el!==node && !el.inert)
  behind.forEach(el=>el.inert=true)
  get('#tab').hidden = true

  function finish(){
    if(!scene.isConnected)return
    window.removeEventListener('resize', resize)
    scene.remove()
    get('#tab').hidden = false
    behind.forEach(el=>el.inert=false)
    page.style.overflow = overflow
    document.removeEventListener('keydown', escape)
  }
  function escape(event){
    if(event.key==='Escape')finish()
    if(event.key==='Tab'){
      event.preventDefault()
      skip.focus({preventScroll:true})
    }
  }
  skip.onclick = finish
  document.addEventListener('keydown', escape)
  // Points are in the expanded painting's 1536 × 1024 coordinates.
  // Each chapter begins at the preceding shot's last point and magnification.
  const legs = [
    [[840,1000],[786,963],[668,936],[595,906],[614,863],[722,826]],
    [[722,826],[898,799],[1014,751],[1042,678],[1019,618],[916,566]],
    [[916,566],[737,555],[589,536],[523,479],[539,424],[607,387]],
    [[607,387],[795,355],[978,322],[1015,260],[926,221],[723,193],[547,170]]
  ]
  const durations = [3900,4100,4200,4600]
  const duration = durations[i-1]
  const route = legs[i-1]
  // A smooth curve through the waypoints, with a gentle start and landing.
  function cameraFrames(){
    const w = scene.clientWidth, h = scene.clientHeight
    const fit = Math.max(w/1080, h/740)
    const frames = []
    for(let j=0; j<=120; j++){
      const t = j/120
      const progress = t*t*(3-2*t)
      const step = progress*(route.length-1)
      const n = Math.floor(step)
      const f = step-n
      const point = k=>route[Math.max(0,Math.min(route.length-1,k))]
      const [x,y] = route[n].map((value,axis)=>{
        const next = point(n+1)[axis]
        const start = (next-point(n-1)[axis])/2
        const end = (point(n+2)[axis]-value)/2
        return value + f*start + f*f*((3-2*f)*(next-value)-(2-f)*start-(1-f)*end)
      })
      const scale = fit * (1 + .055*(i-1+progress))
      // Keep the river in view on tall screens and never expose a paper edge.
      const left = Math.max(w-1536*scale,Math.min(0,w/2-x*scale))
      const top = -(1024*scale-h)*(y-170)/830
      frames.push({transform:`translate3d(${left}px,${top}px,0) scale(${scale})`})
    }
    return frames
  }
  let camera
  function resize(){
    if(camera)camera.effect.setKeyframes(cameraFrames())
  }
  if(!image.decode || !image.animate){finish();return}
  painting.style.transform = cameraFrames()[0].transform
  image.decode().then(()=>{
    if(!scene.isConnected)return
    const options = {duration,fill:'both'}
    camera = painting.animate(cameraFrames(),options)
    window.addEventListener('resize',resize)
    scene.querySelector('.words').animate([
      {opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none',offset:.125},
      {opacity:1,offset:.79},{opacity:0,offset:.92},{opacity:0}
    ],options)
    scene.querySelector('.rule').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],options)
    scene.animate([{opacity:1},{opacity:1,offset:.86},{opacity:0}],options).onfinish=finish
  }).catch(finish)
}
})()
