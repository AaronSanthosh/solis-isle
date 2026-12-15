'use strict';
((S) => {
  // Brush primitives work in logical units. Cache the painted layers separately
  // so moving parts can share their backing canvases across the island.
  const cache = new Map(), tau = Math.PI * 2;
  let c, seed;
  const rand = (n=1) => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*n;
  const pick = a => a[Math.floor(rand(a.length))];
  const loop = (n,f) => {for(let i=0;i<n;i++) f(i);};
  const ink='#503e38', brass='#bc7838', light='#ffe69b', cream='#fff5cf';
  const flowers=['#fffbe0','#ffc147','#eb7690','#ff8d53','#ebcbe1'];
  const leaves=['#365e44','#51864b','#7eaa4b','#bed253','#f9e285'];
  function use(ctx,fn) { const prior=c; c=ctx; c.lineJoin=c.lineCap='round'; fn(); c=prior; }
  function at(x,y,fn,r=0,s=1,t=s) {
    c.save(); c.translate(x,y); c.rotate(r); c.scale(s,t); fn(); c.restore();
  }
  function gradient(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k)); return g;
  }
  function paint(f,s,w,path) {
    if(f){ c.fillStyle=f; path?c.fill(path):c.fill(); }
    if(s){ c.lineWidth=w; c.strokeStyle=s; path?c.stroke(path):c.stroke(); }
  }
  function el(x,y,a,b,f,s,w=1,r=0) {
    c.beginPath(); c.ellipse(x,y,a,b,r,0,tau); paint(f,s,w);
  }
  function p(pts,f,s,w=1) {
    if(typeof pts==='string') return paint(f,s,w,new Path2D(pts));
    c.beginPath(); c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]); paint(f,s,w);
  }
  const l=(pts,s,w=1)=>p(pts,null,s,w);
  function layer(key,seed0,box,draw,res=1.55) {
    if(cache.has(key)) return cache.get(key);
    const [x,y,w,h]=box, a=document.createElement('canvas'), prior=seed;
    a.width=Math.ceil(w*res); a.height=Math.ceil(h*res);
    seed=seed0;
    use(a.getContext('2d'),()=>{ c.scale(res,res); c.translate(-x,-y); draw(); });
    seed=prior;
    const stamp=()=>c.drawImage(a,x,y,w,h);
    cache.set(key,stamp); return stamp;
  }
  function beam(pts,size=5) {
    l(pts,ink,size+2); l(pts,'#a46039',size);
    at(-.6,-size*.28,()=>l(pts,'#e9aa61',size*.34));
  }
  function rock(x,y,a,b) {
    at(x,y,()=>{
      p([-1,0,-.7,-.78,.19,-1,.85,-.65,1,.2,.34,.59,-.51,.51],'#625e58','#464946',.087);
      p([-1,0,-.7,-.78,.19,-1,.85,-.65,.38,-.17,-.4,-.09,-.51,.51],'#a7997b');
      p([-.9,-.39,-.7,-.78,.19,-1,.59,-.79,-.4,-.38],'#e1ce9e');
    },rand(.3)-.15,a,b);
  }
  function bush(x,y,a,b,colors=leaves,n=48) {
    el(x,y,a*.88,b*.85,colors[0]);
    loop(n,i=>{
      const v=i/n, u=(rand(2)-1)*Math.sqrt(1-(v*2-1)**2);
      const k=Math.min(4,Math.max(0,Math.floor(v*3.85-u*.62+rand(.95))));
      el(x+u*a,y+b*(.84-v*1.82),a*(.055+rand(.14)),b*(.06+rand(.15)),colors[k],null,1,u+rand(1.7));
    });
  }
  function flower(x,y,r,k) {
    el(x+.3,y+.9,r*1.1,r*.86,'#783f3959');
    loop(5,i=>el(x+Math.sin(i*1.26)*r*.57,y+Math.cos(i*1.26)*r*.46,r*.52,r*.44,k));
    el(x,y,r*.38,r*.31,'#ef962e'); el(x-.4,y-.6,r*.23,r*.2,light);
  }
  function bed(x,y,a,b,n=8,col=flowers) {
    bush(x,y,a,b);
    loop(n,()=>flower(x+rand(a*1.7)-a*.85,y-rand(b*1.1),1.3+rand(2.2),pick(col)));
  }
  function vine(x,y,len,color='#478352') {
    let u=x,v=y;
    while(v<y+len) {
      let dx=rand(4)-2;
      l([u,v,u+dx,v+5],color,1.5);
      u+=dx; v+=5;
      el(u-2,v,3.6,1.7,color,null,1,-.8);
      el(u+2,v-1,3.2,1.7,pick(['#85ae45','#b5c644','#609542']),null,1,.75);
    }
  }
  function lantern(x,y,h,r=5) {
    l([x,y,x,y+h],ink,1.5);
    at(x,y+h,()=>{
      el(0,0,5.2,7.6,gradient(0,-7,0,8,'#ff862d','#fffa9a','#fa702a'),ink,1);
      el(-1,-1,2.6,4.9,cream);
      for(let j of [-7,7]) l([-3,j,3,j],brass,2.4);
      l([0,9,0,14],'#d34c33',2);
    },0,r/5);
  }
  function rail(n,dx=11) {
    for(let y of [-4,-12]) beam([0,y,n*dx,y],2.6);
    loop(n+1,i=>beam([i*dx,-16,i*dx,1],3));
  }
  function fence() { c.transform(1,.5,0,1,0,0); rail(4); }
  function ground() {
    const diamond=[-62,0,0,-31,62,0,0,31];
    p(diamond,'#92bc55'); c.clip();
    loop(48,()=>{
      const u=rand(126)-63,v=rand(60)-30;
      el(u,v,rand(20),rand(9),pick(['#d8d85440','#51954b40','#f1d35b4d','#bbdb5566']));
    });
    loop(150,()=>{
      let u=rand(115)-58,v=rand(59)-29;
      const k=pick(['#609f39','#fff691','#cfe455','#82b63f','#719e3c']);
      el(u,v,.6+rand(1.3),.43+rand(.45),k,null,1,rand(1.4)-.7);
    });
    loop(12,()=>{
      let u=rand(79)-40,v=rand(32)-15;
      loop(6,()=>el(u+rand(7)-4,v+rand(3),.8,rand(2.7)+1,pick(leaves.slice(1)),null,1,rand(1.7)-.85));
      if(rand()<.37) loop(3,()=>flower(u+rand(10)-5,v-rand(5),1+rand(.9),pick(flowers)));
    });
  }
  function cliff(d,out,left) {
    const pts=[-1,0,61,30,61,30+d,-1,d];
    p(pts,left?'#99765b':'#63585a');
    const sides=left?['#604e48','#83624f','#916b50','#b1875d','#c79865']:
      ['#363d51','#4a4851','#615358','#826257','#80634d'];
    let x=-2;
    while(x<59) {
      const w=10+rand(19), xx=Math.min(x+w,61), y=x/2;
      let bottom=d+(out?rand(26)-7:0), mid=(x+xx)/2;
      p([x,y,xx,xx/2,xx,d*.85+xx/2,xx-2,bottom+mid/2-3,x+3,bottom+mid/2,x,d*.89+y],pick(sides.slice(1,4)));
      p([x,y,mid,mid/2,xx-3,d*.48+mid/2,mid+3,bottom+mid/2-3,x+3,bottom+mid/2,x,d*.89+y],pick(sides.slice(0,3)));
      p([x,y,x+4,y+4,mid,bottom+mid/2,x,d*.84+y],left?sides[3]:sides[0]);
      loop(Math.floor(d/11),()=>{
        let b=y+rand(d*.8);
        p([x,b,x+rand(w),b+rand(7),x+2,b+rand(14)],pick(['#422e373d','#ffdd9c33']));
      });
      x=xx;
    }
    p([-1,1,60,30,60,30+d,-1,d],gradient(0,0,-d*.4,d,'#40292492','#6b505200','#332d4f77'));
    l([0,1,60,31],'#583e37',18);
    loop(18,i=>{
      let u=i*3.5;
      if(rand()<.17) vine(u,u/2+4,Math.min(12+rand(85),d*.69));
      bush(u,u/2,6,5+rand(6),leaves,13);
    });
  }
  function bank(tile) {
    const {x,y,h}=tile;
    for(let dir of [-1,1]) {
      let other=S.world.at(x+(dir>0),y+(dir<0));
      if(other && other.h>=h) continue;
      const depth=other?28*(h-other.h):Math.max(50,193+h*28-16*Math.abs(x-y));
      const id=(x*23+y*49+423)%7;
      const paintCliff=layer('cliff'+[depth,dir,id,!!other],id+depth,[-12,-13,86,depth+97],()=>cliff(depth,!other,dir<0),1.18);
      at(60*dir,0,()=>{
        if(!other) {
          // Slope the rock inward while keeping the lip fixed to the grass.
          const slope=.27*dir*Math.sign(x-y+dir*.5);
          c.transform(1-slope*.5,0,slope,1,0,0);
        }
        paintCliff();
      },0,-dir,1);
    }
  }
  function tendrils(tile,t,id) {
    if(tile.kind==='falls')return;
    for(let dir of [-1,1]){
      if(S.world.at(tile.x+(dir>0),tile.y+(dir<0)))continue;
      const x=14+id%8*4;
      at(dir*(60-x),x/2+3,()=>{
        c.transform(1,0,.079*Math.sin(t*1.5+id),1,0,0);
        layer('trailing'+id,id*89,[-23,-8,55,107],()=>{
          vine(0,0,36+(id%6)*9);
          vine(6,1,19+rand(45),'#427345');
          bed(3,0,8,5,2);
        })();
      });
    }
  }
  const channel=tile=>!!(tile.inlet||tile.outlet);
  function directions(tile) {
    return channel(tile)?[tile.inlet,tile.outlet].filter(Boolean):[[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>{
      const a=S.world.at(tile.x+i,tile.y+j);
      return a&&(a.kind==='path'||a.kind==='bridge'||a.building||a.kind==='dock');
    });
  }
  function pathTile(tile) {
    const water=channel(tile);
    const route=directions(tile).map(([i,j])=>[(i-j)*30,(i+j)*30]);
    p([-61,0,0,-30.5,61,0,0,30.5],'#0000'); c.clip();
    at(0,0,()=>{
      const bands=water?[[56,'#789c4a'],[47,'#766b48'],[43,'#a3dfb9'],[37,'#53ccc5'],[27,'#28a5ab']]:
        [[51,'#9eac4f'],[44,'#bf985e'],[40,'#deb76f']];
      for (let [w,k] of bands) {
        el(0,0,w/2,w/2,k);
        for(let [a,b] of route) l([0,0,2*a,2*b],k,w);
      }
      if(!water) {
        for(let [a,b] of [[0,0],...route]) {
          const N=a?3:1;
          loop(N,i=>at((i+.51)*a/N,(i+.51)*b/N,()=>{
            for(let u of [-8,8]){
              const r=7+rand(2);
              el(u,0,r,6,'#ad804f'); el(u,-1.5,r,5.8,pick(['#e9c882','#eecf90','#f2da9c','#d1ae71']));
              l([u-r*.59,-4,u,-6,u+r*.47,-5],cream,1.1);
            }
          },Math.atan2(b,a)+Math.PI/2));
        }
      } else {
        loop(17,()=>el(rand(29)-15,rand(26)-13,1+rand(4),.7,'#bfffc87f'));
      }
    },0,1,.5);
  }
  function crossings(tile){
    for(let [i,j] of directions(tile)){
      const next=S.world.at(tile.x+i,tile.y+j);
      if(!next||tile.h<=next.h)continue;
      const d=28*(tile.h-next.h),sign=i-j;
      at(sign*30,15*(i+j),()=>{
        c.transform(1,-sign*.5,0,1,0,0);
        if(channel(tile))cascade(d);
        else loop(d/7+1,m=>{
          const y=m*7-4,x=(m*7/d-.5)*9*sign;
          p([x-17,y,x+17,y,x+17,y+8,x-17,y+8],'#956744','#684633',1.2);
          l([x-16,y+1,x+16,y+1],'#f7d793',4);
          l([x-15,y,x+14,y],cream,1);
        });
      });
    }
  }
  function cascade(d) {
    p([-16,0,16,0,17,d,-17,d],gradient(-13,0,15,0,'#f6fff3','#68e2da','#3abcc6','#4ee1dd','#f9ffe4'));
    loop(13,i=>{
      let x=i*2.5-15; l([x,0,x+rand(4)-2,d],'#edfff689',rand(2)+.4);
      el(x,d+rand(3),4,2,cream);
    });
  }
  function bridge(){
    c.transform(1,-.5,0,1,0,0);
    loop(10,i=>{
      let x=-39+i*8,y=-Math.sin(i/9*Math.PI)*5;
      p([x,y-15,x+8,y-15,x+8,y+13,x,y+13],i%2?'#d09553':'#e1aa6a',ink);
    });
    for(let y of [-14,14]) at(-37,y,()=>rail(5,15));
  }
  function tree() {
    at(0,6,()=>{ el(0,-1,74,23,'#1b453e40'); bed(-48,-10,39,18); bed(48,-6,24,10); });
    const bark=gradient(-33,0,31,0,'#604238','#c08047','#8a512d','#56342a','#775439');
    p('M-83 7 Q-43 1 -34 -23 Q-19 -48 -35 -79 Q-42 -96 -82 -117 Q-49 -111 -23 -89 Q-12 -80 -23 -127 L-10 -153 Q-7 -117 6 -109 Q27 -97 39 -155 Q48 -124 25 -99 Q65 -125 90 -111 Q60 -112 33 -86 Q5 -53 23 -26 Q26 -16 55 -1 L89 6 Q56 11 16 -5 Q26 17 47 21 Q25 28 -6 13 L-26 31 Q-29 19 -19 6 Q-33 21 -64 19 L-37 3 Z',bark,ink,2.6);
    for(let [d,w,col] of [
      ['M-65 6 Q-12 -8 -15 -40 T-58 -105',5,'#e1a45c'],
      ['M41 18 Q-15 -9 -3 -56 Q-4 -90 67 -111',6,'#432f2c'],
      ['M-19 20 C-16 1 23 -33 6 -75 Q-22 -98 -15 -135',8,'#70432b'],
      ['M-50 16 Q-2 6 -5 -43 T-21 -100',4,'#ba7942'],
      ['M-25 23 C-22 2 17 -12 -1 -74',2,'#f4bb62'],
      ['M-22 -23 Q-4 -63 -15 -82',3,'#613f29'],
      ['M83 6 Q7 -1 16 -58 L28 -81',2,'#bc8646']
    ]) l(d,col,w);
    el(-6,-49,7,12,ink,'#ba7742',2,-.28); el(-5,-48,4,7,'#312423');
    for(let x of [-57,-38,24,58]) bed(x,rand(7)+3,14,6,5);
    for(let x of [-97,-66,47,81]) vine(x,-113,rand(24)+18);
  }
  function crown() {
    const shade=['#284d42','#3b7141','#638f39','#99ba3e','#d9d349'];
    const glow=['#4c782f','#84a336','#adc335','#dfd949','#fff692'];
    for(const [x,y,a,b,k] of [[32,-128,99,44,shade],[-59,-122,74,41,shade],[-117,-116,39,25,shade],
      [120,-125,42,32,shade],[6,-152,124,46,shade],[75,-165,54,34,glow],[-75,-163,61,34,glow],
      [-7,-184,62,31,glow],[-64,-126,55,31,shade],[48,-131,55,27,shade],[-125,-131,32,22,glow],
      [-91,-153,33,19,glow],[3,-112,46,24,shade],[-20,-157,53,32,glow],[108,-145,29,19,glow]]) {
      bush(x,y,a,b,k,210);
      loop(100,()=>{
        let t=rand(tau), r=Math.sqrt(rand()),u=x+a*r*Math.cos(t),v=y+b*r*Math.sin(t);
        const hue=k[Math.min(4,Math.floor(2.4+rand(1.8)-(v-y)/b))];
        loop(3,()=>el(u+rand(8)-4,v+rand(8)-4,2.2+rand(2),1.1+rand(1.1),hue,null,1,rand(2)-1));
      });
    }
    loop(56,()=>{
      const x=rand(296)-148;
      el(x,-107+rand(17)-Math.abs(x)*.09,rand(3)+1,1.4,pick(shade),null,1,rand(2)-1);
    });
    for(let x of [-97,43,105]) lantern(x,-108,rand(12)+20,4);
  }
  function turbine() {
    el(0,3,48,19,'#45634590');
    p('M-36 1 L-20 -138 L20 -138 L36 1 Q7 29 -36 1',
      gradient(-34,0,32,0,'#f3c37a','#fff7ce','#f8dda3','#d5a164','#754d39'),ink,2);
    for(let j=1;j<16;j++){
      let y=-j*8,x=35-j;
      l([-x,y,-x+rand(7)+4,y+2],'#cb935990',1.7);
      l([x,y,x-7,y+1],'#81442f77',2);
    }
    for(let y of [0,-6,-67,-72,-120]){
      let r=36+y*.1;
      beam('M'+(-r)+' '+y+' q'+r+' 17 '+2*r+' 0',4);
    }
    p('M-19 8 V-15 C-19 -32 1 -32 1 -15 V12 Z','#477778',ink,3);
    el(-5,-5,2,2,light);
    for(let x of [-12,18]) {
      p([x-5,-48,x-4,-59,x,-62,x+4,-59,x+5,-48],light,ink,2);
      l([x,-60,x,-48],brass);
    }
    p('M-34 -130 Q-26 -169 0 -166 Q25 -165 35 -130 Q3 -115 -34 -130',
      gradient(-30,-155,25,-130,'#fee18a','#ce6832','#6d3e38'),ink,2);
    for(let x=-23;x<=23;x+=9) l([0,-164,x,-128],'#ffd5779e',2);
    beam([0,-165,0,-188],2);
    p('M1 -187 q12 7 35 0 l-7 5 7 5 q-24 5 -35 0','#df6a37',ink);
    for(let j=0;j<=12;j++) {
      let x=44*Math.cos(j/12*Math.PI), y=-70+12*Math.sin(j/12*Math.PI);
      beam([x,y,x,y-12],2.2);
    }
    beam('M-44 -82 Q0 -57 44 -82',2);
    beam('M-44 -70 Q0 -45 44 -70',4);
    for(let x of [-34,28]) bed(x,5,17,9);
    lantern(10,-31,10);
  }
  function rotor(){
    loop(4,i=>at(0,0,()=>{
      beam([0,0,0,-92],4);
      p([1,-22,16,-24,24,-89,1,-91],gradient(0,-90,24,-30,'#fffdf0','#ffedb6','#e0b76d'),ink,1.7);
      p([2,-84,23,-82,23,-75,2,-77],'#df7834');
      for(let j=1;j<6;j++) l([0,-22-11*j,16+j*1.3,-24-11*j],'#aa7139',1.35);
      l([4,-23,6,-88],cream,2);
    },i*Math.PI/2));
    el(0,0,11,11,brass,ink,2); el(-1,-2,7,7,light,ink,1.7); el(-2,-3,3,3,'#357b80');
  }

  function dome(){
    el(0,0,70,24,'#775b41',ink,3);
    el(0,-6,69,24,'#397866',brass,3);
    const glass='M-68 -6 C-66 -107 65 -107 68 -6 C65 23 -64 23 -68 -6';
    p(glass,gradient(-8,-80,18,12,'#fff3b9','#80d9ce','#4a9798','#254e55'),ink,3);
    for(let x=-45;x<45;x+=15){
      const y=-rand(27)-11;
      l([x,-6,x+4,y],'#53742b',2);
      bush(x,y,14,14,leaves,28);
    }
    bed(-14,-5,39,11); bed(35,-2,17,9);
    p(glass,gradient(-50,-50,55,20,'#ffffff97','#bcf8e740','#4caeb767','#fffba84a'));
    p('M-58 -31 Q-48 -67 -7 -76 L-26 -62 L-45 -29 Z M-38 -25 L-17 -67 L-32 -25 Z','#fff9d99e');
    for(let r of [18,40,59]){
      for(let s of [-1,1]) {
        let d='M0 -82 Q'+r*s+' -68 '+r*s+' '+(17-r*.19);
        l(d,'#845a36',3); l(d,light,1.4);
      }
    }
    for(let [a,b] of [[66,-25],[54,-51],[68,-4]]){
      let d='M'+(-a)+' '+b+' q'+a+' '+a*.5+' '+a*2+' 0';
      beam(d,3); at(0,-1,()=>l(d,light));
    }
    el(0,-81,12,4,brass,ink);
    beam([0,-83,0,-93],2); el(0,-94,4,4,light,ink);
    p('M-13 19 V-2 C-13 -23 13 -23 13 -2 V19 Z','#286870',ink,3);
    beam([0,-12,0,18],2);
    for(let s of [-1,1]){
      el(s*6,-4,3.4,6,light); bed(s*52,9,17,6,7);
      lantern(s*20,-13,11,4);
    }
  }
  function pavilion(){
    const wall=gradient(0,-62,0,23,'#754833','#ea8240','#fff082','#f3bc5b');
    p([-83,-6,4,38,82,-1,82,-57,44,-109,-83,-61],wall,ink,3);
    for(let i=0;i<=6;i++){
      let x=-83+14.5*i,y=-6+i*7.32;
      beam([x,y,x,y-56],3.6);
      if(i<6) l([x+7,y-5,x+7,y-49],'#fff9b2',2);
    }
    for(let j=0;j<6;j++){
      let x=4+15*j, y=38-7.5*j;
      beam([x,y,x,y-56],4);
    }
    for(let j of [0,-5,-22,-45,-55]) beam([-83,-6+j,4,38+j,82,-1+j],3.5);
    p([22,28,22,-1,40,-21,56,-18,56,12],'#347174',ink,3);
    beam([40,-19,40,19],2);
    for(let x of [28,49]) el(x,x<35?4:-4,4,7,light);
    for(let i=0;i<3;i++) beam([21+i*4,31+i*2,57+i*4,13+i*2],5);
    beam([2,-14,43,-99,84,-54],7);
    el(43,-51,13,16,light,ink,3); el(43,-51,8,11,'#ffbc4b',brass,2);
    for(let j=0;j<8;j++) l([43,-51,43+Math.sin(j*.785)*12,-51+Math.cos(j*.785)*15],cream,2);
    p([-93,-61,-45,-143,46,-98,0,-15],
      gradient(-46,-146,-60,-35,'#f7d88a','#58ada5','#417b86','#294a63'),ink,3);
    p('M-86 -64 L-44 -140 L-10 -121 L-70 -57 Z M-56 -48 L-9 -115 L-53 -44','#fbffd362');
    loop(7,i=>beam([-93+i*15.5,-61+i*7.65,-45+i*15,-143+i*7.5],3));
    loop(5,i=>beam([-93+i*12,-61-i*20,-1+i*11.5,-15-i*20.75],i===0||i===4?6:2));
    for(let [x,y] of [[43,-99],[-44,-144]]) {
      beam([x,y,x,y-11],3); el(x,y-12,4,5,light,ink);
    }
    bed(-62,8,27,9); bed(-13,32,18,8);
    lantern(9,-18,16); lantern(69,-48,18);
    vine(-71,-48,21); vine(-75,-51,17);
  }
  function pond(){
    el(0,0,70,32,'#739147');
    loop(30,i=>rock(63*Math.cos(i*.21),28*Math.sin(i*.21),7+rand(5),5+rand(3)));
    el(0,0,59,25,gradient(0,-24,4,22,'#205669','#1ba4a9','#6be2bf','#8edc9b'),'#877447',2);
    loop(35,()=>el(rand(78)-39,rand(28)-14,1+rand(8),.75,'#f8fff799'));
    for(let [x,y] of [[-26,-7],[33,9],[23,7],[-37,-3],[41,-12],[-19,13],[-33,11]]){
      el(x,y,8,4,'#78b631','#26684d'); el(x-1,y-1,6,2,'#a8cf44');
      if(rand()<.6)flower(x,y-3,4.6,'#ffd9eb');
    }
    for(let x of [-49,44]){
      bed(x,-20,17,8);
      loop(6,()=>{
        let u=x+rand(19)-9,v=-27-rand(18);
        l([x,-16,u,v],'#397043',1.8); el(u,v,2,5,brass);
      });
    }
  }
  function arch(){
    for(let x of [-8,8])at(x,0,()=>{
      const path='M-39 -6 V-50 C-39 -106 39 -106 39 -50 V11';
      beam(path,6); at(0,-10,()=>beam(path,3));
      for(let s of [-1,1])loop(6,i=>l([39*s,-i*10,39*s+8,-i*10-10],brass,2));
    });
    for(let s of [-1,1]){
      bed(s*40,s*8,19,11); vine(s*31,-64,30); lantern(s*24,-74,16,4);
    }
    loop(25,i=>bed(45*Math.cos(i*.131),-22-74*Math.sin(i*.131),10,10,6));
  }
  function pergola(){
    for(let j of [-1,1]){
      let y=j*21;
      for(let x of [-46,46]) {
        beam([x,y,x,y-78],7); beam([x,y-52,x*.54,y-77],4);
        bed(x,y,15,7);
      }
      beam([-65,y-77,65,y-77],7);
      l([-65,y-81,65,y-81],light,2);
      for(let x of [-32,0,32]) lantern(x,y-72,x===0?27:17,7);
    }
    loop(10,i=>{
      let x=-70+i*13;
      beam([x,-107,x+22,-45],6);
      bed(x,-106,12,9,3);
      if(i%3)vine(x+18,-46,10+rand(16));
    });
    bed(-39,-56,26,9); bed(44,-55,32,11);
  }
  function node(k,ready){
    bed(0,0,23,9,5);
    if(k==='berry'){
      bush(0,-16,26,15);
      if(ready)loop(16,()=>{
        let x=rand(41)-20,y=-25+rand(18);
        el(x,y,2.9,3.2,'#dc4468',ink,.8); el(x-.8,y-1,1,1,cream);
      });
    }
    if(k==='spring'){
      for(let x of [-17,-4,14])rock(x,-9,13,14+rand(15));
      p('M-17 0 Q-5 -34 9 0 Q-5 -13 0 7 Z','#7eece6',cream,1.6);
    }
    if(k==='wind'){
      beam([0,0,0,-50],3);
      for(let i=0;i<3;i++) {
        let y=-49+i*10;
        p([1,y,17,y+2,32,y-3,27,y+2,32,y+6,16,y+10,1,y+7],ready?'#48cacc':'#97aa85',ink,1);
        l([5,y+1,5,y+7],cream,2);
      }
      el(0,-51,4,4,light,ink);
    }
    if(k==='sun')for(let x of [-15,13,0]){
      let y=x===0?-41:-24;
      l([0,0,x,y],'#476930',3);
      loop(13,i=>el(x+Math.cos(i*.485)*9,y+Math.sin(i*.485)*9,5,2.9,ready?'#ffd43a':'#e1a448','#b57827',.6,i*.485));
      el(x,y,6,6,ink,brass,2);
    }
  }
  function dock(){
    loop(10,i=>{
      let x=i*12-55; beam([x-28,-17,x+28,16],11);
    });
    for(let x of [-52,49])for(let j of [-1,1]) {
      beam([x+j*25,j*16+8,x+j*25,j*16-20],7);
      lantern(x+j*25,j*16-32,6);
    }
  }
  function ship(){
    p('M-58 -8 Q-36 36 37 18 Q50 11 62 -16 Q16 2 -58 -8',gradient(0,-9,0,19,'#df8b4b','#a9582b','#503731'),ink,2);
    beam('M-58 -8 Q8 1 62 -16',4);
    loop(7,i=>el(-33+i*12,6-Math.pow(i-2,2)*.35,3,3,light,ink));
    for(let x of [-45,0,45])l([x,-7,x*1.3,-61],ink,2);
    p('M-20 -9 L-16 -28 L14 -28 L27 -10 Z',light,brass,4);
    p('M-27 -25 L-16 -36 L10 -38 L23 -28 Z','#337779',ink,2);
    p('M-74 -72 L-101 -98 L-98 -69 L-107 -46 L-62 -57 Z','#d86e39',ink,2);
    el(0,-77,84,38,gradient(0,-116,0,-40,cream,'#fce4a0','#d68144','#784332'),ink,2);
    for(let x of [-62,-30,30,61]){
      let h=38*Math.sqrt(1-(x/84)**2);
      l('M'+x+' '+(-77-h)+' q'+x*.47+' '+h+' 0 '+h*2,'#b8693e',6);
    }
    beam([-77,-77,79,-77],2);
    el(0,-77,18,18,'#478581',light,2); el(0,-77,9,9,light);
    lantern(45,-7,17);
  }
  const parts={
    tree:[tree,[-92,-165,184,200]], crown:[crown,[-184,-235,368,195]],
    turbine:[turbine,[-60,-195,122,222]], rotor:[rotor,[-100,-100,200,200]],
    greenhouse:[dome,[-79,-101,158,135]], solar:[pavilion,[-102,-163,202,214]],
    pond:[pond,[-80,-58,160,99]], arch:[arch,[-67,-121,134,154]],
    pergola:[pergola,[-90,-126,180,170]], bridge:[bridge,[-50,-61,100,108]],
    dock:[dock,[-95,-56,190,92]], ship:[ship,[-110,-121,202,156]],
    fence:[fence,[-6,-22,58,52]]
  };
  function part(k) {
    const [fn,box]=parts[k];
    layer(k,712,box,fn)();
  }
  function upgrade(level) {
    if(level<2)return;
    const r=level===3?36:24;
    for(let x of [-r,r]){
      bed(x,17,15,8); beam([x,13,x,-13],2); lantern(x,-19,4,level===3?6:4);
    }
    if(level===3)beam([-26,22,26,22],4);
  }
  function object(tile,t) {
    let k=tile.building||tile.kind;
    if(parts[k])part(k);
    if(k==='tree')at(Math.sin(t*.72)*2,0,()=>part('crown'));
    if(k==='solar') {
      const u=(Math.sin(t*.59)+1)*.5;
      at(-93+91*u,-61+46*u,()=>{
        c.globalAlpha=.65*Math.sin(u*Math.PI);
        p([0,0,48,-82,56,-78,8,4],'#ffeb9eaf');
        p([10,5,58,-77,60,-76,12,6],'#fffceb');
      });
    }
    if(k==='turbine')at(-3,-131,()=>part('rotor'),t*.64+.5);
    if(['berry','spring','wind','sun'].includes(k)){
      const ready=!tile.cooldown;
      layer(k+ready,23,[-35,-62,75,79],()=>node(k,ready))();
    }
    if(tile.level>1)layer('dec'+tile.level,123,[-60,-32,120,70],()=>upgrade(tile.level))();
  }
  function drawIcon(ctx,k){
    if(!parts[k])return;
    const [x,y,w,h]=k==='turbine'?[-104,-234,208,260]:parts[k][1];
    const r=102/Math.max(w,h);
    use(ctx,()=>at(50-r*(x+w/2),50-r*(y+h/2),()=>object({building:k},0),0,r));
  }
  S.sprites={use,at,gradient,p,l,el,layer,rand,loop,bush,bed,rock,part,bank,tendrils,object,drawIcon,
    surface(tile,id) {
      layer('meadow'+id,id*27,[-63,-32,126,64],ground,1.22)();
    },
    path(tile,id) {
      const {x,y}=tile;
      if(tile.kind==='path'||channel(tile))layer('walk'+x+','+y+':'+S.state.tier,id*42,[-62,-34,124,68],()=>pathTile(tile),1.35)();
    },
    steps(tile,id){
      const {x,y}=tile;
      if(tile.kind==='path'||channel(tile))layer('stairs'+x+','+y+':'+S.state.tier,id*42,[-62,-33,124,136],()=>crossings(tile),1.35)();
    },
    rim(k,t) {
      if(!parts[k])return;
      const [fn,[x,y,w,h]]=parts[k];
      layer('rim'+k,712,[x-4,y-4,w+8,h+8],()=>{
        at(2,-2,()=>part(k));
        c.globalCompositeOperation='destination-out';
        part(k);
        c.globalCompositeOperation='source-in';
        c.fillStyle='#ff9c37';
        c.fillRect(x-4,y-4,w+8,h+8);
      })();
      if(k==='tree')at(Math.sin(t*.72)*2,0,()=>this.rim('crown',t));
    }
  };
})(window.SolisIsle);
