/* V3 scene: one photoreal die, one camera path. Each resume section lives at a different place on the chip. */
(function(){
  var ICE=0x7fd8ff,GOLD=0xdcb56d,BG=0x05060a;
  /* ---------- levels: every section lives one zoom deeper than the last ---------- */
  var RING_C=[0,-8],ANG=[180,120,60,0,-60,-120],PP=[];
  ANG.forEach(function(a){var r=a*Math.PI/180;PP.push([17*Math.cos(r),RING_C[1]-17*Math.sin(r)])});
  function L(id,name,fov,side,d,el,az){return {id:id,name:name,fov:fov,sec:name+' · FOV '+fov,side:side,pose:{d:d,el:el,az:az}}}
  var K=[
    L('hero','PACKAGE','12 mm',-.38,150,27,0),
    L('dive','DIE','1.2 mm',0,106,54,0),
    L('edu','I/O RING','200 µm',1,64,34,-16),
    L('exp','METAL STACK','40 µm',-1,66,30,18),
    L('p1','MACRO 01 · ARRAY MULTIPLIER','8 µm',1,62,36,-12),
    L('p2','MACRO 02 · 6T SRAM ARRAY','1.6 µm',-1,62,34,14),
    L('p3','MACRO 03 · FSM CONTROLLER','400 nm',1,62,36,-14),
    L('p4','MACRO 04 · SQRT DATAPATH','120 nm',-1,62,34,12),
    L('p5','MACRO 05 · MCU BOARD','40 nm',1,62,36,-12),
    L('p6','MACRO 06 · IOT MODULE','14 nm',-1,62,34,14),
    L('skills','STANDARD CELLS','5 nm',1,64,33,-14),
    L('cred','MEMORY ARRAY','1.2 nm',-1,64,33,14),
    L('contact','SILICON LATTICE','0.5 nm',0,72,40,0)
  ];
  var N=K.length-1;

  function sstep(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function rnd(a,b){return a+Math.random()*(b-a)}
  function pick(a){return a[Math.floor(Math.random()*a.length)]}

  window.KF3={K:K,N:N,PP:PP,init:function(canvas){
    var T=THREE,renderer;
    try{renderer=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){return null}
    if(!renderer.getContext())return null;
    renderer.setClearColor(BG,1);
    renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
    var small=Math.min(innerWidth,innerHeight)<700,maxTex=renderer.capabilities.maxTextureSize||2048,aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);
    var DIE=(small||maxTex<4096)?2048:4096;
    renderer.shadowMap.enabled=!small;renderer.shadowMap.type=T.PCFSoftShadowMap;
    var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    function C(h){return new T.Color(h).convertSRGBToLinear()}
    function tex(cv,srgb){var t=new T.CanvasTexture(cv);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=aniso;return t}
    var scene=new T.Scene();scene.fog=new T.Fog(C(BG),160,800);
    var cam=new T.PerspectiveCamera(42,1,.5,1600),TK=[],ticks=TK[0]=[],tk1=(TK[1]=[]),fade=[],redraws=[];
    var root=new T.Group();scene.add(root);var stat=root; /* everything inside the package: hidden while the lid is closed */

    /* ---------- studio environment: gives the metals something to reflect ---------- */
    var hasEnv=false;
    try{
      var pm=new T.PMREMGenerator(renderer),es=new T.Scene();
      es.add(new T.Mesh(new T.BoxGeometry(80,50,80),new T.MeshBasicMaterial({color:new T.Color(0x070a12),side:T.BackSide})));
      var sb=function(w,h,x,y,z,col,k){var m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
      sb(34,12,-16,20,14,0xffffff,6);sb(10,34,28,6,-10,0x9fdcff,4);sb(30,6,0,-2,-30,0xffe2b0,2.6);sb(14,14,2,24,0,0xffffff,2.6);sb(6,26,-30,4,-8,0xdcb56d,3);sb(24,5,12,10,26,0xcfe8ff,2.2);
      scene.environment=pm.fromScene(es,.025).texture;pm.dispose();hasEnv=true
    }catch(e){}
    var envI=hasEnv?1:0;

    /* ---------- lights ---------- */
    scene.add(new T.HemisphereLight(0x9bb6ff,0x07080e,.42));
    var key=new T.DirectionalLight(0xfff0dc,1.35);key.position.set(-38,72,46);key.target.position.set(0,0,0);scene.add(key,key.target);
    if(renderer.shadowMap.enabled){key.castShadow=true;key.shadow.mapSize.set(2048,2048);var sc=key.shadow.camera;sc.left=-58;sc.right=58;sc.top=58;sc.bottom=-58;sc.near=10;sc.far=190;key.shadow.bias=-.0004;key.shadow.normalBias=.06;key.shadow.radius=3}
    var rim=new T.DirectionalLight(0x7fd8ff,.9);rim.position.set(55,28,-62);scene.add(rim);
    var fGold=new T.PointLight(0xffd9a0,1.5,46,1.4),fIce=new T.PointLight(0x7fd8ff,1.3,46,1.4);scene.add(fGold,fIce);fGold.position.set(-10,26,12);fIce.position.set(16,18,-14);

    /* ---------- materials ---------- */
    function S(o){return new T.MeshStandardMaterial(o)}
    var M={
      gold:S({color:C(0xd9a850),metalness:1,roughness:.24}),
      copper:S({color:C(0xc4784a),metalness:1,roughness:.3}),
      chrome:S({color:C(0xd5dbe5),metalness:1,roughness:.16}),
      dark:S({color:C(0x0d1016),metalness:.35,roughness:.5}),
      epoxy:S({color:C(0x14161c),metalness:.15,roughness:.62}),
      plate:S({color:C(0x0a1020),metalness:.6,roughness:.38}),
      glass:S({color:C(0x0c2438),emissive:C(ICE),emissiveIntensity:.25,metalness:.2,roughness:.1,transparent:true,opacity:.9}),
      silver:S({color:C(0xcfd3da),metalness:1,roughness:.3})
    };
    function mesh(geo,mat,x,y,z,parent,cast,recv){var m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast!==false;m.receiveShadow=!!recv;(parent||stat).add(m);return m}
    function solid(w,h,d,x,y,z,mat,parent,cast){return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent,cast,true)}
    function glowMat(c,o){return new T.MeshBasicMaterial({color:C(c),transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})}
    function lmat(c,o){return new T.LineBasicMaterial({color:C(c),transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})}
    function segs(arr,c,o,parent){var geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));var l=new T.LineSegments(geo,lmat(c,o));(parent||root).add(l);return l}
    function plate(w,d,x,z,parent,mat){ /* macro floor: dark slab with a machined gold keyline */
      var g=new T.Group();g.position.set(x,0,z);(parent||stat).add(g);
      solid(w,.5,d,0,.25,0,mat||M.plate,g,false);
      solid(w+.3,.55,.22,0,.27,d/2,M.gold,g,false);solid(w+.3,.55,.22,0,.27,-d/2,M.gold,g,false);
      solid(.22,.55,d+.3,w/2,.27,0,M.gold,g,false);solid(.22,.55,d+.3,-w/2,.27,0,M.gold,g,false);
      return g
    }
    function label(txt,x,y,z,s,col,par){
      var c=document.createElement('canvas');c.width=512;c.height=96;var g=c.getContext('2d');
      function draw(){g.clearRect(0,0,512,96);g.font='500 34px "Geist Mono",ui-monospace,monospace';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col||'#7fd8ff';g.shadowBlur=10;g.fillStyle=col||'#7fd8ff';g.fillText(txt,256,48)}
      draw();var t=tex(c,true);redraws.push(function(){draw();t.needsUpdate=true});
      var sp=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));
      sp.scale.set(s*5.33,s,1);sp.position.set(x,y,z);(par||stat).add(sp);return sp
    }
    var dotTex=(function(){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(170,228,255,.7)');r.addColorStop(1,'rgba(127,216,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return tex(c,true)})();

    /* ---------- routing (generated first so the silicon texture can draw it) ---------- */
    var paths=[],route=[];
    for(var pi=0;pi<150;pi++){
      var cx=Math.round(rnd(-19,19))*2,cz=Math.round(rnd(-19,19))*2,pts=[[cx,cz]],hz=Math.random()<.5;
      for(var k=0;k<4;k++){var L=Math.round(rnd(2,9))*2*(Math.random()<.5?-1:1);if(hz)cx=Math.max(-38,Math.min(38,cx+L));else cz=Math.max(-38,Math.min(38,cz+L));pts.push([cx,cz]);hz=!hz}
      paths.push(pts);
      for(var q=1;q<pts.length;q++)route.push(pts[q-1][0],.04,pts[q-1][1],pts[q][0],.04,pts[q][1])
    }

    /* ---------- silicon die texture: floorplan, metal routing, pad ring, thin-film iridescence ---------- */
    function dieTexture(szArg,opt){
      var pads=!opt||opt.pads!==false,Sz=szArg||DIE,u=Sz/80,kk=u/25.6,c=document.createElement('canvas');c.width=c.height=Sz;var g=c.getContext('2d');
      function X(v){return (v+40)*u}
      var bg=g.createLinearGradient(0,0,Sz,Sz);bg.addColorStop(0,'#111836');bg.addColorStop(.5,'#171d40');bg.addColorStop(1,'#0b1128');g.fillStyle=bg;g.fillRect(0,0,Sz,Sz);
      for(var i=0;i<(Sz>3000?46000:14000);i++){g.fillStyle='rgba('+(110+Math.random()*110|0)+',150,255,'+(Math.random()*.05)+')';var s=1+Math.random()*2*kk;g.fillRect(Math.random()*Sz,Math.random()*Sz,s,s)}
      function tile(w,h,fn){var t=document.createElement('canvas');t.width=Math.round(w*kk);t.height=Math.round(h*kk);var a=t.getContext('2d');a.scale(kk,kk);fn(a,w,h);return g.createPattern(t,'repeat')}
      var sramP=tile(10,12,function(a,w,h){a.fillStyle='#19234f';a.fillRect(0,0,w,h);a.fillStyle='#3a62b8';a.fillRect(1,1,3,4);a.fillRect(6,1,3,4);a.fillStyle='#7a4fb0';a.fillRect(1,7,8,1.4);a.fillStyle='#c98f56';a.fillRect(4.4,0,1.1,h);a.fillStyle='#0b112c';a.fillRect(0,h-1,w,1)});
      var bl=[],tries=0;
      while(bl.length<48&&tries++<1200){var w=rnd(5,15),h=rnd(4,12),x=rnd(-36,36-w),z=rnd(-36,36-h),ok=true;bl.forEach(function(b){if(x<b.x+b.w+1.3&&x+w+1.3>b.x&&z<b.z+b.h+1.3&&z+h+1.3>b.z)ok=false});if(ok)bl.push({x:x,z:z,w:w,h:h,t:pick(['sram','logic','logic','analog','sram','logic'])})}
      var cellCols=['#2c6ea0','#6a3da8','#b0803a','#2a8f87','#8c3a6a','#3b4fc0'];
      bl.forEach(function(b){
        var bx=X(b.x),bz=X(b.z),bw=b.w*u,bh=b.h*u;
        g.fillStyle='#070b1b';g.fillRect(bx-.3*u,bz-.3*u,bw+.6*u,bh+.6*u);
        if(b.t==='sram'){g.fillStyle=sramP;g.fillRect(bx,bz,bw,bh);g.fillStyle='#10173a';g.fillRect(bx,bz,bw,1.5*u);g.fillRect(bx,bz+bh-1.1*u,bw,1.1*u)}
        else if(b.t==='logic'){
          g.fillStyle='#121a3a';g.fillRect(bx,bz,bw,bh);var rh=.7*u;
          for(var ry=0;ry<bh-rh;ry+=rh*1.18){g.fillStyle=(Math.round(ry/rh)%2)?'#1a2552':'#161f48';g.fillRect(bx,bz+ry,bw,rh);
            for(var rx=0;rx<bw-.3*u;){var cw=rnd(.3,1.3)*u;if(Math.random()<.8){g.globalAlpha=rnd(.45,.9);g.fillStyle=pick(cellCols);g.fillRect(bx+rx+.05*u,bz+ry+.12*u,Math.min(cw,bw-rx)-.1*u,rh-.24*u);g.globalAlpha=1}rx+=cw}
            g.fillStyle='rgba(205,150,80,.5)';g.fillRect(bx,bz+ry+rh*.46,bw,rh*.07)}
        }else{
          g.fillStyle='#0f1531';g.fillRect(bx,bz,bw,bh);var cxm=bx+bw/2,czm=bz+bh/2,r0=Math.min(bw,bh)/2-.5*u;
          g.strokeStyle='#cf9a5a';g.lineWidth=.22*u;for(var rr=r0;rr>r0*.25;rr-=.55*u){g.beginPath();for(var a=0;a<8;a++){var an=(a+.5)/8*Math.PI*2;g.lineTo(cxm+Math.cos(an)*rr,czm+Math.sin(an)*rr)}g.closePath();g.stroke()}
          g.fillStyle='#e6c07a';g.fillRect(cxm-.5*u,czm-.5*u,u,u)}
        g.strokeStyle='rgba(120,160,235,.35)';g.lineWidth=.1*u;g.strokeRect(bx,bz,bw,bh);
        if(Math.random()<.5){g.fillStyle='rgba(232,194,122,.5)';g.font=(.85*u|0)+'px monospace';g.fillText(pick(['ALU','PLL','DSP','CTRL','FIFO','SRAM','ADC','PHY']),bx+.4*u,bz+bh-.25*u)}
      });
      for(var bi=0;bi<40;bi++){var hzb=Math.random()<.5,bx0=rnd(-36,30),bz0=rnd(-36,30),len=rnd(6,24);for(var ln=0;ln<5;ln++){g.strokeStyle=ln%2?'rgba(214,160,92,.45)':'rgba(120,200,255,.28)';g.lineWidth=.09*u;g.beginPath();if(hzb){g.moveTo(X(bx0),X(bz0+ln*.35));g.lineTo(X(bx0+len),X(bz0+ln*.35))}else{g.moveTo(X(bx0+ln*.35),X(bz0));g.lineTo(X(bx0+ln*.35),X(bz0+len))}g.stroke()}}
      g.lineCap='square';g.lineJoin='miter';
      paths.forEach(function(p){g.strokeStyle='rgba(214,162,96,.7)';g.lineWidth=.17*u;g.beginPath();p.forEach(function(q,j){j?g.lineTo(X(q[0]),X(q[1])):g.moveTo(X(q[0]),X(q[1]))});g.stroke();
        g.fillStyle='#ecc684';p.forEach(function(q){g.fillRect(X(q[0])-.26*u,X(q[1])-.26*u,.52*u,.52*u)})});
      if(pads){
      /* seal ring + bond pads */
      g.strokeStyle='rgba(220,181,109,.8)';g.lineWidth=.3*u;g.strokeRect(X(-39.3),X(-39.3),78.6*u,78.6*u);g.lineWidth=.1*u;g.strokeRect(X(-39.75),X(-39.75),79.5*u,79.5*u);
      for(var s2=0;s2<20;s2++){var v=-37+s2*(74/19);[[v,-38.4],[v,38.4],[-38.4,v],[38.4,v]].forEach(function(q){var pg=g.createLinearGradient(X(q[0])-.75*u,X(q[1])-.75*u,X(q[0])+.75*u,X(q[1])+.75*u);pg.addColorStop(0,'#f1d89c');pg.addColorStop(1,'#a8782f');g.fillStyle='#05070f';g.fillRect(X(q[0])-.95*u,X(q[1])-.95*u,1.9*u,1.9*u);g.fillStyle=pg;g.fillRect(X(q[0])-.75*u,X(q[1])-.75*u,1.5*u,1.5*u);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X(q[0])-.35*u,X(q[1])-.35*u,.7*u,.7*u)})}
      /* alignment crosshairs, die ID, test structures */
      g.strokeStyle='rgba(232,194,122,.8)';g.lineWidth=.12*u;[[-35,-35],[35,-35],[-35,35],[35,35]].forEach(function(q){var cx=X(q[0]),cz=X(q[1]);g.beginPath();g.moveTo(cx-1.6*u,cz);g.lineTo(cx+1.6*u,cz);g.moveTo(cx,cz-1.6*u);g.lineTo(cx,cz+1.6*u);g.stroke();g.strokeRect(cx-.7*u,cz-.7*u,1.4*u,1.4*u)});
      g.fillStyle='rgba(232,194,122,.75)';g.font=(.9*u|0)+'px monospace';g.fillText('KF-V3  REV A  28NM  ©2026',X(-12),X(36.1));
      for(var tp=0;tp<12;tp++){g.strokeStyle='rgba(232,194,122,.45)';g.strokeRect(X(-30+tp*2.1),X(-37.2),1.5*u,1.1*u);g.beginPath();g.arc(X(-30+tp*2.1+.75),X(-36.65),.35*u,0,6.3);g.stroke()}
      }
      /* thin-film iridescence: the rainbow sheen real dies show under light */
      g.globalCompositeOperation='screen';
      var ir=g.createLinearGradient(0,0,Sz,Sz*.7);ir.addColorStop(0,'rgba(255,60,150,0)');ir.addColorStop(.18,'rgba(60,160,255,.16)');ir.addColorStop(.38,'rgba(255,190,60,.09)');ir.addColorStop(.6,'rgba(150,60,255,.14)');ir.addColorStop(.82,'rgba(40,220,190,.12)');ir.addColorStop(1,'rgba(255,60,150,0)');g.fillStyle=ir;g.fillRect(0,0,Sz,Sz);
      var ir2=g.createRadialGradient(Sz*.3,Sz*.25,0,Sz*.3,Sz*.25,Sz*.7);ir2.addColorStop(0,'rgba(120,200,255,.12)');ir2.addColorStop(1,'rgba(120,200,255,0)');g.fillStyle=ir2;g.fillRect(0,0,Sz,Sz);
      g.globalCompositeOperation='source-over';
      return c
    }
    function substrateTexture(){
      var Z=1024,u=Z/96,c=document.createElement('canvas');c.width=c.height=Z;var g=c.getContext('2d');
      function X(v){return (v+48)*u}
      var bg=g.createLinearGradient(0,0,Z,Z);bg.addColorStop(0,'#0d2a22');bg.addColorStop(1,'#09201b');g.fillStyle=bg;g.fillRect(0,0,Z,Z);
      g.strokeStyle='rgba(255,255,255,.03)';g.lineWidth=1;for(var i=0;i<Z;i+=4){g.beginPath();g.moveTo(i,0);g.lineTo(i,Z);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(Z,i);g.stroke()}
      for(var n=0;n<9000;n++){g.fillStyle='rgba(180,255,220,'+Math.random()*.05+')';g.fillRect(Math.random()*Z,Math.random()*Z,1.5,1.5)}
      g.strokeStyle='rgba(205,160,80,.55)';g.lineWidth=1.3;
      for(var a=0;a<260;a++){var ang=Math.random()*Math.PI*2,r0=41,r1=rnd(44,47.5);g.beginPath();g.moveTo(X(Math.cos(ang)*r0*1.05),X(Math.sin(ang)*r0*1.05));g.lineTo(X(Math.cos(ang)*r1),X(Math.sin(ang)*r1));g.stroke()}
      for(var s=0;s<44;s++){var v=-42+s*(84/43);[[v,-46.8],[v,46.8],[-46.8,v],[46.8,v]].forEach(function(q){g.fillStyle='#caa04e';g.beginPath();g.arc(X(q[0]),X(q[1]),.55*u,0,6.3);g.fill();g.fillStyle='#07120f';g.beginPath();g.arc(X(q[0]),X(q[1]),.2*u,0,6.3);g.fill()})}
      g.fillStyle='rgba(240,240,235,.8)';g.font=(1.6*u|0)+'px monospace';g.fillText('A1',X(-47),X(-44.6));g.fillText('KF3',X(41),X(47.4));
      [[-45,45],[45,-45],[45,45]].forEach(function(q){g.strokeStyle='#caa04e';g.lineWidth=2;g.beginPath();g.arc(X(q[0]),X(q[1]),1.3*u,0,6.3);g.stroke()});
      return c
    }
    function lidTextures(){
      var Z=2048,u=Z/84,col=document.createElement('canvas'),bmp=document.createElement('canvas');col.width=col.height=bmp.width=bmp.height=Z;
      var g=col.getContext('2d'),b=bmp.getContext('2d');
      function paint(){
        var gr=g.createLinearGradient(0,0,Z,Z);gr.addColorStop(0,'#c1c6cd');gr.addColorStop(.5,'#9097a1');gr.addColorStop(1,'#b2b8c0');g.fillStyle=gr;g.fillRect(0,0,Z,Z);
        b.fillStyle='#808080';b.fillRect(0,0,Z,Z);
        for(var i=0;i<2600;i++){var y=Math.random()*Z,x=Math.random()*Z,l=rnd(200,1700),w=Math.random()<.5;g.strokeStyle=w?'rgba(255,255,255,'+rnd(.02,.05)+')':'rgba(20,24,30,'+rnd(.02,.05)+')';g.lineWidth=rnd(.6,1.6);g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y);g.stroke();b.strokeStyle='rgba('+(w?255:0)+','+(w?255:0)+','+(w?255:0)+',.08)';b.lineWidth=1;b.beginPath();b.moveTo(x,y);b.lineTo(x+l,y);b.stroke()}
        function eng(fn){ /* engraved laser mark: dark mark + light lip in colour, depressed in the bump map */
          g.save();g.fillStyle='rgba(255,255,255,.35)';g.strokeStyle='rgba(255,255,255,.35)';g.translate(1.6,1.6);fn(g);g.restore();
          g.save();g.fillStyle='#22262c';g.strokeStyle='#22262c';fn(g);g.restore();
          b.save();b.fillStyle='#000';b.strokeStyle='#000';fn(b);b.restore()}
        eng(function(a){a.lineWidth=3.4;a.strokeRect(70,70,Z-140,Z-140);a.lineWidth=1.4;a.strokeRect(92,92,Z-184,Z-184)});
        eng(function(a){a.font='italic '+(Z*.3|0)+'px "Instrument Serif",Georgia,serif';a.textAlign='center';a.textBaseline='middle';a.fillText('KF',Z/2,Z*.40)});
        eng(function(a){a.textAlign='center';a.textBaseline='middle';a.font='500 '+(Z*.037|0)+'px "Geist Mono",ui-monospace,monospace';a.fillText('KF 3000 SERIES',Z/2,Z*.62);a.font='400 '+(Z*.022|0)+'px "Geist Mono",ui-monospace,monospace';a.fillText('MICROELECTRONICS & VLSI DESIGN',Z/2,Z*.68);a.fillText('NIT CALICUT  ·  CLASS OF 2028',Z/2,Z*.72)});
        eng(function(a){a.textAlign='left';a.textBaseline='alphabetic';a.font='400 '+(Z*.017|0)+'px "Geist Mono",ui-monospace,monospace';a.fillText('LOT KF-3 / 26W52',Z*.1,Z*.9);a.fillText('MADE IN KERALA',Z*.1,Z*.925);a.beginPath();a.moveTo(Z*.1,Z*.1);a.lineTo(Z*.1+60,Z*.1);a.lineTo(Z*.1,Z*.1+60);a.fill()});
        eng(function(a){var m=22,s=Math.round(Z*.075/m),x0=Z*.9-m*s,y0=Z*.9-m*s,sd=7;function rr(){sd=(sd*9301+49297)%233280;return sd/233280}
          for(var r=0;r<m;r++)for(var cc=0;cc<m;cc++){var fin=(r<7&&cc<7)||(r<7&&cc>m-8)||(r>m-8&&cc<7);if(fin?((r%6===0||cc%6===0||r%6===6)&&(r<7&&cc<7||(r<7&&cc>m-8)||(r>m-8&&cc<7))):rr()<.5)a.fillRect(x0+cc*s,y0+r*s,s-1,s-1)}})
      }
      paint();
      var ct=tex(col,true),bt=new T.CanvasTexture(bmp);bt.anisotropy=aniso;
      redraws.push(function(){paint();ct.needsUpdate=true;bt.needsUpdate=true});
      return {map:ct,bump:bt}
    }

    /* ---------- package: substrate, passives, heat spreader ---------- */
    var pkg=new T.Group();root.add(pkg);
    function regFade(m){m.transparent=true;fade.push([m,m.opacity==null?1:m.opacity])}
    var subTex=tex(substrateTexture(),true);
    var subTop=S({color:0xffffff,map:subTex,metalness:.15,roughness:.55}),subSide=S({color:C(0x1a2f27),metalness:.1,roughness:.7});
    [subTop,subSide].forEach(regFade);
    var sub=new T.Mesh(new T.BoxGeometry(96,1.6,96),[subSide,subSide,subTop,subSide,subSide,subSide]);sub.position.y=-1.7;sub.receiveShadow=true;pkg.add(sub);
    /* tiny passives on the substrate rim */
    var capGeo=new T.BoxGeometry(1.5,.7,.85),endGeo=new T.BoxGeometry(.34,.76,.9);
    var capM=S({color:0xffffff,metalness:.2,roughness:.55}),endM=S({color:C(0xd3d6dc),metalness:1,roughness:.28});regFade(capM);regFade(endM);
    var NC=4*22,caps=new T.InstancedMesh(capGeo,capM,NC),endsA=new T.InstancedMesh(endGeo,endM,NC*2),mm=new T.Matrix4(),qq=new T.Quaternion(),vv=new T.Vector3(),ss=new T.Vector3(1,1,1),ci=0,ei=0,capCols=[0x7a5f3f,0x39404c,0x967f60,0x4a4036];
    for(var side=0;side<4;side++)for(var s0=0;s0<22;s0++){
      var along=-40+s0*(80/21),off=rnd(44.7,46),rot=side<2?0:Math.PI/2;
      var px=side===0?along:side===1?along:(side===2?-off:off),pz=side===0?-off:side===1?off:along;
      qq.setFromAxisAngle(new T.Vector3(0,1,0),rot);vv.set(px,-.55,pz);mm.compose(vv,qq,ss);caps.setMatrixAt(ci,mm);caps.setColorAt(ci,C(pick(capCols)));ci++;
      [-.58,.58].forEach(function(d){var o=new T.Vector3(d,0,0).applyQuaternion(qq);vv.set(px+o.x,-.55,pz+o.z);mm.compose(vv,qq,ss);endsA.setMatrixAt(ei++,mm)})
    }
    pkg.add(caps,endsA);
    /* heat spreader (lid) */
    var lidG=new T.Group();lidG.position.y=2.2;pkg.add(lidG);
    var shp=new T.Shape(),R=6,h2=41.5;shp.moveTo(-h2+R,-h2);shp.lineTo(h2-R,-h2);shp.quadraticCurveTo(h2,-h2,h2,-h2+R);shp.lineTo(h2,h2-R);shp.quadraticCurveTo(h2,h2,h2-R,h2);shp.lineTo(-h2+R,h2);shp.quadraticCurveTo(-h2,h2,-h2,h2-R);shp.lineTo(-h2,-h2+R);shp.quadraticCurveTo(-h2,-h2,-h2+R,-h2);
    var lg=new T.ExtrudeGeometry(shp,{depth:1.2,bevelEnabled:true,bevelThickness:.5,bevelSize:.5,bevelSegments:4,curveSegments:10});lg.rotateX(-Math.PI/2);lg.translate(0,.5,0);
    var lidBody=S({color:C(0xaab0b8),metalness:1,roughness:.34});regFade(lidBody);
    lidG.add(new T.Mesh(lg,lidBody));
    var lt=lidTextures();
    var lidTop=S({color:0xffffff,map:lt.map,bumpMap:lt.bump,bumpScale:.55,metalness:1,roughness:.4});regFade(lidTop);
    var lidPlane=new T.Mesh(new T.PlaneGeometry(83,83),lidTop);lidPlane.rotation.x=-Math.PI/2;lidPlane.position.y=2.215;lidG.add(lidPlane);
    /* fiducial dimples on the lid corners */
    [[-37,-37],[37,-37],[-37,37],[37,37]].forEach(function(q){var d=new T.Mesh(new T.CylinderGeometry(.7,.7,.06,20),S({color:C(0x6d737c),metalness:1,roughness:.5}));regFade(d.material);d.position.set(q[0],2.22,q[1]);lidG.add(d)});

    /* ---------- die ---------- */
    solid(83,.3,83,0,-.78,0,M.epoxy,root,false);                         /* underfill fillet */
    var dieTx=tex(dieTexture(),true);
    var dieTop=new T.MeshPhysicalMaterial({color:0xffffff,map:dieTx,bumpMap:dieTx,bumpScale:1.1,metalness:.55,roughness:.42,clearcoat:.35,clearcoatRoughness:.3,envMapIntensity:.55});
    var dieSide=S({color:C(0x59627a),metalness:.8,roughness:.32});
    var die=new T.Mesh(new T.BoxGeometry(80,.8,80),[dieSide,dieSide,dieTop,dieSide,dieSide,dieSide]);die.position.y=-.45;die.receiveShadow=true;root.add(die);

    /* raised macro cells scattered across the die (depth, scale) */
    (function(){
      var zones=[[-27,30,13],[30,28,13],[30,-30,14],[-30,-30,13]];PP.forEach(function(p){zones.push([p[0],p[1],8.5])});
      var list=[],g2=0;
      while(list.length<90&&g2++<1200){var bw=rnd(1.6,4.6),bd=rnd(1.6,4.6),bh=rnd(.05,.2),bx=rnd(-36,36),bz=rnd(-36,36),bad=false;
        zones.forEach(function(z){if(Math.hypot(bx-z[0],bz-z[1])<z[2])bad=true});list.forEach(function(o){if(Math.abs(bx-o[0])<(bw+o[3])/2+.5&&Math.abs(bz-o[1])<(bd+o[4])/2+.5)bad=true});if(bad)continue;list.push([bx,bz,bh,bw,bd])}
      var rm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),S({color:0xffffff,metalness:.85,roughness:.42}),list.length),pal=[0x141a2c,0x1a2238,0x1d2334,0x262224,0x162229,0x222838].map(C),m4=new T.Matrix4();
      list.forEach(function(o,i){m4.makeScale(o[3],o[2],o[4]);m4.setPosition(o[0],o[2]/2,o[1]);rm.setMatrixAt(i,m4);rm.setColorAt(i,pal[i%pal.length])});
      rm.castShadow=true;rm.receiveShadow=true;root.add(rm)
    })();
    segs(route,GOLD,.14);
    /* clock H-tree */
    var hArr=[];(function ht(x,z,len,lvl,hz){if(lvl>5)return;var h=len/2;if(hz){hArr.push(x-h,.07,z,x+h,.07,z);ht(x-h,z,len/2,lvl+1,false);ht(x+h,z,len/2,lvl+1,false)}else{hArr.push(x,.07,z-h,x,.07,z+h);ht(x,z-h,len/2,lvl+1,true);ht(x,z+h,len/2,lvl+1,true)}})(0,0,56,0,true);
    var hLines=segs(hArr,ICE,.4);ticks.push(function(t){hLines.material.opacity=.28+.16*Math.sin(t*2.2)});
    /* electrons */
    var NE=220,epos=new Float32Array(NE*3),els=[];
    for(var e=0;e<NE;e++){var pp=paths[Math.floor(Math.random()*paths.length)],tot=0,sg=[];for(var j=1;j<pp.length;j++){var l=Math.abs(pp[j][0]-pp[j-1][0])+Math.abs(pp[j][1]-pp[j-1][1]);sg.push(l);tot+=l}els.push({p:pp,sg:sg,tot:tot||1,t:Math.random()*(tot||1),v:rnd(4,12)})}
    var eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(epos,3));
    var epts=new T.Points(eg,new T.PointsMaterial({size:1.25,map:dotTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffffff,toneMapped:false}));epts.frustumCulled=false;root.add(epts);
    ticks.push(function(t,dt){
      for(var i=0;i<NE;i++){var q=els[i];q.t=(q.t+q.v*dt)%q.tot;var d=q.t,k=0;while(k<q.sg.length-1&&d>q.sg[k]){d-=q.sg[k];k++}
        var a=q.p[k],b=q.p[k+1],f=q.sg[k]?d/q.sg[k]:0;epos[i*3]=a[0]+(b[0]-a[0])*f;epos[i*3+1]=.14;epos[i*3+2]=a[1]+(b[1]-a[1])*f}
      eg.attributes.position.needsUpdate=true
    });
    /* ---------- zoom levels ---------- */
    var curI=0,curF=0,ZR=[1,8,8,8,8,8,8,8,8,8,8,8],LC=[0],LV=[];for(var lc=0;lc<ZR.length;lc++)LC.push(LC[lc]+Math.log(ZR[lc]));
    LV[0]=LV[1]={g:root,first:0,last:1,mats:[]};
    var floorA=tex(dieTexture(2048,{pads:false}),true),floorB=tex(dieTexture(2048,{pads:false}),true);
    [floorA,floorB].forEach(function(t){t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(2,2)});
    function floorMat(t){return new T.MeshPhysicalMaterial({color:0xffffff,map:t,bumpMap:t,bumpScale:1.1,metalness:.55,roughness:.42,clearcoat:.35,clearcoatRoughness:.3,envMapIntensity:.55})}
    var fmA=floorMat(floorA),fmB=floorMat(floorB);
    function beginLevel(m,scale,cx,cz,cy,fm){
      var lg=new T.Group();scene.add(lg);var ig=new T.Group();ig.scale.setScalar(scale);ig.position.set(-cx*scale,-(cy||0)*scale,-cz*scale);lg.add(ig);
      if(fm){var fl=new T.Mesh(new T.PlaneGeometry(170,170),fm);fl.rotation.x=-Math.PI/2;fl.position.y=-.03;fl.receiveShadow=true;lg.add(fl)}
      stat=ig;ticks=TK[m]=[];LV[m]={g:lg,first:m,last:m,mats:[],ig:ig};return lg
    }
    var NAMES=K.map(function(k){return k.name.replace(/^MACRO 0\d · /,'')});
    function reticle(m,x,y,z){ /* zoom-target brackets: the patch the next level opens into */
      var par=LV[m].g,size=9.5,h=size/2,c=size*.3,th=.22,mt=new T.MeshBasicMaterial({color:C(0xf1d89c),transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),grp=new T.Group();grp.position.set(x,y,z);par.add(grp);
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){var a=new T.Mesh(new T.BoxGeometry(c,th,th),mt),b=new T.Mesh(new T.BoxGeometry(th,th,c),mt);a.position.set(q[0]*(h-c/2),0,q[1]*h);b.position.set(q[0]*h,0,q[1]*(h-c/2));grp.add(a,b)});
      TK[m].push(function(t){mt.opacity=(.55+.4*Math.sin(t*3.2))*(curI===m?1-sstep(curF/.3):1)})
    }
    var dust=[];for(var dj=0;dj<2;dj++){var dn=420,dp=new Float32Array(dn*3);for(var d=0;d<dn;d++){dp[d*3]=rnd(-70,70);dp[d*3+1]=rnd(-6,38);dp[d*3+2]=rnd(-70,70)}
      var dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
      var dm=new T.PointsMaterial({size:.45,map:dotTex,color:C(0x9fdcff),transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),dpts=new T.Points(dg,dm);dpts.frustumCulled=false;scene.add(dpts);dust.push(dpts)}

    beginLevel(2,2.3,-26.5,25,0,fmA);
    /* ---------- STATION: I/O ring (education) ---------- */
    (function(){
      var xs=[-36,-29.5,-23,-16.5],hs=[3.4,2.5,1.7,1,.6];
      solid(30,1,5,-26.5,.5,19,M.plate,stat,false);
      xs.forEach(function(x,i){
        solid(5,hs[i],5,x,hs[i]/2,30,M.gold,stat);
        solid(2.8,.12,2.8,x,hs[i]+.06,30,M.dark,stat,false);
        solid(2.4,.18,2.4,x,1.09,20.5,M.gold,stat,false);
        var cu=new T.CatmullRomCurve3([new T.Vector3(x,hs[i]+.2,30),new T.Vector3(x,hs[i]+4.5,26),new T.Vector3(x,1.2,20.5)]);
        [-.7,.7].forEach(function(dx){var c2=new T.CatmullRomCurve3(cu.getPoints(8).map(function(p){return new T.Vector3(p.x+dx,p.y,p.z)}));mesh(new T.TubeGeometry(c2,40,.1,6,false),M.gold,0,0,0,stat,true);
          [c2.getPoint(0),c2.getPoint(1)].forEach(function(p){mesh(new T.SphereGeometry(.3,12,10),M.gold,p.x,p.y,p.z,stat,false)})});
        var dot=new T.Sprite(new T.SpriteMaterial({map:dotTex,color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));dot.scale.set(1.7,1.7,1);stat.add(dot);
        ticks.push(function(t){var u=((t*.5)+i*.25)%1,p=cu.getPoint(u);dot.position.copy(p)})
      });
      label('I/O RING',-26.5,8,30,1.5);
    })();

    beginLevel(3,3.4,30,28,3,fmB);
    /* ---------- STATION: multilayer PCB (experience) ---------- */
    (function(){
      var g=new T.Group();g.position.set(30,0,28);stat.add(g);var layers=[],masks=['#0f4a33','#0d3a52','#2c1b52','#123a3a'];
      function pcbTex(mask){var c=document.createElement('canvas');c.width=768;c.height=512;var a=c.getContext('2d');a.fillStyle=mask;a.fillRect(0,0,768,512);
        for(var i=0;i<6000;i++){a.fillStyle='rgba(255,255,255,'+Math.random()*.04+')';a.fillRect(Math.random()*768,Math.random()*512,2,2)}
        a.strokeStyle='#c78f56';a.lineWidth=4;a.lineCap='round';a.lineJoin='round';
        for(var n=0;n<52;n++){var x=rnd(20,740),y=rnd(20,490);a.beginPath();a.moveTo(x,y);for(var s=0;s<3;s++){if(s%2)y+=rnd(-90,90);else x+=rnd(-140,140);a.lineTo(Math.max(10,Math.min(758,x)),Math.max(10,Math.min(502,y)))}a.stroke();a.fillStyle='#e0b070';a.beginPath();a.arc(x,y,7,0,6.3);a.fill()}
        for(var v=0;v<40;v++){var vx=rnd(20,740),vy=rnd(20,490);a.fillStyle='#d9a850';a.beginPath();a.arc(vx,vy,8,0,6.3);a.fill();a.fillStyle='#050a08';a.beginPath();a.arc(vx,vy,3.5,0,6.3);a.fill()}
        return tex(c,true)}
      for(var i=0;i<4;i++){
        var L=new T.Group();L.position.y=.8+i*1.6;g.add(L);layers.push(L);
        var top=S({color:C(0x9c9c9c),map:pcbTex(masks[i]),metalness:.15,roughness:.62,transparent:true,opacity:.94,envMapIntensity:.45}),edge=S({color:C(0xb9a06a),metalness:.1,roughness:.7});
        var sl=new T.Mesh(new T.BoxGeometry(15,.24,10),[edge,edge,top,top,edge,edge]);sl.castShadow=true;sl.receiveShadow=true;L.add(sl)
      }
      for(var v=0;v<14;v++){var x=rnd(-6,6),z=rnd(-4,4);mesh(new T.CylinderGeometry(.16,.16,5,10),M.gold,x,3.2,z,g,false)}
      var topL=layers[3];
      for(var c=0;c<3;c++){var w=rnd(2.2,3);solid(w,.5,w,-5+c*4.6,.37,rnd(-2.2,2.2),M.epoxy,topL);for(var pn=0;pn<6;pn++){[-1,1].forEach(function(sd){mesh(new T.BoxGeometry(.14,.1,.34),M.silver,-5+c*4.6-w/2+.35+pn*(w-.7)/5,.14,0,topL,false).position.z+=0})}}
      var capB=S({color:C(0x8a6f4a),metalness:.2,roughness:.5});
      for(var c2=0;c2<8;c2++){var cx2=rnd(-6,6),cz2=rnd(-3.8,3.8);solid(.9,.4,.55,cx2,.32,cz2,capB,topL);solid(.2,.44,.58,cx2-.45,.32,cz2,M.silver,topL,false);solid(.2,.44,.58,cx2+.45,.32,cz2,M.silver,topL,false)}
      label('PCB STACK',30,9,28,1.5);
      ticks.push(function(t){layers.forEach(function(L,i){L.position.y=.8+i*(1.6+.35*Math.sin(t*.8))});g.rotation.y=Math.sin(t*.3)*.18})
    })();

    /* ---------- STATIONS: six project macros (flat, schematic-accurate structures) ---------- */
    M.tile=S({color:C(0x1b2236),metalness:.85,roughness:.38});
    var cc=new T.Color(),dimC=C(0x1a2438),hotC=C(0xf1d89c),coolC=C(0x7fd8ff),m4=new T.Matrix4(),ledGeo=new T.PlaneGeometry(1,1);ledGeo.rotateX(-Math.PI/2);
    function ledMesh(n,par){var im=new T.InstancedMesh(ledGeo,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),n);for(var q=0;q<n;q++)im.setColorAt(q,dimC);par.add(im);return im}
    function bar(w,d,x,y,z,col,par){var m=new T.Mesh(new T.BoxGeometry(w,.05,d),new T.MeshBasicMaterial({color:C(col),toneMapped:false}));m.position.set(x,y,z);par.add(m);return m}
    function setBar(m,col){m.material.color.copy(col)}
    function buildMacro(i,p){
      var g=plate(10,8,p[0],p[1],stat);
      label('0'+(i+1)+' · '+['MULT','SRAM','FSM','SQRT','MCU','IOT'][i],p[0],5,p[1],1.1,i%2?'#f1d89c':'#7fd8ff');
      if(i===0){ /* 4x4 array multiplier: full-adder cells with rippling carries */
        var tl=new T.InstancedMesh(new T.BoxGeometry(1.7,.2,1.35),M.tile,16),leds=ledMesh(16,g),ln=[];tl.castShadow=true;tl.receiveShadow=true;g.add(tl);
        for(var a=0;a<4;a++)for(var b=0;b<4;b++){var px=(a-1.5)*2.2,pz=(b-1.5)*1.75;m4.makeTranslation(px,.6,pz);tl.setMatrixAt(a*4+b,m4);m4.makeScale(.5,1,.5);m4.setPosition(px,.72,pz);leds.setMatrixAt(a*4+b,m4);
          if(a<3)ln.push(px+.85,.52,pz,px+1.35,.52,pz);if(b<3)ln.push(px,.52,pz+.68,px,.52,pz+1.07);if(a<3&&b<3)ln.push(px+.6,.52,pz+.5,px+1.6,.52,pz+1.25)}
        segs(ln,GOLD,.55,g);
        ticks.push(function(t){for(var a=0;a<4;a++)for(var b=0;b<4;b++){var w=Math.max(0,Math.sin(t*2.4-(a+b)*.9));cc.copy(dimC).lerp((a+b)%2?hotC:coolC,w);leds.setColorAt(a*4+b,cc)}leds.instanceColor.needsUpdate=true})
      }
      if(i===1){ /* 8x4 SRAM array: bit-lines, word-lines, stored bits */
        var cl=new T.InstancedMesh(new T.BoxGeometry(.95,.14,1.2),M.tile,32),bits=ledMesh(32,g),st=[],wl=[];cl.receiveShadow=true;g.add(cl);
        for(var c=0;c<32;c++){var px=(c%8-3.5)*1.1,pz=(Math.floor(c/8)-1.5)*1.5;st.push(Math.random()<.5?1:0);m4.makeTranslation(px,.57,pz);cl.setMatrixAt(c,m4);m4.makeScale(.34,1,.34);m4.setPosition(px,.66,pz);bits.setMatrixAt(c,m4)}
        for(var c2=0;c2<8;c2++){bar(.04,6.2,(c2-3.5)*1.1-.22,.5,0,0x2b5f82,g);bar(.04,6.2,(c2-3.5)*1.1+.22,.5,0,0x2b5f82,g)}
        for(var r=0;r<4;r++)wl.push(bar(9.2,.06,0,.53,(r-1.5)*1.5,0x6b5a36,g));
        ticks.push(function(t){var act=Math.floor(t*1.1)%4;if(Math.random()<.06)st[act*8+Math.floor(Math.random()*8)]^=1;
          wl.forEach(function(w,r){setBar(w,r===act?hotC:C(0x6b5a36))});
          for(var c=0;c<32;c++){cc.copy(dimC).lerp(st[c]?coolC:C(0x243a52),st[c]?1:.4);if(Math.floor(c/8)===act)cc.lerp(hotC,.5);bits.setColorAt(c,cc)}bits.instanceColor.needsUpdate=true})
      }
      if(i===2){ /* FSM: state nodes on a ring bus with a travelling token */
        var ring=mesh(new T.TorusGeometry(2.9,.04,8,72),M.chrome,0,.7,0,g,false);ring.rotation.x=Math.PI/2;var nodes=[];
        for(var a=0;a<6;a++){var an=a/6*Math.PI*2,x=Math.cos(an)*2.9,z=Math.sin(an)*2.9;mesh(new T.CylinderGeometry(.62,.62,.24,32),M.tile,x,.62,z,g);
          var lr=new T.Mesh(new T.TorusGeometry(.5,.05,6,32),new T.MeshBasicMaterial({color:dimC.clone(),toneMapped:false}));lr.rotation.x=Math.PI/2;lr.position.set(x,.76,z);g.add(lr);nodes.push(lr)}
        solid(1.7,.3,1.7,0,.65,0,M.epoxy,g);for(var pn=0;pn<6;pn++)[-1,1].forEach(function(sd){mesh(new T.BoxGeometry(.12,.06,.3),M.silver,-.7+pn*.28,.6,sd*1.0,g,false)});
        var tok=new T.Sprite(new T.SpriteMaterial({map:dotTex,color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));tok.scale.set(1.5,1.5,1);g.add(tok);
        ticks.push(function(t){var act=Math.floor(t*1.2)%6,f=(t*1.2)%1,an=(act+f)/6*Math.PI*2;tok.position.set(Math.cos(an)*2.9,.85,Math.sin(an)*2.9);nodes.forEach(function(n,k){n.material.color.copy(k===act?hotC:dimC)})})
      }
      if(i===3){ /* square-root datapath: registers with live bit lamps */
        var rg=[],bl=ledMesh(16,g);
        for(var r=0;r<4;r++){solid(5.4,.2,1.2,-.4,.6,(r-1.5)*1.7,M.tile,g);for(var q=0;q<4;q++){m4.makeScale(.5,1,.5);m4.setPosition(-2+q*1.1,.72,(r-1.5)*1.7);bl.setMatrixAt(r*4+q,m4)}}
        solid(2.2,.22,3.6,3.2,.6,0,M.epoxy,g);bar(.05,6.4,2,.52,0,0xdcb56d,g);
        ticks.push(function(t){var nn=Math.floor(t*.7)%16,rt=Math.floor(Math.sqrt(nn)),rem=nn-rt*rt,v=[nn,rt,rem&15,(Math.floor(t*2.8))&15];
          for(var r=0;r<4;r++)for(var q=0;q<4;q++){var on=(v[r]>>(3-q))&1;cc.copy(dimC).lerp(r===1?hotC:coolC,on?1:0);bl.setColorAt(r*4+q,cc)}bl.instanceColor.needsUpdate=true})
      }
      if(i===4){ /* MCU board: QFP controller, ultrasonic transducers, sonar sweep */
        solid(2.4,.34,2.4,-.6,.67,0,M.epoxy,g);
        for(var sd=0;sd<4;sd++)for(var pn=0;pn<10;pn++){var o=-1.0+pn*.22,hz=sd<2,sg=sd%2?1:-1,lx=hz?-.6+o:-.6+sg*1.32,lz=hz?sg*1.32:o;mesh(new T.BoxGeometry(hz?.1:.36,.05,hz?.36:.1),M.silver,lx,.55,lz,g,false)}
        mesh(new T.CylinderGeometry(.09,.09,.04,12),M.dark,-1.5,.86,-.9,g,false);
        solid(1.5,.26,1.5,-3.3,.63,0,M.epoxy,g);
        var sweeps=[];
        [-1.3,1.3].forEach(function(z){var can=mesh(new T.CylinderGeometry(.55,.55,.9,28),M.silver,3.4,.95,z,g);can.rotation.z=Math.PI/2;var fc=mesh(new T.CylinderGeometry(.46,.46,.05,28),M.dark,3.88,.95,z,g,false);fc.rotation.z=Math.PI/2;
          for(var r=0;r<3;r++){var ar=new T.Mesh(new T.RingGeometry(1,1.08,40,1,-.7,1.4),new T.MeshBasicMaterial({color:C(ICE),transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));ar.rotation.x=-Math.PI/2;ar.position.set(3.9,.95,z);g.add(ar);sweeps.push([ar,r])}});
        ticks.push(function(t){sweeps.forEach(function(s){var ph=(t*.6+s[1]/3)%1;s[0].scale.setScalar(.4+ph*3.6);s[0].material.opacity=.7*(1-ph)})})
      }
      if(i===5){ /* Wi-Fi module: shielded can, PCB meander antenna, RF rings */
        solid(2.8,.5,2.4,-1.8,.75,0,M.chrome,g);
        for(var pn=0;pn<8;pn++){[-1,1].forEach(function(sd){mesh(new T.BoxGeometry(.08,.06,.22),M.gold,-2.9+pn*.32,.55,sd*1.28,g,false)})}
        var ac=document.createElement('canvas');ac.width=ac.height=256;var aa=ac.getContext('2d');aa.fillStyle='#0f4a33';aa.fillRect(0,0,256,256);aa.strokeStyle='#c78f56';aa.lineWidth=7;aa.lineJoin='round';aa.beginPath();aa.moveTo(8,200);aa.lineTo(8,40);for(var mz=0;mz<6;mz++){var xx=8+(mz+1)*38;aa.lineTo(xx,mz%2?200:40);aa.lineTo(xx+19,mz%2?200:40)}aa.stroke();
        var ant=new T.Mesh(new T.BoxGeometry(3,.12,2.6),[M.dark,M.dark,S({color:0xffffff,map:tex(ac,true),metalness:.2,roughness:.5}),M.dark,M.dark,M.dark]);ant.position.set(2.7,.56,0);ant.receiveShadow=true;g.add(ant);
        var rs=[];for(var r=0;r<3;r++){var rm=new T.Mesh(new T.RingGeometry(1,1.07,64),new T.MeshBasicMaterial({color:C(ICE),transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));rm.rotation.x=-Math.PI/2;rm.position.set(2.7,.7,0);g.add(rm);rs.push(rm)}
        ticks.push(function(t){rs.forEach(function(rm,k){var ph=(t*.55+k/3)%1;rm.scale.setScalar(.6+ph*3.8);rm.material.opacity=.7*(1-ph)})})
      }
    }

    for(var mi=0;mi<6;mi++){beginLevel(4+mi,4.4,0,0,0,mi%2?fmB:fmA);buildMacro(mi,[0,0])}
    beginLevel(10,3.7,30,-30,0,fmB);
    /* ---------- STATION: standard cell rows (skills) ---------- */
    (function(){
      var cx=30,cz=-30,cols=16,rows=8,tl=new T.InstancedMesh(new T.BoxGeometry(.95,.14,.95),M.tile,cols*rows),leds=ledMesh(cols*rows,stat),m=new T.Matrix4();
      plate(20.5,10.5,cx,cz,stat);label('STD CELLS',cx,5.5,cz,1.3);tl.receiveShadow=true;stat.add(tl);
      for(var a=0;a<cols;a++)for(var b=0;b<rows;b++){var px=cx+(a-(cols-1)/2)*1.2,pz=cz+(b-(rows-1)/2)*1.2;m.makeTranslation(px,.57,pz);tl.setMatrixAt(a*rows+b,m);m.makeScale(.4,1,.4);m.setPosition(px,.66,pz);leds.setMatrixAt(a*rows+b,m)}
      for(var r=0;r<=rows;r++)solid(19.6,.05,.1,cx,.53,cz+(r-rows/2)*1.2,M.gold,stat,false);
      var cc=new T.Color();
      ticks.push(function(t){for(var a=0;a<cols;a++)for(var b=0;b<rows;b++){var w=Math.max(0,Math.sin(t*1.7-a*.55+b*.3));cc.copy(dimC).lerp((a*7+b*3)%5<2?hotC:coolC,w*w);leds.setColorAt(a*rows+b,cc)}leds.instanceColor.needsUpdate=true})
    })();

    beginLevel(11,4.4,-30,-30,0,fmA);
    /* ---------- STATION: SRAM array with decoder and sense amps (credentials) ---------- */
    (function(){
      var cx=-30,cz=-30,cols=12,rows=8,tl=new T.InstancedMesh(new T.BoxGeometry(.95,.14,.95),M.tile,cols*rows),leds=ledMesh(cols*rows,stat),m=new T.Matrix4(),lit=new Float32Array(cols*rows),cc=new T.Color();
      plate(15.5,10.5,cx,cz,stat);label('SRAM ARRAY',cx,5.5,cz,1.3);tl.receiveShadow=true;stat.add(tl);
      for(var a=0;a<cols;a++)for(var b=0;b<rows;b++){var px=cx+(a-(cols-1)/2)*1.2,pz=cz+(b-(rows-1)/2)*1.2,i=a*rows+b;m.makeTranslation(px,.57,pz);tl.setMatrixAt(i,m);m.makeScale(.4,1,.4);m.setPosition(px,.66,pz);leds.setMatrixAt(i,m)}
      solid(.9,.2,9.8,cx-7.1,.6,cz,M.epoxy,stat);solid(14.4,.2,.9,cx,.6,cz+5,M.epoxy,stat);
      for(var d=0;d<rows;d++)solid(.45,.05,.45,cx-7.1,.72,cz+(d-(rows-1)/2)*1.2,M.gold,stat,false);
      var nx=0;
      ticks.push(function(t){if(t>nx){nx=t+.1;lit[Math.floor(Math.random()*cols*rows)]=1}
        for(var i=0;i<cols*rows;i++){lit[i]*=.95;cc.copy(dimC).lerp(coolC,lit[i]);leds.setColorAt(i,cc)}leds.instanceColor.needsUpdate=true})
    })();

    /* ---------- LEVEL 12: silicon crystal lattice (contact) ---------- */
    (function(){
      beginLevel(12,1.25,0,0,0);
      var a=6,at=[],base=[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]];
      for(var x=0;x<4;x++)for(var y=0;y<3;y++)for(var z=0;z<4;z++)base.forEach(function(b){at.push([(x+b[0])*a,(y+b[1])*a,(z+b[2])*a]);at.push([(x+b[0]+.25)*a,(y+b[1]+.25)*a,(z+b[2]+.25)*a])});
      var cx=(3.75*a)/2,cy=(2.75*a)/2,cz=(3.75*a)/2;at.forEach(function(q){q[0]-=cx;q[1]-=cy;q[2]-=cz});
      var sph=new T.InstancedMesh(new T.SphereGeometry(1.05,22,16),S({color:0xffffff,metalness:.35,roughness:.22,envMapIntensity:1}),at.length),m4=new T.Matrix4(),bl=a*Math.sqrt(3)/4,bonds=[];
      at.forEach(function(q,i){m4.makeTranslation(q[0],q[1],q[2]);sph.setMatrixAt(i,m4);sph.setColorAt(i,C(0x7fb4e8))});
      for(var i=0;i<at.length;i++)for(var j=i+1;j<at.length;j++){var dx=at[j][0]-at[i][0],dy=at[j][1]-at[i][1],dz=at[j][2]-at[i][2],dd=Math.sqrt(dx*dx+dy*dy+dz*dz);if(Math.abs(dd-bl)<.05)bonds.push([i,j,dd])}
      var bm=new T.InstancedMesh(new T.CylinderGeometry(.17,.17,1,8),M.gold,bonds.length),up=new T.Vector3(0,1,0),qt=new T.Quaternion(),dv=new T.Vector3(),sv=new T.Vector3(),pv=new T.Vector3();
      bonds.forEach(function(b,k){var A=at[b[0]],B=at[b[1]];dv.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize();qt.setFromUnitVectors(up,dv);pv.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2);sv.set(1,b[2],1);m4.compose(pv,qt,sv);bm.setMatrixAt(k,m4)});
      sph.castShadow=true;stat.add(sph,bm);var c1=C(0x5a8fc8),c2=C(0xf1d89c),cc=new T.Color();
      ticks.push(function(t){stat.rotation.y=t*.07;stat.rotation.x=.18;for(var i=0;i<at.length;i++){var w=Math.max(0,Math.sin(t*1.6-(at[i][0]+at[i][2])*.12));w=w*w*w;cc.copy(c1).lerp(c2,w);sph.setColorAt(i,cc)}sph.instanceColor.needsUpdate=true})
    })();

    /* ---------- finish: per-level materials so each level fades on its own ---------- */
    reticle(1,-26.5,.4,25);for(var rm=2;rm<=11;rm++)reticle(rm,0,3.6,0);
    var fadeSet={};fade.forEach(function(f){fadeSet[f[0].uuid]=1});
    var seen={};
    LV.forEach(function(Lv,m){if(!Lv||seen[Lv.g.uuid])return;seen[Lv.g.uuid]=1;var cache={},list=[];
      Lv.g.traverse(function(o){if(!o.material)return;var arr=Array.isArray(o.material),ms=arr?o.material:[o.material],out=ms.map(function(mt){
          if(fadeSet[mt.uuid]){if(!cache[mt.uuid]){cache[mt.uuid]=mt;list.push([mt,mt.opacity,true])}return mt}
          if(!cache[mt.uuid]){var cl=mt.clone();cl.transparent=true;cache[mt.uuid]=cl;list.push([cl,cl.opacity,false])}return cache[mt.uuid]});
        o.material=arr?out:out[0]});
      list.forEach(function(e){e[0].transparent=true});Lv.mats=list});
    LV[1].mats=LV[0].mats;

    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){redraws.forEach(function(f){f()})});

    /* ---------- camera + zoom rig ---------- */
    var DW=.3,state={seg:0,idx:0,near:0,dist:0,side:0,mag:1,fov:K[0].fov},tmpL=new T.Vector3(),W=1,H=1,PV=[null,[-26.5,0,25]];
    function resize(){W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
    addEventListener('resize',resize);resize();
    var t0=performance.now(),prev=t0,mx=0,my=0,D2R=Math.PI/180;
    function update(p,now,pointer){
      var t=Math.max(0,(now-t0)/1000),dt=Math.max(.001,Math.min(.05,(now-prev)/1000));prev=now;
      mx+=(pointer[0]-mx)*.05;my+=(pointer[1]-my)*.05;
      var seg=Math.max(0,Math.min(N,p*N)),i=Math.min(N-1,Math.floor(seg)),u=seg-i;
      var x=Math.max(0,Math.min(1,(u-DW)/(1-2*DW))),f=x*x*x*(x*(x*6-15)+10);   /* soft start, soft stop */
      curI=i;curF=f;var z=i+f,lnZ=LC[i]+f*Math.log(ZR[i]);
      var A=K[i].pose,B=K[i+1].pose,asp=W/H,zf=asp<1?Math.min(2.4,1.05/asp):1;
      var d=(A.d+(B.d-A.d)*f)*zf,el=(A.el+(B.el-A.el)*f)*D2R,az=(A.az+(B.az-A.az)*f)*D2R;
      var still=1-Math.min(1,Math.abs(seg-Math.round(seg))/.12),par=.05*(1-still);
      az+=mx*par;el-=my*par*.6;
      cam.position.set(d*Math.cos(el)*Math.sin(az),d*Math.sin(el),d*Math.cos(el)*Math.cos(az));
      cam.lookAt(0,0,0);
      var side=K[i].side+(K[i+1].side-K[i].side)*f;
      if(asp>=1){cam.setViewOffset(W,H,side*W*.2,0,W,H)}else{cam.setViewOffset(W,H,0,H*.2,W,H)}
      cam.updateProjectionMatrix();
      /* lid lifts off during the first descent */
      var k=sstep(Math.min(1,z)/.85);if(z>1)k=1;
      lidG.position.y=2.2+k*34;pkg.visible=k<.995;
      /* each level: scale = e^(zoom - base), pivot slides to its zoom target, crossfade at the hand-over */
      var seen2={};
      LV.forEach(function(Lv,m){
        if(!Lv||seen2[Lv.g.uuid])return;seen2[Lv.g.uuid]=1;
        var s=Math.exp(lnZ-LC[Lv.first]),al;
        if(z<Lv.first){al=(Lv.first>0&&ZR[Lv.first-1]>1&&z>=Lv.first-1)?sstep((z-(Lv.first-1)-.3)/.5):0}
        else if(z<=Lv.last)al=1;else if(i===Lv.last)al=1-sstep((f-.5)/.4);else al=0;
        if(Lv.first===0&&z<=1)al=1;
        var vis=al>.003&&s>.004&&s<60;Lv.g.visible=vis;if(!vis)return;
        var w=i===Lv.last?f:(i>Lv.last?1:0),pv=PV[Lv.last]||[0,0,0];
        Lv.g.scale.setScalar(s);Lv.g.position.set(-pv[0]*w*s,-pv[1]*w*s,-pv[2]*w*s);
        Lv.mats.forEach(function(e){e[0].opacity=e[1]*al*(e[2]?(1-k):1)});
        for(var q=Lv.first;q<=Lv.last;q++)if(TK[q])TK[q].forEach(function(fn){fn(t,dt)})
      });
      /* drifting dust sells the scale change */
      dust.forEach(function(dp,j){var e=((lnZ/Math.log(8))+j*.5)%1;dp.scale.setScalar(Math.pow(8,e));dp.material.opacity=.45*Math.sin(Math.PI*e)});
      renderer.render(scene,cam);
      var near=Math.round(seg);state.seg=seg;state.near=near;state.dist=Math.abs(seg-near);state.mag=Math.exp(lnZ);state.fov=K[near].fov;state.pos=cam.position;
      return state
    }
    return {update:update,cam:cam,state:state}
  }};
})();
