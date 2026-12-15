'use strict';
((S)=>{
  const {at,el,p,loop}=S.sprites;
  let effects=[];
  function emit(type,obj,text=''){
    const {x,y}=S.world.project(obj.x,obj.y,obj.h);
    effects.push({x,y,type,text,age:0}); if(effects.length>22)effects.shift();
  }
  function draw(c,dt) {
    const {elapsed:t,tiles}=S.state;
    for(const tile of tiles){
      if(!['arch','pergola'].includes(tile.building)&&tile.kind!=='tree')continue;
      const pos=S.world.project(tile.x,tile.y,tile.h);
      at(pos.x,pos.y,()=>{
        if(tile.kind==='tree')loop(27,i=>{
          const y=(i*37+t*(8+i%7))%176;
          el((i*51)%237-120+Math.sin(y*.08)*11+y*.32,y-139,2.8,.7+Math.abs(Math.sin(y*.081)),i%2?'#fff29f':'#efd661',null,1,i+y*.06);
        });
        if(tile.building==='arch')loop(6,i=>{
          at(62*Math.sin(i*4+t*.84),-64+38*Math.cos(t*.92+i*7)+6*Math.sin(t*4+i*2),()=>{
            for(let s of [-1,1])el(s*3,0,3.5,5,i%2?'#ff9e49':'#fff5bd','#894940',.75,s*.45);
          },Math.cos(i+t),.2+Math.abs(Math.sin(i+t*14)),1);
        });
      });
    }
    effects=effects.filter(e=>(e.age+=dt)<1.75);
    for(let {x,y,type,text,age} of effects){
      at(x,y-23,()=>{
        const f=age/1.75,b=type==='bloom';
        c.globalAlpha=Math.min(1,(1-f)*2);
        loop(b?82:16,i=>{
          let dist=(b?90:19)*(1+Math.sin(i*27))*Math.sqrt(f);
          const u=Math.sin(i*6.97)*dist,v=Math.cos(i*6.97)*dist-58*f;
          if(type==='heart'&&i%4===0)at(u,v,()=>p('M0 7 Q-11 -1 -5 -5 Q-2 -7 0 -3 Q3 -8 6 -5 Q10 -1 0 7','#fb7092','#fff8bd',1.6));
          else at(u,v,()=>p([0,-5,1,-1,4,0,1,1,0,5,-1,1,-4,0,-1,-1],i%3?'#fffbbb':b?'#ff9cb1':'#ffb742'),age+i);
        });
        if(text){
          const scale=Math.max(1,1/S.state.camera.zoom);
          c.font='bold '+(17*scale)+'px Georgia'; c.textAlign='center'; c.strokeStyle='#384536'; c.lineWidth=4*scale;
          c.fillStyle='#fffac6'; c.strokeText(text,0,-18-56*f); c.fillText(text,0,-18-56*f);
        }
      });
    }
  }
  S.particles={emit,draw};
})(window.SolisIsle);
