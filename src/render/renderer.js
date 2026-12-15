'use strict';
((S)=>{
  const {use,at,el,p,l,layer,loop,rand,gradient,part,bed,rock,bank,object,surface,path,steps,tendrils}=S.sprites;
  let c;
  const ink='#50342d',cream='#fff5bf';
  const diamond=[-59,0,0,-29.5,59,0,0,29.5,-59,0];
  function walker(a,pet,t){
    const q=t*(pet?15:11),s=a.moving?Math.sin(q):0;
    el(0,2,pet?19:14,5,'#24352f61');
    at(0,-Math.abs(s)*3+Math.sin(t*3)*.7,()=>{
      if(pet){
        for(let j of [-1,1])for(let x of [-12,9])l([x,-6,x+s*j*4,0],ink,4);
        el(-3,-11,17,10,gradient(0,-23,0,0,'#f4b065','#9b542c'),ink,1.8);
        el(11,-17,12,10,'#cf8546',ink,1.8);
        el(17,-14,7,6,'#834932');
        el(20,-16,2,1.4,ink); el(12,-18,1.8,2.1,ink);
        el(6+Math.sin(t*12)*Math.pow(Math.max(0,Math.cos(t*1.7)),10)*2,-26,3,3.8,'#ac653d',ink,1.5,-.52);
        l([16,-12,18,-11,21,-12],ink);
        el(-1,-23,6,2.8,'#8cbe44',ink,1,-.45);
        return;
      }
      for(let j of [-1,1]){
        l([j*4,-15,j*6,-7,j*(3+s*6),-1],ink,7);
        l([j*4,-14,j*6,-8],'#387781',4);
      }
      const flutter=4*Math.sin(t*5)+s*4;
      p([-1,-35,-17,-36,-33,-31+flutter,-42,-35+flutter,-39,-27+flutter,-27,-26+flutter,-9,-30,0,-26],'#e55231',ink,1.6);
      l([-1,-33,-16,-34,-32,-29+flutter,-38,-31+flutter],'#fd9951',2);
      el(-9,-23,8,11,'#a96530',ink,2); l([-15,-26,-6,-26],'#e6b669',2);
      p([-7,-33,7,-33,13,-12,2,-9,-12,-12],gradient(-9,0,10,0,'#257580','#54bfad'),ink,2);
      l([-8,-28,-11+s*6,-19],ink,8); l([-8,-28,-11+s*6,-19],'#75bb9c',5);
      el(-11+s*6,-18,3,3,'#f4b676',ink);
      el(0,-43,14,14,'#6b402a',ink,2);
      el(5,-43,11,11,'#f6bb82',ink,1.5);
      el(9,-42,1.7,2.1,ink); el(6,-38,2.6,1.5,'#e87952');
      el(-6,-43,5,9,'#6b402a'); el(-1,-33,12,4,'#f45d30',ink,1.6);
      el(-1,-51,23,6,'#d7a044',ink,2,.035);
      p('M-15 -52 Q-13 -66 -6 -66 H6 Q12 -66 14 -52 Q1 -47 -15 -52',gradient(-10,-64,12,-54,cream,'#db9841'),ink,2);
      l('M-13 -55 Q1 -51 12 -55','#be5033',4);
      el(-11,-57,3,7,'#92bf4b',ink,1,-.55);
      el(-12,-54,3,3,cream);
    },0,a.facing,1);
  }
  function falls(t){
    at(-30,14,()=>{
      const d=210;
      p('M-20 10 Q-29 71 -28 210 L35 210 Q29 44 19 -10 Z',
        gradient(-24,0,29,0,'#d8f3d89e','#5fd6d9','#39a9bc','#99efe9','#fcffdd99'));
      loop(31,i=>{
        const x=(i*17%39)-19, y=((i*46)+t*(65+i%6*9))%d, end=Math.min(d,y+17+i%4*10);
        l([x*(1+y/470),y-x*.5,x*(1+end/470),end-x*.5],i%3?'#d8fffa9e':'#ffffffd7',1+i%3);
        el(x,-x*.5+Math.sin(t*4+x),3.2,3,'#f6ffea96');
      });
      loop(43,i=>{
        const f=(i*.354+t*.49)%1;
        c.globalAlpha=1-f;
        el(Math.sin(i*2)*(24+f*36),d-35*f+17*Math.cos(i),6+11*f,5+6*f,'#efffffcf');
      });
    });
  }
  function water(tile,t){
    if(tile.kind==='falls')return falls(t);
    if(tile.building==='pond'){
      for(let j of [-1,1])at(22*Math.sin(t*.54)*j,8*Math.cos(t*.54)*j,()=>{
        el(0,0,7,3,'#fc8847',cream);
        p([-6,0,-11,-3,-11,3],cream);
        el(2,-1,2.5,2,cream);
      },-t*.54+(j>0?0:Math.PI),1,.75);
    }
    if(tile.inlet||tile.outlet||tile.building==='pond')loop(3,i=>{
      let f=(t*.66+i*.39)%1;
      el((i-1)*11,i*4-5,2+f*9,f*3,null,'rgba(242,255,255,'+(1-f)+')',1.2);
    });
  }
  function shadow(tile,t) {
    const k=tile.building||tile.kind;
    const r={tree:108,pergola:66,arch:46,greenhouse:65,solar:81,turbine:44,wind:24,sun:24,berry:21}[k];
    if(!r)return;
    el(9,2,r*1.12,r*.39,'#243c3830'); el(4,1,r,r*.3,'#1c47363f');
    if(k==='turbine'){
      at(62,2,()=>{
        l([-62,0,0,0],'#37453830',25);
        loop(4,i=>at(0,0,()=>p([0,0,-6,69,10,62,3,19],'#22373147'),t*.64+.5+i*Math.PI*.5));
      },0,1,.47);
    }
  }
  function edge(tile,id) {
    if(tile.kind!=='grass'||tile.building||tile.crop)return;
    for(let s of [-1,1]){
      if(S.world.at(tile.x+(s>0),tile.y+(s<0)))continue;
      at(s*52,-2,()=>{
        if((id+7)%5<2)part('fence');
        else layer('edge'+id,id*9457,[-10,-16,65,53],()=>{
          loop(4,i=>rock(i*12,i*6,6+rand(5),4+rand(7)));
          bed(12,5,13,8); bed(35,18,11,6);
        })();
      },0,-s,1);
    }
  }
  function lights(items,t,env) {
    c.save(); c.globalCompositeOperation='lighter';
    for(const {a,x,y} of items){
      const k=a.building||a.kind;
      const lamps={tree:[[-97,-80],[43,-80],[105,-80]],turbine:[[10,-21]],greenhouse:[[-19,0],[19,0],[0,-42]],
        solar:[[-42,-20],[9,-2],[42,-51],[69,-30]],pergola:[[-32,-34],[0,-23],[32,-34]],arch:[[-24,-58],[24,-58]]}[k];
      if(lamps) {
        c.globalAlpha=.13+.66*env.night+.29*env.gold;
        for(const [u,v] of lamps)S.atmosphere.glow(c,x+u,y+v,29+1.7*Math.sin(t*4+u),'#ff9629');
      }
      if(k==='pergola'||(env.night>.13&&k==='berry'))loop(11,i=>{
        const u=x+Math.cos(i*23+t*.58)*75,v=y-27+34*Math.sin(i*71+t*.81);
        c.globalAlpha=(.24+.74*env.night)*(.61+.38*Math.sin(t*3+i));
        S.atmosphere.glow(c,u,v,11,'#ffd847');el(u,v,2,2,'#fff19e');
      });
      if(['berry','sun','wind','spring'].includes(k)&&!a.cooldown){
        const u=x+16*Math.sin(t+iSeed(a)),v=y-38+7*Math.cos(t*2);
        c.globalAlpha=.73; S.atmosphere.glow(c,u,v,12,'#ffd355');
        at(u,v,()=>p([0,-6,1,-1,5,0,1,1,0,6,-1,1,-5,0,-1,-1],cream));
      }
    }
    c.restore();
  }
  const iSeed=a=>a.x*31+a.y*17+900;
  const sort=(i,j)=>(i.a.x+i.a.y)-(j.a.x+j.a.y)||i.a.x-j.a.x;
  const locate=a=>({a,...S.world.project(a.x,a.y,a.h),id:iSeed(a)%19});
  function draw(dt) {
    const {camera,view,tiles,player,pet,elapsed:t,hover,tool,menu,playing}=S.state;
    const env=S.atmosphere.mood();
    c.setTransform(view.dpr,0,0,view.dpr,0,0);
    S.atmosphere.sky(c,env);
    const items=tiles.map(locate).sort(sort);
    use(c,()=>{
      function scene(fn){at(camera.x,camera.y,fn,0,camera.zoom);}
      scene(()=>{
        for(let {x,y,a,id} of items)at(x,y,()=>{bank(a);surface(a,id);});
        for(let {x,y,a,id} of items)at(x,y,()=>path(a,id));
        for(let {x,y,a,id} of items)at(x,y,()=>{steps(a,id);tendrils(a,t,id);});
        for(let {x,y,a,id} of items)at(x,y,()=>{shadow(a,t);edge(a,id);});
        for(let {x,y,a} of [...items,locate(player),locate(pet)].sort(sort))at(x,y,()=>{
          if(a===player||a===pet)walker(a,a===pet,t);
          else {
            object(a,t); water(a,t);
            if(a.crop) S.crops.draw(c,a.crop.id,S.garden.stage(a),t);
            if(env.gold>.01) {
              c.save();
              c.globalAlpha=env.gold*.87;
              c.globalCompositeOperation='lighter';
              S.sprites.rim(a.building||a.kind,t);
              c.restore();
            }
            if(a.kind==='dock')at(136,-27+6*Math.sin(t*.77),()=>part('ship'),Math.sin(t*.67)*.042);
          }
        });
      });
      c.save(); c.globalAlpha=env.alpha; c.fillStyle=env.tint; c.fillRect(0,0,view.width,view.height); c.restore();
      scene(()=>{
        lights(items,t,env);
        if(hover&&playing&&!menu){
          const {x,y}=locate(hover);
          const okay=hover.crop || (tool==='remove'?hover.building:!tool||S.simulation.canBuild(hover,tool));
          at(x,y,()=>{
            p(diamond,okay?'#fff39f45':'#ff7d685a',okay?'#fff7bf':'#ff7865',3);
            if(okay&&tool&&tool!=='remove'&&!hover.crop){
              c.globalAlpha=.55;
              if(S.garden.seed(tool)) S.crops.draw(c,tool,2,t);
              else object({building:tool},t);
            }
          });
        }
        S.particles.draw(c,dt);
      });
    });
  }
  S.renderer={init(canvas){c=canvas.getContext('2d',{alpha:false});},draw};
})(window.SolisIsle);
