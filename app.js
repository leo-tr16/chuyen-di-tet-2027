(function(){
'use strict';
var $=function(i){return document.getElementById(i)},KHOA='trang-rieng-v2',CAY='trang-rieng-cay',KHO='trang-rieng-anh-v1';
var C=null,K=null,nhoMay=false,cay={},anh=[],ngayKH={},io=null,dangGui=false;

/* ---------- tiện ích ---------- */
function luu(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
function doc(k){try{return localStorage.getItem(k)}catch(e){return null}}
function u8(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function b64(a){a=new Uint8Array(a);var s='';for(var i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)}
function hex(a){return [].map.call(new Uint8Array(a),function(x){return x.toString(16).padStart(2,'0')}).join('')}
function cho(ms){return new Promise(function(r){setTimeout(r,ms)})}
function tao(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function bao(t){$('bao').textContent=t||'';$('bao').hidden=!t}
function Loi(ma,chu){var e=new Error(chu);e.ma=ma;return e}

/* ---------- mật khẩu ---------- */
function layKhoa(){return fetch('khoa.json',{cache:'no-store'}).then(function(r){if(r.status===404)throw Loi('chua','');if(!r.ok)throw Loi('mang','');return r.json()})}
function suyKhoa(v){return crypto.subtle.importKey('raw',new TextEncoder().encode(v.normalize('NFC').trim()),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:u8(K.salt),iterations:K.it},k,256)})}
function moKhoa(raw){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:u8(K.iv)},k,u8(K.ct))}).then(function(t){C=JSON.parse(new TextDecoder().decode(t))})}
function hienKhoa(chu){$('trang').hidden=true;$('khoa').hidden=false;$('loi').textContent=chu||''}
$('hien').addEventListener('change',function(){$('mk').type=this.checked?'text':'password'});
$('khoa').addEventListener('submit',function(ev){ev.preventDefault();if(!K)return;
 var b=$('mo');b.disabled=true;b.textContent='Đang mở...';$('loi').textContent='';
 suyKhoa($('mk').value).then(function(raw){return moKhoa(raw).then(function(){nhoMay=$('nho').checked;luu(KHOA,nhoMay?b64(raw):null);$('mk').value='';vao()})}).catch(function(){$('loi').textContent='Mật khẩu chưa đúng. Nhập đúng cả chữ hoa, chữ thường và ký hiệu.';$('mk').focus();$('mk').select()}).then(function(){b.disabled=false;b.textContent='Mở trang'})});
$('khoalai').addEventListener('click',function(){luu(KHOA,null);luu('trang-rieng-khoa',null);luu(CAY,null);(window.caches?caches.delete(KHO):Promise.resolve()).catch(function(){}).then(function(){location.reload()})});

/* ---------- GitHub ---------- */
function api(duong,o){o=o||{};var h={Authorization:'Bearer '+C.token,Accept:o.tho?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
 return fetch('https://api.github.com/repos/'+C.owner+'/'+C.repo+'/'+duong,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined,cache:'no-store'}).catch(function(){throw Loi('mang','Mất sóng')}).then(function(r){
  if(r.ok)return r;
  if(r.status===401)throw Loi('khoa','Khóa truy cập đã hết hạn hoặc bị hủy. Cần tạo lại khóa trên laptop.');
  if(r.status===429||(r.status===403&&(r.headers.get('retry-after')||r.headers.get('x-ratelimit-remaining')==='0')))throw Loi('nhanh','GitHub đang giới hạn tốc độ. Chờ vài phút rồi thử lại.');
  throw Loi(r.status,'GitHub báo lỗi '+r.status)})}
/* blob theo sha không bao giờ đổi nội dung nên lưu máy được mãi */
function blob(sha,loai){if(C.files&&C.files[sha]!=null)return Promise.resolve(new Blob([C.files[sha]],{type:loai}));var u=location.origin+'/_anh/'+sha;
 var kho=nhoMay&&window.caches?caches.open(KHO).catch(function(){return null}):Promise.resolve(null);
 return kho.then(function(c){return (c?c.match(u):Promise.resolve(null)).then(function(m){if(m)return m.blob();
  return api('git/blobs/'+sha,{tho:1}).then(function(r){return r.arrayBuffer()}).then(function(a){var b=new Blob([a],{type:loai});if(c)c.put(u,new Response(b)).catch(function(){});return b})})})}
