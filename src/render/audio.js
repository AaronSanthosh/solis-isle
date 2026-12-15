'use strict';
((S)=>{
  let ac,master;
  const scale=[0,2,4,7,9,12,14,16,19,21,24];
  function note(i,when,duration,gain,timbre='sine'){
    const osc=ac.createOscillator(), env=ac.createGain();
    osc.type=timbre; osc.frequency.value=261.6256*2**(scale[i]/12);
    osc.connect(env); env.connect(master);
    env.gain.setValueAtTime(0,when);
    env.gain.linearRampToValueAtTime(gain,when+.009);
    env.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.start(when); osc.stop(when+duration+.01);
  }
  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!ac){
      ac=new Audio(); master=ac.createGain(); master.gain.value=S.state.muted?0:.48; master.connect(ac.destination);
      const buffer=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
      const data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const breeze=ac.createBufferSource(),filter=ac.createBiquadFilter(),wind=ac.createGain();
      breeze.buffer=buffer; breeze.loop=true;
      filter.type='lowpass'; filter.frequency.value=550; wind.gain.value=.066;
      breeze.connect(filter);filter.connect(wind);wind.connect(master);breeze.start();
      let step=0;
      setInterval(()=>{
        if(document.hidden||S.state.muted||ac.state!=='running')return;
        const now=ac.currentTime;
        filter.frequency.setTargetAtTime(370+Math.random()*850,now,.95);
        const i=[0,4,3,5,2,4,7,6,3,0,2,5][step++%12];
        note(i,now,2.5,.085); note(i+3,now,1.1,.019,'triangle');
        if(step%3===0) note(i+2,now+.38,1.5,.06);
      },1820);
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{});
  }
  function mute(flag){if(master)master.gain.setTargetAtTime(flag?0:.48,ac.currentTime,.024);}
  function play(name){
    if(!ac||S.state.muted)return;
    const song={click:[2],remove:[3,0],heart:[5,7,9],build:[0,2,3,5],bloom:[0,2,3,5,7,8,10],harvest:[4,6,8]}[name];
    if(!song)return;
    if(name==='build'){
      const tap=ac.createOscillator(),v=ac.createGain(),now=ac.currentTime;
      tap.type='triangle'; tap.frequency.setValueAtTime(430,now);
      tap.frequency.exponentialRampToValueAtTime(114,now+.078);
      v.gain.setValueAtTime(.53,now); v.gain.exponentialRampToValueAtTime(.001,now+.094);
      tap.connect(v); v.connect(master); tap.start(now); tap.stop(now+.1);
    }
    song.forEach((i,j)=>{
      const t=ac.currentTime+j*.079;
      note(i,t,name==='click'?.088:.9,.14,'triangle');
      if(name!=='click')note(i,t,name==='bloom'?2.8:1.2,.1);
    });
  }
  S.audio={unlock,mute,play};
})(window.SolisIsle);
