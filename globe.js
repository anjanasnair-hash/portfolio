/* ---- THE STOPS, oldest first. After a new trip, copy a line, add it at the end and change the details.
   Both the main page and the travel page read this list.
   page = its page in the booklet (the number printed in the corner) · side = which way the pin leans · photo is optional ---- */
window.FIELD_TRIPS = [
 {city:'Bengaluru', country:'India', event:'Zoholics India', when:'Jul 2025', dates:'14 Jul 2025', lat:12.97, lon:77.59, tz:'Asia/Kolkata', color:'teal', side:[1,1], page:17, photo:'images/1752947959615.jpeg', focus:'center 20%', alt:'Anjana with Sridhar Vembu at Zoholics India 2025', note:'Home crowd, big smiles, and a photo with Sridhar Vembu.'},
 {city:'Madrid', country:'Spain', event:'Zoholics España', when:'Oct 2025', dates:'02–03 Oct 2025', lat:40.42, lon:-3.70, tz:'Europe/Madrid', color:'coral', side:[-1,1], page:15, photo:'images/zohojueves-29.jpg', alt:'Anjana with Ramprakash Ramamoorthy at the AI booth in Madrid', note:'Introducing visitors to Zia at the "IA en Zoho" booth.'},
 {city:'Paris', country:'France', event:'Zoholics France', when:'Oct 2025', dates:'07–08 Oct 2025', lat:48.86, lon:2.35, tz:'Europe/Paris', color:'indigo', side:[1,-1], page:13, hello:'bonjour de', note:'Madrid one week, Paris the next.'},
 {city:'Bogotá', country:'Colombia', event:'Zoholics Colombia', when:'Dec 2025', dates:'01–02 Dec 2025', lat:4.71, lon:-74.07, tz:'America/Bogota', color:'mustard', side:[1,1], page:12, hello:'saludos desde', note:'Two Zoholics, two countries, one week. This was the first.'},
 {city:'Monterrey', country:'Mexico', event:'Zoholics México', when:'Dec 2025', dates:'04–05 Dec 2025', lat:25.69, lon:-100.32, tz:'America/Monterrey', color:'teal', side:[-1,-1], page:11, hello:'saludos desde', note:'Two days of keynotes, product sessions and conversations.'},
 {city:'Dubai', country:'UAE', event:'ManageEngine UserConf', when:'Feb 2026', dates:'10–11 Feb 2026', lat:25.20, lon:55.27, tz:'Asia/Dubai', color:'coral', side:[-1,-1], page:9, note:'The best feedback comes from the people who use the product.'},
 {city:'New Delhi', country:'India', event:'India AI Impact Summit', when:'Feb 2026', dates:'16–20 Feb 2026', lat:28.61, lon:77.21, tz:'Asia/Kolkata', color:'plum', side:[1,-1], page:7, photo:'images/1797934516040_image.png', focus:'center 70%', alt:'Anjana with the Zoho team at the India AI Impact Summit', note:'Home turf, global stage.'},
 {city:'Nairobi', country:'Kenya', event:'AI Everything Kenya', when:'May 2026', dates:'19–21 May 2026', lat:-1.29, lon:36.82, tz:'Africa/Nairobi', color:'teal', side:[1,1], page:5, photo:'images/IMG-20260609-WA0073%201.jpg', focus:'center 30%', alt:'Anjana representing ManageEngine in Nairobi', note:"A first edition, and a first look at East Africa's AI ambitions."},
 {city:'Abu Dhabi', country:'UAE', event:'AI Everything Abu Dhabi', when:'Oct 2026', dates:'05–07 Oct 2026', lat:24.45, lon:54.38, tz:'Asia/Dubai', color:'indigo', side:[-1,1], page:3, photo:'images/IMG-20261006-WA0182%201.jpg', focus:'center 60%', alt:'Anjana at the ManageEngine stand in Abu Dhabi', note:'From experimenting with AI to putting it to work.'},
 {city:'Dubai', country:'UAE', event:'GITEX Global 2026', when:'Dec 2026', dates:'08–11 Dec 2026', lat:25.20, lon:55.27, tz:'Asia/Dubai', color:'coral', side:[-1,-1], page:1, photo:'images/A7_07627.jpg', alt:'Anjana in conversation with a visitor at GITEX Global 2026', note:'Learning, meeting new people and a closer look at the evolving AI landscape.'}
];