function datCay(){anh=Object.keys(cay).map(function(p){var m=/^nho\/(\d{4}-\d\d-\d\d)\/(\d{6})-([0-9a-f]{12})\.jpg$/.exec(p);return m&&{ten:p.slice(4),ngay:m[1],gio:m[2],ma:m[3]}}).filter(Boolean).sort(function(a,b){return a.ten<b.ten?-1:1});if(nhoMay)luu(CAY,JSON.stringify({luc:Date.now(),cay:cay}))}
function taiCay(){return api('git/trees/HEAD?recursive=1').then(function(r){return r.json()},function(e){if(e.ma===409)return{tree:[]};throw e}).then(function(j){cay={};j.tree.forEach(function(x){if(x.type==='blob')cay[x.path]=x.sha});datCay()})}

/* ---------- kế hoạch ---------- */
function doiNgay(s){var m=/^(\d\d)\/(\d\d)(?:\/(\d{4}))?$/.exec(s);return m?(m[3]||nam)+'-'+m[2]+'-'+m[1]:null}
var nam=String(new Date().getFullYear()),THU=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
function chuNgay(d){var p=d.split('-');return THU[new Date(+p[0],p[1]-1,+p[2]).getDay()]+', '+p[2]+'/'+p[1]+'/'+p[0]}
function homNay(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function phanTich(t){var k={ten:'',dan:[],ghi:[],pa:[]},p=null,m;nam=((/^Năm:\s*(\d{4})/m.exec(t)||[])[1])||nam;
 t.normalize('NFC').replace(/\r/g,'').split('\n').forEach(function(d){d=d.trim();if(!d||/^(\/\/|Năm:)/.test(d))return;
  if(m=/^##\s*(.+)/.exec(d)){p={ten:m[1],mo:[],so:[],map:'',ngay:[],duoc:[],mat:[]};k.pa.push(p);return}
  if(m=/^#\s*(.+)/.exec(d)){k.ten=m[1];return}
  if(m=/^Ghi chú:\s*(.+)/i.exec(d)){k.ghi.push(m[1]);return}
  if(!p){k.dan.push(d);return}
  if(m=/^Số:\s*(.+)/i.exec(d)){m[1].split('|').forEach(function(x){x=x.split('=');p.so.push([x[0].trim(),(x[1]||'').trim()])});return}
  if(m=/^Bản đồ:\s*(\S+)/i.exec(d)){p.map=m[1];return}
  if(m=/^(Được|Mất):\s*(.+)/i.exec(d)){p[m[1].toLowerCase()==='được'?'duoc':'mat'].push(m[2]);return}
  if(m=/^(\d\d\/\d\d(?:\/\d{4})?)\s*(?:\(([^)]*)\))?\s*(đi|nghỉ|về)?\s*:\s*([^|]+)(?:\|\s*(.+))?$/i.exec(d)){p.ngay.push({chu:m[1].slice(0,5),iso:doiNgay(m[1]),am:m[2]||'',loai:{'đi':'di','nghỉ':'nghi','về':'ve'}[(m[3]||'đi').toLowerCase()],viec:m[4].trim(),them:(m[5]||'').trim()});return}
  p.mo.push(d)});return k}
function dong(n){var li=tao('li',n.loai),a=tao('div'),b=tao('div');a.append(tao('b','n',n.chu),tao('span','',n.am));b.append(tao('b','',n.viec),tao('span','',n.them));li.append(a,b);return li}
var KEY='<svg xmlns="http://www.w3.org/2000/svg" width="34" height="18" aria-hidden="true">';
function veKeHoach(t){var k=phanTich(t),g=$('p-ke-hoach'),h=homNay(),f=document.createDocumentFragment();ngayKH={};
 document.title=k.ten||'Trang riêng';
 if(k.pa.length===1){var ds=k.pa[0].ngay;ds.forEach(function(n){ngayKH[n.iso]=n.viec});
  var i=ds.findIndex(function(n){return n.iso===h});
  if(i>=0){var c=tao('section','the homnay');c.append(tao('span','','Hôm nay, '+ds[i].chu+(ds[i].am?' ('+ds[i].am+')':'')),tao('b','t',ds[i].viec),tao('span','',ds[i].them));f.append(c);
   if(ds[i+1]){var mm=tao('p','mai note');mm.textContent='Ngày mai: '+ds[i+1].viec+(ds[i+1].them?'. '+ds[i+1].them:'');f.append(mm)}}}
 var h1=tao('h1','',k.ten);f.append(h1);k.dan.forEach(function(d){f.append(tao('p','dan',d))});
 if(k.pa.some(function(p){return p.map})){var ky=tao('div','key');[['<path d="M2 9H32" stroke="#2F78BD" stroke-width="5" stroke-linecap="round"/>','Đường đi'],['<path d="M2 9H34" stroke="#D07A22" stroke-width="4" stroke-dasharray="7 5"/>','Đường về'],['<circle cx="17" cy="9" r="9" fill="#5E9A34"/>','Có ngày nghỉ trọn']].forEach(function(x){var s=tao('span');s.append(svg(KEY+x[0]+'</svg>'),x[1]);ky.append(s)});f.append(ky)}
 k.pa.forEach(function(p){var s=tao('section','the');s.append(tao('h2','',p.ten));p.mo.forEach(function(d){s.append(tao('p','mo',d))});
  if(p.so.length){var st=tao('div','st');p.so.forEach(function(x){var d=tao('div');d.append(tao('b','',x[0]),tao('span','',x[1]));st.append(d)});s.append(st)}
  var th=tao('div',p.map?'than':'');if(p.map){var mp=tao('div','map');th.append(mp);if(cay[p.map])blob(cay[p.map],'image/svg+xml').then(function(b){return b.text()}).then(function(x){mp.append(svg(x))}).catch(function(){mp.append(tao('p','note','Chưa tải được bản đồ.'))})}
  var ol=tao('ol','days');p.ngay.forEach(function(n){ol.append(dong(n))});th.append(ol);s.append(th);
  if(p.duoc.length||p.mat.length){var pm=tao('div','pm');[['duoc','Được'],['mat','Mất']].forEach(function(x){if(p[x[0]].length){var d=tao('p');d.append(tao('b',x[0],x[1]),p[x[0]].join(' '));pm.append(d)}});s.append(pm)}
  f.append(s)});
 k.ghi.forEach(function(d){f.append(tao('p','note',d))});g.replaceChildren(f)}
function svg(x){var d=new DOMParser().parseFromString(x,'image/svg+xml').documentElement;if(d.nodeName!=='svg')throw new Error('svg');return document.importNode(d,true)}
function keHoach(){var s=cay['ke-hoach.txt'];if(!s){$('p-ke-hoach').replaceChildren(tao('h1','','Kế hoạch'),tao('p','dan','Chưa có file ke-hoach.txt trong kho riêng.'));return Promise.resolve()}
 return blob(s,'text/plain').then(function(b){return b.text()}).then(veKeHoach)}

/* ---------- album ---------- */
var hangDoi=[],dangTai=0;
function chayHang(){while(dangTai<6&&hangDoi.length){(function(v){dangTai++;v().catch(function(){}).then(function(){dangTai--;chayHang()})})(hangDoi.shift())}}
function taiO(o){var a=o._a;hangDoi.push(function(){return blob(cay['nho/'+a.ten],'image/jpeg').then(function(b){a.url=a.url||URL.createObjectURL(b);var i=tao('img');i.alt='';i.src=a.url;o.replaceChildren(i)},function(){io.observe(o)})});chayHang()}
function veAlbum(){var g=$('album'),f=document.createDocumentFragment(),nh={},chip=document.createDocumentFragment();if(io)io.disconnect();hangDoi=[];
 io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);taiO(e.target)}})},{rootMargin:'300px'});
 $('so').textContent=anh.length||'';$('tong').textContent=anh.length?anh.length+' ảnh':'';
 anh.forEach(function(a,i){(nh[a.ngay]=nh[a.ngay]||[]).push(i)});
 var ds=Object.keys(nh).sort();
 ds.forEach(function(d){var s=tao('section','nhom');s.id='n-'+d;s.append(tao('h2','',chuNgay(d)),tao('p','',(ngayKH[d]?ngayKH[d]+' · ':'')+nh[d].length+' ảnh'));var l=tao('div','luoi');
  nh[d].forEach(function(i,j){var o=tao('button');o.type='button';o._a=anh[i];o.setAttribute('aria-label','Ảnh '+(j+1)+', '+d.slice(8)+'/'+d.slice(5,7));o.addEventListener('click',function(){moAnh(anh.indexOf(o._a))});l.append(o);io.observe(o)});s.append(l);f.append(s);
  var c=tao('button','',d.slice(8)+'/'+d.slice(5,7));c.type='button';c.addEventListener('click',function(){$('n-'+d).scrollIntoView()});chip.append(c)});
 $('ngay').replaceChildren(ds.length>1?chip:'');
 if(!anh.length){var t=tao('div','the trong');t.append(tao('h2','','Chưa có ảnh'),tao('p','mo','Bấm “Thêm ảnh” để chọn ảnh từ điện thoại. Ảnh tự xếp theo ngày chụp.'));f.append(t)}
 g.replaceChildren(f)}

