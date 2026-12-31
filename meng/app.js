const $=s=>document.querySelector(s), modal=$('dialog'), md='../peony/index.html', nums='壹贰叁'
let page=0
function btn(id,content,cls=''){return '<button class="'+cls+'" data-open="'+id+'">'+content+'</button>'}
$('#verse').innerHTML=data.poem.map((line,i)=>btn([0,0,0,1,2][i],i===3?'<strong>女也不爽，</strong><strong>士贰其行。</strong>':line)).join('')
$('#readers').innerHTML=data.analysis.slice(0,3).map(([title],i)=>btn(i,'<i>'+nums[i]+'</i>'+title)).join('')
$('#slips').innerHTML=data.slips.map(([name,chapter,...lines],i)=>btn(i+3,'<span class="picture" style="--pos:'+50*i+'%"></span><i>'+nums[i]+'</i><b>'+name.split(' · ')[1]+'</b><small>'+chapter+'</small><span class="lines">'+lines.join('<br>').replace('亦已焉哉！','<strong>亦已焉哉</strong>')+'</span><small>'+['薪米之间，磨损无声','一声咥笑 · 一诗二解','清醒止损'][i]+'　↗</small>','slip')).join('')
$('#conclusion').textContent=data.conclusion
$('.bridge').textContent=data.end
$('.air').innerHTML=Array.from({length:11},(_,i)=>'<u style="left:'+([7,77,19,92,12,70,87,26,97,65,3][i])+'%;animation-duration:'+(12+i%6)+'s;animation-delay:-'+(i*4.3)+'s"></u>').join('')
function pause(on){document.body.classList.toggle('paused',on);$('#motion').textContent=on?'▷':'Ⅱ';$('#motion').setAttribute('aria-label',on?'开启动效':'暂停动效')}
pause(matchMedia('(prefers-reduced-motion:reduce)').matches)
$('#motion').onclick=()=>pause(!document.body.classList.contains('paused'))
function route(){
page=+(location.hash==='#lower')
$('#upper').hidden=!!page;$('#lower').hidden=!page
document.querySelectorAll('nav a').forEach((a,i)=>{a.classList.toggle('active',i===page);a.setAttribute('aria-current',i===page?'page':'false')})
$('#num').textContent='第 '+(page+2)+' 页　/　展区一'
$('.next').textContent=page?'下一展区 · 牡丹亭 ⟶':'下篇 · 决断　⟶'
$('.next').href=page?md:'#lower'
modal.close();window.scrollTo(0,0)
}
window.onhashchange=route;route()
const pair=i=>'<div class="pair">'+data.compare[i].map(([a,...rest])=>'<div><b>'+a+'</b><br>'+rest.join('<br>')+'</div>').join('')+'</div>'
const para=x=>'<p>'+x+'</p>'
function openText(id){
let title,html
if(id==='guide'){
title='淇水之畔'
html=para('《诗经·卫风·氓》中的女子回望一段婚姻。她如何判断谁失了信？当她说出「亦已焉哉」，又能决定什么？')+para('上篇轻点诗句，辨「贰」的两种解释。下篇依次翻读三签，听听归家路上那声笑。')+'<a href="#upper" class="action">第 2 页　回望</a><a href="#lower" class="action">第 3 页　决断</a>'+para('<a href="'+md+'">下一展区 · 牡丹亭</a>　<a href="'+$('.brand').href+'">返回总导览</a>')+btn('refs','本页出处 ↗')
}else if(id==='refs'){
title='本页出处'
html=para(data.sources[page])+'<b>展区参考文献</b>'+data.refs.map(x=>para(x.replace(/https:[^ ]+/g,u=>'<a target="_blank" rel="noopener" href="'+u+'">'+u+'</a>'))).join('')
}else if(id==='notes'){
title='关键词微注'
html=para('据王秀梅译注本 · 《卫风·氓》')+'<div class="notes">'+data.notes[page].map(x=>'<div><b>'+x.split('：')[0]+'</b>　'+x.split('：')[1]+'</div>').join('')+'</div>'
}else if(id==='woman'||id==='man'){
title=id==='woman'?'女也不爽':'士贰其行，士也罔极'
html=para(id==='woman'?'「爽」是差错、过失。「不爽」是女子对自己在这段婚姻中所作所为的判断。':'「罔极」是没有定准。「贰」若读作「背离」，她所指控的就包括对昔日誓言的背弃。')+btn('1','对读「女」与「士」 →','action')
}else{
const i=Number(id),[a,b]=data.analysis[i];title=a
html='<b>'+(i<3?[data.poem.slice(0,3).join(' '),data.poem[3],data.poem[4]][i]:data.slips[i-3].slice(2).join(' '))+'</b>'
if(i===4)html+=para('怎么读「兄弟不知，咥其笑矣」？')+pair(1)
html+=para(b)
if(i===1)html+=pair(0)
if(i===5)html+=para(data.conclusion)
html+='<div>'+(i===2?'<a class="action" href="#lower">读下篇 · 决断 →</a>':i===5?'<a class="action" href="'+md+'">走进《牡丹亭》 →</a>':btn(i+1,'续读 · '+data.analysis[i+1][0]+' →','action'))+btn('notes','关键词微注')+btn('refs','出处')+'</div>'
}
$('article').innerHTML='<h2 id="heading">'+title+'</h2>'+html
if(!modal.open)modal.showModal()
$('#close').focus();modal.scrollTop=0
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openText(b.dataset.open);if(e.target.closest('dialog a'))modal.close()})
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