(async()=>{
/* globe engine: d3-geo and topojson (ISC licence), Natural Earth coastlines (public domain) */
const pg=/^#page-(\d+)$/.exec(location.hash);if(pg&&window.openFieldNotes)window.openFieldNotes(+pg[1]);
let d3,land;
try{
  const cdn='https://cdn.jsdelivr.net/npm/',[geo,S,C,raw]=await Promise.all([import(cdn+'d3-geo@3.1.1/+esm'),import(cdn+'topojson-simplify@3.0.3/+esm'),import(cdn+'topojson-client@3.1.0/+esm'),fetch(cdn+'world-atlas@2.0.2/land-50m.json').then(r=>r.json())]);
  d3=geo;let t=S.simplify(S.presimplify(raw,S.sphericalTriangleArea),1.2e-5);t=S.filter(t,S.filterWeight(t,3e-5,S.sphericalRingArea));land=C.feature(t,t.objects.land);
}catch(e){document.getElementById('globe-map').hidden=true;const j=document.querySelector('.g-jump');if(j)j.hidden=true;throw e}
const {geoOrthographic,geoPath,geoGraticule10,geoInterpolate,geoDistance,geoRotation}=d3;
const T=window.FIELD_TRIPS, grat=geoGraticule10();
const spare={}, $=id=>document.getElementById(id)||(spare[id]=spare[id]||document.createElement('div')), cv=$('globe'), cx=cv.getContext('2d');
const dark=cv.dataset.theme==='dark', newest=$('rail').dataset.order==='newest', sea=dark?['#6f93d6','#4567ab','#2b4379']:['#34507c','#25365a','#1f2a44'];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const C={coral:'#e4572e',teal:'#14998c',indigo:'#3d5a98',mustard:'#e9a23b',plum:'#8c4f8c',ink:'#1f2a44',paper:'#f8f1e4'};
const P=T.map(t=>[t.lon,t.lat]), legs=P.slice(1).map((p,i)=>({a:P[i],b:p,d:geoDistance(P[i],p),f:geoInterpolate(P[i],p)}));
let S=0,R=0,X=0,Y=0,cur=T.length-1,laid=legs.length,cam=[P[cur][0]-14,view(P[cur][1])],plane=P[cur],fly=null,playing=false,timer=0,hover=-1,seen=false,raf=0,drag=null,vel=0,touched=false,t0=performance.now(),hits=[];
function view(lat){return lat*.6+6}
const proj=geoOrthographic().clipAngle(90).precision(.4), path=geoPath(proj,cx);
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function size(){
  S=cv.clientWidth;const d=Math.min(devicePixelRatio||1,2);cv.width=S*d;cv.height=S*1.1*d;cx.setTransform(d,0,0,d,0,0);
  R=S*.405;X=S/2;Y=S*.47;proj.scale(R).translate([X,Y]);kick();
}
function at(rot,p,h){const q=rot(p),l=q[0]*Math.PI/180,f=q[1]*Math.PI/180,k=1+(h||0),x=Math.cos(f)*Math.sin(l)*k,y=Math.sin(f)*k,z=Math.cos(f)*Math.cos(l)*k;
  return {x:X+x*R,y:Y-y*R,on:z>0||x*x+y*y>1,z}}
const lift=(d,t)=>Math.sin(Math.PI*t)*Math.min(.14,d*.12);
function thread(rot,f,d,to){
  const n=Math.max(6,Math.ceil(d*36));cx.beginPath();let pen=false;
  for(let i=0;i<=n;i++){const t=to*i/n,p=at(rot,f(t),lift(d,t));if(p.on){pen?cx.lineTo(p.x,p.y):cx.moveTo(p.x,p.y);pen=true}else pen=false}
  cx.stroke();
}
function stand(){
  // brass ring and turned foot
  cx.lineCap='round';
  cx.fillStyle='rgba(31,42,68,.16)';cx.beginPath();cx.ellipse(X,S*1.055,S*.25,S*.022,0,0,7);cx.fill();
  cx.fillStyle=C.mustard;cx.fillRect(X-S*.016,Y+R*1.08,S*.032,S*.11);
  cx.fillStyle=dark?'#f3d9a4':C.ink;cx.beginPath();cx.moveTo(X-S*.19,S*1.05);cx.quadraticCurveTo(X-S*.15,S*1.0,X-S*.05,S*.99);cx.lineTo(X+S*.05,S*.99);cx.quadraticCurveTo(X+S*.15,S*1.0,X+S*.19,S*1.05);cx.closePath();cx.fill();
  const a=-1.18,b=1.95,r=R*1.085; // open meridian arm
  cx.strokeStyle=C.mustard;cx.lineWidth=S*.017;cx.beginPath();cx.arc(X,Y,r,a,b);cx.stroke();
  cx.strokeStyle='rgba(31,42,68,.45)';cx.lineWidth=1;
  for(let t=a+.08;t<b-.05;t+=.087){const c=Math.cos(t),s=Math.sin(t);cx.beginPath();cx.moveTo(X+c*(r-S*.005),Y+s*(r-S*.005));cx.lineTo(X+c*(r+S*.005),Y+s*(r+S*.005));cx.stroke()}
  cx.fillStyle=C.coral;[a,b].forEach(t=>{cx.beginPath();cx.arc(X+Math.cos(t)*r,Y+Math.sin(t)*r,S*.017,0,7);cx.fill()});
}
function draw(now){
  const sway=(!calm&&!touched&&!fly)?Math.sin((now-t0)/3800)*9:0;
  const r=[-(cam[0]+sway),-cam[1]];proj.rotate(r);const rot=geoRotation(r);
  cx.clearRect(0,0,S,S*1.1);stand();
  let g=cx.createRadialGradient(X-R*.35,Y-R*.45,R*.1,X,Y,R);g.addColorStop(0,sea[0]);g.addColorStop(.55,sea[1]);g.addColorStop(1,sea[2]);
  cx.fillStyle=g;cx.beginPath();cx.arc(X,Y,R,0,7);cx.fill();
  cx.save();cx.beginPath();cx.arc(X,Y,R,0,7);cx.clip();
  cx.strokeStyle='rgba(248,241,228,.1)';cx.lineWidth=1;cx.beginPath();path(grat);cx.stroke();
  // cut-paper land: dark copy, then paper on top
  cx.save();cx.translate(R*.012,R*.018);cx.fillStyle='rgba(10,16,32,.5)';cx.beginPath();path(land);cx.fill();cx.restore();
  cx.fillStyle='#f3e3c3';cx.beginPath();path(land);cx.fill();
  cx.strokeStyle='#fffaf0';cx.lineWidth=1;cx.stroke();
  g=cx.createRadialGradient(X-R*.3,Y-R*.4,R*.5,X,Y,R*1.02);g.addColorStop(0,'rgba(31,42,68,0)');g.addColorStop(1,'rgba(31,42,68,.42)');
  cx.fillStyle=g;cx.fillRect(X-R,Y-R,2*R,2*R);cx.restore();
  // thread
  cx.lineCap='round';cx.lineJoin='round';
  legs.forEach((l,i)=>{
    if(i<laid){cx.setLineDash([7,5]);cx.strokeStyle=C.coral;cx.lineWidth=i===cur-1?3:2;thread(rot,l.f,l.d,1)}
  });
  if(fly){cx.setLineDash(fly.leg?[7,5]:[2,6]);cx.strokeStyle=fly.leg?C.coral:C.mustard;cx.lineWidth=3;thread(rot,fly.f,fly.d,fly.t)}
  cx.setLineDash([]);
  // pins
  hits=[];const done={},pins=[];
  T.forEach((t,i)=>{if(done[t.city]!=null){pins[done[t.city]].ids.push(i);return}done[t.city]=pins.length;pins.push({ids:[i],t})});
  pins.forEach(p=>{p.q=at(rot,[p.t.lon,p.t.lat]);p.sel=!fly&&p.ids.includes(cur);p.hot=p.ids.includes(hover)});
  pins.sort((a,b)=>(a.sel+a.hot)-(b.sel+b.hot)||a.q.z-b.q.z);
  pins.forEach(p=>{
    const q=p.q;if(q.z<.04)return;const s=p.t.side||[1,-1],big=p.sel||p.hot,L=R*(big?.15:.11),hx=q.x+s[0]*L*.55,hy=q.y+s[1]*L*.8,col=C[p.t.color];
    if(p.sel&&!calm){const k=((now-t0)%2200)/2200;cx.strokeStyle=C.mustard;cx.globalAlpha=1-k;cx.lineWidth=2;cx.beginPath();cx.arc(q.x,q.y,4+k*R*.09,0,7);cx.stroke();cx.globalAlpha=1}
    cx.fillStyle=C.ink;cx.beginPath();cx.arc(q.x,q.y,2.5,0,7);cx.fill();
    cx.strokeStyle='#cfd3dc';cx.lineWidth=2;cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(hx,hy);cx.stroke();
    cx.fillStyle=col;cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(hx,hy,big?8.5:6,0,7);cx.fill();cx.stroke();
    let box=null;
    if(R>185||big){
      cx.font=(big?'700 23px':'700 18px')+' Caveat, cursive';const w=cx.measureText(p.t.city).width+14,h=big?26:21,bx=s[0]>0?hx+11:hx-11-w,by=hy-h/2;
      cx.fillStyle=big?C.mustard:'#fffdf7';cx.shadowColor='rgba(10,16,32,.35)';cx.shadowBlur=5;cx.shadowOffsetY=2;cx.beginPath();cx.rect(bx,by,w,h);cx.fill();cx.shadowColor='transparent';cx.shadowBlur=cx.shadowOffsetY=0;
      cx.fillStyle=C.ink;cx.textBaseline='middle';cx.fillText(p.t.city,bx+7,hy+1);box=[bx,by,w,h];
    }
    hits.push({ids:p.ids,hx,hy,box});
  });
  // paper plane
  if(fly){
    const t=fly.t,h=lift(fly.d,t),p=at(rot,fly.f(t),h),e=.015,t2=t<.98?t+e:t-e,q=at(rot,fly.f(t2),lift(fly.d,t2)),s=t<.98?1:-1;
    if(p.on){cx.save();cx.translate(p.x,p.y);cx.rotate(Math.atan2((q.y-p.y)*s,(q.x-p.x)*s));const z=R*.085;cx.scale(z,z);
      cx.shadowColor='rgba(10,16,32,.45)';cx.shadowBlur=8;cx.shadowOffsetY=5;cx.fillStyle='#fff';cx.beginPath();cx.moveTo(1,0);cx.lineTo(-.8,-.62);cx.lineTo(-.45,0);cx.lineTo(-.8,.62);cx.closePath();cx.fill();cx.shadowColor='transparent';
      cx.fillStyle='#d5dbe8';cx.beginPath();cx.moveTo(1,0);cx.lineTo(-.45,0);cx.lineTo(-.8,.62);cx.closePath();cx.fill();
      cx.fillStyle=C.coral;cx.beginPath();cx.moveTo(1,0);cx.lineTo(-.45,0);cx.lineTo(-.6,.24);cx.closePath();cx.fill();cx.restore()}
  }
}
function frame(now){
  raf=0;
  if(fly){
    const k=Math.min(1,(now-fly.s)/fly.ms);fly.t=ease(k);cam=fly.c(fly.t);
    if(k>=1){const f=fly;fly=null;plane=P[f.to];if(f.leg)laid=f.to;f.done()}
  }else if(!drag&&Math.abs(vel)>.02){cam[0]-=vel;vel*=.94}
  odo();draw(now);
  if(seen&&!document.hidden&&(fly||drag||Math.abs(vel)>.02||!calm))kick();
}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
function odo(){
  let d=0;for(let i=0;i<laid;i++)d+=legs[i].d;if(fly&&fly.leg)d+=fly.d*fly.t;
  const s=(Math.round(d*6371/10)*10).toLocaleString('en-US');if($('km').textContent!==s)$('km').textContent=s;
}
function to(i,leg,done){
  vel=0;const a=plane,b=P[i],d=geoDistance(a,b),end=[b[0],view(b[1])],finish=()=>{(done||(()=>{}))()};
  hover=-1;
  if(calm||(d<.002&&geoDistance(cam,end)<.05)){cur=i;cam=end;plane=b;if(leg)laid=i;card();finish();kick();return}
  fly={f:geoInterpolate(a,b),c:geoInterpolate(cam,end),d,leg,to:i,t:0,s:performance.now(),ms:900+Math.max(d,geoDistance(cam,end))*900,done:finish};
  cur=i;card();kick();
}
function pick(i){stop();touched=true;laid=legs.length;to(i,false)}
function stop(){playing=false;clearTimeout(timer);$('fly').innerHTML='Fly the route';if(fly&&fly.leg){const f=fly;fly=null;plane=f.f(f.t)}laid=legs.length}
function play(){
  if(playing){stop();to(cur,false);return}
  playing=true;touched=true;$('fly').textContent='Stop the tour';
  if(fly)plane=fly.f(fly.t);fly=null;laid=0;
  to(0,false,function next(){timer=setTimeout(()=>{if(!playing)return;if(cur<T.length-1)to(cur+1,true,next);else stop()},calm?2600:1500)});
}
function clock(){const t=T[cur];try{$('tm').textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',weekday:'short',timeZone:t.tz}).format(new Date())}catch(e){$('tm').textContent='-'}}
function card(){
  const t=T[cur],pic=$('tpic');
  $('tstop').textContent='Stop '+(cur+1)+' of '+T.length;$('tcity').textContent=t.city;$('tcountry').textContent=t.country;
  $('tevent').textContent=t.event;$('tdate').textContent=t.dates;$('tnote').textContent=t.note;
  $('tco').textContent=Math.abs(t.lat).toFixed(1)+'° '+(t.lat<0?'S':'N')+', '+Math.abs(t.lon).toFixed(1)+'° '+(t.lon<0?'W':'E');
  $('tag').style.setProperty('--c','var(--'+t.color+')');clock();
  pic.textContent='';
  const post=()=>{pic.className='g-pic g-post';pic.innerHTML='<span class="pc-hi"></span><span class="pc-city"></span>';pic.children[0].textContent=t.hello||'greetings from';pic.children[1].textContent=t.city};
  if(t.photo){pic.className='g-pic';const im=new Image();im.alt=t.alt||'';im.style.objectPosition=t.focus||'center';im.onerror=()=>{if(T[cur]===t)post()};im.src=t.photo;pic.appendChild(im)}else post();
  if(!calm){$('tag').classList.remove('in');void $('tag').offsetWidth;$('tag').classList.add('in')}
  [].forEach.call($('rail').children,b=>{const on=+b.dataset.i===cur;b.firstChild.setAttribute('aria-pressed',on);if(on){const r=$('rail');if(r.scrollWidth>r.clientWidth)r.scrollTo({left:b.offsetLeft-r.clientWidth/2+b.clientWidth/2,behavior:calm?'auto':'smooth'})}});
}
$('rail').textContent='';
T.forEach((t,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.style.setProperty('--c','var(--'+t.color+')');
  b.innerHTML='<i></i><b></b><small></small><em></em>';b.children[3].textContent=t.event;li.dataset.i=i;b.children[1].textContent=t.city;b.children[2].textContent=t.when;b.onclick=()=>{pick(i);if(cv.getBoundingClientRect().top<0)cv.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})};li.appendChild(b);newest?$('rail').prepend(li):$('rail').append(li)});
$('fly').onclick=play;
$('tread').onclick=()=>{stop();window.openFieldNotes?window.openFieldNotes(T[cur].page):location.href='travel.html#page-'+T[cur].page};
function hit(e){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(Math.hypot(x-h.hx,y-h.hy)<(e.pointerType==='touch'?20:12)||(h.box&&x>h.box[0]&&x<h.box[0]+h.box[2]&&y>h.box[1]&&y<h.box[1]+h.box[3]))return h}
  return null}
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};vel=0;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{
  if(!drag){const h=hit(e),n=h?h.ids[0]:-1;cv.style.cursor=h?'pointer':'grab';if(n!==hover){hover=n;kick()}return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);
  if(drag.m<5)return;
  if(!drag.go){drag.go=true;if(!touched)cam[0]+=calm?0:Math.sin((performance.now()-t0)/3800)*9;touched=true;if(playing)stop();if(fly){plane=P[fly.to];fly=null}cv.style.cursor='grabbing'}
  const k=57.3/R;cam=[cam[0]-dx*k,Math.max(-60,Math.min(70,cam[1]+dy*k))];vel=dx*k;drag.x=e.clientX;drag.y=e.clientY;kick();
});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;cv.style.cursor='grab';if(d&&!d.go){const h=hit(e);if(h){const l=h.ids,k=l.indexOf(cur);pick(k<0?l[l.length-1]:l[(k+1)%l.length])}}if(calm)vel=0;kick()});
cv.addEventListener('pointercancel',()=>{drag=null;vel=0});
cv.addEventListener('pointerleave',()=>{if(hover>=0){hover=-1;kick()}});
cv.addEventListener('keydown',e=>{const m={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];if(!m)return;e.preventDefault();e.stopPropagation();stop();touched=true;if(fly){plane=P[fly.to];fly=null}cam=[cam[0]+m[0],Math.max(-60,Math.min(70,cam[1]+m[1]))];kick()});
new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen)kick()}).observe(cv);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
new ResizeObserver(size).observe(cv);
document.fonts&&document.fonts.load('700 20px Caveat').then(kick,()=>{});
setInterval(clock,20000);card();$('tag').classList.remove('in');size();
})();
