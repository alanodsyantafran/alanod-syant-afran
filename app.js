(function(){
var PHONE='966554015335';
var OPEN=18;
var booked=new Set();
var root=document.getElementById('root');
function pad(n){return n<10?'0'+n:''+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function dname(d){return d.toLocaleDateString('ar-u-nu-latn',{weekday:'long'})}
function dnum(d){return d.toLocaleDateString('ar-u-nu-latn',{day:'numeric',month:'long'})}
function h12(h){var s=h%12;if(s===0)s=12;return s+':00 '+(h>=12&&h<24?'م':'ص')}
function hlabel(h){return h12(h)+' – '+h12((h+1)%24)}
function tlabel(t){var p=t.split(':'),h=+p[0],m=p[1];var s=h%12;if(s===0)s=12;return s+':'+m+' '+(h>=12?'م':'ص')}
function key(day,h){return day+'|'+h}
function el(tag,attrs,kids){var e=document.createElement(tag);for(var k in (attrs||{})){if(k==='text')e.textContent=attrs[k];else e.setAttribute(k,attrs[k])}(kids||[]).forEach(function(c){e.appendChild(c)});return e}
function minTime(){var n=new Date();var m=n.getHours()*60+n.getMinutes()+1;if(m<OPEN*60)m=OPEN*60;if(m>23*60+59)m=23*60+59;return pad(Math.floor(m/60))+':'+pad(m%60)}
function render(){
 var now=new Date(),today=iso(now);
 var wrap=el('div',{class:'wrap'});
 wrap.appendChild(el('header',{},[el('p',{class:'brand',text:'شركة العنود'}),el('h1',{text:'احجز الموعد الذي يناسبك'}),el('p',{class:'sub',text:'صيانة أفران بالرياض. الحجز لنفس اليوم، من 6 مساءً حتى 12 منتصف الليل.'})]));
 wrap.appendChild(el('section',{},[el('h2',{text:'اليوم'}),el('span',{class:'today',text:dname(now)+' '+dnum(now)})]));
 var bh=[];for(var x=OPEN;x<24;x++){if(booked.has(key(today,x)))bh.push(hlabel(x))}
 var f=el('form',{id:'f'});
 f.appendChild(el('label',{for:'time'},[document.createTextNode('الوقت الذي يناسبك اليوم'),el('input',{id:'time',name:'time',type:'text',placeholder:'اكتب الوقت، مثال: 8:30 مساءً',autocomplete:'off',required:'required'})]));
 if(bh.length)f.appendChild(el('p',{class:'busy',text:'أوقات غير متاحة اليوم: '+bh.join('، ')}));
 [['name','الاسم','text','name'],['phone','رقم الجوال','tel','tel'],['hood','الحي','text','off']].forEach(function(x){
  f.appendChild(el('label',{for:x[0]},[document.createTextNode(x[1]),el('input',{id:x[0],name:x[0],type:x[2],autocomplete:x[3],required:'required'})]));
 });
 f.appendChild(el('p',{class:'err',id:'err',hidden:'hidden'}));
 f.appendChild(el('button',{type:'submit',class:'send',text:'إرسال الطلب عبر واتساب'}));
 f.appendChild(el('p',{class:'note',text:'سيفتح واتساب برسالة جاهزة. اضغط إرسال لتأكيد طلبك. يتأكد الموعد بعد ردنا عليك.'}));
 f.onsubmit=function(ev){ev.preventDefault();submit()};
 wrap.appendChild(f);
 var keep={};['time','name','phone','hood'].forEach(function(i){var o=document.getElementById(i);if(o)keep[i]=o.value});
 root.replaceChildren(wrap);
 for(var i in keep){var o=document.getElementById(i);if(o)o.value=keep[i]}
}
function parseTime(s){
 s=s.replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632});
 var m=s.match(/(\d{1,2})(?:\s*[:٫.]\s*(\d{2}))?/);
 if(!m)return null;
 var h=+m[1],mi=m[2]?+m[2]:0;
 if(h>24||mi>59)return null;
 var am=/ص|صباح|am/i.test(s)&&!/مساء|pm/i.test(s);
 if(h===0||h===12)h=24;
 else if(h<12&&!am)h+=12;
 if(h===24&&mi>0)return null;
 return h*60+mi;
}
function submit(){
 var err=document.getElementById('err');
 var t=document.getElementById('time').value,n=document.getElementById('name').value.trim(),p=document.getElementById('phone').value.trim(),hd=document.getElementById('hood').value.trim();
 function bad(s){err.textContent=s;err.hidden=false;err.style.color=''}
 var now=new Date(),today=iso(now);
 if(!t)return bad('اكتب الوقت الذي يناسبك.');
 var mins=parseTime(t);
 if(mins!==null){
  if(mins<OPEN*60||mins>1440)return bad('نستقبل الطلبات من 6 مساءً حتى 12 منتصف الليل.');
  if(mins<=now.getHours()*60+now.getMinutes())return bad('اكتب وقتاً بعد الوقت الحالي.');
  if(booked.has(key(today,Math.min(Math.floor(mins/60),23))))return bad('هذه الساعة محجوزة. اختر وقتاً آخر.');
 }
 if(!n||!hd)return bad('اكتب الاسم والحي.');
 if(!/^[0-9+\s٠-٩]{9,15}$/.test(p))return bad('رقم الجوال غير صحيح.');
 var text='السلام عليكم، أرغب بحجز موعد صيانة فرن\n'+'الاسم: '+n+'\n'+'الجوال: '+p+'\n'+'الحي: '+hd+'\n'+'اليوم: '+dname(now)+' '+dnum(now)+'\n'+'الوقت: '+t;
 window.location.href='https://wa.me/'+PHONE+'?text='+encodeURIComponent(text);
}
render();
fetch('booked.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){booked=new Set(d.booked||[]);render()}).catch(function(){});
})();
