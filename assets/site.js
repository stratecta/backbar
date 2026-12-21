/* BACKBAR 共通（2026/12/21）
   メーカーの一覧表。ここに1件足し、商品データのファイルを1つ置くと、
   ヘッダーのメーカー別パネル・スマホの下部メニュー・トップのメーカー欄・全商品ページのタブに反映される。 */
(function(){
'use strict';
/* 区分：wholesale＝BACKBAR が卸販売する／direct＝購入はメーカーと直接（札の文言は kindLabel で変えられる） */
var KIND={wholesale:'卸販売',direct:'メーカー直接販売'};
function kindLabel(m){return m.kindLabel||KIND[m.kind];}
var MAKERS=[
 {id:'fronte',name:'株式会社フロンテ',short:'㈱フロンテ',kind:'wholesale',unit:'品目',src:'items.json',
  lines:[
   {id:'regen',name:'幹細胞上清液',sub:'再生医療 × 美容',cats:['幹細胞上清液'],intro:'./#regen',introLabel:'シリーズの特長を見る',imgs:['img/sc_adipose.png','img/sc_dental.png','img/sc_cord.png']},
   {id:'pup',name:'P-UP シリーズ',sub:'超美振動テラヘルツ',intro:'./#pup',introLabel:'シリーズの特長を見る',imgs:['img/hero_dryer.png']}
  ]},
 {id:'treasure',name:'TREASURE SCISSORS',short:'TREASURE SCISSORS',kind:'direct',kindLabel:'フィッティング販売',unit:'種',src:'items_treasure.json',
  lines:[
   {id:'scissors',name:'ハサミ・セニング',sub:'日本製・ハンドメイド',intro:'scissors.html',introLabel:'フィッティングとご購入の流れ',photo:true,imgs:['img/ts_sfca.jpg','img/ts_ewfca25.jpg']}
  ]}
];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function url(p){var u=new URLSearchParams();Object.keys(p||{}).forEach(function(k){if(p[k])u.set(k,p[k]);});var s=u.toString();return 'products.html'+(s?'?'+s:'');}
function maker(id){return MAKERS.filter(function(m){return m.id===id;})[0];}
function lineOf(m,raw){
 var i,l;
 if(raw.line)for(i=0;i<m.lines.length;i++)if(m.lines[i].id===raw.line)return m.lines[i];
 for(i=0;i<m.lines.length;i++){l=m.lines[i];if(l.cats&&l.cats.indexOf(raw.cat)>=0)return l;}
 for(i=0;i<m.lines.length;i++)if(!m.lines[i].cats)return m.lines[i];
 return m.lines[0];
}
var _p;
function load(){
 if(_p)return _p;
 _p=Promise.all(MAKERS.map(function(m){
  var get=m.items?Promise.resolve(m.items):fetch(m.src).then(function(r){if(!r.ok)throw new Error(m.src+' '+r.status);return r.json();});
  return get.then(function(raws){return raws.filter(function(r){return !r.hidden;}).map(function(r){
   var l=lineOf(m,r);
   return {id:r.jan||r.id,maker:m.id,line:l.id,cat:r.cat||'',name:r.name,unit:r.unit||'',img:r.img||'',best:!!r.best,href:r.href||'',kind:m.kind,raw:r};
  });});
 })).then(function(a){return [].concat.apply([],a);});
 return _p;
}
function count(list,mk,ln){return list.filter(function(i){return (!mk||i.maker===mk)&&(!ln||i.line===ln);}).length;}
window.BACKBAR={MAKERS:MAKERS,KIND:KIND,kindLabel:kindLabel,esc:esc,url:url,maker:maker,load:load,count:count};

var here=location.pathname.split('/').pop()||'index.html';

/* ---- メーカー別パネル ---- */
var bg=document.createElement('div');bg.className='mkp-bg';
var p=document.createElement('div');p.className='mkp';p.id='mkp';p.setAttribute('role','dialog');p.setAttribute('aria-label','メーカーから探す');
p.innerHTML='<div class="wrap"><div class="mkp-h"><div><span class="eyebrow">Makers</span><b>メーカーから探す</b></div><a class="mkp-all" href="'+url()+'">全商品を見る <em data-n="all"></em></a><button type="button" class="mkp-x" aria-label="閉じる">×</button></div><ul class="mkp-l">'+
 MAKERS.map(function(m){
  var multi=m.lines.length>1;
  return '<li><div class="mkp-m"><span>'+esc(m.name)+'</span><i class="kd'+(m.kind!=='wholesale'?' ref':'')+'">'+kindLabel(m)+'</i></div>'+
   m.lines.map(function(l){return '<a href="'+url({maker:m.id,line:multi?l.id:''})+'"><span><small>'+esc(m.short)+'</small>'+esc(l.name)+'</span><em data-n="'+m.id+'/'+l.id+'"></em></a>';}).join('')+
   (multi?'<a class="all" href="'+url({maker:m.id})+'">'+esc(m.short)+'の全商品<em data-n="'+m.id+'"></em></a>':'')+
   (m.kind!=='wholesale'&&m.lines[0].intro?'<a class="all" href="'+esc(m.lines[0].intro)+'">'+esc(m.lines[0].introLabel||'詳しく見る')+'<em>→</em></a>':'')+'</li>';
 }).join('')+'</ul></div>';
document.body.appendChild(bg);document.body.appendChild(p);

/* ---- スマホの下部メニュー ---- */
function tab(href,en,ja,on){return '<a href="'+href+'"'+(on?' aria-current="page"':'')+'><small>'+en+'</small>'+ja+'</a>';}
var tb=document.createElement('nav');tb.className='tabbar';tb.setAttribute('aria-label','主なメニュー');
tb.innerHTML=tab('./','HOME','ホーム',here==='index.html')+tab(url(),'PRODUCTS','全商品',here==='products.html')+'<button type="button" data-mk aria-expanded="false"><small>MAKERS</small>メーカー別</button>'+tab('apply.html','APPLY','会員申請',here==='apply.html');
document.body.appendChild(tb);

/* ---- 下部メニューの動き ----
   現在地の線：前にいたタブの位置から、いまのタブへすべる。「メーカー別」を開くとその上へ動き、閉じると戻る。
   押したとき：文字が少し沈み、銅色の光がにじむ（指定は site.css の「下部メニューの動き」） */
var tabs=[].slice.call(tb.children),cur=-1,mkI=-1,ind=document.createElement('i');
tabs.forEach(function(t,k){if(t.getAttribute('aria-current')==='page')cur=k;if(t.hasAttribute('data-mk'))mkI=k;});
ind.className='tb-ind';ind.setAttribute('aria-hidden','true');tb.appendChild(ind);tb.classList.add('has-ind');
function moveInd(k,anim){ind.style.transition=anim?'':'none';ind.style.opacity=k<0?'0':'1';if(k>=0)ind.style.transform='translateX('+(k*100)+'%)';}
function keepTab(){try{sessionStorage.setItem('bb-tab',String(cur));}catch(e){}}
var prevTab=-1;try{prevTab=parseInt(sessionStorage.getItem('bb-tab'),10);if(isNaN(prevTab))prevTab=-1;}catch(e){}
keepTab();
if(cur>=0&&prevTab>=0&&prevTab!==cur&&prevTab<tabs.length){moveInd(prevTab,false);ind.offsetWidth;requestAnimationFrame(function(){requestAnimationFrame(function(){moveInd(cur,true);});});}
else{moveInd(cur,false);if(cur>=0)ind.classList.add('grow');}
tabs.forEach(function(t){
 t.addEventListener('pointerdown',function(){t.classList.remove('tap');t.offsetWidth;t.classList.add('tap');});
 t.addEventListener('animationend',function(){t.classList.remove('tap');});
});
tb.addEventListener('touchstart',function(){},{passive:true});

/* ---- 開閉 ---- */
var trig=[].slice.call(document.querySelectorAll('[data-mk]'));
function setOpen(on){
 if(on){var h=document.querySelector('header');if(h)p.style.top=Math.round(h.getBoundingClientRect().bottom)+'px';}
 p.classList.toggle('open',on);bg.classList.toggle('open',on);
 trig.forEach(function(t){t.setAttribute('aria-expanded',on?'true':'false');});
 moveInd(on&&mkI>=0?mkI:cur,true);
}
trig.forEach(function(t){
 t.setAttribute('aria-expanded','false');t.setAttribute('aria-controls','mkp');
 if(t.tagName==='A'){t.setAttribute('role','button');if(!t.querySelector('i'))t.insertAdjacentHTML('beforeend','<i aria-hidden="true"></i>');}
 t.addEventListener('click',function(e){e.preventDefault();setOpen(!p.classList.contains('open'));});
});
bg.addEventListener('click',function(){setOpen(false);});
p.querySelector('.mkp-x').addEventListener('click',function(){setOpen(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')setOpen(false);});
addEventListener('pageshow',function(){setOpen(false);keepTab();});

/* ヘッダーのメニューで、いまのページに印を付ける */
[].forEach.call(document.querySelectorAll('header nav a:not(.btn):not([data-mk])'),function(a){
 var f=(a.getAttribute('href')||'').split(/[?#]/)[0];if(f===here)a.setAttribute('aria-current','page');
});

/* ---- 件数の差し込み・トップの欄 ---- */
load().then(function(list){
 [].forEach.call(p.querySelectorAll('em[data-n]'),function(e){
  var k=e.getAttribute('data-n');
  if(k==='all'){e.textContent='（'+MAKERS.length+'メーカー・'+list.length+'品目）';return;}
  var a=k.split('/'),m=maker(a[0]);e.textContent=count(list,a[0],a[1])+m.unit;
 });
 var b=document.getElementById('mkBento');
 if(b){
  /* メーカー1社＝同じ大きさのカード1枚。社数に合わせて列数を決める（2社＝2列、3社＝3列、4社・8社＝4列、ほかは3列） */
  var n=MAKERS.length;b.setAttribute('data-cols',n<=4?n:(n%4===0?4:3));
  b.innerHTML=MAKERS.map(function(m){
   var multi=m.lines.length>1,cells=[];
   m.lines.forEach(function(l){
    var h=url({maker:m.id,line:multi?l.id:''}),at=' href="'+h+'" tabindex="-1" aria-hidden="true"';
    if(!l.imgs||!l.imgs.length){cells.push('<a class="vc none"'+at+'>写真準備中</a>');return;}
    if(l.photo)l.imgs.forEach(function(s){cells.push('<a class="vc photo"'+at+'><img loading="lazy" src="'+esc(s)+'" alt=""></a>');});
    else cells.push('<a class="vc'+(l.imgs.length>1?' multi':'')+'"'+at+'>'+l.imgs.map(function(s){return '<img loading="lazy" src="'+esc(s)+'" alt="">';}).join('')+'</a>');
   });
   var foot=multi?'<a class="mkc-a" href="'+url({maker:m.id})+'"><span>'+esc(m.short)+'の全商品（'+count(list,m.id)+m.unit+'）</span></a>':
    (m.lines[0].intro&&m.kind!=='wholesale'?'<a class="mkc-a" href="'+esc(m.lines[0].intro)+'"><span>'+esc(m.lines[0].introLabel||'詳しく見る')+'</span></a>':'');
   return '<article class="mkc"><div class="mkc-h"><div><small>Maker</small><h3 class="serif">'+esc(m.name)+'</h3></div><i class="kd'+(m.kind!=='wholesale'?' ref':'')+'">'+kindLabel(m)+'</i></div><div class="mkc-v">'+cells.join('')+'</div><div class="mkc-l">'+
    m.lines.map(function(l){return '<a href="'+url({maker:m.id,line:multi?l.id:''})+'"><span><small>'+esc(l.sub||'')+'</small><b>'+esc(l.name)+'</b></span><em>'+count(list,m.id,l.id)+m.unit+'</em><i aria-hidden="true">→</i></a>';}).join('')+'</div>'+foot+'</article>';
  }).join('');
  var sub=document.getElementById('mkSub');if(sub)sub.textContent=MAKERS.length+'メーカー・'+list.length+'品目';
 }
 var q=document.getElementById('quick');
 if(q)q.innerHTML=MAKERS.map(function(m){return m.lines.map(function(l){
  var it=list.filter(function(i){return i.maker===m.id&&i.line===l.id;}),cats=[],best=it.filter(function(i){return i.best;}).length;
  it.forEach(function(i){if(cats.indexOf(i.cat)<0)cats.push(i.cat);});
  var base={maker:m.id,line:m.lines.length>1?l.id:''};
  var c='<a href="'+url(base)+'">'+(cats.length>1?'すべて':'一覧を見る')+'<i>'+it.length+'</i></a>';
  if(cats.length>1){
   if(best)c+='<a class="hot" href="'+url({maker:base.maker,line:base.line,cat:'best'})+'">売れ筋<i>'+best+'</i></a>';
   c+=cats.map(function(k){return '<a href="'+url({maker:base.maker,line:base.line,cat:k})+'">'+esc(k)+'<i>'+it.filter(function(i){return i.cat===k;}).length+'</i></a>';}).join('');
  }
  return '<div class="qk"><div class="qk-h"><small>'+esc(m.short)+'</small><b>'+esc(l.name)+'</b></div><div class="qk-c">'+c+'</div></div>';
 }).join('');}).join('');
 document.dispatchEvent(new CustomEvent('backbar:ready',{detail:list}));
}).catch(function(e){if(window.console)console.warn('商品データを読み込めませんでした',e);});
})();
