// Schematic drawings, deliberately separate from the unaltered Godot frames.
// Draw on a 320 x 133 logical sheet. Semantic captions remain live HTML.
function drawPrinciple(sheet, key, t) {
  const ctx=sheet.getContext('2d');
  const blue='#2848df', red='#da5023', ink='#1d2134', pale='#c6d1ff', muted='#9196ac', white='#ffffff', sand='#ffcb8a';
  const {sin,cos,PI}=Math, tw=2*PI, phase=t%3/3, wave=sin(t*2.3), fade=(1-cos(t*1.8))*.5;
  ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,320,133);
  ctx.lineJoin='round';ctx.lineCap='round';
  function line(x,y,u,v,color=ink,n=2,dash=[]){
    ctx.strokeStyle=color;ctx.lineWidth=n;ctx.setLineDash(dash);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.setLineDash([]);
  }
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function oval(x,y,w,h,color,n=0){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tw);
    if(n){ctx.lineWidth=n;ctx.strokeStyle=color;ctx.stroke()}
    else{ctx.fillStyle=color;ctx.fill()}
  }
  function point(x,y,r=3,c=blue){oval(x,y,r,r,c)}
  function poly(points,c){
    ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath();ctx.fillStyle=c;ctx.fill();
  }
  function arrow(x,y,dx,dy,c=red,width=2){
    const a=Math.atan2(dy,dx);
    line(x,y,x+dx,y+dy,c,width);
    for(const d of [-.52,.52])line(x+dx,y+dy,x+dx-6*cos(a+d),y+dy-6*sin(a+d),c,width);
  }
  function ring(x,y,r,c=blue){oval(x,y,r,r*.31,c,2)}
  function drop(x,y,c=blue,len=13){line(x,y-len,x-1,y,c,2.4)}
  function tree(x,y,k=1,c=pale){
    rect(x-3*k,y-66*k,6*k,66*k,ink);
    for(const [dx,dy,w,h] of [[-21,-57,22,19],[19,-58,25,20],[0,-75,29,23],[0,-53,32,17]])oval(x+dx*k,y+dy*k,w*k,h*k,c);
  }
  function crate(x,y,s=1,c=sand) {
    rect(x-17*s,y-38*s,34*s,31*s,c);
    for(const d of [-1,1]){
      line(x+9*s*d,y-7*s,x+9*s*d,y,ink,2.5);
      line(x+17*s*d,y-24*s,x+22*s*d,y-13*s,ink,2.5);
      rect(x+7*s*d-1.6,y-26*s,3.2,5,ink);
    }
    rect(x-3*s,y-38*s,6*s,8,white);
  }
  function grid(x,y,n,pitch){
    for(let k=0;k<=n;k++){
      line(x+k*pitch,y,x+k*pitch,y+n*pitch,muted,1);
      line(x,y+k*pitch,x+n*pitch,y+k*pitch,muted,1);
    }
  }
  function part(){
    line(160,14,160,118,'#b5b9c6',1,[2,5]);
    arrow(148,65,22,0,ink,1.7);
  }
  const ledge=(y=105)=>line(22,y,298,y,ink,2);
  switch(key) {
    case 'normal':{
      part();
      for(let side=0;side<2;side++){
        const x=80+160*side,y=83;
        oval(x,y,41,33,pale);
        for(let i=0;i<7;i++){
          const a=-2.95+i*.46;
          const b=side?a:a+.93*sin(i*27+.8)+.22*wave;
          const X=x+40*cos(a),Y=y+33*sin(a);
          line(X-8*sin(b),Y+8*cos(b),X+8*sin(b),Y-8*cos(b),ink,2.6);
          if(side)line(x,y,X,Y,muted,1,[2,3]);
          const len=22+3*wave;arrow(X,Y,len*cos(b),len*sin(b),side?red:blue);
        }
        point(x,y,3,ink);
      }break;
    }
    case 'branch':
    case 'leaves':{
      const leaf=key==='leaves',dx=(leaf?4:13)*sin(1.35*t);
      const x=126+dx,y=61;
      line(42,112,95,73,ink,6);line(95,73,x,y,blue,4);
      line(x,y,242+dx,51+dx*.4,blue,3);
      for(let i=0;i<4;i++){
        const X=x+27*i,Y=y-i*2+.1*i*dx, sign=i%2?1:-1;
        const tilt=sign*(.8+.28*sin(t*(leaf?4.8:1.6)-i*.64));
        ctx.save();ctx.translate(X,Y);ctx.rotate(tilt);oval(26,0,24,8,i===3?red:pale);line(0,0,43,0,ink,1.6);ctx.restore();
        point(X,Y,4,blue);
        if(i===3){
          ctx.beginPath();ctx.arc(X,Y,54,.45,1.2);ctx.strokeStyle=red;ctx.lineWidth=2;ctx.stroke();
          point(X+54*cos(tilt),Y+54*sin(tilt),3,red);
        }
      }
      point(42,112,5,blue);break;
    }
    case 'noise':
    case 'moss':{
      part();
      for(let j=0;j<2;j++){
        const x=80+j*160;
        if(key==='moss'){
          poly([[x-56,101],[x-40,61],[x-18,36],[x+30,32],[x+45,46],[x+58,101]],blue);
          if(j)poly([[x-40,61],[x-18,36],[x+30,32],[x+45,46],[x+30,47],[x+23,53+fade*12],[x+6,51],[x-2,71+fade*14],[x-13,57]],red);
        }else{
          tree(x,117,1,blue);
          if(j)for(let i=0;i<19;i++){
            const a=tw*i/19;
            point(x+42*cos(a),55+35*sin(a),2+(i%5)*fade,red);
          }
        }
      }break;
    }
    case 'rays':{
      const x=176+wave*32;
      poly([[x-10,12],[x+8,12],[x-26,109],[x-100,109]],sand);
      rect(24,14,x-36,10,ink);rect(x+6,14,287-x,10,ink);
      line(30,96,287,42,blue,2);
      for(let i=0;i<24;i++){
        const X=35+10.6*i,Y=96-54*(X-30)/257;
        const u=(Y-12)/97;
        const lit=X>x-10-90*u && X<x+8-34*u;
        point(X,Y,lit?4:2.7,lit?red:blue);
      }
      oval(27,96,10,7,white);point(27,96,4,blue);ledge(112);break;
    }
    case 'cloud':
    case 'shade':
    case 'edge':{
      ledge(110);
      const cloud=key==='cloud',edge=key==='edge',X=cloud?76+150*fade:134;
      point(35,20,10,'#ffba2f');
      for(let i=0;i<3;i++) arrow(51+21*i,13,31,25,blue,1.8);
      if(cloud){
        oval(X,47,48,14,blue);oval(X+3,37,23,17,blue);
        line(X-40,50,X+18,109,muted,1,[3,4]);
        line(X+38,50,X+100,109,muted,1,[3,4]);
        rect(X+18,102,82,7,red);
      }else{
        const d=24+56*fade;
        if(!edge)poly([[134,109],[194,109],[194+d,99],[134+d,99]],red);
        rect(134,32,60,77,edge?pale:blue);rect(173,32,21,77,ink);
        if(edge){line(134,32,134,107,red,3+2*fade);line(134,32,194,32,red,3+2*fade)}
        else line(194,32,194+d,99,muted,1,[3,4]);
      }break;
    }
    case 'soft':{
      part();
      for(let j=0;j<2;j++){
        const x=80+160*j;
        rect(x-48,20,96,90,white);
        const dx=x+13*wave;
        poly([[x-48,20],[dx+19,20],[dx-19,110],[x-48,110]],pale);
        for(let i=0;i<(j?6:1);i++){
          const a=i*tw/6;
          point(x+(j?cos(a)*22:0),65+(j?sin(a)*22:0),4.5,j?red:blue);
        }
      }break;
    }
    case 'foam':{
      rect(14,64,291,46,pale);
      poly([[61,80],[74,37],[102,23],[149,34],[161,63],[148,79]],ink);
      line(60,81,149,81,blue,3);line(149,81,163,65,blue,3);
      for(let i=0;i<19;i++){
        const u=(phase+i*.089)%1;
        point(68+220*u,86+6*sin(i+6*u),3.6-2*u,u>.41?red:blue);
      }
      arrow(188,45,63,0,ink);break;
    }
    case 'rise':{
      const y=66+wave*20,x=24+(y-23)*272/88;
      poly([[24,23],[296,111],[24,111]],ink);
      poly([[x,y],[296,y],[296,111]],pale);
      line(x,y,296,y,blue,3);line(24,23,296,111,muted);
      point(x,y,6,red);arrow(273,y,0,20,blue);
      line(103,49,226,89,red,2,[3,5]);break;
    }
    case 'mirror':
    case 'through':
    case 'refraction':{
      if(key==='mirror'){
        line(18,66,302,66,ink);
        tree(229,66,.51,blue);
        ctx.save();ctx.translate(0,132);ctx.scale(1,-1);tree(229,66,.51,pale);ctx.restore();
        const X=70+21*wave;
        for(const d of [1,-1]){
          point(X,66-d*44,6,d===1?blue:red);
          line(X,66-d*44,150,66,d===1?blue:red);
          line(150,66,229,66+d*39,d===1?blue:red,2,[4,4]);
        }
      }else{
        rect(16,49,288,65,pale);
        line(16,49,304,49,blue,2);
        if(key==='through'){
          poly([[16,64],[304,111],[304,114],[16,114]],ink);
          for(let k=0;k<7;k++){
            const x=36+40*k;
            line(x,46,x,66+k*6,k<3?blue:red,2);
            point(x,56+k*6,5-k*.55,ink);
          }
          point(47+220*phase,49,4,blue);
        }else{
          line(74,12,151,49,ink);
          line(151,49,256,100,blue,2,[4,4]);point(256,100,4,blue);
          const target=194+18*wave;
          line(151,49,target,100,red,3);point(target,100,4,red);
          line(125,49-4*wave,177,49+4*wave,ink,3);
        }
      }break;
    }
    case 'trails':{
      // A foreground slab conceals only the length behind it.
      for(let i=0;i<9;i++){
        const x=30+32*i,u=(1.27*t+i*.327)%1;
        if(u<.9)drop(x,16+100*u,red,18);
        else ring(x,107,(u-.9)*130,red);
      }
      rect(79,44,144,28,blue);
      rect(79,72,21,35,blue);
      rect(202,72,21,35,blue);
      ledge(109);break;
    }
    case 'raincover':{
      tree(205,114,.93,pale);
      rect(18,108,286,8,blue);
      line(113,18,113,108,blue,1.6,[2,5]);
      ring(113,108,21,blue);
      line(295,38,113,108,ink,1.7,[4,5]);
      point(295,38,5,ink);point(172,86,5,ink);
      const u=(t*1.4)%1;
      drop(52,18+88*u);
      if(u>.7)ring(52,108,35*(u-.7),blue);
      drop(205,11+15*u,red,6);
      if(u>.54)ring(205,24,27*(u-.54),red);
      break;
    }
    case 'rainpace':
    case 'exposure':{
      ledge();
      for(let j=0;j<2;j++){
        const x=80+j*160,c=j?red:blue;
        const u=(t*(j && key==='rainpace'?1.5:.75))%1;
        line(x,16,x,104,muted,1,[2,5]);
        if(key==='exposure'){
          for(let n=0;n<4;n++)drop(x,22+((n+u)%4)*22,c,j?20:6);
        }else{
          if(u<.84)drop(x,17+100*u,c);
          else ring(x,104,(u-.84)*180,c);
        }
      }break;
    }
    case 'impact':
    case 'rings':
    case 'wake':{
      const wake=key==='wake',u=(t*.76)%1;
      if(wake){
        for(let k=0;k<6;k++){
          const x=53+k*42,y=k%2?50:84,c=k%2?red:blue;
          const a=(phase+1-k/6)%1;
          oval(x,y,5,10,c);if(a<.48)ring(x,y,10+65*a,c);
        }
      }else{
        const splash=key==='impact';
        if(splash)ledge();else oval(160,86,125,33,pale);
        const y=splash?103:86;
        const a=(u-.38)/.62;
        if(a<0)drop(160,16+(y-16)*u/.38,blue);
        else if(splash){
          for(const d of [-1,1])point(160+a*d*(d>0?90:66),y-(d>0?194:143)*a*(1-a),5-2*a,red);
        }else{
          ring(160,y,95*a,red);if(a>.21)ring(160,y,(a-.21)*86,red);
        }
        point(160,y,4,blue);
      }break;
    }
    case 'print':{
      // One channel, exactly 56 output levels. The marker samples both bars.
      for(let i=0;i<280;i++){
        const x=i/279,q=Math.round(x*55)/55;
        rect(20+i,26,1,33,'rgb('+[28+208*x,32+197*x,56+176*x].join(',')+')');
        rect(20+i,73,1,33,'rgb('+[28+208*q,32+197*q,56+176*q].join(',')+')');
      }
      const x=20+279*fade;
      line(x,21,x,64,blue,3);line(x,68,x,111,red,3);
      point(x,19,4,blue);point(x,113,4,red);break;
    }
    case 'color':{
      for(let i=0;i<240;i++){
        const v=i/239,l=limit(v+wave*.09,0,1),q=Math.round(l*5)/5;
        const rgb=z=>'rgb('+[56+183*z,68+108*z,145-66*z].join(',')+')';
        rect(40+i,19,1,37,rgb(l));rect(40+i,73,1,37,rgb(q));
      }
      arrow(27,30,0,17,blue);
      arrow(27,83,0,17,red);
      for(let i=1;i<=5;i++){
        const x=40+239*((i-.5)/5-wave*.09);
        line(x,71,x,112,white,2);
      }
      break;
    }
    case 'bands':{
      const count=5;
      const steps=236/count;
      const y=i=>102-i*77;
      const chart=x=>Math.round(x*count)/count;
      line(42,109,278,109,ink,1.5);
      line(42,102,278,25,blue,2);
      for(let k=0;k<=count;k++){
        const x=42+k*steps,a=Math.max(x-steps/2,42),b=Math.min(x+steps/2,278);
        line(a,y(k/count),b,y(k/count),red,2.8);
        if(k<count)line(b,y(k/count),b,y((k+1)/count),red,2);
      }
      const x=42+236*fade;
      line(x,17,x,110,muted,1,[3,4]);
      point(x,y(fade),4,blue);point(x,y(chart(fade)),4,red);break;
    }
    case 'mist':{
      for(let i=0;i<4;i++){
        tree(56+i*71,116-i*8,1-i*.16,[blue,'#657dec','#a4b1e4','#bec6df'][i]);
      }
      arrow(122,27,90+38*fade,0,red);
      break;
    }
    case 'pan':{
      part();
      for(let j=0;j<2;j++){
        const x=35+j*160;
        grid(x,22,5,18);
        const offset=4*fade;
        rect(x+18*(j?offset:Math.round(offset)),22,18,90,j?red:blue);
      }break;
    }
    case 'projection':{
      part();
      for(let j=0;j<2;j++){
        const x=80+j*160,c=j?red:blue;
        const w=j?37:14;
        for(const d of [-1,1])line(x+d*w,17,x+37*d,113,c);
        for(const depth of [.12,.46,.83]){
          const u=(depth+t*.16)%1,half=w+(37-w)*u;
          rect(x-half*.7,19+u*89,half*1.4,7,c);
        }
      }break;
    }
    case 'pixels':
    case 'supersample':
    case 'msaa':
    case 'resolve':{
      part();
      for(let j=0;j<2;j++){
        const X=80+j*160;
        const n=key==='pixels'?(j?5:10):3, h=90/n;
        grid(X-45,22,n,h);
        for(let a=0;a<n;a++)for(let b=0;b<n;b++){
          const x=X-45+a*h,y=22+b*h;
          if(key==='pixels'){
            if((a-b)/n<-.12+.17*wave)rect(x+.5,y+.5,h-1,h-1,j?red:blue);
          }else if(key==='resolve'){
            const c=['#4458a9','#5973c4','#8297df','#ffffff'];
            if(a===1 && b===1)rect(x+1,y+1,h-2,h-2,j?'#ffc78a':'#8798ca');
            else rect(x+1,y+1,h-2,h-2,c[(a+3*b+Math.floor(phase*4))%4]);
          }else{
            const points=j?(key==='msaa'?[[.25,.25],[.75,.75]]:[[.25,.25],[.75,.75],[.25,.75],[.75,.25]]):[[.5,.5]];
            for(const [u,v] of points)point(x+u*h,y+v*h,2.7,j?red:blue);
          }
        }
        if(key==='msaa'||key==='supersample')line(X-48,30+wave*10,X+48,100+wave*10,ink,2.8);
      }break;
    }
    case 'spacing':{
      part();
      for(let j=0;j<2;j++){
        const x=80+j*160,delta=j?22:3;
        for(let k=0;k<3;k++){
          const y=72+(k-1)*delta;
          line(x-45,y,x+40+wave*(k-1)*10,y-17,j?red:blue,4);
        }
      }break;
    }
    case 'box':{
      part();
      const k=(t%2),fold=limit(Math.min(k,2-k)/.64,0,1);
      const ease=v=>v*v*(3-2*v);
      for(let j=0;j<2;j++){
        const x=80+j*160;
        rect(x-33,60,66,46,sand);rect(x-30,60,60,12,ink);
        const a=j?1.919862*ease(limit((fold-.46)/.54,0,1)):2.059489*ease(limit(fold/.58,0,1));
        for(const d of [-1,1]){
          const hinge=x+d*33;
          line(hinge,60,hinge-d*cos(a)*31,60-sin(a)*31,j?red:blue,5);
          point(hinge,60,3,ink);rect(x+d*12-2,83,4,7,ink);
        }
      }break;
    }
    case 'press':{
      ledge();
      for(let x=51;x<280;x+=13){
        const factor=Math.max(0,1-Math.abs(160-x)/57);
        line(x,105,x+Math.sign(x-160)*factor*fade*38,67+factor*fade*33,factor?red:blue,3);
      }
      crate(160,88+fade*16,1.6);break;
    }
    case 'locator':
    case 'cutaway':{
      part();
      for(let j=0;j<2;j++){
        const x=80+j*160;
        crate(x+17*wave,103,1.4);
        if(key==='locator'){
          rect(x-47,21,52,87,blue);
          if(j){
            ctx.save();ctx.beginPath();ctx.rect(x-47,21,52,87);ctx.clip();
            crate(x+17*wave,103,1.4,red);ctx.restore();
          }
        }else{
          tree(x,120,1.1,blue);
          if(j){point(x+17*wave,77,35,white);crate(x+17*wave,103,1.4,red)}
        }
      }break;
    }
    case 'clock':{
      for(let i=0;i<2;i++){
        const x=80+i*160,c=i?red:blue;
        oval(x,66,43,43,c,2);
        for(let a=0;a<12;a++)point(x+36*sin(a*tw/12),66-36*cos(a*tw/12),1.7,c);
        const angle=i?t*2.2:.82;
        line(x,66,x+31*sin(angle),66-31*cos(angle),c,3);
        point(x,66,4,c);
      }break;
    }
  }
}
