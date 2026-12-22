import { snowman, truck } from './pixel-art.js?v=10';
import { HolidaySession } from './session.js?v=10';

export const extraMessages = {
  uz: {
    show: 'Qor odamni ko‘rsatish',
    hide: 'Qor odamni yashirish',
    play: 'Qor odam bilan o‘ynash',
    surprises: 'Bayram syurprizlari',
    times: '30 daqiqa · 1 soat · 2 soat',
  },
  cy: {
    show: 'Қор одамни кўрсатиш',
    hide: 'Қор одамни яшириш',
    play: 'Қор одам билан ўйнаш',
    surprises: 'Байрам сюрпризлари',
    times: '30 дақиқа · 1 соат · 2 соат',
  },
  ru: {
    show: 'Показывать снеговика',
    hide: 'Скрыть снеговика',
    play: 'Поиграть со снеговиком',
    surprises: 'Праздничные сюрпризы',
    times: '30 мин · 1 час · 2 часа',
  },
  en: {
    show: 'Show snowman',
    hide: 'Hide snowman',
    play: 'Play with the snowman',
    surprises: 'Holiday surprises',
    times: '30 min · 1 hour · 2 hours',
  },
};

const colors = ['#64c5ff', '#ffb636', '#ff627a', '#43d6be', '#b695ff'];
const markup = `
  <style>:host{display:none}</style>
  <div class="bounds">
    <div class="mascot">
      <button type="button" class="play" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home">${snowman}</button>
      <button type="button" class="hide"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8m0-8-8 8"/></svg></button>
      <div class="flakes" aria-hidden="true"></div>
    </div>
  </div>
  <div class="show" aria-hidden="true"></div>`;

function particle(parent, name, x, y, frames, duration, delay = 0) {
  const el = document.createElement('div');
  el.className = name;
  Object.assign(el.style, { left: x, top: y });
  parent.append(el);
  el.animate(frames, { duration, delay, fill: 'both' }).onfinish = () => el.remove();
  return el;
}

function burst(parent, x, y, delay = 0) {
  for (let i = 0; i < 18; i++) {
    const angle = (i * Math.PI) / 9;
    const radius = i % 2 ? 46 : 72;
    const dx = Math.round(radius * Math.cos(angle));
    const dy = Math.round(radius * Math.sin(angle));
    const spark = particle(
      parent,
      i % 3 ? 'spark' : 'star',
      x,
      y,
      [
        { transform: 'scale(.5)', opacity: 0 },
        { transform: `translate(${dx * 0.8}px,${dy * 0.8 - 14}px)`, opacity: 1, offset: 0.36 },
        { transform: `translate(${dx}px,${dy + 18}px) scale(.5)`, opacity: 0 },
      ],
      800 + (i % 4) * 80,
      delay,
    );
    spark.style.color = colors[i % colors.length];
  }
}

function celebrate(stage, index) {
  if (index === 0) {
    const delivery = particle(
      stage,
      'delivery',
      '0',
      'auto',
      [{ transform: 'translateX(-110%)' }, { transform: 'translateX(100vw)' }],
      Math.min(8500, 3200 + innerWidth * 3),
    );
    delivery.innerHTML = truck;
    return;
  }
  if (index === 1) {
    for (let i = 0; i < 5; i++) {
      particle(
        stage,
        'comet',
        36 + i * 15 + '%',
        '10%',
        [
          { transform: 'translate(0,0) rotate(-35deg)', opacity: 0 },
          { opacity: 1, offset: 0.22 },
          { opacity: 1, offset: 0.72 },
          { transform: 'translate(-32vw,22vw) rotate(-35deg)', opacity: 0 },
        ],
        1450,
        i * 390,
      );
    }
    return;
  }
  burst(stage, '15%', '33%');
  burst(stage, '82%', '24%', 560);
  burst(stage, '70%', '46%', 1100);
}

