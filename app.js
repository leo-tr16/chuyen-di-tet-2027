(function(){
'use strict';
var $=function(i){return document.getElementById(i)},KHOA='trang-rieng-v2';
var C=null,K=null;

/* ---------- tiện ích ---------- */
function luu(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
function doc(k){try{return localStorage.getItem(k)}catch(e){return null}}
function u8(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function b64(a){a=new Uint8Array(a);var s='';for(var i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)}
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
 suyKhoa($('mk').value).then(function(raw){return moKhoa(raw).then(function(){luu(KHOA,$('nho').checked?b64(raw):null);$('mk').value='';vao()})}).catch(function(){$('loi').textContent='Mật khẩu chưa đúng. Nhập đúng cả chữ hoa, chữ thường và ký hiệu.';$('mk').focus();$('mk').select()}).then(function(){b.disabled=false;b.textContent='Mở trang'})});
$('khoalai').addEventListener('click',function(){luu(KHOA,null);luu('trang-rieng-khoa',null);location.reload()});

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
  if(m=/^(\d\d\/\d\d(?:\/\d{4})?)\s*(?:\(([^)]*)\))?\s*(đi|nghỉ|về)?\s*:\s*([^|]+)(?:\|([^|]*))?(?:\|(.*))?$/i.exec(d)){p.ngay.push({chu:m[1].slice(0,5),iso:doiNgay(m[1]),am:m[2]||'',loai:{'đi':'di','nghỉ':'nghi','về':'ve'}[(m[3]||'đi').toLowerCase()],viec:m[4].trim(),them:(m[5]||'').trim(),ngu:(m[6]||'').trim()});return}
  p.mo.push(d)});return k}
function dong(n){var li=tao('li',n.loai),a=tao('div'),b=tao('div');a.append(tao('b','n',n.chu),tao('span','',n.am));b.append(tao('b','',n.viec),tao('span','',n.them));if(n.ngu)b.append(tao('span','ngu','Ngủ: '+n.ngu));li.append(a,b);return li}
var KEY='<svg xmlns="http://www.w3.org/2000/svg" width="34" height="18" aria-hidden="true">';
function veKeHoach(t){var k=phanTich(t),g=$('p-ke-hoach'),h=homNay(),f=document.createDocumentFragment();
 document.title=k.ten||'Trang riêng';
 if(k.pa.length===1){var ds=k.pa[0].ngay;
  var i=ds.findIndex(function(n){return n.iso===h});
  if(i>=0){var c=tao('section','the homnay');c.append(tao('span','','Hôm nay, '+ds[i].chu+(ds[i].am?' ('+ds[i].am+')':'')),tao('b','t',ds[i].viec),tao('span','',ds[i].them));if(ds[i].ngu)c.append(tao('span','ngu','Ngủ: '+ds[i].ngu));f.append(c);
   if(ds[i+1]){var mm=tao('p','mai note');mm.textContent='Ngày mai: '+ds[i+1].viec+(ds[i+1].them?'. '+ds[i+1].them:'');f.append(mm)}}}
 var h1=tao('h1','',k.ten);f.append(h1);k.dan.forEach(function(d){f.append(tao('p','dan',d))});
 if(k.pa.some(function(p){return p.map})){var ky=tao('div','key');[['<path d="M2 9H32" stroke="#2F78BD" stroke-width="5" stroke-linecap="round"/>','Đường đi'],['<path d="M2 9H34" stroke="#D07A22" stroke-width="4" stroke-dasharray="7 5"/>','Đường về'],['<circle cx="17" cy="9" r="9" fill="#5E9A34"/>','Có ngày nghỉ trọn']].forEach(function(x){var s=tao('span');s.append(svg(KEY+x[0]+'</svg>'),x[1]);ky.append(s)});f.append(ky)}
 k.pa.forEach(function(p){var s=tao('section','the');s.append(tao('h2','',p.ten));p.mo.forEach(function(d){s.append(tao('p','mo',d))});
  if(p.so.length){var st=tao('div','st');p.so.forEach(function(x){var d=tao('div');d.append(tao('b','',x[0]),tao('span','',x[1]));st.append(d)});s.append(st)}
  var th=tao('div',p.map?'than':'');if(p.map){var mp=tao('div','map');th.append(mp);if(C.files[p.map])mp.append(svg(C.files[p.map]))}
  var ol=tao('ol','days');p.ngay.forEach(function(n){ol.append(dong(n))});th.append(ol);s.append(th);
  if(p.duoc.length||p.mat.length){var pm=tao('div','pm');[['duoc','Được'],['mat','Mất']].forEach(function(x){if(p[x[0]].length){var d=tao('p');d.append(tao('b',x[0],x[1]),p[x[0]].join(' '));pm.append(d)}});s.append(pm)}
  f.append(s)});
 k.ghi.forEach(function(d){f.append(tao('p','note',d))});g.replaceChildren(f)}
function svg(x){var d=new DOMParser().parseFromString(x,'image/svg+xml').documentElement;if(d.nodeName!=='svg')throw new Error('svg');return document.importNode(d,true)}

/* ---------- khung trang ---------- */
function vao(){$('khoa').hidden=true;$('trang').hidden=false;try{veKeHoach(C.files['ke-hoach.txt'])}catch(e){bao('Chưa đọc được kế hoạch. Tải lại trang.')}}
/* máy để mở qua đêm: vẽ lại để thẻ "Hôm nay" đúng ngày */
var ngayVe=homNay();document.addEventListener('visibilitychange',function(){if(!document.hidden&&C&&homNay()!==ngayVe){ngayVe=homNay();vao()}});

if(!window.crypto||!crypto.subtle){hienKhoa('Trình duyệt này không mở được trang. Hãy dùng Safari hoặc Chrome bản mới.');$('mo').disabled=true;return}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
layKhoa().then(function(k){K=k;var r=doc(KHOA)||doc('trang-rieng-khoa');if(!r)return hienKhoa();return moKhoa(u8(r)).then(vao,function(){luu(KHOA,null);luu('trang-rieng-khoa',null);hienKhoa()})}).catch(function(e){hienKhoa(e.ma==='chua'?'Trang chưa có khóa. Cần tạo khóa trên laptop trước.':'Chưa có mạng. Thử lại sau.')});
})();
