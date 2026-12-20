const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],fmt=(v,n=2)=>v==null?'—':v.toLocaleString('tr-TR',{minimumFractionDigits:n,maximumFractionDigits:n}),pct=v=>v==null?'—':'%'+fmt(v),sign=v=>v==null?'—':(v>0?'+':'')+fmt(v),colour=v=>v>0?'pos':v<0?'neg':'',unique=i=>[...new Set(rows.map(r=>r[i]))],A=$('#asset'),K=$('#rule'),T=$('#period')
let per='H1',current,page=0,list=[]
for(let a of unique(0))A.add(new Option(a,a))
for(let g of unique(3)){let group=document.createElement('optgroup');group.label=g;for(let k of new Set(rows.filter(r=>r[3]==g).map(r=>r[4])))group.append(new Option(k,k));K.append(group)}
A.value='USD/TRY';K.value='CCI -100 üstüne'
function stats(arr){return '<div class="stats">'+arr.map(([label,value,c])=>'<article><small>'+label+'</small><div class="stat '+(c||'')+'">'+value+'</div></article>').join('')+'</div>'}
function table(head,body){return '<div class="scroll"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>'}
function chart(cursor){
const box=$('#plot'),cv=$('canvas');if(!cv||page)return
let [down,up,dates,ohlc]=current[11],w=box.clientWidth,h=box.clientHeight,dpr=window.devicePixelRatio||1
cv.width=w*dpr;cv.height=h*dpr;let c=cv.getContext('2d');c.scale(dpr,dpr)
let max=Math.max(...ohlc.map(v=>v[1])),min=Math.min(...ohlc.map(v=>v[2])),span=max-min||.001,prec=Math.max(2,Math.min(7,Math.ceil(-Math.log10(span))+2)),dx=(w-63)/51,X=i=>(i+.5)*dx+2,Y=v=>14+(max-v)/span*(h-48)
function line(x,y,a,b,col){c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
c.font='11px Arial';c.fillStyle='#eaf1fd';c.fillRect(X(40),1,dx*10.5,h-24)
for(let i=0;i<=5;i++){let p=max-i*span/5;line(0,Y(p),w-60,Y(p),'#dee6ec');c.fillStyle='#516578';c.fillText(fmt(p,prec),w-56,Y(p)+4)}
for(let i=0;i<51;i++){let [o,hi,lo,cl]=ohlc[i],col=cl>=o?'#039780':'#e05a60';line(X(i),Y(hi),X(i),Y(lo),col);c.fillStyle=col;c.fillRect(X(i)-dx*.32,Math.min(Y(o),Y(cl)),dx*.64,Math.max(1,Math.abs(Y(o)-Y(cl))))}
c.setLineDash([4,3]);line(X(40),0,X(40),h-24,'#2f63bb');c.fillStyle='#275ab1';c.textAlign='center';c.fillText('Sinyal',X(40),h-6)
c.fillStyle='#516578';for(let i of (w<500?[4,21]:[3,12,21,30,48]))c.fillText(dates[i].slice(0,5)+' '+dates[i].slice(9,11)+'h',X(i),h-6)
let tip=$('#tip');tip.hidden=cursor==null
if(cursor!=null){let i=Math.min(50,Math.max(0,Math.floor((cursor-2)/dx)));line(X(i),0,X(i),h-24,'#26374e');tip.style.left=cursor>w/2?'0':'auto';tip.style.right=cursor>w/2?'auto':'0';tip.innerHTML=dates[i]+' UTC<br>'+['Açılış','Yüksek','Düşük','Kapanış'].map((a,j)=>a+' '+fmt(ohlc[i][j],prec)).join('<br>')}
}
function draw(){
let r=rows.find(v=>v[0]==A.value&&v[1]==per&&v[2]==T.value&&v[4]==K.value);current=r
let [a,p,t,g,k,y,n,o,b,f,m,e,h]=r,[dn,up,dates]=e
let html=stats([['Sinyal sayısı',n],['İsabet oranı',pct(o)],['Referans oranı',pct(b)],['Fark (yüzde puan)',sign(f),colour(f)]])
if(n){
let hit=y>0?up:y<0?dn:null,lo=y?o:0
html+='<div class="grid"><article><div class="row"><h2>'+a+' · '+p+'</h2><span class="pill">'+(y>0?'↗ Yükseliş':y<0?'↘ Düşüş':'Yönsüz')+'</span></div><p>'+k+' · Son sinyal mumu '+dates[40]+' UTC</p><div id="plot"><canvas aria-label="Son sinyal ve çevresindeki fiyat mumları"></canvas><div id="tip" hidden></div></div><div class="legend">'+['Yükselen mum','Düşen mum','Sonraki 10 mum'].map((s,i)=>'<span><i style="--c:'+['#039780','#e05a60','#b9ccf0'][i]+'"></i>'+s+'</span>').join('')+'</div></article><article><h2>10 mum sonra</h2><p>'+t+' · Tüm sinyaller</p><div class="ring" style="background:conic-gradient(#00967d '+lo+'%,#e9eff2 0)"><div><b>'+(y?pct(o):pct(m))+'</b><small>'+(y?hit+' / '+n+' isabet':'Ort. mutlak hareket')+'</small></div></div>'
for(let [name,val,col] of [['Yükseliş',up,'#00967d'],['Düşüş',dn,'#df6067'],['Sabit',n-up-dn,'#92a7bd']])html+='<div class="row"><small>'+name+'</small><b>'+val+'</b></div><div class="split"><div style="background:'+col+';width:'+val/n*100+'%"></div></div>'
html+='</article></div>'
}else html+='<article class="side">Bu seçimde uygun sinyal yok. Başka bir zaman dilimi veya araç seç.</article>'
list=rows.filter(v=>v[1]==p&&v[2]==t&&v[4]==k).sort((a,b)=>Number(b[6]>=30)-Number(a[6]>=30)||((y?b[9]:b[10])??-101)-((y?a[9]:a[10])??-101))
html+='<article><div class="row"><h2>Araç karşılaştırması</h2><button id="export" class="outline">↓ &nbsp; CSV indir</button></div><p>'+k+' · '+p+' · '+t+' · '+(y?'Referansa göre fark':'Ortalama mutlak hareket')+' sırasıyla. Aracı değiştirmek için adına tıkla.</p>'
let head=['Araç','Sinyal','İsabet','Referans','Fark (yp)','Ort. mutlak hareket','Holm p','Durum']
let body=list.map((v,i)=>'<tr data-i="'+i+'" class="'+(v==r?'selected':'')+'"><td><button>'+v[0]+'</button></td><td>'+v[6]+'</td><td>'+pct(v[7])+'</td><td>'+pct(v[8])+'</td><td class="'+colour(v[9])+'">'+sign(v[9])+'</td><td>'+pct(v[10])+'</td><td>'+fmt(v[12],4)+'</td><td>'+(!y?'Yönsüz':v[6]<30?'Az gözlem':v[12]==null?'Test dışı':v[12]<.05?'p < 0,05':'p ≥ 0,05')+'</td></tr>').join('')
$('#result').innerHTML=html+table(head,body)+'<div class="note">30’dan az sinyali olan araçlar en altta gösterilir. Fark, isabet oranı ile referans arasındaki farktır. Pozitif fark kâr anlamına gelmez.</div></article>'
all('[data-i]').forEach(el=>el.onclick=()=>{A.value=list[el.dataset.i][0];draw();window.scrollTo({top:0,behavior:'smooth'})})
$('#export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+all('tr').map(tr=>[k,p,t,...[...tr.children].map(td=>td.innerText)].join(';')).join('\r\n').replace(k+';'+p+';'+t+';','Kural;Periyot;Dönem;')],{type:'text/csv'}));a.download='ForexScope_'+p+'_'+t+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
if(n){chart();$('canvas').onpointermove=ev=>chart(ev.offsetX);$('canvas').onpointerleave=()=>chart()}
}
function show(i){
page=i;all('.tabs button').forEach((el,j)=>el.classList.toggle('on',i==j))
$('#title').textContent=['Sinyal analizi','Sanal portföy','Makine öğrenmesi'][i]
$('#intro').textContent=['12 araçta 43 kuralı karşılaştır. Sinyalden 10 mum sonra fiyat hangi yöne gitti?','USD/TRY · H1 · CCI −100 üstüne · 100.000 TL başlangıç, işlem başına %25 pay','2021–2023 eğitim · 2024–2025 değerlendirme · 81.404 yönlü sinyal'][i]
$('#analysis').hidden=!!i;$('#other').innerHTML='';$('#help').hidden=!!i
if(!i)return draw()
let d=i==1?pf:ml,body=d.data.map(r=>'<tr>'+r.map((v,j)=>'<td>'+((j==0||j==1||(i==1&&j==2))?v:fmt(v,i==2?4:2))+'</td>').join('')+'</tr>').join('')
$('#other').innerHTML='<article class="side"><h2>'+(i==1?'İşlem maliyeti bakiyeyi nasıl etkiledi?':'Sinyalin doğru çıkacağını tahmin edebildik mi?')+'</h2>'+table(d.columns,body)+'<div class="note">'+(i==1?'1 bp = %0,01. Her dönem ayrı başlar. Sonraki mumun açılışında varsayımsal maliyet bir kez eklenir, 10. mum kapanışında TL’ye dönülür. Taşıma ve vergi hariçtir.':'Sabit tahmin her sinyale eğitim dönemindeki isabet oranını verir. Karar eşiği %50. Random Forest doğruluğu yaklaşık 1,32 yüzde puan artırdı. Bu ölçüt işlem kârını göstermez.')+'</div></article>'
if(i==1){$('#other').innerHTML+='<article><div class="row"><h2>Son bakiye</h2><select style="width:150px" id="cost">'+[0,2,5,10].map(v=>'<option '+(v==5?'selected':'')+' value="'+v+'">'+v+' bp maliyet</option>').join('')+'</select></div><div id="cash"></div></article>';$('#cost').onchange=()=>$('#cash').innerHTML=stats(pf.data.filter(r=>r[1]==$('#cost').value).map(r=>[r[0],fmt(r[4])+' TL',colour(r[5])]));$('#cost').onchange()}
else $('#other').innerHTML+='<article><h2>Dengeli doğruluk</h2>'+ml.data.map(r=>'<div class="axis"><b>'+r[0]+'</b><div style="width:'+r[3]*.55+'%"></div><em>'+pct(r[3])+'</em></div>').join('')+'<p>İki sınıfın doğru tanınma oranlarının ortalaması. Dönem önceki analizlerde incelendiği için sonuçlar keşif amaçlıdır.</p></article>'
}
all('.tabs button').forEach((el,i)=>el.onclick=()=>show(i))
all('.switch button').forEach(el=>el.onclick=()=>{per=el.textContent;all('.switch button').forEach(b=>b.classList.toggle('on',b===el));draw()})
A.onchange=K.onchange=T.onchange=draw
$('#help').onclick=()=>$('#info').showModal()
window.onresize=()=>chart()
show(0)