/* ---------- xem ảnh lớn ---------- */
var vt=-1,urlLon=null;
function moAnh(i){if(!$('xem').open){$('xem').showModal();history.pushState({xem:1},'')}hienAnh(i)}
function hienAnh(i){vt=i;var a=anh[i],im=$('ximg'),chu=a.gio.slice(0,2)+':'+a.gio.slice(2,4)+', '+a.ngay.slice(8)+'/'+a.ngay.slice(5,7);$('xhoi').hidden=true;$('xchu').textContent=chu;$('xtruoc').disabled=i===0;$('xsau').disabled=i===anh.length-1;im.alt='Ảnh chụp '+chu;
 if(a.url)im.src=a.url;else im.removeAttribute('src');
 blob(cay['anh/'+a.ten],'image/jpeg').then(function(b){if(vt!==i||anh[i]!==a)return;var u=URL.createObjectURL(b);im.src=u;if(urlLon)URL.revokeObjectURL(urlLon);urlLon=u;[i+1].forEach(function(n){if(anh[n])blob(cay['anh/'+anh[n].ten],'image/jpeg').catch(function(){})})},function(){if(vt===i)$('xchu').textContent=chu+'. Chưa tải được ảnh lớn'})}
function buoc(n){var i=vt+n;if(i>=0&&i<anh.length)hienAnh(i)}
$('xtruoc').addEventListener('click',function(){buoc(-1)});$('xsau').addEventListener('click',function(){buoc(1)});
$('xdong').addEventListener('click',function(){$('xem').close()});
$('xem').addEventListener('close',function(){vt=-1;if(history.state&&history.state.xem)history.back()});
addEventListener('popstate',function(){if($('xem').open)$('xem').close()});
$('xem').addEventListener('keydown',function(e){if(e.key==='ArrowLeft')buoc(-1);if(e.key==='ArrowRight')buoc(1)});
var tx=null;$('xem').addEventListener('touchstart',function(e){tx=e.touches.length===1&&!(window.visualViewport&&visualViewport.scale>1.05)?e.touches[0].clientX:null},{passive:true});
$('xem').addEventListener('touchend',function(e){if(tx===null)return;var d=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(d)>60)buoc(d<0?1:-1)});
$('xxoa').addEventListener('click',function(){$('xhoi').hidden=false;$('xgiu').focus()});
$('xgiu').addEventListener('click',function(){$('xhoi').hidden=true});
$('xchac').addEventListener('click',function(){var a=anh[vt],b=this;b.disabled=true;
 function xoa(p){return cay[p]?thu(function(){return api('contents/'+p,{method:'DELETE',body:{message:'Xóa ảnh',sha:cay[p]}})}).catch(function(e){if(e.ma!==404)throw e}).then(function(){delete cay[p]}):Promise.resolve()}
 xoa('nho/'+a.ten).then(function(){return xoa('anh/'+a.ten)}).then(function(){datCay();$('xem').close();veAlbum()},function(e){$('xchu').textContent='Chưa xóa được: '+e.message;$('xhoi').hidden=true}).then(function(){b.disabled=false})});

