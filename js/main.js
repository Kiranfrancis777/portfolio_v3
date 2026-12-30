(function(){
  var doc=document.documentElement,$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,pre=$('#pre');
  function hidePre(){pre.classList.add('done');setTimeout(function(){pre.style.display='none'},1200)}
  /* project detail toggles work in every mode */
  $$('.sp').forEach(function(p){var b=$('.more',p);if(!b)return;var lab=$('span',b);b.addEventListener('click',function(){var o=p.classList.toggle('open');b.setAttribute('aria-expanded',o);lab.textContent=o?'Close':'Details'})});

  doc.classList.add('js3d');
  var scene=null;
  try{scene=window.THREE&&window.KF3?KF3.init($('#gl')):null}catch(e){scene=null}
  if(!scene){doc.classList.remove('js3d');hidePre();return}   /* plain readable page without WebGL */

  var K=KF3.K,N=KF3.N,panels=$$('.sp'),byK={};panels.forEach(function(p){byK[p.dataset.k]=p});
  var lenis=null;
  if(window.Lenis&&!reduce){lenis=new Lenis({lerp:.11,wheelMultiplier:.9});}
  function maxScroll(){return Math.max(1,doc.scrollHeight-innerHeight)}
  var stops=[0,2,3,4,5,6,7,8,9,10,11,12],names=['Start','Education','Experience','01 Multiplier','02 SRAM','03 FSM','04 Square root','05 Mower','06 IoT','Skills','Programs','Contact'],snapUntil=0;
  function nearestStop(seg){var b=0,bd=1e9;stops.forEach(function(k,i){var d=Math.abs(k-seg);if(d<bd){bd=d;b=i}});return b}
  function goTo(k,dur){
    var y=k/N*maxScroll(),cur=scrollY/maxScroll()*N,d=dur||Math.min(2.2,.8+Math.abs(k-cur)*.32);
    snapUntil=performance.now()+d*1000+250;
    lenis?lenis.scrollTo(y,{duration:d,easing:function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}}):scrollTo({top:y,behavior:reduce?'auto':'smooth'})
  }
  function stepBy(n){var i=Math.max(0,Math.min(stops.length-1,nearestStop(scrollY/maxScroll()*N)+n));goTo(stops[i])}

  /* rail: every station has its own dot */
  var rail=$('#rail'),rbtn=[];
  stops.forEach(function(k,i){
    if(i===3||i===9){var sp=document.createElement('div');sp.className='sep';rail.appendChild(sp)}
    var b=document.createElement('button');b.type='button';b.innerHTML='<span>'+names[i]+'</span><i></i>';b.setAttribute('aria-label','Fly to '+names[i]);b.addEventListener('click',function(){goTo(k)});rail.appendChild(b);rbtn.push(b)});
  var prevB=$('#prev'),nextB=$('#next'),stepLab=$('#stepLab');
  prevB.addEventListener('click',function(){stepBy(-1)});nextB.addEventListener('click',function(){stepBy(1)});
  addEventListener('keydown',function(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
    var k=e.key;
    if(k==='ArrowDown'||k==='ArrowRight'||k==='PageDown'||(k===' '&&t!=='BUTTON'&&t!=='A')){e.preventDefault();stepBy(1)}
    else if(k==='ArrowUp'||k==='ArrowLeft'||k==='PageUp'){e.preventDefault();stepBy(-1)}
    else if(k==='Home'){e.preventDefault();goTo(0)}else if(k==='End'){e.preventDefault();goTo(N)}
  });
  /* snap: when scrolling stops, glide to the nearest section so the camera never rests between stations */
  var lastScroll=0,lastY=scrollY,dirv=0,touching=false;
  addEventListener('scroll',function(){var y=scrollY;if(Math.abs(y-lastY)>.5)dirv=y>lastY?1:-1;lastY=y;lastScroll=performance.now()},{passive:true});
  addEventListener('touchstart',function(){touching=true},{passive:true});
  function tEnd(){touching=false;lastScroll=performance.now()}
  addEventListener('touchend',tEnd,{passive:true});addEventListener('touchcancel',tEnd,{passive:true});
  function maybeSnap(now){
    if(touching||now<snapUntil||now-lastScroll<150)return;
    var seg=scrollY/maxScroll()*N,tgt=stops[nearestStop(seg+dirv*.3)];
    if(Math.abs(seg-tgt)>.02){dirv=0;goTo(tgt,Math.min(1.3,.5+Math.abs(seg-tgt)*.5))}
  }
  $('.logo').addEventListener('click',function(e){e.preventDefault();goTo(0)});

  /* minimap */
  var mc=$('#mini'),mx2=mc.getContext('2d'),MS=320/92;
  function mp(x,z){return[(x+46)*MS,(z+46)*MS]}
  var stations=K.map(function(k,i){return{i:i,x:k.look[0],z:k.look[2]}}).filter(function(s){return s.i>=2&&s.i<=11});
  stations.push({i:12,x:0,z:0});
  function drawMini(st){
    mx2.clearRect(0,0,320,320);
    mx2.strokeStyle='rgba(127,216,255,.35)';mx2.lineWidth=2;var a=mp(-40,-40);mx2.strokeRect(a[0],a[1],80*MS,80*MS);
    mx2.strokeStyle='rgba(127,216,255,.1)';for(var g=-30;g<=30;g+=10){var q=mp(g,-40),r=mp(g,40);mx2.beginPath();mx2.moveTo(q[0],q[1]);mx2.lineTo(r[0],r[1]);mx2.stroke();q=mp(-40,g);r=mp(40,g);mx2.beginPath();mx2.moveTo(q[0],q[1]);mx2.lineTo(r[0],r[1]);mx2.stroke()}
    stations.forEach(function(s){var p=mp(s.x,s.z),on=st.near===s.i&&st.dist<.4;mx2.fillStyle=on?'#f1d89c':'rgba(127,216,255,.75)';mx2.beginPath();mx2.arc(p[0],p[1],on?9:5.5,0,7);mx2.fill();if(on){mx2.strokeStyle='#f1d89c';mx2.beginPath();mx2.arc(p[0],p[1],15,0,7);mx2.stroke()}});
    var c=scene.cam.position,dir=new THREE.Vector3();scene.cam.getWorldDirection(dir);var cp=mp(c.x,c.z),L=Math.hypot(dir.x,dir.z)||1;
    mx2.strokeStyle='#ecebe6';mx2.lineWidth=2.5;mx2.beginPath();mx2.moveTo(cp[0],cp[1]);mx2.lineTo(cp[0]+dir.x/L*34,cp[1]+dir.z/L*34);mx2.stroke();
    mx2.fillStyle='#ecebe6';mx2.beginPath();mx2.arc(cp[0],cp[1],6,0,7);mx2.fill()
  }
  mc.addEventListener('click',function(e){var r=mc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*320,y=(e.clientY-r.top)/r.height*320,best=null,bd=1e9;
    stations.forEach(function(s){var p=mp(s.x,s.z),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=s}});if(best&&bd<110)goTo(best.i)});

  /* loop */
  var ps=0,ptr=[0,0],active=-1,miniEl=$('#miniWrap'),sector=$('#sector'),coords=$('#coords'),pct=$('#pct'),countDone=false,frame=0;
  addEventListener('pointermove',function(e){ptr=[e.clientX/innerWidth-.5,e.clientY/innerHeight-.5]},{passive:true});
  var last=performance.now();
  function setActive(k){
    if(k===active)return;active=k;panels.forEach(function(p){p.classList.toggle('on',+p.dataset.k===k)});
    if(k===3&&!countDone){countDone=true;var o={v:0},t0=performance.now();(function f(n){var u=Math.min(1,(n-t0)/1500);$('#mo').textContent=Math.round(8*(1-Math.pow(1-u,3)));if(u<1)requestAnimationFrame(f)})(t0)}
    var ri=stops.indexOf(k);rbtn.forEach(function(b,i){b.classList.toggle('on',i===ri)});if(ri>=0){stepLab.innerHTML='<b>'+('0'+(ri+1)).slice(-2)+'/12</b><span>'+names[ri]+'</span>';prevB.disabled=ri===0;nextB.disabled=ri===stops.length-1}
  }
  function loop(now){
    requestAnimationFrame(loop);
    if(lenis)lenis.raf(now);
    var dt=Math.min(.05,(now-last)/1000);last=now;
    var target=Math.max(0,Math.min(1,scrollY/maxScroll()));
    ps+=(target-ps)*Math.min(1,dt*(reduce?30:9));
    maybeSnap(now);
    var st=scene.update(ps,now,ptr);
    var k=(st.dist<.28)?st.near:-1;setActive(k);
    if((frame++&1)===0){
      var c=st.pos;coords.textContent='X '+c.x.toFixed(1)+' · Y '+c.y.toFixed(1)+' · Z '+c.z.toFixed(1);
      sector.textContent=k>=0?K[k].sec:'IN TRANSIT → '+K[Math.min(N,Math.ceil(st.seg))].sec;
      pct.textContent=('00'+Math.round(ps*100)).slice(-3)+'%';
      miniEl.classList.toggle('show',st.seg>1.2);drawMini(st)
    }
  }
  requestAnimationFrame(loop);

  /* intro */
  var cnt=$('#preN'),bar=$('#preB'),o={v:0},ready=false;
  (document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,2500)})]):Promise.resolve()).then(function(){ready=true});
  var t0=performance.now(),dur=reduce?200:1700;
  (function tick(n){var u=Math.min(1,(n-t0)/dur),v=100*(u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2);cnt.textContent=Math.round(v);bar.style.width=v+'%';
    if(u<1)requestAnimationFrame(tick);else (function w(){ready?hidePre():setTimeout(w,60)})()})(t0);
})();
