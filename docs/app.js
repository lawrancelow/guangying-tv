(function(){'use strict';
// 資料列: [分類, 來源序號, 類型(L=清單 V=單片), id, 片名, 副標, 集數, 每集分鐘, 封面影片id, 倒序]
var D=window.DATA,SRC=D.src,ALL=D.items.map(function(r,i){return{c:r[0],s:SRC[r[1]],k:r[2],id:r[3],t:r[4],f:r[5],n:r[6],m:r[7],v:r[8],r:r[9],i:i}}),BY={};
ALL.forEach(function(o){BY[o.id]=o});
D.live.forEach(function(l){var o={c:'live',s:l[2],k:'H',id:l[1],t:l[0],f:'',g:l[3]};BY[o.id]=o});
var LIVE=D.live.map(function(l){return BY[l[1]]});
var TABS=[['home','首頁'],['show','綜藝'],['movie','電影'],['drama','劇集'],['short','短劇'],['hg','紅果'],['anime','動畫'],['ru','俄羅斯'],['doc','紀錄片'],['live','直播'],['mine','我的'],['search','搜尋']];
var CAT={movie:[['zhm','華語'],['kdm','韓國'],['jdm','日本'],['wm','歐美'],['rm','俄羅斯']],drama:[['zh','華語劇'],['kd','韓劇'],['jd','日劇'],['wt','歐美劇'],['rs','俄劇']],short:[['sd','短劇']],anime:[['an','日本與國產動畫'],['ra','俄羅斯動畫']],show:[['tv','台灣'],['kv','韓國'],['jv','日本'],['wv','歐美'],['zv','中國大陸']],ru:[['rm','電影'],['rs','劇集'],['ra','動畫']],doc:[['dc','紀錄片']]};
var $=function(q,e){return(e||document).querySelector(q)},$$=function(q,e){return[].slice.call((e||document).querySelectorAll(q))};
var nav=$('#nav'),main=$('#main'),P=$('#player'),stage=$('#stage'),bar=$('#bar'),epsP=$('#eps');
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var fav=load('fav',[]),his=load('his',{});
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var tt;function toast(s){var t=$('#toast');t.textContent=s;t.className='on';clearTimeout(tt);tt=setTimeout(function(){t.className=''},3500)}
function go(h){location.hash=h}
function card(o){var b=el('button','card'+(o.k=='H'?' live':'')),im=el('span','im');
 if(o.k=='H')im.textContent=o.t;else{var g=el('img');g.loading='lazy';g.alt='';g.src='https://i.ytimg.com/vi/'+o.v+'/mqdefault.jpg';im.appendChild(g);im.appendChild(el('i','',o.k!='V'?o.n+' 集':o.m+' 分鐘'));var h=his[o.id];if(h&&h.d){var u=el('u');u.style.width=Math.min(100,100*h.p/h.d)+'%';im.appendChild(u)}}
 b.appendChild(im);b.appendChild(el('b','',o.k=='H'?o.g:o.t));b.appendChild(el('em','',o.k=='C'?'約 '+o.m+' 分鐘一集':o.s));
 b.onclick=function(){o.k=='H'?play(o,0):go('v/'+o.id)};return b}
function row(t,l,more){if(!l.length)return;var h=el('h2','',t);if(more)h.appendChild(el('small','',more));main.appendChild(h);var r=el('div','row');l.slice(0,24).forEach(function(o){r.appendChild(card(o))});main.appendChild(r)}
function pick(c){ // 各來源輪流取，避免首頁被單一來源佔滿
 var g={},ks=[];ALL.forEach(function(o){if(o.c==c){if(!g[o.s]){g[o.s]=[];ks.push(o.s)}g[o.s].push(o)}});var out=[],i=0,m=1;while(m){m=0;ks.forEach(function(k){if(g[k][i]){out.push(g[k][i]);m=1}});i++}return out}
var grow=null;
function grid(l,mk){mk=mk||card;var g=el('div','grid'),i=0;main.appendChild(g);grow=function(){if(i>=l.length)return;l.slice(i,i+60).forEach(function(o,j){g.appendChild(mk(o,i+j))});i+=60};grow();return g}
var EP={};function epsOf(c){return EP[c]||(EP[c]=fetch('eps-'+c+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(e){delete EP[c];throw e}))}
function epCard(o,x,i){var b=card({c:o.c,s:x[2]+' 分鐘',k:'V',id:x[0],t:x[1],f:'',m:x[2],v:x[0]});b.onclick=function(){play(o,i,0)};return b}
function recent(){return Object.keys(his).filter(function(k){return BY[k]}).sort(function(a,b){return his[b].w-his[a].w}).map(function(k){return BY[k]})}
var MAP=D.t2s;function norm(s){return s.toLowerCase().replace(/[\u3400-\u9fff]/g,function(c){var i=MAP[0].indexOf(c);return i<0?c:MAP[1][i]}).replace(/ё/g,'е')}
var idx=null;
function search(q){if(!idx)idx=ALL.map(function(o){return norm(o.t+' '+o.f+' '+o.s)});var w=norm(q).split(/\s+/).filter(Boolean);if(!w.length)return[];var a=[],b=[];ALL.forEach(function(o,i){if(w.every(function(x){return idx[i].indexOf(x)>=0}))(norm(o.t).indexOf(w[0])>=0?a:b).push(o)});return a.concat(b)}
var last={};
function render(){var h=decodeURIComponent(location.hash.slice(1))||'home',a=h.split('/'),v=a[0];main.innerHTML='';grow=null;
 $$('button',nav).forEach(function(b){b.className=b.dataset.v==v?'on':''});
 if(v=='home'){row('繼續觀看',recent());
  [['tv','台灣綜藝'],['kv','韓國綜藝'],['jv','日本綜藝'],['wv','歐美綜藝'],['wm','歐美電影'],['zhm','華語電影'],['jdm','日本電影'],['kdm','韓國電影'],['sd','短劇'],['zh','華語劇'],['kd','韓劇'],['jd','日劇'],['an','動畫'],['zv','中國大陸綜藝'],['rm','俄羅斯電影'],['rs','俄羅斯劇集'],['wt','歐美劇'],['dc','紀錄片']].forEach(function(x){var l=pick(x[0]);row(x[1],l,l.length+' 部')});row('電視直播',LIVE,LIVE.length+' 台')}
 else if(CAT[v]){var sub=a[1]||CAT[v][0][0],src=a[2]||'',ch=el('div','chips');CAT[v].forEach(function(x){var b=el('button','chip'+(x[0]==sub?' on':''),x[1]);b.onclick=function(){go(v+'/'+x[0])};ch.appendChild(b)});if(CAT[v].length>1)main.appendChild(ch);
  var l=pick(sub),ss=l.map(function(o){return o.s}).filter(function(s,i,z){return z.indexOf(s)==i});
  if(ss.length>1){var c2=el('div','chips');['全部'].concat(ss).forEach(function(s,i){var on=i?s==src:!src,b=el('button','chip'+(on?' on':''),s);b.onclick=function(){go(v+'/'+sub+(i?'/'+s:''))};c2.appendChild(b)});main.appendChild(c2)}
  grid(src?l.filter(function(o){return o.s==src}):l)}
 else if(v=='live'){var gs={};LIVE.forEach(function(o){(gs[o.g]=gs[o.g]||[]).push(o)});Object.keys(gs).forEach(function(k){main.appendChild(el('h2','',k));var g=el('div','grid');gs[k].forEach(function(o){g.appendChild(card(o))});main.appendChild(g)})}
 else if(v=='hg')hongguo();
 else if(v=='mine'){var f=fav.filter(function(k){return BY[k]}).map(function(k){return BY[k]});row('繼續觀看',recent());row('我的收藏',f);if(!main.children.length)main.appendChild(el('p','empty','還沒有紀錄。看過的影片會自動出現在這裡；在影片頁按「收藏」也會加進來。'))}
 else if(v=='search'){var i=el('input','search');i.type='search';i.placeholder='片名、演員、平台';i.setAttribute('aria-label','搜尋');i.value=a[1]||'';main.appendChild(i);var box=el('div');main.appendChild(box);var t,run=function(){var q=i.value.trim();try{history.replaceState(null,'','#search/'+encodeURIComponent(q))}catch(e){}box.innerHTML='';grow=null;if(!q)return;var r=search(q);box.appendChild(el('h2','',r.length?r.length+' 個結果':'沒有找到「'+q+'」'));if(!r.length){var y=el('button','act','到 YouTube 搜尋');y.onclick=function(){window.open('https://www.youtube.com/results?search_query='+encodeURIComponent(q),'_blank')};box.appendChild(y)}var m=main;main=box;if(r.length)grid(r.slice(0,300));main=m;var E=el('div');box.insertBefore(E,box.children[0]);Promise.all(CAT.show.map(function(c){return epsOf(c[0]).catch(function(){return{}})})).then(function(z){if(i.value.trim()!=q||!E.isConnected)return;var w=norm(q).split(/\s+/),hit=[];z.forEach(function(d){for(var k in d)if(BY[k])d[k].forEach(function(x,j){var t=norm(x[1]);if(w.every(function(y){return t.indexOf(y)>=0}))hit.push([BY[k],x,j])})});if(!hit.length)return;E.appendChild(el('h2','','綜藝單集 '+hit.length+' 集'));var R=el('div','row');hit.slice(0,60).forEach(function(h){R.appendChild(epCard(h[0],h[1],h[2]))});E.appendChild(R);if(!r.length)box.children[1].hidden=true})};i.oninput=function(){clearTimeout(t);t=setTimeout(run,250)};run();setTimeout(function(){i.focus()},0)}
 else if(v=='v'&&BY[a[1]])detail(BY[a[1]]);else return go('home');
 scrollTo(0,0);var w=last[location.hash];if(v!='search'){var c=$$('button',main);var d=w!=null&&c[w]||$('.go',main);if(d){d.focus();d.scrollIntoView({block:'center'})}}}
var from=null;window.siteClosed=function(){if(from&&from.isConnected)from.focus();setTimeout(function(){if(from&&from.isConnected)from.focus()},150)};
function site(p){from=document.activeElement;var u='https://hongguoduanju.com'+p;window.TVApp&&TVApp.openSite?TVApp.openSite(u):window.open(u,'_blank')}
function hgCard(t,sub,f){var b=el('button','card live flat'),im=el('span','im',t);b.appendChild(im);b.appendChild(el('em','',sub));b.onclick=f;return b}
function hongguo(){main.appendChild(el('h2','','紅果短劇官網'));main.appendChild(el('p','note','直接開啟紅果官方網站播放。每部劇前幾集免登入，後面的集數由紅果決定是否要登入或用它的 App。'));
 var g=el('div','grid');[['全部熱播榜','每天更新','/rank/hot-drama'],['真人劇','分類','/category/real-drama'],['漫劇','分類','/category/comic-drama'],['AI 劇','分類','/category/ai-drama'],['直播','紅果官方','/live'],['搜尋紅果','輸入劇名','/search']].forEach(function(x){g.appendChild(hgCard(x[0],x[1],function(){site(x[2])}))});
 g.appendChild(hgCard('紅果 App',window.TVApp?'已安裝就直接開啟':'官方下載頁',function(){window.TVApp&&TVApp.openHongguo?TVApp.openHongguo():site('/download')}));main.appendChild(g);
 (window.HG||[]).forEach(function(z){main.appendChild(el('h2','',z[0]));var r=el('div','row');z[1].forEach(function(x,i){r.appendChild(hgCard(x[1],'第 '+(i+1)+' 名',function(){site('/player/'+x[0])}))});main.appendChild(r)})}
function detail(o){var h=el('div','hero'),x=el('div'),p=el('div','pic');p.style.backgroundImage='url(https://i.ytimg.com/vi/'+o.v+'/hqdefault.jpg)';x.appendChild(el('h1','',o.t));var s=his[o.id];
 x.appendChild(el('p','',[o.k=='C'?'':o.s,o.k=='C'?o.n+' 集完整節目，由新到舊':o.k=='L'?o.n+' 集，每集約 '+o.m+' 分鐘':o.m+' 分鐘',o.f].filter(Boolean).join('　')));
 var g=el('button','act go',s?(o.k=='L'?'繼續看第 '+(s.e+1)+' 集':'繼續播放'):'播放');g.onclick=function(){play(o,s?(s.v||s.e):0,s?s.p:0)};x.appendChild(g);
 var f=el('button','act'),ft=function(){f.textContent=fav.indexOf(o.id)<0?'收藏':'取消收藏'};ft();f.onclick=function(){var i=fav.indexOf(o.id);i<0?fav.unshift(o.id):fav.splice(i,1);save('fav',fav);ft()};x.appendChild(f);
 var y=el('button','act','在 YouTube 開啟');y.onclick=function(){yt(o)};x.appendChild(y);h.appendChild(x);h.appendChild(p);main.appendChild(h);
 if(o.k=='L'){main.appendChild(el('h2','','選集'));var e=el('div','eps');epBtns(e,o,o.n,s?s.e:-1);main.appendChild(e)}
 if(o.k=='C'){main.appendChild(el('h2','','全部集數'));var hold=el('div'),H=location.hash;main.appendChild(hold);epsOf(o.c).then(function(d){if(location.hash!=H||!hold.isConnected)return;var m=main;main=hold;grid(d[o.id],function(x,i){return epCard(o,x,i)});main=m},function(){hold.appendChild(el('p','empty','集數讀取失敗，請檢查網路後重新打開這一頁。'))});return}
 row('更多同類',pick(o.c).filter(function(z){return z!=o&&z.s==o.s}))}
function epBtns(box,o,n,cur){box.innerHTML='';for(var i=0;i<Math.min(n,200);i++)(function(i){var b=el('button','ep'+(i==cur?' on':''),i+1);b.onclick=function(){play(o,i,0)};box.appendChild(b)})(i)}
function yt(o,vid){window.open(vid?'https://www.youtube.com/watch?v='+vid:o.k=='C'?'https://www.youtube.com/channel/'+o.id.slice(1):o.k=='L'?'https://www.youtube.com/playlist?list='+o.id:'https://www.youtube.com/watch?v='+o.id,'_blank')}
// ---- 播放 ----
var cur=null,Y=null,hls=null,vid=null,tick=null,ready=null,hide=null,back=null,errs=0;
function api(){return ready||(ready=new Promise(function(ok,no){if(window.YT&&YT.Player)return ok();window.onYouTubeIframeAPIReady=ok;var s=el('script');s.src='https://www.youtube.com/iframe_api';s.onerror=function(){ready=null;no()};document.head.appendChild(s)}))}
function stop(){clearInterval(tick);if(cur)keep();if(Y){try{Y.destroy()}catch(e){}Y=null}if(hls){hls.destroy();hls=null}vid=null;stage.innerHTML=''}
function keep(){if(!cur||!Y||!Y.getCurrentTime||!cur.on)return;var p=Y.getCurrentTime()||0,d=Y.getDuration()||0;if(p<5)return;his[cur.o.id]={e:cur.e,v:cur.o.k=='C'?cur.ids[cur.e]:undefined,p:d&&p>d-40?0:Math.floor(p),d:Math.floor(d),w:Date.now()};save('his',his)}
function info(s){$('#now b').textContent=cur.o.t;$('#now span').textContent=s||''}
function wake(){bar.classList.remove('off');clearTimeout(hide);hide=setTimeout(function(){if(P.hidden||!epsP.hidden)return;if(playing()){bar.classList.add('off')}},6000)}
function playing(){if(Y&&Y.getPlayerState)return Y.getPlayerState()==1;return vid&&!vid.paused}
function play(o,e,p){if(!P.hidden&&cur&&cur.o==o&&cur.ids){epsP.hidden=true;return ep(e,p)}
 if(P.hidden){back=document.activeElement;try{history.pushState({p:1},'',location.hash)}catch(x){}}
 stop();P.hidden=false;document.body.style.overflow='hidden';epsP.hidden=true;cur={o:o,e:e||0,ids:null,on:false};errs=0;
 $$('[data-a=prev],[data-a=next],[data-a=eps]',bar).forEach(function(b){b.hidden=o.k=='V'||o.k=='H'});info('載入中');wake();$('[data-a=play]').focus();
 if(o.k=='H')return live(o);
 var mine=cur;Promise.all([api(),o.k=='C'?epsOf(o.c):0]).then(function(z){if(cur!=mine)return;if(o.k=='C'){cur.L=z[1][o.id];if(typeof cur.e=='string'){var q=cur.L.map(function(x){return x[0]}).indexOf(cur.e);if(q<0)p=0;cur.e=Math.max(0,q)}}var d=el('div');stage.appendChild(d);var pv={autoplay:1,playsinline:1,rel:0,hl:'zh-TW',origin:location.origin};if(o.k=='L'){pv.listType='playlist';pv.list=o.id}
  Y=new YT.Player(d,{width:'100%',height:'100%',videoId:o.k=='V'?o.id:o.k=='C'?cur.L[cur.e][0]:undefined,playerVars:pv,events:{onReady:function(){Y.getIframe().tabIndex=-1;var n=0;(function w(){if(cur!=mine)return;var l=o.k=='L'?Y.getPlaylist&&Y.getPlaylist():o.k=='C'?cur.L.map(function(x){return x[0]}):[o.id];if(!l||!l.length){if(n++<40)return setTimeout(w,250);return info('這個清單暫時讀不到')}cur.ids=o.r&&o.n<=200?l.slice().reverse():l.slice();ep(cur.e,p||0)})()},onStateChange:st,onError:bad}})},function(){info('連不上 YouTube，請檢查網路後重試')});
 tick=setInterval(keep,10000)}
function ep(e,p){if(!cur.ids)return;e=Math.max(0,Math.min(cur.ids.length-1,e));if(cur.on)keep();cur.e=e;cur.on=false;Y.loadVideoById({videoId:cur.ids[e],startSeconds:p||0});info(cur.L?cur.L[e][1]:cur.o.k=='L'?'第 '+(e+1)+' 集，共 '+cur.ids.length+' 集':cur.o.s);wake()}
function st(x){if(!cur||!cur.ids)return;$('[data-a=play]').textContent=x.data==1?'暫停':'播放';if(x.data==1){errs=0;cur.on=true;var d=Y.getVideoData&&Y.getVideoData();if(cur.o.k=='L'&&d&&d.title)info('第 '+(cur.e+1)+' 集，共 '+cur.ids.length+' 集　'+d.title);wake()}else if(x.data==0){if(cur.e<cur.ids.length-1)ep(cur.e+1);else{cur.on=false;delete his[cur.o.id];save('his',his);close()}}else wake()}
function bad(x){if(!cur||!cur.ids)return;if(errs++<3&&cur.e<cur.ids.length-1){toast('這一集無法播放，跳到下一集');setTimeout(function(){if(cur&&cur.ids)ep(cur.e+1)},1200)}else{info('YouTube 不讓這部影片在這裡播放（代碼 '+x.data+'），可改在 YouTube 開啟');var b=el('button','act go','在 YouTube 開啟'),i=cur.ids[cur.e];b.style.cssText='position:static;width:auto;height:auto';b.onclick=function(){yt(cur.o,i)};var w=el('div');w.style.cssText='display:flex;align-items:flex-end;justify-content:center;padding-bottom:2rem;pointer-events:none';b.style.pointerEvents='auto';w.appendChild(b);stage.appendChild(w);b.focus()}}
function live(o){vid=el('video');vid.autoplay=true;vid.playsInline=true;vid.poster='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';stage.appendChild(vid);var fail=function(){info('這個電視台目前沒有訊號，或不對你的地區開放')};vid.onplaying=function(){info(o.g+'　直播');$('[data-a=play]').textContent='暫停';wake()};vid.onpause=function(){$('[data-a=play]').textContent='播放';wake()};
 if(window.Hls&&Hls.isSupported()){hls=new Hls();hls.on(Hls.Events.ERROR,function(_,d){if(d.fatal)fail()});hls.loadSource(o.id);hls.attachMedia(vid)}else{vid.src=o.id;vid.onerror=fail}}
function close(pop){if(P.hidden)return;stop();cur=null;P.hidden=true;document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen();if(!pop)history.back();render();if(back&&back.isConnected)back.focus()}
function toggle(){if(Y&&Y.getPlayerState)playing()?Y.pauseVideo():Y.playVideo();else if(vid)vid.paused?vid.play():vid.pause();wake()}
function seek(s){if(Y&&Y.getCurrentTime&&cur.ids){var t=Math.max(0,Y.getCurrentTime()+s);Y.seekTo(t,true);toast((s>0?'快轉到 ':'倒退到 ')+Math.floor(t/60)+':'+('0'+Math.floor(t%60)).slice(-2))}}
function epList(){epsP.innerHTML='';var a=Math.max(0,cur.e-20);cur.L.slice(a,cur.e+80).forEach(function(x,j){var b=el('button','ep'+(a+j==cur.e?' on':''),x[1]);b.onclick=function(){epsP.hidden=true;ep(a+j)};epsP.appendChild(b)})}
function eps(){if(!cur.ids)return;epsP.hidden=!epsP.hidden;if(!epsP.hidden){epsP.className=cur.L?'list':'';cur.L?epList():epBtns(epsP,cur.o,cur.ids.length,cur.e);bar.classList.remove('off');($('.on',epsP)||epsP.firstChild).focus()}else{wake();$('[data-a=play]').focus()}}
bar.onclick=function(e){var a=e.target.dataset.a;if(a=='back')close();if(a=='play')toggle();if(a=='prev')ep(cur.e-1);if(a=='next')ep(cur.e+1);if(a=='eps')eps();if(a=='skip'){bar.classList.add('off');TVApp.cursor();toast('用方向鍵移動游標，按確認點擊，按返回結束')}if(a=='full')document.fullscreenElement?document.exitFullscreen():P.requestFullscreen&&P.requestFullscreen()};
P.addEventListener('mousemove',wake);
window.addEventListener('popstate',function(){if(!P.hidden)close(true)});
window.addEventListener('hashchange',function(){if(P.hidden)render()});window.addEventListener('pagehide',function(){keep()});
// 遙控器返回鍵：回傳 true 表示已處理
window.tvBack=function(){if(!P.hidden){if(!epsP.hidden)eps();else close();return true}var h=location.hash.slice(1);if(h&&h!='home'){if(h.split('/')[0]=='v'&&history.length>1)history.back();else go('home');return true}if(scrollY>50){scrollTo(0,0);$('.on',nav).focus();return true}return false};
// 方向鍵焦點移動
function move(k,scope){var a=document.activeElement,c=$$('button,input',scope).filter(function(b){return b.offsetParent!==null});if(!a||a==document.body||c.indexOf(a)<0){(c[0]||nav).focus();return}
 var r=a.getBoundingClientRect(),best=null,bs=1e9,v=k=='ArrowUp'||k=='ArrowDown',row=a.closest('.row,#nav');c.forEach(function(b){if(b==a)return;var q=b.getBoundingClientRect(),d,s;
  if(!v){if(row&&b.closest('.row,#nav')!=row)return;if(Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)<=2)return;d=k=='ArrowRight'?q.left-r.left:r.left-q.left;if(d<=2)return;s=d}
  else{if(nav.contains(b)&&!nav.contains(a)){if(k=='ArrowDown')return;d=1e6}else d=nav.contains(a)?(k=='ArrowDown'?q.top-r.bottom+9999:-1):k=='ArrowDown'?q.top-r.bottom+4:r.top-q.bottom+4;if(d<=0)return;var br=b.closest('.row');var ox=Math.max(0,q.left-r.right,r.left-q.right)+Math.abs(q.left-r.left)*.1;s=d*10+ox;if(nav.contains(b))s=1e8+(b.className=='on'?0:1)}
  if(s<bs){bs=s;best=b}});
 if(best){best.focus({preventScroll:true});best.scrollIntoView({block:nav.contains(best)?'nearest':'center',inline:'center',behavior:'auto'});if(nav.contains(best))scrollTo(0,0)}else if(k=='ArrowDown'&&grow)grow()}
document.addEventListener('keydown',function(e){var k=e.key;if(k=='MediaPlayPause'&&!P.hidden){toggle();return e.preventDefault()}
 if(k=='Escape'||k=='GoBack'||k=='BrowserBack'){if(window.tvBack())e.preventDefault();return}
 var arrow=k.indexOf('Arrow')==0;
 if(!P.hidden){if(!epsP.hidden){if(arrow){move(k,epsP);e.preventDefault()}return}
  if(bar.classList.contains('off')){if(k=='ArrowLeft'||k=='ArrowRight'){seek(k=='ArrowLeft'?-15:15);return e.preventDefault()}if(k=='Enter'||k==' '){toggle();$('[data-a=play]').focus();return e.preventDefault()}if(arrow){wake();$('[data-a=play]').focus();return e.preventDefault()}return}
  wake();if(k=='ArrowDown'){bar.classList.add('off');return e.preventDefault()}if(arrow){move(k,document.activeElement&&stage.contains(document.activeElement)?P:bar);e.preventDefault()}return}
 if(arrow){if(document.activeElement.tagName=='INPUT'&&(k=='ArrowLeft'||k=='ArrowRight'))return;move(k,document.body);e.preventDefault()}});
main.addEventListener('focusin',function(e){if(e.target.tagName!='BUTTON')return;last[location.hash]=$$('button',main).indexOf(e.target);if(grow&&e.target.closest('.grid')){var g=e.target.closest('.grid');if([].indexOf.call(g.children,e.target)>g.children.length-16)grow()}});
window.addEventListener('scroll',function(){if(grow&&innerHeight+scrollY>document.body.scrollHeight-900)grow()});
if(window.TVApp){$('[data-a=skip]').hidden=false;$('[data-a=full]').hidden=true}
nav.appendChild(el('strong','','光影匣'));TABS.forEach(function(t){var b=el('button','',t[1]);b.dataset.v=t[0];b.onclick=function(){go(t[0])};nav.appendChild(b)});
render();if(document.activeElement==document.body){var f=$('.card',main);if(f)f.focus({preventScroll:true})}
})();