/* ---------- đưa ảnh lên ---------- */
function thu(viec,lan){lan=lan||0;return viec().catch(function(e){if(lan<4&&(e.ma===409||e.ma>=500||e.ma==='mang'))return cho(600*Math.pow(2,lan)+Math.random()*500).then(function(){return thu(viec,lan+1)});throw e})}
/* giờ chụp nằm dạng chữ trong EXIF, cả JPEG lẫn HEIC; lấy mốc sớm nhất */
function gioChup(buf,file){var s=new TextDecoder('latin1').decode(new Uint8Array(buf,0,Math.min(buf.byteLength,1048576))),m=(s.match(/(?:19|20)\d\d:[01]\d:[0-3]\d [0-2]\d:[0-5]\d:[0-5]\d/g)||[]).sort()[0];
 if(m)return{ngay:m.slice(0,10).replace(/:/g,'-'),gio:m.slice(11).replace(/:/g,'')};
 var d=new Date(file.lastModified||Date.now()),z=function(n){return String(n).padStart(2,'0')};return{ngay:d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),gio:z(d.getHours())+z(d.getMinutes())+z(d.getSeconds())}}
function ve(im,ti,q){var c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*ti));c.height=Math.max(1,Math.round(im.naturalHeight*ti));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);
 return new Promise(function(ok,ko){c.toBlob(function(b){c.width=c.height=0;b?ok(b):ko(Loi('anh','Không nén được ảnh'))},'image/jpeg',q)})}
