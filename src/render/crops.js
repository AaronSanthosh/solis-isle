'use strict';
((S)=>{
  function paint(c,id,stage,t,icon){
    const ink='#72432e',corn=id==='corn',pump=id==='pumpkin';
    c.save();
    c.lineJoin=c.lineCap='round';
    function fill(f,s,w=1.4){
      c.fillStyle=f;c.fill();
      if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
    }
    function oval(x,y,a,b,f,s,r=0){
      c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);fill(f,s);
    }
    function diamond(y,f){
      c.beginPath();c.moveTo(-52,y);c.lineTo(0,y-25);
      c.lineTo(52,y);c.lineTo(0,y+25);c.closePath();fill(f,ink);
    }
    function leaf(a,h,b,color){
      c.save();c.rotate(a);
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-b,-h*.35,-b*.56,-h*.84,0,-h);
      c.bezierCurveTo(b*.9,-h*.63,b*.9,-h*.24,0,0);
      fill(color,'#3f6031',1.1);
      oval(0,-h*.44,.65,h*.34,'#cce76f');
      c.restore();
    }
    function leaves(h){
      leaf(-1,h,h*.34,'#66ad42');
      leaf(.95,h*.94,h*.38,'#98cc49');
      leaf(-.12,h*1.08,h*.34,'#81c33e');
    }
    function fruit(){
      if(corn){
        c.rotate(.32);
        oval(0,-1,9,19,'#f5a323',ink);
        for(let row=0;row<6;row++)for(let j=-1;j<=1;j++)
          oval(j*(row?5:4),row*4-16,2.1,1.8,j===1?'#ffc030':'#ffe96a');
        c.translate(0,19);
        leaf(-.45,28,9,'#7eba38');leaf(.54,24,9,'#aed447');
      }else if(pump){
        c.translate(0,-9);
        oval(1,-4,2.5,6,'#92a643',ink,.36);
        leaf(-1.4,12,6,'#95c847');
        c.translate(0,11);
        oval(0,0,19,13,'#ed7523',ink);
        oval(0,0,13,14,'#ff9d23','#bc5623');
        oval(0,0,6,14,'#ffb338','#cc6425');
        oval(-8,-7,1.6,3,'#ffe495',null,.46);
      }else{
        c.translate(0,-5);leaves(16);
        const g=c.createLinearGradient(0,-5,0,11);
        g.addColorStop(0,'#fe7294');g.addColorStop(.8,'#fff6d9');
        c.beginPath();c.moveTo(0,0);
        c.bezierCurveTo(-16,-4,-17,14,-2,20);
        c.lineTo(2,24);c.lineTo(2,20);
        c.bezierCurveTo(17,14,16,-4,0,0);
        fill(g,ink);oval(-7,5,1.5,2.7,'#ffe2dc',null,.6);
      }
    }
    if(icon){
      c.translate(50,50);
      c.scale(1.96,1.96);
      fruit();
    }
    else{
      diamond(2,'#874c33');diamond(-2,stage?'#925435':'#bc7745');
      for(let i=-3;i<=3;i++){
        const x=i*7,y=i*3.4-2;
        oval(x,y,25,3.3,'#6d352c80',null,-.45);
        oval(x,y-2,24,2,stage?'#b77046':'#df9858',null,-.45);
        oval(x+13,y-8,2,1,'#ffce8670');
      }
      for(const [x,y] of [[0,-12],[-22,-2],[22,-2],[0,10]]){
        c.save();c.translate(x,y);
        oval(0,0,10,4,'#49232688');
        if(stage===3){
          c.translate(0,pump?-7:-11);
          const scale=pump ? .68 : .74;
          c.scale(scale,scale);fruit();
        }else{
          c.rotate(.08*Math.sin(t*2+x));
          leaves([6,11,corn?23:17][stage]);
        }
        c.restore();
      }
      if(stage===3)for(const [x,y] of [[-30,-22],[18,-31],[34,-9]]){
        c.save();c.translate(x,y);
        const k=.72+.34*Math.sin(t*4+x);
        c.scale(k,k);
        c.beginPath();c.moveTo(0,-7);
        for(let i=0;i<4;i++){
          c.quadraticCurveTo(.5,-.5,7,0);c.rotate(Math.PI/2)
        }
        fill('#ffffcf','#ffbd39',.8);c.restore();
      }
    }
    c.restore();
  }
  S.crops={draw:(c,id,stage,t=0)=>paint(c,id,stage,t,false),icon:(c,id)=>paint(c,id,3,0,true)};
})(window.SolisIsle ||= {});
