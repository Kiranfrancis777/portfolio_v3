/* Project animations: each one actually runs the thing the project is about. */
(function(){
  var NS='http://www.w3.org/2000/svg',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function S(tag,a,p){var e=document.createElementNS(NS,tag);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
  function T(p,x,y,s,c,an){var e=S('text',{x:x,y:y,class:c||'at'},p);if(an)e.setAttribute('text-anchor',an);e.textContent=s;return e}
  function box(p){var s=S('svg',{viewBox:'0 0 640 300',preserveAspectRatio:'xMidYMid meet'},p);return s}
  function mix(a,b,t){t=Math.max(0,Math.min(1,t));var r=[];for(var i=0;i<3;i++){var x=parseInt(a.substr(1+i*2,2),16),y=parseInt(b.substr(1+i*2,2),16);r.push(Math.round(x+(y-x)*t))}return'rgb('+r.join(',')+')'}
  var LOW='#2a3342',ICE='#7fd8ff',GOLD='#dcb56d';
  var items=[];
  function reg(el,fn){var it={el:el,fn:fn,vis:true,sp:el.closest('.sp')};items.push(it);if('IntersectionObserver'in window)new IntersectionObserver(function(e){it.vis=e[0].isIntersecting}).observe(el)}

  /* ---------- 1. 4-bit array multiplier: partial products ripple into the product ---------- */
  function mult(host){
    var svg=box(host),A=11,B=13,tc=null,lu=-99,cs=34,gp=6,x0=190,y0=70,aB=[],bB=[],cells=[],rB=[],cache={};
    T(svg,x0-30,42,'A','ai','end');T(svg,x0-62,y0-8,'B','ai','end');
    for(var c=0;c<4;c++){(function(c){
      var r=S('rect',{x:x0+c*(cs+gp),y:22,width:cs,height:28,rx:6,class:'bt'},svg);aB.push(r);r.addEventListener('click',function(){A^=1<<(3-c);tc=null;lu=performance.now()/1000});
      T(svg,x0+c*(cs+gp)+cs/2,17,'a'+(3-c),'at','middle')})(c)}
    for(var r=0;r<4;r++){(function(r){
      var b=S('rect',{x:x0-56,y:y0+r*(cs+gp),width:28,height:cs,rx:6,class:'bt'},svg);bB.push(b);b.addEventListener('click',function(){B^=1<<(3-r);tc=null;lu=performance.now()/1000});
      T(svg,x0-60,y0+r*(cs+gp)+cs/2+4,'b'+(3-r),'at','end');cells[r]=[];
      for(var c=0;c<4;c++)cells[r][c]=S('rect',{x:x0+c*(cs+gp),y:y0+r*(cs+gp),width:cs,height:cs,rx:6,class:'pp'},svg)})(r)}
    
    var rx0=100;T(svg,rx0-14,258,'P','ai','end');
    for(var k=0;k<8;k++){S('rect',{x:rx0+k*(cs+gp)-2+0,y:238,width:cs,height:28,rx:6,class:'rb'},svg);rB.push(svg.lastChild);T(svg,rx0+k*(cs+gp)+cs/2-2,284,'p'+(7-k),'at','middle')}
    var e1=T(svg,520,120,'','ab','middle'),e2=T(svg,520,168,'','ab i','middle'),e3=T(svg,520,200,'','at','middle');
    T(svg,520,62,'click the bits','at','middle');
    function setc(el,cls,key){if(cache[key]!==cls){el.setAttribute('class',cls);cache[key]=cls}}
    return function(dt,t){
      if(tc===null)tc=t;
      if(t-lu>7&&t-tc>3.6){A=1+Math.floor(Math.random()*15);B=1+Math.floor(Math.random()*15);tc=t}
      var el=t-tc,P=A*B;
      for(var c=0;c<4;c++)setc(aB[c],'bt'+((A>>(3-c))&1?' on':''),'a'+c);
      for(var r=0;r<4;r++){setc(bB[r],'bt'+((B>>(3-r))&1?' on':''),'b'+r);
        for(var c2=0;c2<4;c2++){var ai=3-c2,bj=3-r,on=((A>>ai)&1)&&((B>>bj)&1)&&el>(ai+bj)*.12+.1;setc(cells[r][c2],'pp'+(on?' on':''),'c'+r+c2)}}
      for(var k=0;k<8;k++){var bit=7-k;setc(rB[k],'rb'+(((P>>bit)&1)&&el>bit*.13+.35?' on':''),'r'+k)}
      e1.textContent=A+' × '+B;e2.textContent=el>1.7?'= '+P:'= …';e3.textContent=el>1.7?('0b'+('00000000'+P.toString(2)).slice(-8)):''
    }
  }

  /* ---------- 2. 6T SRAM: write, hold, read ---------- */
  function sram(host){
    var svg=box(host);
    function W(d,cls){return S('path',{d:d,class:'wire'},svg)}
    var wl=W('M70 34H580'),bl=W('M120 62V282'),blb=W('M520 62V282');
    T(svg,40,38,'WL','ag','middle');T(svg,120,54,'BL','ai','middle');T(svg,520,54,'BLB','ai','middle');
    var qa=W('M250 160V110H285'),qb2=W('M304 215H250V160'),nqa=W('M336 110H390V160'),nqb=W('M355 215H390V160');
    var g1=W('M192 34V148'),g2=W('M448 34V148'),a1=W('M120 160H170'),a2=W('M214 160H250'),a3=W('M426 160H390'),a4=W('M520 160H470');
    S('path',{d:'M285 92V128L325 110Z',class:'dev'},svg);S('circle',{cx:331,cy:110,r:5,class:'dev'},svg);
    S('path',{d:'M355 197V233L315 215Z',class:'dev'},svg);S('circle',{cx:309,cy:215,r:5,class:'dev'},svg);
    S('rect',{x:170,y:148,width:44,height:24,rx:5,class:'dev'},svg);T(svg,192,164,'M5','at','middle');
    S('rect',{x:426,y:148,width:44,height:24,rx:5,class:'dev'},svg);T(svg,448,164,'M6','at','middle');
    var qn=S('circle',{cx:250,cy:160,r:9,class:'dev'},svg),qbn=S('circle',{cx:390,cy:160,r:9,class:'dev'},svg);
    T(svg,236,150,'Q','ai','end');T(svg,404,150,'QB','ai','start');T(svg,320,150,'INV','at','middle');T(svg,330,254,'cross-coupled inverters','at','middle');
    var title=T(svg,330,284,'','ab g','middle');title.setAttribute('style','font-size:26px');
    var sense=T(svg,600,284,'','ai','end');
    var steps=[{n:'WRITE 1',d:2.4,wl:1,bl:1,blb:0,q:1,at:.6},{n:'HOLD',d:1.5,wl:0,bl:1,blb:1},{n:'READ',d:2.6,wl:1,rd:1,s:'sense → 1'},{n:'WRITE 0',d:2.4,wl:1,bl:0,blb:1,q:0,at:.6},{n:'HOLD',d:1.5,wl:0,bl:1,blb:1},{n:'READ',d:2.6,wl:1,rd:1,s:'sense → 0'}];
    var L={wl:0,bl:1,blb:1,q:0,qb:1},Q=0,si=0,st=null,qset=false;
    function paint(){
      wl.style.stroke=mix(LOW,GOLD,L.wl);[g1,g2].forEach(function(g){g.style.stroke=mix(LOW,GOLD,L.wl)});
      bl.style.stroke=mix(LOW,ICE,L.bl);blb.style.stroke=mix(LOW,ICE,L.blb);
      [a1].forEach(function(x){x.style.stroke=mix(LOW,ICE,L.bl)});a4.style.stroke=mix(LOW,ICE,L.blb);
      var open=L.wl>.5;a2.style.stroke=open?mix(LOW,ICE,L.q):LOW;a3.style.stroke=open?mix(LOW,ICE,L.qb):LOW;
      [qa,qb2].forEach(function(x){x.style.stroke=mix(LOW,ICE,L.q)});[nqa,nqb].forEach(function(x){x.style.stroke=mix(LOW,ICE,L.qb)});
      qn.style.fill=mix('#0d1118',ICE,L.q);qbn.style.fill=mix('#0d1118',ICE,L.qb)
    }
    return function(dt,t){
      if(st===null)st=t;var s=steps[si],el=t-st;
      if(el>s.d){si=(si+1)%steps.length;st=t;s=steps[si];el=0;qset=false}
      var k=Math.min(1,dt*5),kslow=Math.min(1,dt*1.1);
      L.wl+=(s.wl-L.wl)*k;
      if(s.rd){ /* read: both lines precharged high, the side storing 0 slowly discharges */
        var low=Q?'blb':'bl',hi=Q?'bl':'blb';L[hi]+=(1-L[hi])*k;L[low]+=(.28-L[low])*(el>.5?kslow:0);
        title.textContent='READ';sense.textContent=el>1.5?s.s:''
      }else{L.bl+=(s.bl-L.bl)*k;L.blb+=(s.blb-L.blb)*k;title.textContent=s.n;sense.textContent=''}
      if(s.q!==undefined&&!qset&&el>s.at){Q=s.q;qset=true}
      L.q+=(Q-L.q)*Math.min(1,dt*6);L.qb+=((1-Q)-L.qb)*Math.min(1,dt*6);paint()
    }
  }

  /* ---------- 3. FSM keypad calculator ---------- */
  function fsm(host){
    var svg=box(host),keys=[['7','8','9','×'],['4','5','6','−'],['1','2','3','+'],['C','0','=','÷']],kr={},x0=30,y0=40,ks=42,kg=8;
    keys.forEach(function(row,r){row.forEach(function(k,c){kr[k]=S('rect',{x:x0+c*(ks+kg),y:y0+r*(ks+kg),width:ks,height:ks,rx:9,class:'key'},svg);T(svg,x0+c*(ks+kg)+ks/2,y0+r*(ks+kg)+ks/2+5,k,'ag','middle')})});
    T(svg,x0,28,'Pmod KYPD 4×4','at');
    S('rect',{x:300,y:40,width:310,height:72,rx:10,fill:'#04070b',stroke:'#344052'},svg);T(svg,300,28,'OLED','at');
    var dp=T(svg,594,90,'0','ab i','end');
    var names=['IDLE','SCAN','DECODE','CALC','BIN→BCD','OLED CTRL'],pills={};
    names.forEach(function(n,i){var x=300+(i%3)*108,y=146+Math.floor(i/3)*54;pills[n]=S('rect',{x:x,y:y,width:98,height:36,rx:18,class:'st'},svg);T(svg,x+49,y+23,n,'at','middle')});
    T(svg,300,134,'finite state machines · req/ack handshakes','at');
    T(svg,300,268,'calculator controller','ag');
    var seq=[{k:'7',t:.8},{k:'×',t:2},{k:'6',t:3.2},{k:'=',t:4.4,calc:1}],CYC=9.6,cache={};
    function setc(el,c,key){if(cache[key]!==c){el.setAttribute('class',c);cache[key]=c}}
    return function(dt,t){
      var u=t%CYC,state='IDLE',kp='',txt='0';
      seq.forEach(function(s){
        var e=u-s.t;
        if(e>=0&&e<.5)kp=s.k;
        if(e>=0&&e<.35)state='SCAN';else if(e>=.35&&e<.7)state='DECODE';
        if(s.calc){if(e>=.7&&e<1.3)state='CALC';else if(e>=1.3&&e<1.9)state='BIN→BCD';else if(e>=1.9&&e<2.6)state='OLED CTRL'}
      });
      if(u>.8)txt='7';if(u>2)txt='7×';if(u>3.2)txt='7×6';if(u>6.3)txt='42';if(u>8.6)txt='0';
      if(u>8.4&&u<8.9)kp='C';
      for(var k in kr)setc(kr[k],'key'+(k===kp?' on':''),'k'+k);
      names.forEach(function(n){setc(pills[n],'st'+(n===state?' on':''),'s'+n)});
      dp.textContent=txt
    }
  }

  /* ---------- 4. Non-restoring square root on Basys 3 ---------- */
  function sqrt(host){
    var svg=box(host),N=7,tc=null,lu=-99,sw=[],knob=[],cache={},rows=[];
    T(svg,30,32,'Basys 3 · switches','at');
    for(var i=0;i<4;i++){(function(i){
      var x=30+i*52;var r=S('rect',{x:x,y:56,width:38,height:76,rx:19,class:'sw'},svg);sw.push(r);r.addEventListener('click',function(){N^=1<<(3-i);tc=null;lu=performance.now()/1000});
      knob.push(S('circle',{cx:x+19,cy:113,r:14,fill:'#ecebe6',style:'pointer-events:none;transition:cy .25s'},svg));
      T(svg,x+19,152,'SW'+(3-i),'at','middle')})(i)}
    var nl=T(svg,30,214,'','ab i','start');nl.setAttribute('style','font-size:34px');
    T(svg,30,252,'click a switch','at');
    var hx=250,cols=[250,322,392,470];
    ['step','bits','R','Q'].forEach(function(h,i){T(svg,cols[i],40,h,'ag')});
    for(var r=0;r<3;r++){rows[r]=[];for(var c=0;c<4;c++)rows[r][c]=T(svg,cols[c],86+r*46,'','ab','start');rows[r].forEach(function(x){x.setAttribute('style','font-size:22px')})}
    S('path',{d:'M244 50H470',class:'wire'},svg);
    var segs=[],def=[[0,0,40,8],[40,6,8,40],[40,52,8,40],[0,92,40,8],[-8,52,8,40],[-8,6,8,40],[0,46,40,8]],ox=520,oy=60;
    def.forEach(function(d,i){var horiz=d[2]>d[3];segs.push(S('rect',{x:ox+d[0],y:oy+d[1],width:d[2],height:d[3],rx:4,class:'seg'},svg))});
    var masks={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg'},ids='abcdefg';
    T(svg,ox+20,oy+130,'⌊√N⌋','ag','middle');var rem=T(svg,ox+20,oy+156,'','at','middle');
    function calc(n){
      var Q=0,R=0,out=[];
      for(var i=1;i>=0;i--){var b=(n>>(2*i))&3;
        if(R>=0)R=((R<<2)|b)-((Q<<2)|1);else R=((R<<2)|b)+((Q<<2)|3);
        Q=(Q<<1)|(R>=0?1:0);out.push(['i='+i,('0'+b.toString(2)).slice(-2),String(R),String(Q)])}
      var fin=R<0;if(fin)R+=(Q<<1)|1;
      out.push(fin?['fix','R<0','R='+R,'Q='+Q]:['done','R≥0','R='+R,'Q='+Q]);
      return {rows:out,q:Q,r:R}
    }
    function setc(el,c,key){if(cache[key]!==c){el.setAttribute('class',c);cache[key]=c}}
    return function(dt,t){
      if(tc===null)tc=t;
      if(t-lu>7&&t-tc>4.2){N=(N+1+Math.floor(Math.random()*5))%16;tc=t}
      var el=t-tc,res=calc(N);
      for(var i=0;i<4;i++){var on=(N>>(3-i))&1;setc(sw[i],'sw'+(on?' on':''),'w'+i);knob[i].setAttribute('cy',on?75:113)}
      nl.textContent='N = '+N;
      for(var r=0;r<3;r++){var vis=el>.3+r*.8;for(var c=0;c<4;c++)rows[r][c].textContent=vis?res.rows[r][c]:''}
      var done=el>3,m=masks[res.q];
      segs.forEach(function(s,i){setc(s,'seg'+(done&&m.indexOf(ids[i])>=0?' on':''),'g'+i)});
      rem.textContent=done?'remainder '+res.r:''
    }
  }

  /* ---------- 5. Autonomous lawn mower (canvas) ---------- */
  function mower(host){
    var cv=document.createElement('canvas');host.appendChild(cv);var ctx=cv.getContext('2d'),W=0,H=0,D=1,trail=document.createElement('canvas'),tx=trail.getContext('2d');
    var lanes=5,ob={fx:.52,fy:0},px,py,lane,dir,pl,bat=1,ping=0,done=0;
    function size(){var r=cv.getBoundingClientRect();D=Math.min(devicePixelRatio||1,2);W=Math.max(50,r.width);H=Math.max(50,r.height);cv.width=W*D;cv.height=H*D;trail.width=W*D;trail.height=H*D;tx.setTransform(D,0,0,D,0,0);OR=Math.max(10,Math.min(W,H)*.045);reset()}
    function laneY(k){return H*.3+k*(H*.62/(lanes-1))}
    function reset(){ppx=null;ppy=null;lane=0;dir=1;px=W*.08;py=laneY(0);pl=px;tx.clearRect(0,0,W,H);ob.y=laneY(2);ob.x=W*ob.fx;done=0}
    var OR=12;
    function det(x,ly){ /* vertical detour around the rock when this lane is blocked */
      var R=Math.min(W,H)*.06,d=Math.abs(ly-ob.y);if(d>R*1.7)return 0;var dx=(x-ob.x)/(R*2.2),sgn=ly<=ob.y?-1:1;return sgn*Math.exp(-dx*dx)*(R*1.9-d)*(R*1.9>d?1:0)
    }
    var prevX,prevY,hd=0,ppx=null,ppy=null;
    return function(dt,t){
      if(W===0||Math.abs(cv.getBoundingClientRect().width-W)>2)size();
      var sp=W*.22;pl=px;var ly=laneY(lane);
      if(done){done+=dt;if(done>2.2){reset()}}
      else{
        px+=dir*sp*dt;
        if((dir>0&&px>W*.92)||(dir<0&&px<W*.08)){px=Math.max(W*.08,Math.min(W*.92,px));lane++;dir=-dir;if(lane>=lanes){done=.01;lane=lanes-1}}
      }
      ly=laneY(lane);var ny=ly+det(px,ly);
      var vx=px-(prevX==null?px:prevX),vy=ny-(prevY==null?ny:prevY);if(Math.abs(vx)+Math.abs(vy)>.05)hd=Math.atan2(vy,vx);
      prevX=px;prevY=ny;py=ny;
      var dist=Math.hypot(ob.x-px,ob.y-py);ping=(dist<W*.17&&Math.abs(py-ob.y)<H*.16&&!done)?1:0;
      bat=Math.max(.15,bat-dt*.012);if(done)bat=Math.min(1,bat+dt*.3);
      /* trail */
      tx.strokeStyle='rgba(124,170,92,.55)';tx.lineWidth=H*.1;tx.lineCap='round';tx.beginPath();tx.moveTo(ppx==null?px:ppx,ppy==null?py:ppy);tx.lineTo(px,py);tx.stroke();ppx=px;ppy=py;
      ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);
      for(var k=0;k<14;k++){ctx.fillStyle=k%2?'rgba(40,64,40,.32)':'rgba(30,50,34,.32)';ctx.fillRect(0,k*H/14,W,H/14)}
      ctx.drawImage(trail,0,0,trail.width,trail.height,0,0,W,H);
      ctx.strokeStyle='rgba(127,216,255,.25)';ctx.strokeRect(2,2,W-4,H-4);
      /* rock */
      ctx.fillStyle='#2b313b';ctx.strokeStyle=ping?'#ff9f8a':'#566274';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ob.x,ob.y,OR,0,7);ctx.fill();ctx.stroke();
      /* sensor cone + pings */
      ctx.save();ctx.translate(px,py);ctx.rotate(hd);
      var g=ctx.createLinearGradient(0,0,W*.2,0);g.addColorStop(0,'rgba(127,216,255,.28)');g.addColorStop(1,'rgba(127,216,255,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(W*.2,-W*.06);ctx.lineTo(W*.2,W*.06);ctx.fill();
      var ph=(t*1.6)%1;ctx.strokeStyle='rgba(127,216,255,'+(.6*(1-ph))+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(10,0,6+ph*W*.12,-.7,.7);ctx.stroke();
      var mw=Math.max(16,H*.085),mh=mw*.66;ctx.fillStyle='#f1d89c';ctx.strokeStyle='#dcb56d';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(-mw/2,-mh/2,mw,mh,4):ctx.rect(-mw/2,-mh/2,mw,mh);ctx.fill();ctx.stroke();
      ctx.fillStyle='#7fd8ff';ctx.fillRect(mw/2-4,-mh/2+2,3,mh-4);ctx.restore();
      /* HUD */
      var fs=Math.max(10,Math.min(13,W*.026));ctx.font='500 '+fs+'px "Geist Mono",monospace';ctx.textBaseline='top';
      ctx.fillStyle='#8b94a4';ctx.fillText('ultrasonic · IR · camera',10,8);
      ctx.fillStyle=ping?'#ffb4a4':'#7fd8ff';ctx.fillText(ping?'OBSTACLE → AVOID':'PATH CLEAR',10,8+fs*1.6);
      var bw=Math.min(90,W*.18);ctx.strokeStyle='#566274';ctx.strokeRect(W-bw-12,10,bw,12);ctx.fillStyle=bat>.35?'#dcb56d':'#ff9f8a';ctx.fillRect(W-bw-10,12,(bw-4)*bat,8);
      ctx.fillStyle='#8b94a4';ctx.textAlign='right';ctx.fillText('solar ☀ battery',W-12,28);ctx.textAlign='left'
    }
  }

  /* ---------- 6. Home automation IoT: command out, acknowledgement back ---------- */
  function iot(host){
    var svg=box(host),devs=[{n:'LIGHT',y:112,on:false,pend:false},{n:'FAN',y:196,on:false,pend:false}],jobs=[],job=null,lastUser=-99,lastAuto=0,cache={};
    S('rect',{x:24,y:26,width:128,height:248,rx:20,class:'dev'},svg);T(svg,88,58,'BLYNK','ag','middle');
    devs.forEach(function(d,i){
      T(svg,44,d.y-14,d.n,'at');
      d.track=S('rect',{x:44,y:d.y-4,width:52,height:26,rx:13,class:'sw'},svg);d.knob=S('circle',{cx:57,cy:d.y+9,r:10,fill:'#ecebe6',style:'pointer-events:none'},svg);d.st=T(svg,44,d.y+44,'','at');
      d.track.addEventListener('click',function(){queue(i);lastUser=performance.now()/1000})
    });
    var cmd=S('path',{d:'M152 136H320',class:'wire'},svg),fb=S('path',{d:'M320 168H152',class:'wire'},svg);
    T(svg,236,124,'command','ag','middle');T(svg,236,184,'acknowledge','ai','middle');
    var cl=S('g',{},svg);S('ellipse',{cx:236,cy:152,rx:34,ry:22,fill:'#080a10',stroke:'#4a586c','stroke-width':1.6},cl);T(cl,236,156,'cloud','at','middle');
    S('rect',{x:320,y:112,width:112,height:84,rx:10,class:'dev'},svg);T(svg,376,148,'ESP8266','ag','middle');T(svg,376,168,'Wi-Fi node','at','middle');
    for(var p=0;p<5;p++){S('path',{d:'M'+(336+p*18)+' 112v-10M'+(336+p*18)+' 196v10',class:'wire',style:'stroke:#4a586c'},svg)}
    var w1=S('path',{d:'M432 140H480V92H534',class:'wire'},svg),w2=S('path',{d:'M432 168H480V212H534',class:'wire'},svg);
    var halo=S('circle',{cx:560,cy:92,r:44,fill:'#f8e2ae',opacity:0},svg),bulb=S('circle',{cx:560,cy:88,r:20,class:'dev'},svg);S('path',{d:'M550 112h20M552 118h16',class:'wire',style:'stroke:#566274'},svg);
    var fan=S('g',{},svg),fb2=S('g',{class:''},fan);S('circle',{cx:560,cy:212,r:34,fill:'none',stroke:'#4a586c','stroke-width':1.6},fan);
    for(var b=0;b<3;b++)S('path',{d:'M560 212 q-8 -22 0 -30 q8 8 0 30',fill:'#8b94a4',transform:'rotate('+b*120+' 560 212)'},fb2);
    S('circle',{cx:560,cy:212,r:4,fill:'#ecebe6'},fan);
    T(svg,560,262,'appliances','at','middle');
    var pk=[S('circle',{r:6,fill:GOLD,opacity:0},svg),S('circle',{r:6,fill:ICE,opacity:0},svg),S('circle',{r:6,fill:GOLD,opacity:0},svg)];
    function queue(i){if(devs[i].pend||jobs.some(function(j){return j.i===i}))return;devs[i].pend=true;jobs.push({i:i,to:!devs[i].on,e:0})}
    function lerp(a,b,t){return a+(b-a)*t}
    function setc(el,c,key){if(cache[key]!==c){el.setAttribute('class',c);cache[key]=c}}
    return function(dt,t){
      if(t-lu_()>7&&t-lastAuto>3.2&&!job&&!jobs.length){lastAuto=t;queue(Math.random()<.5?0:1)}
      function lu_(){return lastUser}
      if(!job&&jobs.length)job=jobs.shift();
      pk.forEach(function(p){p.setAttribute('opacity',0)});
      if(job){
        job.e+=dt;var d=devs[job.i],e=job.e;
        if(e<1.1){var f=e/1.1;pk[0].setAttribute('cx',lerp(152,320,f));pk[0].setAttribute('cy',136);pk[0].setAttribute('opacity',1)}
        else if(e<1.8){var f2=(e-1.1)/.7,y=job.i?[168,212]:[140,92];/* relay pulse */
          var pts=job.i?[[432,168],[480,168],[480,212],[534,212]]:[[432,140],[480,140],[480,92],[534,92]],seg=f2*3,k=Math.min(2,Math.floor(seg)),ff=seg-k;
          pk[2].setAttribute('cx',lerp(pts[k][0],pts[k+1][0],ff));pk[2].setAttribute('cy',lerp(pts[k][1],pts[k+1][1],ff));pk[2].setAttribute('opacity',1);
          if(f2>.95)d.on=job.to}
        else if(e<2.9){var f3=(e-1.8)/1.1;pk[1].setAttribute('cx',lerp(320,152,f3));pk[1].setAttribute('cy',168);pk[1].setAttribute('opacity',1)}
        else{d.pend=false;job=null}
      }
      devs.forEach(function(d,i){
        var shown=d.pend?(job&&job.i===i&&job.e>1.8?d.on:(jobs.concat(job?[job]:[]).filter(function(j){return j.i===i})[0]||{to:d.on}).to):d.on;
        d.knob.setAttribute('cx',shown?83:57);setc(d.track,'sw'+(shown?' on':''),'t'+i);
        d.track.style.stroke=d.pend?GOLD:'';d.st.textContent=d.pend?'sending…':(shown?'ON ✓':'OFF ✓')
      });
      halo.setAttribute('opacity',devs[0].on?.28:0);bulb.style.fill=devs[0].on?'#f8e2ae':'#0d1118';bulb.style.stroke=devs[0].on?'#f1d89c':'';
      fan.setAttribute('class',devs[1].on?'spin':'')
    }
  }

  var map={mult:mult,sram:sram,fsm:fsm,sqrt:sqrt,mower:mower,iot:iot};
  [].slice.call(document.querySelectorAll('.av')).forEach(function(h){var f=map[h.getAttribute('data-a')];if(!f)return;var fn=f(h);reg(h,fn);if(reduce){try{fn(.016,4)}catch(e){}}});
  if(!reduce){var last=performance.now();(function loop(now){requestAnimationFrame(loop);var dt=Math.min(.05,(now-last)/1000);last=now;var flow=!document.documentElement.classList.contains('js3d');for(var i=0;i<items.length;i++){var it=items[i];if(it.vis&&(flow||!it.sp||it.sp.classList.contains('on')))it.fn(dt,now/1000)}})(last)}
})();