export class WinterExtras {
  constructor(owner) {
    this.owner = owner;
    this.host = document.createElement('div');
    this.host.dataset.winterExtras = '';
    const root = this.host.attachShadow({ mode: 'open' });
    root.innerHTML = markup;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('./extras.css?v=10', import.meta.url).href;
    root.append(link);
    this.bounds = root.querySelector('.bounds');
    this.mascot = root.querySelector('.mascot');
    this.play = root.querySelector('.play');
    this.hide = root.querySelector('.hide');
    this.flakes = root.querySelector('.flakes');
    this.show = root.querySelector('.show');
    // The header may clip fixed descendants. Keep interactive pixels separate from the snow canvas.
    document.body.append(this.host);

    // The header spans the workspace to the right of the desktop sidebar.
    const header = owner.scene.header;
    const footerSelector = owner.getAttribute('footer-selector');
    const footer = footerSelector ? document.querySelector(footerSelector) : owner.closest?.('.nexa-login')?.querySelector('.login-footer');
    const updateBounds = () => {
      const rect = header?.getBoundingClientRect();
      this.bounds.style.marginLeft = Math.max(0, rect?.left || 0) + 'px';
      this.bounds.style.marginTop = Math.max(0, rect?.bottom || 0) + 'px';
      this.bounds.style.marginBottom = (footer?.offsetHeight || 0) + 'px';
    };
    this.layout = new ResizeObserver(updateBounds);
    updateBounds();
    if (header) this.layout.observe(header);
    if (footer) this.layout.observe(footer);

    this.session = new HolidaySession((index) => celebrate(this.show, index));
    const opts = { signal: owner.events.signal };
    window.addEventListener('resize', updateBounds, opts);
    this.hide.addEventListener(
      'click',
      () => {
        owner.change({ snowman: false });
        const selector = owner.getAttribute('trigger-selector');
        const trigger = selector ? document.querySelector(selector) : owner.trigger;
        trigger?.focus({ preventScroll: true });
      },
      opts,
    );
    this.mascot.addEventListener(
      'pointermove',
      (e) => {
        if (!this.drag && e.pointerType !== 'touch') this.mascot.toggleAttribute('data-controls', true);
      },
      opts,
    );
    this.mascot.addEventListener(
      'pointerleave',
      (e) => {
        if (e.pointerType !== 'touch') this.hideControls();
      },
      opts,
    );
    this.play.addEventListener('pointerdown', (e) => this.startDrag(e), opts);
    this.play.addEventListener('pointermove', (e) => this.moveDrag(e), opts);
    this.play.addEventListener('pointerup', (e) => this.endDrag(e), opts);
    this.play.addEventListener('pointercancel', (e) => this.endDrag(e), opts);
    this.play.addEventListener('lostpointercapture', (e) => this.endDrag(e), opts);
    this.play.addEventListener('keydown', (e) => this.moveByKey(e), opts);
    this.play.addEventListener(
      'click',
      (e) => {
        if (e.detail && this.dragged) return;
        this.hideControls();
        if (e.detail && this.touch) {
          this.mascot.setAttribute('data-controls', '');
          this.controlsTimer = setTimeout(() => this.hideControls(), 2500);
        }
        this.jump();
      },
      opts,
    );
    const sync = () => this.syncSession();
    for (const event of ['focus', 'blur', 'online', 'offline', 'pageshow']) window.addEventListener(event, sync, opts);
    window.addEventListener('pagehide', () => this.session.pause(), opts);
    document.addEventListener('visibilitychange', sync, opts);
    owner.scene.motion.addEventListener('change', sync, opts);
  }

  hideControls() {
    clearTimeout(this.controlsTimer);
    this.mascot.removeAttribute('data-controls');
  }

  // Store fractions of the available travel so resize and rotation keep the same relative position.
  place(point) {
    const initialY = this.owner.hasAttribute('snowman-top') ? 0 : 1;
    this.mascot.style.setProperty('--x', (point?.x ?? 1) * 100 + '%');
    this.mascot.style.setProperty('--y', (point?.y ?? initialY) * 100 + '%');
  }

  positionFrom({ rect, area }, dx, dy) {
    const fraction = (offset, travel) => Math.max(0, Math.min(1, offset / Math.max(1, travel)));
    return {
      x: fraction(rect.left + dx - area.left, area.width - rect.width),
      y: fraction(rect.top + dy - area.top, area.height - rect.height),
    };
  }

  moveByKey(e) {
    if (this.drag || e.altKey || e.ctrlKey || e.metaKey) return;
    const direction = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
    if (!direction && e.key !== 'Home') return;
    e.preventDefault();
    const frame = { rect: this.mascot.getBoundingClientRect(), area: this.bounds.getBoundingClientRect() };
    this.owner.change({ snowmanPosition: direction ? this.positionFrom(frame, ...direction) : null });
  }

