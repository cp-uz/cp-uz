import { viewportPaints, viewportAccents, revealTime } from './art.js';

export class WinterScene {
  constructor(owner) {
    this.owner = owner;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-hidden', 'true');
    this.canvas.dataset.winterDecoration = '';
    Object.assign(this.canvas.style, {position:'fixed', left:'0', right:'0', pointerEvents:'none', display:'none', width:'100%', opacity:'.86'});
    document.body.append(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.refresh = this.refresh.bind(this);
    this.onScroll = () => {
      const top = this.top();
      if (top !== this.offset) this.refresh();
    };
    this.abort = new AbortController();
    const options = {signal:this.abort.signal};
    this.motion.addEventListener('change', this.refresh, options);
    document.addEventListener('visibilitychange', this.refresh, options);
    window.addEventListener('resize', this.refresh, options);
    window.addEventListener('scroll', this.onScroll, {...options, passive:true, capture:true});
    window.addEventListener('beforeprint', () => { this.printing = true; this.refresh(); }, options);
    window.addEventListener('afterprint', () => { this.printing = false; this.refresh(); }, options);
    this.header = (owner.getAttribute('header-selector') && document.querySelector(owner.getAttribute('header-selector'))) || owner.closest('header');
    this.observer = new ResizeObserver(this.refresh);
    if (this.header) this.observer.observe(this.header);
  }
  top() { return Math.max(0,Math.round(this.header?.getBoundingClientRect().bottom || 0)); }
  select(effect) {
    this.effect=effect;
    this.elapsed=0;
    this.refresh();
  }
  refresh() {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.raf);
    const c=this.canvas;
    c.style.display='none';
    if (!this.ctx || !this.effect || document.hidden || this.printing || !this.owner.isConnected) return;
    this.offset=this.top();
    const w=document.documentElement.clientWidth;
    const available=window.innerHeight-this.offset;
    const h=this.effect==='lights' ? Math.min(available,Math.max(30,Math.min(44,w*.03))) : available;
    if(w<1 || h<1) return;
    const ratio=Math.min(devicePixelRatio || 1,1.5,Math.sqrt(1400000/(w*h)));
    c.width=Math.max(1,Math.round(w*ratio)); c.height=Math.max(1,Math.round(h*ratio));
    Object.assign(c.style,{display:'block',top:this.offset+'px',height:h+'px',zIndex:this.owner.getAttribute('overlay-z')||'2'});
    c.dataset.effect=this.effect;
    this.ctx.setTransform(c.width/w,0,0,c.height/h,0,0);
    const box={w,h,bay:{x:0,y:0,w,h}};
    const colors=this.owner.palette();
    const moving=!this.motion.matches && !this.owner.hasAttribute('reduced-motion');
    const effect=this.effect, accent=viewportAccents[effect];
    let last=performance.now(), layer;
    const draw=()=>{
      const now=performance.now();
      this.elapsed += now-last; last=now;
      const t=moving?this.elapsed:0;
      const ctx=this.ctx;
      ctx.clearRect(0,0,w,h);
      if(accent && moving && t>=revealTime[effect] && !layer){
        layer=document.createElement('canvas');layer.width=c.width;layer.height=c.height;
        const base=layer.getContext('2d');
        base.setTransform(c.width/w,0,0,c.height/h,0,0);
        viewportPaints[effect](base,box,colors,0,false);
      }
      ctx.save();
      if(layer) ctx.drawImage(layer,0,0,w,h);
      else viewportPaints[effect](ctx,box,colors,t,moving);
      if(accent) accent(ctx,box,colors,t,moving);
      ctx.restore();
      if(moving) this.timer=setTimeout(()=>{this.raf=requestAnimationFrame(draw);},accent?63:41);
    };
    draw();
  }
  stop() {
    this.abort.abort();this.observer.disconnect();clearTimeout(this.timer);cancelAnimationFrame(this.raf);this.canvas.remove();
  }
}
