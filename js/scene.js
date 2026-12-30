/* V3 scene: one die, one camera path. Each resume section lives at a different place on the chip. */
(function(){
  var ICE=0x7fd8ff,GOLD=0xdcb56d,BG=0x05060a;
  /* ---------- keyframes: camera path through the die ---------- */
  var RING_C=[0,-8],ANG=[180,120,60,0,-60,-120],PP=[];
  ANG.forEach(function(a){var r=a*Math.PI/180;PP.push([17*Math.cos(r),RING_C[1]-17*Math.sin(r)])});
  var K=[
    {id:'hero',sec:'PACKAGE · OUTSIDE',look:[0,0,0],cam:[0,52,102],side:-.38},
    {id:'dive',sec:'ENTERING THE DIE',look:[0,0,-4],cam:[0,24,38],side:0},
    {id:'edu',sec:'I/O RING · BOND PADS',look:[-27,1.4,30],cam:[-9,10,43],side:1},
    {id:'exp',sec:'MULTILAYER PCB STACK',look:[30,3,28],cam:[15,13,41],side:-1}
  ];
  PP.forEach(function(p,i){
    var r=ANG[i]*Math.PI/180,ox=Math.cos(r),oz=-Math.sin(r);
    K.push({id:'p'+(i+1),sec:'MACRO 0'+(i+1)+' · '+['ARRAY MULTIPLIER','6T SRAM BITCELL','FSM KEYPAD CALC','SQRT DATAPATH','AUTONOMOUS MOWER','IOT CONTROLLER'][i],look:[p[0],.8,p[1]],cam:[p[0]+ox*19,11.5,p[1]+oz*19],side:i%2?-1:1})
  });
  K.push({id:'skills',sec:'STANDARD CELL ARRAY',look:[30,.6,-30],cam:[19,11,-15],side:1});
  K.push({id:'cred',sec:'MEMORY ARRAY',look:[-30,1,-30],cam:[-19,11,-15],side:-1});
  K.push({id:'contact',sec:'OUTPUT PADS · TOP VIEW',look:[0,0,0],cam:[0,66,18],side:0});
  var N=K.length-1;

  function sstep(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function rnd(a,b){return a+Math.random()*(b-a)}

  window.KF3={K:K,N:N,PP:PP,init:function(canvas){
    var T=THREE,renderer;
    try{renderer=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){return null}
    if(!renderer.getContext())return null;
    renderer.setClearColor(BG,1);
    var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    var scene=new T.Scene();scene.fog=new T.Fog(BG,70,230);
    var cam=new T.PerspectiveCamera(42,1,.5,400),ticks=[],fade=[];
    var root=new T.Group();scene.add(root);

    /* ---------- helpers ---------- */
    function mat(c,o){return new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false})}
    function lmat(c,o){return new T.LineBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false})}
    function box(w,h,d,x,y,z,c,o,eo,parent){
      var g=new T.Group(),geo=new T.BoxGeometry(w,h,d);
      g.add(new T.Mesh(geo,mat(c,o)));g.add(new T.LineSegments(new T.EdgesGeometry(geo),lmat(c,eo==null?.9:eo)));
      g.position.set(x,y,z);(parent||root).add(g);return g
    }
    function segs(arr,c,o,parent){
      var geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
      var l=new T.LineSegments(geo,lmat(c,o));(parent||root).add(l);return l
    }
    function label(txt,x,y,z,s,col){
      var c=document.createElement('canvas');c.width=512;c.height=96;var g=c.getContext('2d');
      g.font='500 34px "Geist Mono",ui-monospace,monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col||'#7fd8ff';g.fillText(txt,256,48);
      var sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));
      sp.scale.set(s*5.33,s,1);sp.position.set(x,y,z);root.add(sp);return sp
    }
    var dotTex=(function(){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(170,228,255,.7)');r.addColorStop(1,'rgba(127,216,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();

    /* ---------- package + die ---------- */
    var pkg=new T.Group();root.add(pkg);
    box(96,1.6,96,0,-1.7,0,0x0e1f30,.55,.8,pkg);
    box(84,2.2,84,0,3.3,0,0x10283c,.42,.9,pkg);                       /* lid */
    var fins=[];for(var f=-40;f<=40;f+=4)fins.push(f,4.5,-40,f,4.5,40);
    segs(fins,ICE,.28,pkg);
    var plate=document.createElement('canvas');plate.width=plate.height=256;var px=plate.getContext('2d');
    px.fillStyle='rgba(6,8,12,.92)';px.fillRect(40,40,176,176);px.strokeStyle='#dcb56d';px.lineWidth=5;px.strokeRect(40,40,176,176);
    px.fillStyle='#f1d89c';px.font='italic 108px "Instrument Serif",Georgia,serif';px.textAlign='center';px.textBaseline='middle';px.fillText('KF',128,138);
    var kf=new T.Mesh(new T.PlaneGeometry(26,26),new T.MeshBasicMaterial({map:new T.CanvasTexture(plate),transparent:true,depthWrite:false}));
    kf.rotation.x=-Math.PI/2;kf.position.y=4.6;pkg.add(kf);
    var pins=new T.InstancedMesh(new T.BoxGeometry(1.4,.5,1.4),new T.MeshBasicMaterial({color:GOLD,transparent:true,opacity:.9}),4*30),mm=new T.Matrix4(),n=0;
    for(var s=0;s<30;s++){var u=-43+s*(86/29);[[u,-44.6],[u,44.6],[-44.6,u],[44.6,u]].forEach(function(q){mm.setPosition(q[0],-.7,q[1]);pins.setMatrixAt(n++,mm)})}
    pkg.add(pins);
    pkg.traverse(function(o){if(o.material){fade.push([o.material,o.material.opacity])}});

    box(80,.4,80,0,-.3,0,0x0a1626,.8,.9,root);
    var gr=[];for(var gi=-40;gi<=40;gi+=2){gr.push(gi,0,-40,gi,0,40,-40,0,gi,40,0,gi)}
    segs(gr,ICE,.07,root);
    /* bond-pad ring around the die edge */
    var ring=new T.InstancedMesh(new T.BoxGeometry(1.5,.2,1.5),new T.MeshBasicMaterial({color:GOLD,transparent:true,opacity:.65}),4*20);n=0;
    for(var s2=0;s2<20;s2++){var v=-37+s2*(74/19);[[v,-38.4],[v,38.4],[-38.4,v],[38.4,v]].forEach(function(q){mm.setPosition(q[0],.05,q[1]);ring.setMatrixAt(n++,mm)})}
    root.add(ring);

    /* ---------- decorative floorplan blocks, merged ---------- */
    var zones=[[-27,30,13],[30,28,13],[30,-30,14],[-30,-30,13]];PP.forEach(function(p){zones.push([p[0],p[1],8])});
    var ev=[],ev2=[],blocks=0,guard=0;
    while(blocks<80&&guard++<600){
      var bw=rnd(2,6),bd=rnd(2,6),bh=rnd(.3,1.6),bx=rnd(-36,36),bz=rnd(-36,36),bad=false;
      zones.forEach(function(z){if(Math.hypot(bx-z[0],bz-z[1])<z[2])bad=true});if(bad)continue;
      var x0=bx-bw/2,x1=bx+bw/2,z0=bz-bd/2,z1=bz+bd/2,y1=bh;
      var C=[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],E=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      E.forEach(function(e){ev.push.apply(ev,C[e[0]]);ev.push.apply(ev,C[e[1]])});blocks++
    }
    segs(ev,ICE,.34,root);
    /* routing + electrons */
    var paths=[],route=[];
    for(var pi=0;pi<150;pi++){
      var cx=Math.round(rnd(-19,19))*2,cz=Math.round(rnd(-19,19))*2,pts=[[cx,cz]],hz=Math.random()<.5;
      for(var k=0;k<4;k++){var L=Math.round(rnd(2,9))*2*(Math.random()<.5?-1:1);if(hz)cx=Math.max(-38,Math.min(38,cx+L));else cz=Math.max(-38,Math.min(38,cz+L));pts.push([cx,cz]);hz=!hz}
      paths.push(pts);
      for(var q=1;q<pts.length;q++)route.push(pts[q-1][0],.06,pts[q-1][1],pts[q][0],.06,pts[q][1])
    }
    segs(route,GOLD,.26,root);
    var NE=220,epos=new Float32Array(NE*3),els=[];
    for(var e=0;e<NE;e++){var pp=paths[Math.floor(Math.random()*paths.length)],tot=0,sg=[];for(var j=1;j<pp.length;j++){var l=Math.abs(pp[j][0]-pp[j-1][0])+Math.abs(pp[j][1]-pp[j-1][1]);sg.push(l);tot+=l}els.push({p:pp,sg:sg,tot:tot||1,t:Math.random()*(tot||1),v:rnd(4,12)})}
    var eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(epos,3));
    var epts=new T.Points(eg,new T.PointsMaterial({size:1.5,map:dotTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffffff}));epts.frustumCulled=false;root.add(epts);
    ticks.push(function(t,dt){
      for(var i=0;i<NE;i++){var q=els[i];q.t=(q.t+q.v*dt)%q.tot;var d=q.t,k=0;while(k<q.sg.length-1&&d>q.sg[k]){d-=q.sg[k];k++}
        var a=q.p[k],b=q.p[k+1],f=q.sg[k]?d/q.sg[k]:0;epos[i*3]=a[0]+(b[0]-a[0])*f;epos[i*3+1]=.35;epos[i*3+2]=a[1]+(b[1]-a[1])*f}
      eg.attributes.position.needsUpdate=true
    });
    /* ambient dust */
    var dn=420,dp=new Float32Array(dn*3);for(var d=0;d<dn;d++){dp[d*3]=rnd(-90,90);dp[d*3+1]=rnd(1,40);dp[d*3+2]=rnd(-90,90)}
    var dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
    var dust=new T.Points(dg,new T.PointsMaterial({size:.5,map:dotTex,color:0x9fdcff,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));scene.add(dust);

    /* ---------- STATION: I/O ring (education) ---------- */
    (function(){
      var xs=[-36,-29.5,-23,-16.5],hs=[3.4,2.5,1.7,1,.6],pads=[];
      box(30,1,5,-26.5,.5,19,0x0f2740,.6,.8);
      xs.forEach(function(x,i){
        pads.push(box(5,hs[i],5,x,hs[i]/2,30,GOLD,i?.16:.3,.95));
        box(2.6,.15,2.6,x,hs[i]+.1,30,GOLD,.8,1);
        var cu=new T.CatmullRomCurve3([new T.Vector3(x,hs[i]+.1,30),new T.Vector3(x,hs[i]+4.5,26),new T.Vector3(x,1.6,20.5)]);
        var pts=cu.getPoints(24),arr=[];for(var k=1;k<pts.length;k++)arr.push(pts[k-1].x,pts[k-1].y,pts[k-1].z,pts[k].x,pts[k].y,pts[k].z);segs(arr,ICE,.85);
        var dot=new T.Sprite(new T.SpriteMaterial({map:dotTex,color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));dot.scale.set(1.8,1.8,1);root.add(dot);
        ticks.push(function(t){var u=((t*.5)+i*.25)%1,p=cu.getPoint(u);dot.position.copy(p)})
      });
      label('I/O RING',-26.5,8,30,1.5);
    })();

    /* ---------- STATION: multilayer PCB (experience) ---------- */
    (function(){
      var g=new T.Group();g.position.set(30,0,28);root.add(g);var layers=[];
      for(var i=0;i<4;i++){
        var L=new T.Group();L.position.y=.8+i*1.6;g.add(L);layers.push(L);
        box(15,.2,10,0,0,0,i%2?GOLD:ICE,.12,.85,L);
        var a=[];for(var k=0;k<26;k++){var hz=Math.random()<.5,x=rnd(-6.5,6.5),z=rnd(-4,4),len=rnd(2,6);if(hz)a.push(x,.12,z,Math.min(7,x+len),.12,z);else a.push(x,.12,z,x,.12,Math.min(4.5,z+len))}
        segs(a,i%2?GOLD:ICE,.85,L)
      }
      var va=[];for(var v=0;v<14;v++){var x=rnd(-6,6),z=rnd(-4,4);va.push(x,.8,z,x,5.6,z)}segs(va,0xffffff,.35,g);
      var topL=layers[3];for(var c=0;c<7;c++)box(rnd(1,2.4),rnd(.4,.9),rnd(1,2),rnd(-5.5,5.5),.5,rnd(-3,3),c%3?ICE:GOLD,.3,.95,topL);
      label('PCB STACK',30,9,28,1.5);
      ticks.push(function(t){layers.forEach(function(L,i){L.position.y=.8+i*(1.6+.35*Math.sin(t*.8))+0;});g.rotation.y=Math.sin(t*.3)*.18})
    })();

    /* ---------- STATIONS: six project macros ---------- */
    PP.forEach(function(p,i){
      var g=new T.Group();g.position.set(p[0],0,p[1]);root.add(g);
      box(10,.5,8,0,.25,0,i%2?GOLD:ICE,.14,.95,g);
      label('0'+(i+1)+' · '+['MULT','SRAM','FSM','SQRT','MOWER','IOT'][i],p[0],5,p[1],1.1,i%2?'#f1d89c':'#7fd8ff');
      var m=new T.Matrix4();
      if(i===0){ /* wavefront of pillars */
        var im=new T.InstancedMesh(new T.BoxGeometry(1.1,1,1.1),mat(GOLD,.7),16);g.add(im);
        ticks.push(function(t){for(var a=0;a<4;a++)for(var b=0;b<4;b++){var h=.5+1.6*Math.max(0,Math.sin(t*2.2-(a+b)*.8));m.makeScale(1,h,1);m.setPosition((a-1.5)*2,.5+h/2,(b-1.5)*1.7);im.setMatrixAt(a*4+b,m)}im.instanceMatrix.needsUpdate=true})
      }
      if(i===1){ /* memory cells flipping */
        var im2=new T.InstancedMesh(new T.BoxGeometry(.7,1,.7),mat(ICE,.7),32),st=[],cur=[];for(var c=0;c<32;c++){st.push(Math.random()<.5?1:0);cur.push(st[c])}g.add(im2);var nxt=0;
        ticks.push(function(t,dt){if(t>nxt){nxt=t+.25;var c=Math.floor(Math.random()*32);st[c]^=1}
          for(var c=0;c<32;c++){cur[c]+=(st[c]-cur[c])*Math.min(1,dt*8);var h=.35+1.4*cur[c];m.makeScale(1,h,1);m.setPosition((c%8-3.5)*1.1,.5+h/2,(Math.floor(c/8)-1.5)*1.5);im2.setMatrixAt(c,m)}im2.instanceMatrix.needsUpdate=true})
      }
      if(i===2){ /* state ring */
        var sp=[],ls=[];for(var a=0;a<6;a++){var an=a/6*Math.PI*2,x=Math.cos(an)*2.9,z=Math.sin(an)*2.9,s=new T.Mesh(new T.SphereGeometry(.6,14,14),mat(ICE,.7));s.position.set(x,1.5,z);g.add(s);sp.push(s);ls.push(x,1.5,z,Math.cos((a+1)/6*Math.PI*2)*2.9,1.5,Math.sin((a+1)/6*Math.PI*2)*2.9)}
        segs(ls,ICE,.8,g);
        ticks.push(function(t){var act=Math.floor(t*1.4)%6;sp.forEach(function(s,k){var on=k===act;s.material.color.setHex(on?GOLD:ICE);s.material.opacity=on?.95:.45;var sc=on?1.35:1;s.scale.setScalar(s.scale.x+(sc-s.scale.x)*.2)})})
      }
      if(i===3){ /* 4 switches + root gauge */
        var bars=[];for(var b=0;b<4;b++)bars.push(box(1.2,1,1.2,(b-1.5)*2-1.6,.5,0,ICE,.5,.9,g));
        var gauge=box(2,1,2,3.4,.5,0,GOLD,.5,.95,g);
        ticks.push(function(t){var nn=Math.floor(t*.7)%16,r=Math.floor(Math.sqrt(nn));bars.forEach(function(bb,k){var on=(nn>>(3-k))&1,h=on?2.4:.5;bb.scale.y+=(h-bb.scale.y)*.15;bb.position.y=.5+bb.scale.y/2;bb.children[0].material.color.setHex(on?GOLD:ICE);bb.children[0].material.opacity=on?.7:.3});
          var gh=.5+r*.9;gauge.scale.y+=(gh-gauge.scale.y)*.15;gauge.position.y=.5+gauge.scale.y/2})
      }
      if(i===4){ /* mower on lawn */
        box(8.5,.12,6.6,0,.6,0,0x3a7a3a,.3,.6,g);
        var rock=new T.Mesh(new T.CylinderGeometry(.8,.9,.6,10),mat(0x8b94a4,.8));rock.position.set(.4,.9,0);g.add(rock);
        var mw=box(1.2,.5,.9,0,1,0,GOLD,.85,1,g);
        ticks.push(function(t){var s=(t*.22)%1,lane=Math.min(3,Math.floor(s*4)),f=s*4-lane,x=(lane%2?1-f:f)*7-3.5,z=-2.3+lane*1.55;
          var dz=(Math.abs(x-.4)<1.8&&Math.abs(z)<1.2)?Math.sign(z||1)*1.3*(1-Math.abs(x-.4)/1.8):0;mw.position.set(x,1,z+dz)})
      }
      if(i===5){ /* wireless controller */
        box(2.2,.6,2.2,0,.8,0,GOLD,.5,1,g);var rs=[];
        for(var r=0;r<3;r++){var rm=new T.Mesh(new T.RingGeometry(1,1.08,48),new T.MeshBasicMaterial({color:ICE,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));rm.rotation.x=-Math.PI/2;rm.position.y=1.2;g.add(rm);rs.push(rm)}
        var bulb=new T.Mesh(new T.SphereGeometry(.5,12,12),mat(GOLD,.9));bulb.position.set(-3.4,1.2,2);g.add(bulb);
        ticks.push(function(t){rs.forEach(function(rm,k){var ph=(t*.55+k/3)%1;rm.scale.setScalar(1+ph*4.5);rm.material.opacity=.7*(1-ph)});bulb.material.opacity=Math.floor(t*.7)%2?.95:.15})
      }
    });

    /* ---------- STATION: standard cell array (skills) ---------- */
    (function(){
      var cx=30,cz=-30,cols=16,rows=8,im=new T.InstancedMesh(new T.BoxGeometry(.95,1,.95),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75}),cols*rows),m=new T.Matrix4(),c1=new T.Color(ICE),c2=new T.Color(GOLD),cc=new T.Color();
      im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cols*rows*3),3);root.add(im);
      box(20.5,.3,10.5,cx,.05,cz,ICE,.1,.8);label('STD CELLS',cx,5.5,cz,1.3);
      ticks.push(function(t){for(var a=0;a<cols;a++)for(var b=0;b<rows;b++){var w=Math.max(0,Math.sin(t*1.7-a*.55+b*.3)),h=.3+1.8*w;m.makeScale(1,h,1);m.setPosition(cx+(a-(cols-1)/2)*1.2,.2+h/2,cz+(b-(rows-1)/2)*1.2);im.setMatrixAt(a*rows+b,m);cc.copy(c1).lerp(c2,w);im.setColorAt(a*rows+b,cc)}
        im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true})
    })();

    /* ---------- STATION: memory array (credentials) ---------- */
    (function(){
      var cx=-30,cz=-30,cols=12,rows=8,im=new T.InstancedMesh(new T.BoxGeometry(.95,.15,.95),new T.MeshBasicMaterial({color:ICE,transparent:true,opacity:.6}),cols*rows),m=new T.Matrix4(),lit=new Float32Array(cols*rows);root.add(im);
      box(15.5,.3,10.5,cx,.05,cz,ICE,.1,.8);label('SRAM ARRAY',cx,5.5,cz,1.3);
      var cols4=[];[[2,2],[5,5],[8,2],[10,5]].forEach(function(q,k){cols4.push([q,box(1.1,1,1.1,cx+(q[0]-(cols-1)/2)*1.2,.5,cz+(q[1]-(rows-1)/2)*1.2,GOLD,.55,1)])});
      var nx=0;
      ticks.push(function(t,dt){if(t>nx){nx=t+.12;lit[Math.floor(Math.random()*cols*rows)]=1}
        for(var a=0;a<cols;a++)for(var b=0;b<rows;b++){var i=a*rows+b;lit[i]*=.94;var h=.15+lit[i]*.8;m.makeScale(1,h/.15,1);m.setPosition(cx+(a-(cols-1)/2)*1.2,.1+h/2,cz+(b-(rows-1)/2)*1.2);im.setMatrixAt(i,m)}
        im.instanceMatrix.needsUpdate=true;
        cols4.forEach(function(c,k){var h=2+1.6*Math.sin(t*1.1+k*1.4)*.5+1.2,bx=c[1];bx.scale.y=h;bx.position.y=h/2})})
    })();

    /* ---------- final: output pad ring ---------- */
    var portal=new T.Mesh(new T.RingGeometry(8,8.3,96),new T.MeshBasicMaterial({color:ICE,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));portal.rotation.x=-Math.PI/2;portal.position.y=.3;root.add(portal);
    var portal2=new T.Mesh(new T.RingGeometry(12,12.15,96),new T.MeshBasicMaterial({color:GOLD,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));portal2.rotation.x=-Math.PI/2;portal2.position.y=.3;root.add(portal2);
    ticks.push(function(t){var s=1+.04*Math.sin(t*2);portal.scale.setScalar(s);portal2.scale.setScalar(1/s)});

    /* ---------- camera rig ---------- */
    var cp=new T.CatmullRomCurve3(K.map(function(k){return new T.Vector3(k.cam[0],k.cam[1],k.cam[2])}),false,'catmullrom',.5);
    var lp=new T.CatmullRomCurve3(K.map(function(k){return new T.Vector3(k.look[0],k.look[1],k.look[2])}),false,'catmullrom',.5);
    var DW=.27,state={seg:0,idx:0,near:0,dist:0,side:0},lastSeg=0,tmpL=new T.Vector3(),tmpP=new T.Vector3(),W=1,H=1;
    function resize(){W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
    addEventListener('resize',resize);resize();
    var t0=performance.now(),prev=t0,mx=0,my=0;
    function update(p,now,pointer){
      var t=Math.max(0,(now-t0)/1000),dt=Math.max(.001,Math.min(.05,(now-prev)/1000));prev=now;
      mx+=(pointer[0]-mx)*.05;my+=(pointer[1]-my)*.05;
      var seg=Math.max(0,Math.min(N,p*N)),i=Math.min(N-1,Math.floor(seg)),u=seg-i;
      var f=sstep((u-DW)/(1-2*DW)),pos=(i+f)/N;
      cp.getPoint(pos,tmpP);lp.getPoint(pos,tmpL);
      var asp=W/H,zf=asp<1?Math.min(2.4,1.05/asp):1;
      if(zf>1)tmpP.sub(tmpL).multiplyScalar(zf).add(tmpL);
      var sway=reduce?0:1;
      cam.position.set(tmpP.x+mx*1.6+Math.sin(t*.35)*.5*sway,tmpP.y-my*1.1+Math.cos(t*.27)*.3*sway,tmpP.z);
      cam.lookAt(tmpL);
      var side=K[i].side+(K[i+1].side-K[i].side)*f,speed=Math.abs(seg-lastSeg)/Math.max(dt,.001);lastSeg=seg;
      var fov=42+Math.min(9,speed*5);cam.fov+=(fov-cam.fov)*.12;
      if(asp>=1){cam.setViewOffset(W,H,side*W*.2,0,W,H)}else{cam.setViewOffset(W,H,0,H*.2,W,H)}
      cam.updateProjectionMatrix();
      /* lid dissolves while we dive */
      var k=sstep((seg-.25)/.7);if(seg>1)k=1;
      fade.forEach(function(a){a[0].opacity=a[1]*(1-k)});pkg.visible=k<.995;
      ticks.forEach(function(fn){fn(t,dt)});
      portal.visible=portal2.visible=seg>N-1.6;
      dust.rotation.y=t*.01;
      renderer.render(scene,cam);
      var near=Math.round(seg);state.seg=seg;state.near=near;state.dist=Math.abs(seg-near);state.pos=cam.position;
      return state
    }
    return {update:update,cam:cam,state:state}
  }};
})();
