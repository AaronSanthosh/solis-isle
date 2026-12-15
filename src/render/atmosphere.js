'use strict';
((S)=>{
  const {use,at,el,p,l,layer,rand,loop,gradient,bush,part}=S.sprites;
  function mood(){
    const a=Math.floor(S.state.time)%4,b=(a+1)%4;
    const m=S.state.time%1,z=m*m*(3-2*m);
    const A=S.config.phases[a],B=S.config.phases[b];
    function mix(u,v){
      return 'rgb('+[1,3,5].map(i=>Math.round(parseInt(u.slice(i,i+2),16)*(1-z)+parseInt(v.slice(i,i+2),16)*z)).join(',')+')';
    }
    return {sky:A.sky.map((v,i)=>mix(v,B.sky[i])),tint:mix(A.tint,B.tint),alpha:A.alpha*(1-z)+B.alpha*z,
      night:(a===3?1-z:b===3?z:0),gold:(a===2?1-z:b===2?z:0)};
  }
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'rgba(255,200,90,0)');
    el(x,y,r,r,g);
  }
  function cloud(){
    const puff=(x,y,r)=>{
      const f=gradient(x-r*.34,y-r,x+r*.22,y+r,'#fffef3','#fff6e6','#fbe7d7','#e3d3d6','#acb6cd');
      el(x,y,r*1.26,r,f);
      loop(18,i=>{
        let t=i*.35,a=rand(.34)+.13;
        el(x+Math.cos(t)*r,y+Math.sin(t)*r*.7,r*a*1.4,r*a,f);
      });
    };
    loop(8,i=>{
      const x=i*44-154;
      puff(x,15-34*Math.cos(x/113),30+rand(32)+(1-Math.abs(x)/154)*23);
    });
    loop(10,()=>puff(rand(342)-171,rand(26)+7,19+rand(21)));
    el(0,50,231,53,gradient(0,-4,0,102,'#fff1db00','#ffe7dc','#c9c1d2','#859bbb00'));
    loop(18,()=>el(rand(376)-188,30+rand(54),rand(77)+9,rand(7),'#fff0d960'));
  }
  function reef(){
    p([-83,0,87,0,48,53,31,46,4,96,-21,63,-29,67,-42,38,-65,36],gradient(-60,0,37,42,'#587375','#374460'));
    loop(32,()=>{
      let x=rand(150)-75;
      p([x,3,x+rand(13),6,x,rand(94-Math.abs(x))],'#a1cfb642');
    });
    for(let x of [-47,10,59]){
      let h=-rand(43)-24;
      l([x,0,x,h],'#3e5656',5); bush(x,h,24,15);
    }
    bush(0,-3,90,17); l([36,8,36,151],'#fffee890',3);
  }
  function sky(c,env) {
    const {view:{width:w,height:h},elapsed:t,camera}=S.state;
    const a=S.state.time*Math.PI/2;
    const sx=w*(.42-.22*Math.cos(a)), sy=h*(.3-.14*Math.sin(a));
    use(c,()=>{
      c.fillStyle=gradient(0,-h*.17,0,h*1.05,...env.sky); c.fillRect(0,0,w,h);
      c.save();
      c.globalAlpha=.92-env.night*.84;
      glow(c,sx,sy,h*.58,'#ffffe9'); el(sx,sy,h*.046,h*.046,'#fffce8');
      for(let i=0;i<6;i++){
        let x=sx-(i+1)*w*.11;
        p([sx,sy,x,h,x-w*(i%3)*.08,h],gradient(0,sy,0,h,'#fffde550','#ffebd400'));
      }
      c.restore();
      for(let j=0;j<3;j++){
        const s=(w*.55+h*.5)/1000;
        const u=w+630*s;
        for(let i=0;i<7;i++){
          let x=(i*u/7+j*337+t*(4+j*3)+camera.panX*.1+u*4)%u-315*s;
          let y=h*(.36+j*.23+Math.sin(i*76+j)*.093)+camera.panY*.08;
          c.globalAlpha=[.38,.57,.85][j]*(1-env.night*.65);
          at(x,y,layer('cloud'+i,11+i,[-283,-141,566,269],cloud,.59),0,s*(.82+j*.23));
        }
        if(j===0){
          for(let i=0;i<4;i++){
            let x=[.046,.862,.95,.179][i]*w+camera.panX*.16;
            c.globalAlpha=[.34,.37,.22,.2][i];
            at(x,(.32+i*.084)*h+Math.sin(t*.14+i)*6+camera.panY*.13,layer('reef'+i,341+i,[-107,-101,214,264],reef),0,s*[.81,.68,.38,.46][i]);
          }
          for(let i=0;i<3;i++) {
            c.globalAlpha=.54;
            at(w*([.926,.392,.09][i]+Math.sin(t*.023+i)*.043),h*([.224,.147,.38][i])+Math.sin(i+t*.31)*5,()=>part('ship'),.016,s*(.354-i*.067));
          }
        }
      }
      c.globalAlpha=1;
      if(env.night>.01)for(let i=0;i<85;i++)
        el((i*.569%1)*w,(i*.723%1)*h*.58,1+Math.sin(t+i)*.55,1,'rgba(255,255,235,'+env.night+')');
    });
  }
  S.atmosphere={sky,mood,glow};
})(window.SolisIsle);
