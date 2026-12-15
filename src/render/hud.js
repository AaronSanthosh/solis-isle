'use strict';
((S)=>{
  const {resources,labels,buildings,tiers,phases}=S.config;
  const el=id=>document.getElementById(id);
  function put(id,value){
    const item=el(id); if(item&&item.textContent!==String(value))item.textContent=value;
  }
  const cost=stock=>resources.filter(k=>stock[k]).map(k=>stock[k]+' '+labels[k]).join(' · ');
  const building=id=>buildings.find(b=>b.id===id);
  let timer,buttons=[],active=null,prevDial=-1;
  function toast(message){
    clearTimeout(timer); put('toast',message); el('toast').classList.add('visible');
    timer=setTimeout(()=>el('toast').classList.remove('visible'),3400);
  }
  function dial(time){
    const a=2*Math.PI*time/4;
    const item=el('dial'), size=Math.round(40*S.state.view.dpr);
    if(size===item.width&&Math.abs(time-prevDial)<.005)return;
    item.width=item.height=size; prevDial=time;
    const c=item.getContext('2d');
    c.scale(size/40,size/40);c.translate(20,20);
    c.lineWidth=3;
    for(let i=0;i<4;i++){
      c.beginPath(); c.arc(0,0,17,i*Math.PI/2-Math.PI,(i+1)*Math.PI/2-Math.PI);
      c.strokeStyle=['#f2a559','#f5cb52','#e67b59','#7484ac'][i];c.stroke();
    }
    c.lineWidth=1.5;
    c.fillStyle='#613d2d'; c.beginPath(); c.arc(-17*Math.cos(a),-17*Math.sin(a),3,0,7); c.fill();
    const moon=time>=2.7&&time<3.65;
    c.fillStyle=moon?'#586698':'#f3af31';c.beginPath();c.arc(0,0,moon?10:7,0,7);c.fill();
    if(moon){
      c.globalCompositeOperation='destination-out';c.beginPath(); c.arc(5,-4,9,0,7); c.fill();
    }else for(let i=0;i<10;i++){
      c.rotate(Math.PI/5); c.fillRect(9,-1,4,2);
    }
  }
  function init(){
    buttons=Array.from(document.querySelectorAll('[data-tool]'));
    for(let button of buttons){
      button.addEventListener('pointerenter',()=>{active=button;});
      button.addEventListener('pointerleave',()=>{active=null;});
      button.addEventListener('pointerdown',()=>{active=null;});
    }
  }
  function tipText(tile,tool) {
    const sim=S.simulation;
    if(active){
      const crop = S.garden.seed(active.dataset.tool);
      if(crop) {
        const unlock = S.garden.seeds.indexOf(crop);
        return crop.name+'  ·  '+crop.seconds+'s\n'+(S.state.tier < unlock ?
          'Unlock at '+tiers[unlock].name : crop.cost+' Bio-Seeds · 2 Rainwater\nPlant on grass, then click to water.');
      }
      let b=building(active.dataset.tool);
      return b?b.name+'  ·  +'+b.harmony+' Harmony\n'+b.detail+'\n'+cost(b.cost):
        'Clear a building or crop\nRecover half of the resources spent.';
    }
    if(!tile)return '';
    if(tile.crop) {
      const name=S.garden.seed(tile.crop.id).name;
      const left=tile.crop.left;
      if(tool==='remove') return 'Clear '+name;
      return name+' · '+(left<0?'Water for 2 Rainwater':left===0?'Click to harvest':Math.ceil(left)+'s to harvest');
    }
    if(tile.building){
      let b=building(tile.building),level=tile.level;
      if(tool==='remove')return 'Remove '+b.name+'\nRefund   '+cost(sim.refund(tile));
      if(tool)return b.name+'  ·  Lv. '+level+'\nChoose an open meadow tile.';
      let rate=b.output?'  ·  '+(.25*level*(b.id==='greenhouse'&&sim.boosted(tile)?1.5:1))+' '+labels[b.output]+'/s':'';
      return b.name+'  ·  Lv. '+level+'\n+'+level*b.harmony+' Harmony'+rate+
        (level>=3?'\nFully upgraded':'\nClick to upgrade\n'+cost(sim.upgradeCost(tile)));
    }
    if(tool==='remove')return '';
    const crop=S.garden.seed(tool);
    if(crop) return sim.canBuild(tile,tool)?'Plant '+crop.name+' · '+crop.cost+' Bio-Seeds':'Needs open grass and Bio-Seeds';
    if(tool)return sim.canBuild(tile,tool)?'Build '+building(tool).name:
      tile.kind==='grass'?'Check resources and clear the tile.':'Choose an open meadow tile.';
    const kind=tile.kind;
    const label={sun:'Sunflowers',wind:'Wind ribbons',spring:'Spring',berry:'Seed berries'}[kind];
    if(label){
      let resource={sun:'sun',wind:'wind',spring:'water',berry:'seeds'}[kind];
      return label+'\n'+(tile.cooldown>0?'Ready in '+Math.ceil(tile.cooldown)+'s':
        'Click to collect +'+sim.yields(tile)+' '+labels[resource]);
    }
    if(kind==='tree'){
      const next=tiers[S.state.tier+1];
      return 'Ancient Sanctuary Tree\n'+(next?
        next.name+' · '+next.harmony+' Harmony\n'+S.state.garden.orders+'/'+next.orders+' orders · '+cost(next.cost)+'\nClick to expand the island.':
        'Grand Sky Sanctuary reached');
    }
    if(kind==='dock')return 'Airship dock';
    return '';
  }
  function update(){
    const {stock,tier,harmony,time,muted,tool,hover,playing,menu,pointer,view}=S.state;
    for(let k of resources)put('count-'+k,Math.floor(stock[k]));
    const next=tiers[tier+1];
    put('tier-name',tiers[tier].name);
    put('harmony',next?harmony+' / '+next.harmony:harmony);
    el('progress').style.transform='scaleX('+(next?Math.min(1,harmony/next.harmony):1)+')';
    put('phase-name',phases[Math.round(time)%4].name);dial(time);
    el('mute').setAttribute('aria-pressed',String(muted));
    if(playing)put('hint',S.journal.hint());
    for(let b of buttons){
      const selected=tool===b.dataset.tool; b.classList.toggle('selected',selected); b.setAttribute('aria-pressed',String(selected));
    }
    const tip=el('tooltip'),text=playing&&!menu?tipText(hover,tool):'';
    tip.classList.toggle('visible',!!text);
    if(!text)return;
    put('tooltip',text);
    const rect=active&&active.getBoundingClientRect();
    let x=rect?rect.left+(rect.width-tip.offsetWidth)/2:pointer.x+17;
    let y=rect?rect.top-tip.offsetHeight-14:pointer.y-tip.offsetHeight-19;
    if(y<10)y=rect?rect.bottom+12:pointer.y+21;
    tip.style.left=Math.max(8,Math.min(view.width-tip.offsetWidth-8,x))+'px';
    tip.style.top=Math.max(8,Math.min(view.height-tip.offsetHeight-8,y))+'px';
  }
  S.hud={init,update,toast};
})(window.SolisIsle);
