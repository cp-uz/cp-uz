import { WinterScene } from './scene.js?v=10';
import { HolidayAudio } from './audio.js';
import { WinterExtras, extraMessages } from './extras.js?v=10';

const effects=['tree','snow','lights','frost','fireworks'];
const modes=[...effects,'random','off'];
const defaults={mode:'snow',sound:false,music:false,volume:45,musicVolume:30};
const messages={
  cy:['Янги йил','Байрам арчаси','Пиксел қор','Байрам чироқлари','Қировли ҳошия','Янги йил салюти','Тасодифий','Ўчириш','Овоз эффектлари','Байрам мусиқаси','Овоз баландлиги','Аввалги қўшиқ','Кейинги қўшиқ','Қор анимациясини ёқиш'],
  uz:['Yangi yil','Bayram archasi','Piksel qor','Bayram chiroqlari','Qirovli hoshiya','Yangi yil salyuti','Tasodifiy','O‘chirish','Ovoz effektlari','Bayram musiqasi','Ovoz balandligi','Avvalgi qo‘shiq','Keyingi qo‘shiq','Qor animatsiyasini yoqish'],
  ru:['Новый год','Праздничная ёлка','Пиксельный снег','Гирлянда','Морозные узоры','Новогодний салют','Случайный эффект','Выключить','Звуковые эффекты','Праздничная музыка','Громкость','Предыдущая композиция','Следующая композиция','Анимация снега'],
  en:['New Year','Holiday tree','Pixel snow','Festive lights','Frosted corners','New Year fireworks','Random','Disable','Sound effects','Holiday music','Volume','Previous track','Next track','Animate snow']
};
function preferences(key, startDisabled){
  let data;
  try{data=JSON.parse(localStorage.getItem(key));}catch{}
  const point=data?.snowmanPosition;
  const snowmanPosition=point && [point.x,point.y].every(n=>Number.isFinite(n) && n>=0 && n<=1)
    ? {x:point.x,y:point.y} : null;
  const level=(name)=>Number.isFinite(data?.[name])?Math.min(100,Math.max(0,data[name])):defaults[name];
  // Previously, animateSnow=false still allowed normal browsers to animate.
  const snowMotion = typeof data?.snowMotion === 'boolean' ? data.snowMotion : (data?.animateSnow === true ? true : null);
  return {mode:modes.includes(data?.mode)?data.mode:(startDisabled?'off':defaults.mode),sound:data?.sound===true,music:data?.music===true,volume:level('volume'),musicVolume:level('musicVolume'),
    snowman:data?.snowman!==false,surprises:data?.surprises!==false,snowmanPosition,snowMotion};
}
function choose(mode,previous){
  if(mode==='off') return null;
  if(mode!=='random') return mode;
  const options=effects.filter(value=>value!==previous);
  return options[Math.floor(Math.random()*options.length)];
}
const structure=`<button class="trigger" part="trigger" type="button" aria-haspopup="dialog" aria-expanded="false" popovertarget="settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20m-3-18 3 3 3-3m-6 16 3-3 3 3" id="arm"/><path d="M3.34 7 20.66 17M3.57 10.6l4.1-1.1-1.1-4.1m10.86 13.2-1.1-4.1 4.1-1.1M3.34 17 20.66 7M6.57 18.6l1.1-4.1-4.1-1.1m16.86-2.8-4.1-1.1 1.1-4.1"/></svg></button>
<div id="settings" part="panel" class="panel" popover="auto" role="dialog" aria-labelledby="title"><h2 id="title"></h2><fieldset></fieldset>
<label class="audio-row surprises-option"><span><span></span><small></small></span><input type="checkbox" data-field="surprises"></label>
<div class="audio"></div><div class="track"><button type="button" data-skip="-1">‹</button><span aria-live="polite"></span><button type="button" data-skip="1">›</button></div></div><i hidden></i>`;
class WinterHoliday extends HTMLElement{
  static observedAttributes=['lang','accent','surface','ink','muted','border','pine','gold','ice','reduced-motion','overlay-z','user-id','compact-snow','snowman-top','overlay-bottom'];
  connectedCallback(){
    if(this.events)return;
    const root=this.shadowRoot||this.attachShadow({mode:'open'});
    this.key=this.getAttribute('storage-key')||'winter:preferences:v1';
    this.prefs=preferences(this.key,this.hasAttribute('start-disabled'));this.effect=choose(this.prefs.mode);
    root.innerHTML=structure;
    const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./holiday.css?v=10',import.meta.url).href;root.prepend(link);
    this.trigger=root.querySelector('.trigger');this.panel=root.querySelector('.panel');this.probe=root.querySelector('i');
    this.langKey='';this.colors();this.events=new AbortController();
    const opts={signal:this.events.signal};
    this.scene=new WinterScene(this);this.player=new HolidayAudio(this);
    this.extras=new WinterExtras(this);
    this.updateUI();this.scene.select(this.effect);
    this.scene.motion.addEventListener('change',()=>this.updateUI(),opts);
    // Native popovers handle outside clicks, Escape and focus restoration across shadow roots.
    this.panel.addEventListener('beforetoggle',e=>{if(e.newState==='open'){this.colors();this.updateUI();this.position();}},opts);
    this.panel.addEventListener('toggle',()=>{const open=this.panel.matches(':popover-open');this.trigger.setAttribute('aria-expanded',String(open));if(open)this.position();},opts);
    root.addEventListener('click',e=>{
      const input=e.target;
      if(input.matches('input[type=radio]'))this.change({mode:input.value});
      const skip=input.closest('[data-skip]');if(skip)this.player.skip(Number(skip.dataset.skip));
    },opts);
    root.addEventListener('input',e=>{
      const field=e.target.dataset.field;
      if(field)this.change({[field]:e.target.type==='checkbox'?e.target.checked:Number(e.target.value)});
    },opts);
    window.addEventListener('resize',()=>{if(this.panel.matches(':popover-open'))this.position();},opts);
    window.addEventListener('storage',e=>{
      if(e.key!==null && e.key!==this.key)return;
      const old=this.prefs;this.prefs=preferences(this.key,this.hasAttribute('start-disabled'));
      if(this.prefs.mode!==old.mode){this.effect=choose(this.prefs.mode,this.effect);this.scene.select(this.effect);}
      else if(this.effect==='snow' && this.prefs.snowMotion!==old.snowMotion)this.scene.refresh();
      this.player.sync();this.updateUI();
    },opts);
    const unlock=()=>this.player.sync(true);
    // A saved soundtrack may resume after a gesture. Audio never starts by default.
    document.addEventListener('pointerdown',unlock,{...opts,once:true});
    document.addEventListener('keydown',unlock,{...opts,once:true});
    this.observer=new MutationObserver(()=>this.appearance());
    for(const target of [document.documentElement,document.body])
      this.observer.observe(target,{attributes:true,attributeFilter:['lang','class','style','data-theme','data-mode','data-color-scheme','data-kep-color-scheme','data-mui-color-scheme','data-aurora-color-scheme']});
  }
  disconnectedCallback(){
    this.extras?.destroy();this.extras=null;
    this.events?.abort();this.events=null;this.observer?.disconnect();this.scene?.stop();this.player?.destroy();this.scene=this.player=null;
  }
  attributeChangedCallback(){if(this.events)this.appearance();}
  appearance(){this.colors();this.scene?.refresh();this.updateUI();}
  colors(){
    const dark=(()=>{const channels=getComputedStyle(this).color.match(/[\d.]+/g)||[];return Number(channels[0])+Number(channels[1])+Number(channels[2])>475;})();
    const palette={accent:dark?'#91d7de':'#276876',surface:dark?'#18202a':'#ffffff',ink:dark?'#eaf0f5':'#17262f',muted:dark?'#a2b3bf':'#52616d',border:dark?'#374653':'#d4dee2',pine:'#53967b',gold:dark?'#f2c782':'#996324',ice:dark?'#a8e2e7':'#5393a0'};
    for(const [key,fallback] of Object.entries(palette))this.style.setProperty('--winter-'+key,this.getAttribute(key)||fallback);
  }
  palette(){
    const get=key=>{this.probe.style.color='var(--winter-'+key+')';return getComputedStyle(this.probe).color;};
    return {ink:get('ink'),pine:get('pine'),gold:get('gold'),ice:get('ice'),frost:get('muted')};
  }
  position(){
    const r=this.trigger.getBoundingClientRect(), w=Math.min(270,innerWidth-16);
    this.panel.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';
    const h=this.panel.offsetHeight||400;
    this.panel.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom+6))+'px';
  }
  get musicEnabled(){return !!this.prefs?.music && this.prefs.mode!=='off';}
  pauseMusic(){if(this.prefs?.music)this.change({music:false});}
  change(patch){
    this.prefs={...this.prefs,...patch};
    try{localStorage.setItem(this.key,JSON.stringify(this.prefs));}catch{}
    if('mode' in patch){this.effect=choose(this.prefs.mode,this.effect);this.scene.select(this.effect);}
    else if('snowMotion' in patch && this.effect==='snow')this.scene.refresh();
    if('mode' in patch||patch.sound===true)this.player.chime();
    this.player.sync(patch.music===true||('mode' in patch && this.musicEnabled));
    this.updateUI();
  }
  updateUI(){
    if(!this.panel||!this.player)return;
    const locale=(this.getAttribute('lang')||document.documentElement.lang||'uz').toLowerCase();
    const lang=locale==='oz'||locale.startsWith('uz-cyrl')?'cy':locale.split('-')[0];
    const t=messages[lang]||messages.en;
    const labels=extraMessages[lang]||extraMessages.en;
    if(this.langKey!==lang){
      this.langKey=lang;this.trigger.title=t[0];this.trigger.setAttribute('aria-label',t[0]);
      this.panel.querySelector('h2').textContent=t[0];
      const fields=this.panel.querySelector('fieldset');fields.setAttribute('aria-label',t[0]);
      fields.innerHTML=modes.map((mode,i)=>`<label class="option"><input type="radio" name="effect" value="${mode}"><span>${t[i+1]}</span><small></small></label>`).join('');
      fields.querySelector('[value="snow"]').parentElement.insertAdjacentHTML('afterend',
        `<label class="audio-row snow-animation-option">${t[13]}<input type="checkbox" data-field="snowMotion"></label>
        <label class="audio-row snowman-option">${labels.show}<input type="checkbox" data-field="snowman"></label>`);
      this.panel.querySelector('.surprises-option span span').textContent=labels.surprises;
      this.panel.querySelector('.surprises-option small').textContent=labels.times;
      this.panel.querySelector('.audio').innerHTML=[['sound','volume',t[8]],['music','musicVolume',t[9]]].map(([flag,volume,title])=>`<label class="audio-row">${title}<input type="checkbox" data-field="${flag}"></label><input type="range" min="0" max="100" step="5" data-field="${volume}" aria-label="${title} · ${t[10]}">`).join('');
      this.panel.querySelector('[data-skip="-1"]').setAttribute('aria-label',t[11]);
      this.panel.querySelector('[data-skip="1"]').setAttribute('aria-label',t[12]);
    }
    for(const input of this.panel.querySelectorAll('[type=radio]')){
      input.checked=input.value===this.prefs.mode;
      input.parentElement.querySelector('small').textContent=input.checked && input.value==='random'?t[effects.indexOf(this.effect)+1]:'';
    }
    for(const input of this.panel.querySelectorAll('[data-field]')){
      const key=input.dataset.field;
      input.disabled=!this.effect || (key==='snowMotion' && this.hasAttribute('reduced-motion'));
      if(input.type==='checkbox')input.checked=key==='snowMotion'?this.scene.isMoving('snow'):this.prefs[key];
      else {input.value=this.prefs[key];input.hidden=!this.effect||!this.prefs[key==='volume'?'sound':'music'];}
    }
    this.panel.querySelector('.track').hidden=!this.musicEnabled;
    this.panel.querySelector('.track span').textContent=this.player.title;
    this.panel.querySelector('.snow-animation-option').hidden=this.effect!=='snow';
    this.panel.querySelector('.snowman-option').hidden=this.effect!=='snow';
    this.extras.sync(labels);
    if(this.panel.matches(':popover-open'))this.position();
  }
}
if(!customElements.get('winter-holiday'))customElements.define('winter-holiday',WinterHoliday);
