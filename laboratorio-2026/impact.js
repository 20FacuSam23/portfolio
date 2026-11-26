/* Portfolio 2026 / Interactive kinetic sculpture.
   Lightweight Canvas 2D, no external runtime, safe static fallback. */
(function(){
  "use strict";
  const TAU=Math.PI*2;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  class FAOrb {
    constructor(canvas){
      this.canvas=canvas;
      this.host=canvas?.parentElement;
      if(!canvas||!this.host)return;
      try{this.ctx=canvas.getContext("2d",{alpha:true,desynchronized:true})}catch{return}
      if(!this.ctx)return;
      this.mobile=matchMedia("(max-width: 760px)");
      this.reduced=matchMedia("(prefers-reduced-motion: reduce)");
      this.fine=matchMedia("(pointer: fine)");
      this.mode=0;
      this.modeNames=["ÓRBITA / 01","FLUJO / 02","ESTRUCTURA / 03"];
      this.t=0;this.last=0;this.frameId=0;this.visible=true;
      this.pointer={x:0,y:0,tx:0,ty:0};
      this.count=this.mobile.matches?400:720;
      this.seed=this.makeNodes(this.count);
      this.world=new Float32Array(this.count*3);
      this.stars=this.makeStars(this.mobile.matches?36:85);
      this.tick=this.tick.bind(this);
      this.resize=this.resize.bind(this);
      this.sync=this.sync.bind(this);
      this.motionLabel=document.getElementById("scene-label");
      this.motionButton=document.getElementById("scene-button");
      if(this.motionButton){
        this.motionButton.addEventListener("click",()=>this.next());
      }
      this.setLabel();
      if(typeof ResizeObserver!=="undefined"){
        this.resizeObserver=new ResizeObserver(()=>this.resize());
        this.resizeObserver.observe(this.host);
      }else window.addEventListener("resize",this.resize,{passive:true});
      if(typeof IntersectionObserver!=="undefined"){
        this.viewObserver=new IntersectionObserver(entries=>{
          this.visible=Boolean(entries[0]?.isIntersecting);this.sync();
        },{rootMargin:"100px"});
        this.viewObserver.observe(this.host);
      }
      if(this.fine.matches){
        this.host.addEventListener("pointermove",e=>{
          const r=this.host.getBoundingClientRect();
          this.pointer.tx=clamp((e.clientX-r.left)/Math.max(r.width,1)*2-1,-1,1);
          this.pointer.ty=clamp((e.clientY-r.top)/Math.max(r.height,1)*2-1,-1,1);
        },{passive:true});
        this.host.addEventListener("pointerleave",()=>{
          this.pointer.tx=0;this.pointer.ty=0;
        },{passive:true});
      }
      document.addEventListener("visibilitychange",this.sync);
      document.addEventListener("portfolio:motion",this.sync);
      this.reduced.addEventListener?.("change",this.sync);
      this.mobile.addEventListener?.("change",()=>{this.count=this.mobile.matches?400:720;this.seed=this.makeNodes(this.count);this.world=new Float32Array(this.count*3);this.stars=this.makeStars(this.mobile.matches?36:85);this.resize()});
      this.resize();
      this.host.classList.add("canvas-ready");
      this.sync();
    }
    makeNodes(n){
      const nodes=[];
      const golden=2.399963229728653;
      for(let i=0;i<n;i++){
        const u=(i+.5)/n;
        nodes.push({
          a:(i*golden)%TAU,
          b:Math.acos(1-2*u),
          w:((i*37)%101)/101,
          phase:(i*23%107)/107*TAU
        });
      }
      return nodes;
    }
    makeStars(n){
      const stars=[];
      for(let i=0;i<n;i++){
        const x=((i*37.73)%101)/101;
        const y=((i*69.13)%103)/103;
        stars.push([x,y,i%4===0?1.7:.8]);
      }
      return stars;
    }
    setLabel(){
      if(this.motionLabel)this.motionLabel.textContent=this.modeNames[this.mode];
      if(this.motionButton)this.motionButton.setAttribute("aria-label","Cambiar escena tridimensional. Actual: "+this.modeNames[this.mode]);
    }
    next(){
      this.mode=(this.mode+1)%3;
      this.setLabel();
      if(!this.enabled())this.render();
    }
    enabled(){
      return !document.hidden && this.visible && !this.reduced.matches &&
        document.documentElement.dataset.motion!=="off";
    }
    resize(){
      if(!this.ctx)return;
      const r=this.host.getBoundingClientRect();
      this.width=Math.max(1,r.width||480);
      this.height=Math.max(1,r.height||550);
      this.dpr=Math.min(devicePixelRatio||1,this.mobile.matches?1.25:1.65);
      this.canvas.width=Math.round(this.width*this.dpr);
      this.canvas.height=Math.round(this.height*this.dpr);
      this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
      this.render();
    }
    sync(){
      if(!this.ctx)return;
      if(!this.enabled()){
        if(this.frameId)cancelAnimationFrame(this.frameId);
        this.frameId=0;this.last=0;this.render();return;
      }
      if(!this.frameId){this.last=0;this.frameId=requestAnimationFrame(this.tick)}
    }
    tick(now){
      this.frameId=0;
      if(!this.enabled())return;
      const limit=this.mobile.matches?40:25;
      if(!this.last || now-this.last>=limit){
        const delta=this.last?Math.min(50,now-this.last)/1000:0;
        this.last=now;
        this.t+=delta;
        this.pointer.x+=(this.pointer.tx-this.pointer.x)*.065;
        this.pointer.y+=(this.pointer.ty-this.pointer.y)*.065;
        this.render();
      }
      this.frameId=requestAnimationFrame(this.tick);
    }
    position(node){
      const a=node.a,b=node.b,u=node.w,phase=node.phase;
      const twist=this.t*.18;
      if(this.mode===0){
        const radius=1.22+.48*Math.cos(b*3+twist);
        return [radius*Math.cos(a),radius*Math.sin(a),.58*Math.sin(b*3+twist)];
      }
      if(this.mode===1){
        const v=(b/Math.PI-.5)*2.8;
        const rad=.32+1.15*Math.abs(Math.sin(b));
        const ang=a+v*1.4+twist;
        return [rad*Math.cos(ang),rad*Math.sin(ang),v*.72];
      }
      const radius=.8+.33*Math.sin(a*5+twist)+.10*Math.cos(phase);
      return [radius*Math.cos(a)*Math.sin(b),radius*Math.sin(a)*Math.sin(b),1.35*Math.cos(b)];
    }
    render(){
      const ctx=this.ctx;
      if(!ctx||!this.width||!this.height)return;
      const w=this.width,h=this.height;
      ctx.clearRect(0,0,w,h);
      const scale=Math.min(w,h)*.235;
      const cx=w*.50,cy=h*.51;
      ctx.save();
      for(const star of this.stars){
        ctx.fillStyle="rgba(204,255,192,.22)";
        ctx.fillRect(star[0]*w,star[1]*h,star[2],star[2]);
      }
      const ay=this.t*.26+this.pointer.x*.35+.18;
      const ax=.3+Math.sin(this.t*.13)*.14+this.pointer.y*.25;
      const sx=Math.sin(ax),cxr=Math.cos(ax),sy=Math.sin(ay),cyr=Math.cos(ay);
      const project=(x,y,z)=>{
        const px=x*cyr+z*sy, pz=z*cyr-x*sy;
        const py=y*cxr-pz*sx,depth=y*sx+pz*cxr;
        const persp=3.9/(3.9+depth);
        return [cx+px*scale*persp,cy+py*scale*persp,depth,persp];
      };
      ctx.lineWidth=.9;
      for(let ring=0;ring<5;ring++){
        ctx.beginPath();
        for(let step=0;step<=150;step++){
          const theta=TAU*step/150;
          const r=1.53+ring*.1;
          const pts=project(r*Math.cos(theta),r*Math.sin(theta),.18*Math.sin(theta*3+this.t*.32));
          if(step===0)ctx.moveTo(pts[0],pts[1]);else ctx.lineTo(pts[0],pts[1]);
        }
        ctx.strokeStyle=ring===0?"rgba(216,255,132,.18)":"rgba(159,217,202,.07)";
        ctx.stroke();
      }
      const reduction=this.enabled()?0.06:1;
      const glow=[];
      ctx.fillStyle="#bbfac5";
      for(let i=0;i<this.count;i++){
        const node=this.seed[i],pos=this.position(node);
        const at=i*3;
        if(!this.t&&this.world[at]===0&&this.world[at+1]===0&&this.world[at+2]===0){
          this.world[at]=pos[0];this.world[at+1]=pos[1];this.world[at+2]=pos[2];
        }else{
          this.world[at]+=(pos[0]-this.world[at])*reduction;
          this.world[at+1]+=(pos[1]-this.world[at+1])*reduction;
          this.world[at+2]+=(pos[2]-this.world[at+2])*reduction;
        }
        const pt=project(this.world[at],this.world[at+1],this.world[at+2]);
        const size=clamp((1.1+pt[2]*.3)*pt[3],.5,2.6);
        const warm=(i%19===0);
        ctx.fillStyle=warm?"rgba(216,255,132,.94)":pt[2]>0?"rgba(180,242,220,.82)":"rgba(136,184,171,.42)";
        ctx.fillRect(pt[0],pt[1],size,size);
        if(warm)glow.push([pt[0],pt[1]]);
      }
      if(!this.mobile.matches){
        ctx.globalCompositeOperation="screen";
        for(let i=0;i<glow.length;i+=3){
          const [x,y]=glow[i];
          const g=ctx.createRadialGradient(x,y,0,x,y,10);
          g.addColorStop(0,"rgba(215,255,158,.20)");g.addColorStop(1,"rgba(215,255,158,0)");
          ctx.fillStyle=g;ctx.fillRect(x-10,y-10,20,20);
        }
        ctx.globalCompositeOperation="source-over";
      }
      ctx.restore();
    }
  }
  window.FAOrb=FAOrb;
})();