  startDrag(e) {
    if (!e.isPrimary || e.button !== 0 || this.drag) return;
    this.touch = e.pointerType === 'touch';
    this.dragged = false;
    const rect = this.mascot.getBoundingClientRect();
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, rect, area: this.bounds.getBoundingClientRect() };
    this.play.setPointerCapture(e.pointerId);
  }

  moveDrag(e) {
    const drag = this.drag;
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!this.dragged) {
      if (Math.hypot(dx, dy) < 6) return;
      this.dragged = true;
      this.hideControls();
      this.hop?.cancel();
      this.flakes.replaceChildren();
      this.mascot.setAttribute('data-dragging', '');
    }
    drag.point = this.positionFrom(drag, dx, dy);
    this.place(drag.point);
  }

  endDrag(e) {
    if (!this.drag || (e && this.drag.id !== e.pointerId)) return;
    if (e?.type === 'pointerup') this.moveDrag(e);
    const { id, point } = this.drag;
    this.drag = null;
    this.mascot.removeAttribute('data-dragging');
    if (this.play.hasPointerCapture(id)) this.play.releasePointerCapture(id);
    if (point && e?.type === 'pointerup') this.owner.change({ snowmanPosition: point });
    else this.place(this.owner.prefs.snowmanPosition);
  }

  sync(labels) {
    const { owner } = this;
    this.host.style.zIndex = owner.getAttribute('overlay-z') || '3';
    this.host.toggleAttribute('data-signed-in', owner.hasAttribute('user-id'));
    this.host.toggleAttribute('data-compact', owner.hasAttribute('compact-snow'));
    const reserved = Number(owner.getAttribute('overlay-bottom')) || 0;
    this.host.style.setProperty('--winter-reserved-bottom', Math.max(0, Math.min(reserved, 240)) + 'px');
    this.host.lang = owner.lang;
    this.mascot.hidden = owner.effect !== 'snow' || !owner.prefs.snowman;
    if (!this.drag) this.place(owner.prefs.snowmanPosition);
    this.play.setAttribute('aria-label', labels.play);
    this.hide.setAttribute('aria-label', labels.hide);
    this.hide.title = labels.hide;
    this.syncSession();
  }

  syncSession() {
    const { owner } = this;
    // Guest progress also belongs to the current tab, including on public sites.
    const user = owner.getAttribute('user-id') || 'guest';
    const reduced = owner.scene.motion.matches || owner.hasAttribute('reduced-motion');
    this.host.toggleAttribute('data-reduced', reduced);
    const active = !document.hidden && document.hasFocus() && navigator.onLine;
    if (!active || this.mascot.hidden) {
      this.endDrag();
      this.hideControls();
    }
    const enabled = Boolean(owner.effect && owner.prefs.surprises && !reduced && active);
    const key = owner.key + ':time:v1:' + user;
    if (!enabled || this.session.key !== key) this.show.replaceChildren();
    this.session.sync(key, enabled);
    if (this.mascot.hidden || reduced || document.hidden) {
      this.hop?.cancel();
      this.flakes.replaceChildren();
    }
  }

  jump() {
    this.mascot.dataset.color = ((Number(this.mascot.dataset.color) || 0) + 1) % 4;
    this.owner.player.chime();
    if (this.host.hasAttribute('data-reduced')) return;
    this.hop?.cancel();
    this.hop = this.play
      .querySelector('svg')
      .animate(
        [
          { transform: 'none' },
          { transform: 'scale(1.08,.88)', offset: 0.15 },
          { transform: 'translateY(-22px) rotate(-9deg)', offset: 0.45 },
          { transform: 'translateY(-16px) rotate(6deg)', offset: 0.62 },
          { transform: 'scale(1.08,.9)', offset: 0.82 },
          { transform: 'none' },
        ],
        { duration: 650, easing: 'ease-in-out' },
      );
    this.flakes.replaceChildren();
    burst(this.flakes, '50%', '38%');
  }

  destroy() {
    this.layout.disconnect();
    this.hideControls();
    this.endDrag();
    this.session.pause();
    this.hop?.cancel();
    this.flakes.replaceChildren();
    this.show.replaceChildren();
    this.host.remove();
  }
}
