let frame,amb,visited=new Set(),current=0
function mix(){
 if(!amb)return
 const level=muted||document.hidden?0:[.55,.27,.15,.24,.19,.27,.55][at]
 amb.volume=level
 if(volume)volume.gain.setTargetAtTime(level,ctx.currentTime,.05)
}
function soundSetup(){
 const button=$('#sound')
 amb=new Audio('garden.mp3')
 document.body.append(amb)
 amb.loop=true
 const playTrack=exhibitionAudio(button,sync)
 function sync(){
  mix()
  button.setAttribute('aria-pressed',String(!muted))
  button.setAttribute('aria-label',muted?'开启环境音':'关闭环境音')
  $('#waves').setAttribute('d',muted?'M16 10l5 5m0-5-5 5':'M16 9q3 3 0 6M19 6q6 6 0 12')
  if(muted||document.hidden)amb.pause()
  else playTrack(amb)
 }
 button.onclick=()=>{muted=!muted;sync()}
 sync()
}
function knock(){
 if(muted||!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext()
  volume=ctx.createGain()
  volume.connect(ctx.destination)
  mix()
 }
 if(ctx.state==='suspended')ctx.resume()
 for(let f of [132,205,371]){
 let a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 a.frequency.value=f;g.gain.value=0;g.gain.linearRampToValueAtTime(.035,t+.016);g.gain.exponentialRampToValueAtTime(.00001,t+.38)
 a.connect(g).connect(volume);a.start();a.stop(t+.4)
 }
}
const artworks=Array.from({length:6},(_,n)=>{let im=new Image();im.src='ink'+n+'.webp';return im})
const titles=['知我心意','前路未卜','旧帕难解','隔窗有影','自惜泪痕','一帕之间，五味杂陈']
const cues=['轻拂旧帕，读她的喜悦','掠过窗前，望向远山','拂过案头，细看旧帕','拂过窗格，看看谁在窗外','拂过袖边，寻一滴泪','轻触重现合景，点字重读五情']
const glyph='喜悲笑惧愧'
function garden(){
 m.className='table garden'
 m.innerHTML='<div class="folio"><button class="paint"><canvas width="768" height="512"></canvas><strong></strong></button><div class="words5"><h2>一帕五情</h2><div class="five">'+[...glyph].map((x,i)=>btn(x,'reveal('+i+')')).join('')+'</div><div aria-live="polite" id="text5"></div><small></small></div></div>'+bar('',goBtn('回到内室',1)+'<button id="all" hidden onclick="reveal(5)">五情合一</button>'+btn('为她掌灯','warm()','primary'))
 const el=$('.paint')
 let origin
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);origin=e}
 el.onpointermove=e=>{if(origin&&Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)>9){touch(e);origin=null}}
 el.onpointercancel=()=>origin=null
 el.onclick=e=>{if(origin||!e.detail)touch(e);origin=null}
 function touch(e){
 let r=el.getBoundingClientRect()
 reveal(current,e.detail||e.type==='pointermove'?(e.clientX-r.x)*512/r.width:256,e.detail||e.type==='pointermove'?(e.clientY-r.y)*512/r.height:256)
 }
 reveal(0,256,256,true)
}
function warm(){if(!pending){m.classList.add('warm');pending=setTimeout(()=>go(3),quiet.matches?1:650)}}
function reveal(n,x=256,y=256,still=false){
 cancelAnimationFrame(frame)
 current=n
 let complete=visited.size===5
 if(!still&&n<5)visited.add(n)
 $('#all').hidden=visited.size<5||n===5
 document.querySelectorAll('.five button').forEach((b,i)=>{b.setAttribute('aria-pressed',n===i);b.classList.toggle('read',visited.has(i))})
 let el=$('.paint'),c=el.querySelector('canvas').getContext('2d')
 el.classList.remove('awake');void el.offsetWidth
 el.ariaLabel=cues[n];el.querySelector('strong').textContent=glyph[n]||''
 if(!still)el.classList.add('awake')
 $('.words5 small').textContent=cues[n]
 let line=still?'宝玉送来两方旧帕。黛玉想了又想，心头竟同时涌起五种滋味。':n===5?'喜他知心，又悲前路难料。她笑这份礼送得蹊跷，怕旁人议论，也为自己的眼泪难为情。':feelings[n]
 $('#text5').innerHTML='<div class="explain"><b>'+(still?'轻拂素帕，读她心事':titles[n])+'</b><p>'+line+'</p></div>'
 let img=artworks[n],start
 // Keep the original square coordinate system for the ink gestures.
 // Only the x coordinates move to match the landscape handkerchief.
 const drawPanel=()=>c.drawImage(img,0,0,c.canvas.width,c.canvas.height)
 function tick(t){
 if(!el.isConnected)return
 if(!img.complete||!img.naturalWidth){if(!img.complete)frame=requestAnimationFrame(tick);return}
 start??=t
 let k=quiet.matches||still?1:Math.min(1,(t-start)/2550)
 c.clearRect(0,0,c.canvas.width,c.canvas.height)
 c.save();c.globalAlpha=.52;c.filter='grayscale(1)';drawPanel();c.restore()
 if(!still){
 c.save()
 if(k<.8){
 let r=k*1010
 c.beginPath()
 for(let j=0;j<=110;j++){
 let a=j*Math.PI/55,R=r*(1+.036*Math.cos(a*7)+.024*Math.sin(a*13)+.01*Math.sin(a*31))
 c.lineTo(1.5*x+Math.cos(a)*R,y+Math.sin(a)*R)
 }
 c.clip()
 }
 c.globalAlpha=Math.min(1,k*4);drawPanel();c.restore()
 }
 c.save();c.scale(1.5,1);animateSilk(c,n,still?0:k,x,y,img);c.restore()
 if(k<1)frame=requestAnimationFrame(tick)
 else if(!complete&&visited.size===5&&n<5){$(".words5 small").textContent="五情已齐，轻点「五情合一」赏全景"}
 }
 frame=requestAnimationFrame(tick)
}
function animateSilk(c,n,t,x,y,img){
 const h=Math.sin(Math.PI*t),pi=Math.PI
 function oval(x,y,a,b,col,stroke=false){
 c.beginPath();c.ellipse(x,y,a,b,0,0,pi*2)
 if(stroke){c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 c.save()
 if(n===0||n===5){
 for(let [X,Y] of n?[[90,68],[128,120],[40,136]]:[[92,210],[203,90],[393,145],[349,271]]){
 c.save();c.translate(X,Y);c.rotate(h*.24)
 for(let q=0;q<5;q++){
 c.rotate(pi*.4);let r=7+9*h
 oval(0,-r,r*.8,r*1.2,'rgba(197,76,83,'+(.15+.35*h)+')')
 oval(0,-r*.8,r*.53,r,'#fff1dd62')
 }
 oval(0,0,4,4,'#b8864f');c.restore()
 }
 for(let j=0;j<6;j++){
 c.save();c.globalAlpha=h;c.translate(100+j*60+45*Math.sin(t*5+j),60+j*27+t*250);c.rotate(j+t*5);oval(0,0,5,10,'#d48982');c.restore()
 }
 }else if(n===1){
 let u=Math.max(0,(t-.17)/.83),Y=285+y*.18,X=140+x*.44
 if(t<.17)oval(X,Y-180+180*(t/.17)**2,4,8,'#78978c')
 if(u>0&&u<1){
 c.save();c.globalAlpha=Math.sin(u*pi)
 for(let j=227;j<449;j+=2){
 let dx=Math.sin((j-Y)*.26-u*28)*14*Math.exp(-Math.abs(j-Y)/91)
 c.drawImage(img,92*img.width/512,j*img.height/512,328*img.width/512,2*img.height/512,92+dx,j,328,2)
 }
 for(let j=0;j<4;j++){
 let r=u*244-j*30
 if(r>0){c.lineWidth=2;oval(X,Y,r,r*.24,'#fffadbb5',true);oval(X,Y+3,r,r*.24,'#4b777a70',true)}
 }
 c.restore()}
 }else if(n===2){
 c.save();c.translate(374,269);c.rotate(h*.16)
 c.shadowColor='#75462688';c.shadowBlur=10;c.shadowOffsetY=5
 let fold=new Path2D('M0 0 Q-17 -50 -79 -96 Q-35 -80 26 -90 Z')
 c.scale(1,1-h*1.46);c.fillStyle='#efe1cc';c.fill(fold);c.restore()
 c.translate(367-256*t+48*Math.sin(t*7),182-260*t+24*Math.sin(t*12))
 c.rotate(-.4+.32*Math.sin(t*8))
 for(let a of [-1,1]){
 c.save();c.scale(a*(.6+.38*Math.cos(t*43)),1)
 let wing=new Path2D('M0 0 Q-5 -22 23 -30 Q38 -31 21 -6 Q36 8 12 16 Q3 16 0 0')
 c.fillStyle='#815326';c.fill(wing);c.scale(.85,.85);c.fillStyle='#e5b363';c.fill(wing)
 for(let j=0;j<4;j++)oval(20-j*3,-22+j*8,2,2,'#fff0cd')
 c.restore()
 }oval(0,-2,2,12,'#4c3426')
 }else if(n===3){
 c.save();c.beginPath();c.rect(95,60,315,355);c.clip()
 c.filter='blur(13px)';c.globalAlpha=.38*h
 oval(4+490*t,225,32,45,'#352c23');oval(4+490*t,369,69,113,'#352c23');c.restore()
 for(let a of [0,1]){
 c.save();if(a){c.translate(512,0);c.scale(-1,1)}
 let w=190-102*h
 for(let j=0;j<7;j++){
 let end=w-j*16
 c.beginPath();c.moveTo(0,0);c.lineTo(206-j*15,0);c.bezierCurveTo(end,165,end-68,242,end,493);c.lineTo(0,493);c.closePath();c.fillStyle=j%2?'#b87b5220':'#fff0dc44';c.fill()
 }
 c.restore()
 }
 }else if(n===4){
 for(let [X,Y,f] of [[338,325,1],[300,391,.6],[385,290,.4]]){
 c.save();c.translate(X,Y);c.scale(f,f)
 let R=10+t*52,g=c.createRadialGradient(0,0,0,0,0,R)
 g.addColorStop(0,'#68472716');g.addColorStop(.82,'#96764b45');g.addColorStop(1,'#73502a00')
 c.globalAlpha=.45+.55*h;c.fillStyle=g;c.beginPath()
 for(let i=0;i<160;i++){let a=i*pi/80,r=R*(.94+.05*Math.sin(a*11)+.03*Math.sin(a*39));c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
 c.fill();c.restore()
 }
 }
 c.restore()
}
