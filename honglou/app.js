const all=s=>[...document.querySelectorAll(s)];
function route(){
 const page=location.hash==='#write'?'write':'read';
 all('main').forEach(m=>m.hidden=m.id!==page);
 all('nav div a').forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title='帕影与诗泪｜'+(page==='write'?'题帕':'读帕');
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route);route()
all('a[href^="#"]').forEach(a=>a.onclick=()=>{if(a.hash===location.hash)route()})
let from=null,skip=false
function closeNote(back=false){
 all('aside').forEach(n=>n.hidden=true)
 all('.term').forEach(t=>t.setAttribute('aria-expanded','false'))
 if(back&&from){skip=true;from.focus({preventScroll:true});skip=false}
 from=null
}
function show(t){
 closeNote();from=t
 const key=t.textContent,n=t.closest('article,.verse').querySelector('aside')
 all('.term').filter(a=>a.textContent===key).forEach(a=>a.setAttribute('aria-expanded','true'))
 n.innerHTML='<button aria-label="关闭细读">×</button>'+notes[key].map((a,i)=>'<b>'+['字面','表达','感受'][i]+'</b>'+a).join('')
 n.hidden=false;n.querySelector('button').onclick=()=>closeNote(true)
}
let keyboard=false
document.addEventListener('keydown',e=>{keyboard=true;if(e.key==='Escape')closeNote(true)})
document.addEventListener('pointerdown',e=>{keyboard=false;if(!e.target.closest('aside,.term,.two'))closeNote()})
all('aside').forEach((n,i)=>{n.id='note'+i;n.setAttribute('aria-live','polite')})
all('.term').forEach(t=>{
 t.setAttribute('aria-controls',t.closest('article,.verse').querySelector('aside').id)
 t.onfocus=()=>{if(keyboard&&!skip)show(t)}
 t.onclick=()=>{if(from===t&&!keyboard)closeNote();else show(t)}
})
const buttons=all('.moods button')
buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(a=>a.setAttribute('aria-pressed',a===b));document.getElementById('feeling').textContent=feelings[i]})
buttons[0].click()