function motAnh(f,epNgay){var url;return f.arrayBuffer().then(function(buf){return crypto.subtle.digest('SHA-256',buf).then(function(h){var ma=hex(h).slice(0,12);if(anh.some(function(a){return a.ma===ma}))return'trung';
  var t=gioChup(buf,f),ten=(epNgay||t.ngay)+'/'+t.gio+'-'+ma+'.jpg',im=new Image();url=URL.createObjectURL(f);im.src=url;
  return im.decode().catch(function(){throw Loi('anh','Máy này không mở được định dạng ảnh')}).then(function(){var w=im.naturalWidth,h=im.naturalHeight;return Promise.all([ve(im,Math.min(1,1920/Math.max(w,h)),.8),ve(im,Math.min(1,360/Math.min(w,h)),.68)])}).then(function(b){im.src='';
   return day('anh/'+ten,b[0]).then(function(){return day('nho/'+ten,b[1])}).then(function(){datCay()})})})}).finally(function(){if(url)URL.revokeObjectURL(url)})}
function day(p,b){return b.arrayBuffer().then(function(a){var n=b64(a);return thu(function(){return api('contents/'+p,{method:'PUT',body:{message:'Thêm ảnh',content:n}})})}).then(function(r){return r.json()}).then(function(j){cay[p]=j.content.sha},function(e){if(e.ma!==422)throw e;return api('contents/'+p).then(function(r){return r.json()}).then(function(j){cay[p]=j.sha})})}
$('them').addEventListener('click',function(){$('tep').click()});
$('tep').addEventListener('change',function(){var fs=[].slice.call(this.files);this.value='';var ok=fs.filter(function(f){return !/^video\//.test(f.type)});if(ok.length)hoi(ok,fs.length-ok.length)});
function hoi(fs,bo){var g=$('gui'),f=tao('fieldset'),h=tao('h2','','Đưa '+fs.length+' ảnh lên trang'),l1=tao('label','o'),l2=tao('label','o'),r1=tao('input'),r2=tao('input'),d=tao('input');
 r1.type=r2.type='radio';r1.name=r2.name='xep';r1.checked=true;d.type='date';d.value=homNay();d.setAttribute('aria-label','Ngày');d.addEventListener('focus',function(){r2.checked=true});
 l1.append(r1,'Xếp theo ngày chụp');l2.append(r2,'Xếp hết vào ngày');var w=tao('div','hang');w.style.margin='0';w.append(l2,d);f.append(l1,w);
 var a=tao('button','chinh','Đưa lên'),b=tao('button','phu','Bỏ');a.type=b.type='button';var c=tao('div','hang');c.append(a,b);
 g.replaceChildren(h);if(bo)g.append(tao('p','mo','Đã bỏ qua '+bo+' video. Trang chỉ nhận ảnh.'));g.append(f,c);g.hidden=false;$('them').disabled=true;g.scrollIntoView({block:'center'});
 a.addEventListener('click',function(){guiDi(fs,r2.checked&&d.value?d.value:null)});b.addEventListener('click',dongGui)}
function dongGui(){$('gui').hidden=true;$('them').disabled=false}
function guiDi(fs,ep){var g=$('gui'),h=tao('h2'),p=tao('progress'),n=0,hong=[],trung=0,loi='',khoaMan=null;p.max=fs.length;p.value=0;p.setAttribute('aria-label','Tiến độ');dangGui=true;$('them').disabled=true;
 g.replaceChildren(h,p,tao('p','mo','Giữ trang này mở cho tới khi xong.'));
 if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(k){khoaMan=k;if(!dangGui)k.release()}).catch(function(){});
 return fs.reduce(function(q,f,i){return q.then(function(){h.textContent='Đang đưa ảnh '+(i+1)+' trên '+fs.length;
   if(loi==='dung'){hong.push(f);return}
   return motAnh(f,ep).then(function(r){r==='trung'?trung++:n++},function(e){hong.push(f);bao(e.message);if(e.ma==='khoa'||e.ma==='nhanh'||e.ma==='mang')loi='dung';else hong[hong.length-1]._x=e.ma==='anh'}).then(function(){p.value=i+1})})},Promise.resolve()).then(function(){dangGui=false;if(khoaMan)khoaMan.release().catch(function(){});veAlbum();$('them').disabled=false;
   var lai=hong.filter(function(f){return !f._x}),c=[];if(n)c.push('Đã đưa lên '+n+' ảnh.');if(trung)c.push(trung+' ảnh đã có sẵn trên trang.');if(hong.length)c.push(hong.length+' ảnh chưa lên được.');
   var t=tao('div','hang');g.replaceChildren(tao('h2','',hong.length?'Còn ảnh chưa lên':'Xong'),tao('p','',c.join(' ')));
   if(lai.length){var b=tao('button','chinh','Gửi lại '+lai.length+' ảnh');b.type='button';b.addEventListener('click',function(){bao('');guiDi(lai,ep)});t.append(b)}
   var x=tao('button','phu','Đóng');x.type='button';x.addEventListener('click',function(){bao('');dongGui()});t.append(x);g.append(t)})}
addEventListener('beforeunload',function(e){if(dangGui){e.preventDefault();e.returnValue=''}});

/* ---------- khung trang ---------- */
function chuyen(t){[].forEach.call(document.querySelectorAll('#tab button'),function(b){if(b.dataset.tab===t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});$('p-ke-hoach').hidden=t!=='ke-hoach';$('p-anh').hidden=t!=='anh';scrollTo(0,0)}
$('tab').addEventListener('click',function(e){var b=e.target.closest('button');if(b)chuyen(b.dataset.tab)});
function ve2(){return keHoach().then(veAlbum,function(e){veAlbum();throw e})}
var lanCuoi=0;
function capNhat(){if(dangGui||!C)return Promise.resolve();
 if(!C.token){cay={};Object.keys(C.files).forEach(function(p){cay[p]=p});return keHoach().catch(function(){bao('Chưa đọc được kế hoạch. Tải lại trang.')})}
 lanCuoi=Date.now();var cu=JSON.stringify(cay);
 return taiCay().then(function(){bao('');if(JSON.stringify(cay)!==cu||!$('p-ke-hoach').firstChild)return ve2()}).catch(function(e){var s=JSON.parse(doc(CAY)||'null');
  if(e.ma==='mang')bao(s?'Đang xem bản đã lưu lúc '+new Date(s.luc).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})+' vì mất sóng.':'Mất sóng. Mở lại khi có mạng.');
  else if(e.ma===404)bao('Không thấy kho riêng. Kiểm tra lại khóa truy cập trên laptop.');else bao(e.message)})}
function vao(){$('khoa').hidden=true;$('trang').hidden=false;$('tab').hidden=!C.token;if(!C.token)return capNhat();var s=null;try{s=JSON.parse(doc(CAY)||'null')}catch(e){}
 if(nhoMay&&s){cay=s.cay;datCay2();ve2().catch(function(){}).then(capNhat)}else capNhat()}
function datCay2(){var l=doc(CAY);datCay();luu(CAY,l)}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&C&&!$('xem').open&&$('gui').hidden&&Date.now()-lanCuoi>60000)capNhat()});

if(!window.crypto||!crypto.subtle){hienKhoa('Trình duyệt này không mở được trang. Hãy dùng Safari hoặc Chrome bản mới.');$('mo').disabled=true;return}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
layKhoa().then(function(k){K=k;var r=doc(KHOA)||doc('trang-rieng-khoa');if(!r)return hienKhoa();return moKhoa(u8(r)).then(function(){nhoMay=true;vao()},function(){luu(KHOA,null);luu('trang-rieng-khoa',null);hienKhoa()})}).catch(function(e){hienKhoa(e.ma==='chua'?'Trang chưa có khóa. Cần tạo khóa trên laptop trước.':'Chưa có mạng. Thử lại sau.')});
})();
