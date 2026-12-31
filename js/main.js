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
    if(window.__noSnap)return;
    if(touching||now<snapUntil||now-lastScroll<150)return;
    var seg=scrollY/maxScroll()*N,tgt=stops[nearestStop(seg+dirv*.3)];
    if(Math.abs(seg-tgt)>.02){dirv=0;goTo(tgt,Math.min(1.3,.5+Math.abs(seg-tgt)*.5))}
  }
  $('.logo').addEventListener('click',function(e){e.preventDefault();goTo(0)});

  /* zoom ladder: where you are on the scale from package to atoms */
  var mc=$('#mini'),mx2=mc.getContext('2d'),LW=380,LH=110,lx0=24,lx1=LW-24;
  function lxAt(k){return lx0+(lx1-lx0)*k/N}
  function drawMini(st){
    mx2.clearRect(0,0,LW,LH);
    mx2.fillStyle='rgba(236,235,230,.85)';mx2.font='500 17px "Geist Mono",ui-monospace,monospace';mx2.textAlign='left';mx2.fillText('FOV '+K[Math.round(st.seg)].fov.toUpperCase(),lx0,26);
    mx2.fillStyle='rgba(127,216,255,.8)';mx2.textAlign='right';mx2.fillText('×'+(st.mag<1000?st.mag.toFixed(1):st.mag.toExponential(1).replace('e+','e')),lx1,26);
    mx2.strokeStyle='rgba(127,216,255,.3)';mx2.lineWidth=2;mx2.beginPath();mx2.moveTo(lx0,66);mx2.lineTo(lx1,66);mx2.stroke();
    stops.forEach(function(k){var x=lxAt(k),on=Math.abs(st.seg-k)<.4;mx2.fillStyle=on?'#f1d89c':'rgba(127,216,255,.75)';mx2.beginPath();mx2.arc(x,66,on?7:4.5,0,7);mx2.fill()});
    var mxp=lxAt(st.seg);mx2.fillStyle='#ecebe6';mx2.beginPath();mx2.moveTo(mxp,50);mx2.lineTo(mxp-7,38);mx2.lineTo(mxp+7,38);mx2.closePath();mx2.fill();
    mx2.fillStyle='rgba(236,235,230,.45)';mx2.font='13px "Geist Mono",ui-monospace,monospace';mx2.textAlign='left';mx2.fillText('PACKAGE',lx0,98);mx2.textAlign='right';mx2.fillText('ATOMS',lx1,98)
  }
  mc.addEventListener('click',function(e){var r=mc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*LW,best=0,bd=1e9;
    stops.forEach(function(k){var d=Math.abs(lxAt(k)-x);if(d<bd){bd=d;best=k}});goTo(best)});

  /* section labels: always know which part of the resume you are in */
  var SEC=[{n:'Intro',ks:[0,1]},{n:'Education',ks:[2]},{n:'Experience',ks:[3]},{n:'Projects',ks:[4,5,6,7,8,9]},{n:'Skills',ks:[10]},{n:'Programs',ks:[11]},{n:'Contact',ks:[12]}];
  var PROJ=['Array multiplier','6T SRAM bit-cell','FSM keypad calculator','Square-root datapath','Autonomous lawn mower','IoT lawn mower controller'];
  function info(k){
    if(k===0)return ['Welcome','Kiran <em>Francis</em>','The chip package · where the journey starts'];
    if(k===1)return ['Inside the package','The <em>die</em>','Silicon under the lid'];
    if(k===2)return ['Section 01','<em>Education</em>','I/O ring · where everything enters the chip'];
    if(k===3)return ['Section 02','<em>Experience</em>','Metal stack · the layers I built'];
    if(k>=4&&k<=9)return ['Section 03 · Projects','Project <em>0'+(k-3)+'</em> / 06',PROJ[k-4]];
    if(k===10)return ['Section 04','<em>Skills</em>','Standard cells · the building blocks'];
    if(k===11)return ['Section 05','<em>Programs</em>','Memory array · what I stored away'];
    return ['Section 06','<em>Contact</em>','The silicon lattice · say hello'];
  }
  var crumbs=$('#crumbs'),cbtn=[],ent=$('#entering'),eK=$('#eK'),eT=$('#eT'),eS=$('#eS'),entK=-9,lastCrumb=-9;
  SEC.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.textContent=s.n;b.addEventListener('click',function(){goTo(s.n==='Intro'?0:s.ks[0])});crumbs.appendChild(b);cbtn.push(b)});
  function updLabels(st,k){
    var near=Math.round(st.seg),ci=0;SEC.forEach(function(s,i){if(s.ks.indexOf(near)>=0)ci=i});
    var key=ci*100+near;
    if(key!==lastCrumb){lastCrumb=key;cbtn.forEach(function(b,i){b.classList.toggle('on',i===ci);b.textContent=(i===ci&&SEC[i].n==='Projects')?'Projects '+('0'+(near-3)).slice(-2)+'/06':SEC[i].n})}
    var tk=-1;if(st.dist>.3)tk=Math.max(0,Math.min(N,dirv>=0?Math.ceil(st.seg):Math.floor(st.seg)));
    if(tk!==entK){entK=tk;if(tk>=0){var f=info(tk);eK.textContent=f[0]+' · FOV '+K[tk].fov;eT.innerHTML=f[1];eS.textContent=f[2]}ent.classList.toggle('show',tk>=0)}
  }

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
      coords.textContent='FOV '+st.fov+' · ZOOM ×'+(st.mag<1000?st.mag.toFixed(1):st.mag.toExponential(1).replace('e+','e'));
      sector.textContent=k>=0?K[k].name:'ZOOMING → '+K[Math.min(N,Math.ceil(st.seg))].name;
      pct.textContent=('00'+Math.round(ps*100)).slice(-3)+'%';
      miniEl.classList.toggle('show',st.seg>.25);drawMini(st);updLabels(st,k)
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
