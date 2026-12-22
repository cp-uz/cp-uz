import { viewportPaints, viewportAccents, revealTime } from './art.js?v=10';
import { PixelSnow } from './pixel-snow.js?v=10';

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
    this.onScroll = (event) => {
      // Grid scrolling cannot move the top-level application header.
      if (!this.effect || event.target !== document || this.scrollFrame) return;
      this.scrollFrame = requestAnimationFrame(() => {
        this.scrollFrame = 0;
        if (this.top() !== this.offset) this.refresh();
      });
    };
    this.abort = new AbortController();
    const options = {signal:this.abort.signal};
    this.motion.addEventListener('change', this.refresh, options);
    document.addEventListener('visibilitychange', this.refresh, options);
    window.addEventListener('resize', this.refresh, options);
    window.addEventListener('scroll', this.onScroll, {...options, passive:true});
    window.addEventListener('beforeprint', () => { this.printing = true; this.refresh(); }, options);
    window.addEventListener('afterprint', () => { this.printing = false; this.refresh(); }, options);
    this.header = (owner.getAttribute('header-selector') && document.querySelector(owner.getAttribute('header-selector'))) || owner.closest('header');
    this.observer = new ResizeObserver(this.refresh);
    if (this.header) this.observer.observe(this.header);
  }
  top() { return Math.max(0,Math.round(this.header?.getBoundingClientRect().bottom || 0)); }
  isMoving(effect) {
    if (this.owner.hasAttribute('reduced-motion')) return false;
    const preference = effect === 'snow' ? this.owner.prefs.snowMotion : null;
    return preference ?? !this.motion.matches;
  }
  select(effect) {
    this.snow?.pause();
    this.snow = effect === 'snow' ? new PixelSnow() : null;
    this.effect=effect;
    this.elapsed=0;
    this.refresh();
  }
  refresh() {
    this.snow?.pause();
    clearTimeout(this.timer);
    cancelAnimationFrame(this.raf);
    const c=this.canvas;
    c.style.display='none';
    c.removeAttribute('data-snow-interactive');
    if (!this.ctx || !this.effect || document.hidden || this.printing || !this.owner.isConnected) return;
    this.offset=this.top();
    const w=document.documentElement.clientWidth;
    const available=window.innerHeight-this.offset;
    const h=this.effect==='lights' ? Math.min(available,Math.max(30,Math.min(44,w*.03))) : available;
    if(w<1 || h<1) return;
    const snow=this.effect==='snow';
    // Keep a 1:1 CSS pixel grid for sprites. Bound the backing store on very large displays.
    const ratio = snow ? Math.min(1, Math.sqrt(4000000 / (w * h)))
      : Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1400000 / (w * h)));
    c.style.imageRendering = snow ? 'pixelated' : 'auto';
    c.style.opacity = snow ? '1' : '.86';
    c.width=Math.max(1,Math.round(w*ratio)); c.height=Math.max(1,Math.round(h*ratio));
    Object.assign(c.style,{display:'block',top:this.offset+'px',height:h+'px',zIndex:this.owner.getAttribute('overlay-z')||'2'});
    c.dataset.effect=this.effect;
    this.ctx.setTransform(c.width/w,0,0,c.height/h,0,0);
    const box={w,h,bay:{x:0,y:0,w,h}};
    const colors=this.owner.palette();
    const moving=this.isMoving(this.effect);
    if (snow) {
      c.toggleAttribute('data-snow-interactive', moving);
      this.snow.start(this.ctx, this.offset, ratio, colors.ink, moving, this.owner.hasAttribute('user-id') || this.owner.hasAttribute('compact-snow'));
      return;
    }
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
    this.snow?.pause();
    this.abort.abort();cancelAnimationFrame(this.scrollFrame);this.observer.disconnect();clearTimeout(this.timer);cancelAnimationFrame(this.raf);this.canvas.remove();
  }
}
