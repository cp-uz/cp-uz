import markup from './post-office.html?raw';
import { plan, starMap, pineMap, kruskal } from './tree';

const wishes = [
  [
    'WA',
    'wrong',
    'Sovg‘a qo‘shnining mo‘risiga tushdi.',
    'Yangi yilda barcha yaxshi xabarlar aynan sizning manzilingizga kelsin!',
    'Your gift landed in the neighbor’s chimney.',
    'May every bit of good news find your address this year!',
  ],
  [
    'TL',
    'time',
    'Qorbobo tirbandlikda. Bug‘ular aylanma yo‘l izlayapti.',
    '2027-yilda eng sekin kodingiz ham vaqt limitiga sig‘sin!',
    'Santa hit traffic. The reindeer are looking for a shortcut.',
    'May even your slowest solution beat the time limit in 2027!',
  ],
  [
    'ML',
    'stack',
    'Sovg‘alar xaltaga sig‘madi.',
    'Yangi yilda quvonchingiz ham limitdan oshsin!',
    'The presents won’t fit in the sack.',
    'May joy be the one thing that overflows in 2027!',
  ],
  [
    'CE',
    'parts',
    'Chana yig‘ilmadi. Bitta qavs yetishmayapti.',
    'Yangi yilda hamma rejangiz birinchi urinishda ishga tushsin!',
    'The sleigh won’t compile. One bracket is missing.',
    'May all your plans run on the first try this year!',
  ],
  [
    'RE',
    'spin',
    'Chana havoda nosozlikka uchradi.',
    '2027-yilda xatolar faqat sinov paytida uchrasin!',
    'The sleigh crashed in midair.',
    'May all your crashes happen in testing this year!',
  ],
  [
    'PS',
    'half',
    'Pechenyelarning yarmi pishdi. Qolgan yarmi kuyibdi.',
    'Yangi yilda yarim ballar ham to‘liq g‘alabaga aylansin!',
    'Half the cookies are perfect. The rest are charcoal.',
    'Here’s to turning partial scores into full marks!',
  ],
  [
    'RJ',
    'return',
    'Qorbobo xatni qaytardi. «Cheksiz sovg‘a» so‘rovi rad etildi.',
    '2027-yilda eng katta tilagingiz ham amalga oshsin!',
    'Santa declined your request for infinitely many presents.',
    'May even your biggest wish come true this year!',
  ],
  [
    'FL',
    'fall',
    'Sovg‘a qor uyumiga tushdi.',
    'Qor ostidan ham sizga atalgan yaxshilik topilsin!',
    'The parcel fell into a snowdrift.',
    'May you find a little magic even on the snowiest days!',
  ],
  [
    'IL',
    'time',
    'Qorbobo kamin yonida mizg‘ib qoldi.',
    'Yangi yilda sizga ham bemalol dam olish uchun vaqt yetarli bo‘lsin!',
    'Santa dozed off by the fireplace.',
    'May 2027 leave you plenty of time to rest, too!',
  ],
  [
    'IF',
    'parts',
    'Sovg‘a o‘raldi. Faqat lenta ichkarida qolibdi.',
    'Yangi yilingiz yoqimli kutilmagan voqealarga boy bo‘lsin!',
    'The gift is wrapped. The ribbon is inside the box.',
    'Wishing you a year full of delightful surprises!',
  ],
  [
    'SK',
    'fade',
    'Chana bu uyni o‘tkazib yubordi.',
    'Yangi yilda birorta ham yaxshi imkoniyat sizni chetlab o‘tmasin!',
    'The sleigh skipped this house.',
    'May no good opportunity pass you by this year!',
  ],
  [
    'HK',
    'return',
    'Kimdir Qorboboning ro‘yxatiga o‘zini ikki marta yozibdi.',
    'Yangi yilda halol g‘alabalaringiz ikki hissa ko‘paysin!',
    'Someone added their name to Santa’s list twice.',
    'Here’s to twice as many fair wins next year!',
  ],
  [
    'CR',
    'spin',
    'Chana to‘xtadi. Bug‘ular tanaffus e’lon qildi.',
    'Kuch yig‘ib, yangi yilda yanada balandroq parvoz qiling!',
    'The sleigh stopped. The reindeer called a break.',
    'Recharge and fly even higher in the new year!',
  ],
  [
    'SV',
    'lock',
    'Kimdir sovg‘ani muddatidan oldin ochmoqchi bo‘ldi.',
    'Yangi yil siz kutganingizdan ham ajoyib bo‘lsin!',
    'Someone tried to open a present before midnight.',
    'May the new year be even better than you imagined!',
  ],
  [
    'SB',
    'fly',
    'Sovg‘a yo‘lda. Qorbobo manzilingizni topdi!',
    'Yangi yilda siz ham orzularingizga eng qisqa yo‘lni toping!',
    'The gift is on its way. Santa found your address!',
    'May you find the shortest path to your dreams this year!',
  ],
  [
    'TS',
    'stack',
    'Chanaga sovg‘alar yuklanyapti…',
    '2027-yil sizga bir chana quvonch olib kelsin!',
    'Loading the sleigh with presents…',
    'May 2027 bring you a whole sleigh full of joy!',
  ],
  [
    'AC',
    'open',
    'Sovg‘a yetib keldi. Barcha testlardan o‘tdingiz!',
    'Yangi yilingiz muborak! 2027-yildagi ilk yechimingiz birinchi urinishdayoq AC olsin!',
    'Delivered! All tests passed.',
    'Happy New Year! May your first solution of 2027 pass on the first try!',
  ],
];
export function mountPostOffice(root: HTMLElement, lesson: string) {
  // This bundled illustration has no dynamic markup. Card text is inserted via textContent.
  root.innerHTML = markup;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const all = (s: string) => Array.from(root.querySelectorAll<SVGElement>(s));
  $<HTMLAnchorElement>('[data-lesson]').href = lesson;
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const state = { grown: false, post: false, delivery: 0, letter: 0, postLang: 'uz' };
  let animationId = 0;
  const cp = $('.cp');
  const svgNode = (parent: Element, tag: string, attr: Record<string, string | number>) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attr).forEach(([k, v]) => node.setAttribute(k, String(v)));
    parent.append(node);
    return node;
  };
  const wireGroup = $('[data-wires]'),
    starGroup = $('[data-stars]');
  const edges = plan.map(([a, b, weight]) => {
    const node = svgNode(wireGroup, 'line', { class: 'cp-wire' });
    svgNode(node, 'title', {}).textContent = weight + ' m';
    return { a, b, weight, node };
  });
  const stars = starMap.map((_, i) => {
    const g = svgNode(starGroup, 'g', {});
    svgNode(g, 'circle', { r: 12, fill: 'var(--blue)', opacity: 0.08 });
    const dot = svgNode(g, 'circle', { r: 6.3, class: 'cp-star' });
    dot.style.setProperty('--bulb', ['var(--spark)', 'var(--shine)', 'var(--glow)'][i % 3]);
    return { g, dot };
  });
  for (let i = 0; i < 60; i++) {
    const x = (i * 157 + 15) % 596,
      y = (i * 109 + 21) % 266;
    const flake = svgNode($('[data-flurry]'), 'circle', {
      r: i % 4 === 0 ? 2.8 : 1.7,
      cx: x,
      cy: y,
      fill: Math.abs(x - 300) < y * 0.6 ? 'var(--shine)' : 'var(--ice)',
    });
    flake.style.animationDelay = -((i * 1.317) % 3.6) + 's';
  }
  const red = $('[data-ornaments]');
  [
    [267, 82],
    [327, 88],
    [275, 125],
    [368, 139],
    [242, 142],
    [300, 165],
    [338, 174],
    [216, 213],
    [264, 215],
    [378, 219],
    [327, 226],
  ].forEach(([x, y], i) => {
    svgNode(red, 'circle', {
      cx: x,
      cy: y,
      r: 4.5,
      fill: ['var(--glow)', 'var(--spark)', 'var(--shine)'][i % 3],
    });
  });
  const steps = kruskal(edges, stars.length);
  function place(t: number) {
    const points = starMap.map(([x, y], i) => [
      x + (pineMap[i][0] - x) * t,
      y + (pineMap[i][1] - y) * t,
    ]);
    stars.forEach(({ g }, i) =>
      g.setAttribute('transform', 'translate(' + points[i].join(' ') + ')')
    );
    edges.forEach(({ node, a, b }) => {
      node.setAttribute('x1', String(points[a][0]));
      node.setAttribute('x2', String(points[b][0]));
      node.setAttribute('y1', String(points[a][1]));
      node.setAttribute('y2', String(points[b][1]));
    });
  }
  function selectEdge({ e, accepted, count, length }: (typeof steps)[number]) {
    e.node.classList.add(accepted ? 'chosen' : 'drop');
    if (accepted) {
      stars[e.a].dot.classList.add('awake');
      stars[e.b].dot.classList.add('awake');
    }
    $('[data-total]').textContent = length + ' m';
    $('[data-count]').textContent = count + ' / 20 qirra';
  }
  function clearSpare() {
    edges.forEach((e) => {
      if (!e.node.classList.contains('chosen')) e.node.classList.add('drop');
    });
  }
  function treeState(finished: boolean) {
    $('[data-gift]').hidden = !finished;
    cp.classList.toggle('grown', finished);
    edges.forEach(({ node }) => node.setAttribute('class', 'cp-wire'));
    stars.forEach(({ dot }) => dot.classList.remove('awake'));
    $('[data-total]').textContent = '0 m';
    $('[data-count]').textContent = '0 / 20 qirra';
    if (finished) {
      steps.forEach(selectEdge);
      clearSpare();
    }
    place(finished ? 1 : 0);
    $('[data-cp-title]').textContent = finished ? 'Yangi yilingiz muborak!' : 'Yulduzlarni ulaymiz';
    $('[data-cp-wish]').textContent = finished
      ? '2027 metr sim yetdi! Yangi yilda eng murakkab masalalarning ham sodda yechimini toping.'
      : '21 ta yulduzni bir-biriga ulash uchun eng kamida necha metr sim kerak?';
    $<HTMLButtonElement>('[data-run]').disabled = false;
    $('[data-run] span').textContent = finished ? '↻' : '▶';
    $('[data-btext]').textContent = finished ? 'Qayta ko‘rish' : 'Kruskalni boshlash';
    $('[data-say]').textContent = finished
      ? 'Kruskal algoritmi 20 ta qirrani tanladi. Jami 2027 metr. Yulduzlardan bayram archasi hosil bo‘ldi.'
      : '';
  }
  function startTree() {
    cancelAnimationFrame(animationId);
    const finish = () => {
      state.grown = true;
      treeState(true);
    };
    if (motion.matches) {
      finish();
      return;
    }
    state.grown = false;
    treeState(false);
    $<HTMLButtonElement>('[data-run]').disabled = true;
    $('[data-btext]').textContent = 'Ulanmoqda…';
    const start = performance.now(),
      duration = 4000;
    let cursor = 0,
      linkDone = false;
    function draw(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const stop = Math.min(steps.length, Math.ceil((t / 0.61) * steps.length));
      while (cursor < stop) selectEdge(steps[cursor++]);
      if (t >= 0.63 && !linkDone) {
        clearSpare();
        linkDone = true;
        $('[data-btext]').textContent = 'Tayyor…';
      }
      if (t > 0.66) {
        const p = (t - 0.66) / 0.34;
        place(p * p * (3 - 2 * p));
      }
      if (t >= 1 || motion.matches) finish();
      else animationId = requestAnimationFrame(draw);
    }
    animationId = requestAnimationFrame(draw);
  }
  const post = $('.cp-post');
  const picker = $<HTMLSelectElement>('[data-pick]');
  const seq = [0, 1, 2, 16, 3, 4, 5, 16, 6, 7, 8, 16, 9, 10, 11, 16, 12, 13, 14, 16, 15, 0, 3, 16];
  wishes.forEach(([code], i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = code;
    picker.append(opt);
  });
  for (let n = 0; n < 76; n++) {
    const flake = svgNode($('[data-postsnow]'), 'circle', {
      cx: (n * 179 + 5) % 597,
      cy: (n * 47 + 6) % 178,
      r: n % 4 ? 1.25 : 2.25,
      fill: 'var(--snowcap)',
      opacity: 0.7,
    });
    flake.style.animationDelay = -((n * 0.417) % 3.8) + 's';
  }
  all('.cp-more-boxes use').forEach((el, i) => (el.style.animationDelay = 0.68 + i * 0.105 + 's'));
  function showMail(animate = true) {
    post.hidden = !state.post;
    $('.cp-post-top').hidden = !state.post;
    $('.cp-area').hidden = state.post;
    $('[data-mail-link]').hidden = state.post;
    if (!state.post) return;
    const [code, effect, uz, uzWish, en, enWish] = wishes[state.letter];
    const english = state.postLang === 'en';
    post.lang = state.postLang;
    if (animate) post.classList.remove('reveal');
    post.dataset.effect = effect;
    $('[data-stamp]').textContent = code;
    $('[data-post-title]').textContent = english ? 'Holiday mail' : 'Bayram pochtasi';
    $('[data-toggle-language]').textContent = english ? 'UZ' : 'EN';
    $('[data-toggle-language]').setAttribute('aria-label', english ? 'O‘zbekcha' : 'English');
    $('[data-index]').textContent =
      (english ? 'Happy New Year!' : 'Yangi yil muborak!') +
      '  ·  ' +
      ((state.delivery % 4) + 1) +
      ' / 4';
    $('[data-punch]').textContent = english ? en : uz;
    $('[data-blessing]').textContent = english ? enWish : uzWish;
    $('[data-return]').textContent = state.grown
      ? english
        ? '← Tree'
        : '← Archa'
      : english
        ? '← Stars'
        : '← Yulduzlar';
    $('[data-next]').textContent =
      code === 'AC'
        ? english
          ? 'More wishes →'
          : 'Yana tabriklar →'
        : english
          ? 'Next card →'
          : 'Keyingi tabrik →';
    picker.setAttribute('aria-label', english ? 'Select verdict' : 'Verdiktni tanlash');
    picker.value = String(state.letter);
    if (animate) void post.offsetWidth;
    post.classList.add('reveal');
  }
  function openGift() {
    if ($<HTMLButtonElement>('[data-run]').disabled) {
      cancelAnimationFrame(animationId);
      state.grown = true;
      treeState(true);
    }
    if (state.letter === 16) {
      state.delivery = (state.delivery + 1) % seq.length;
      state.letter = seq[state.delivery];
    }
    state.post = true;
    showMail();
    $('[data-next]').focus({ preventScroll: true });
  }
  $('[data-return]').addEventListener('click', () => {
    state.post = false;
    showMail();
    $(state.grown ? '[data-gift]' : '[data-mail-link]').focus({ preventScroll: true });
  });
  $('[data-mail-link]').addEventListener('click', openGift);
  $('[data-gift]').addEventListener('click', openGift);
  $('[data-next]').addEventListener('click', () => {
    state.delivery = (state.delivery + 1) % seq.length;
    state.letter = seq[state.delivery];
    showMail();
  });
  $('[data-toggle-language]').addEventListener('click', () => {
    state.postLang = state.postLang === 'uz' ? 'en' : 'uz';
    showMail(false);
  });
  picker.addEventListener('change', () => {
    state.letter = Number(picker.value);
    state.delivery = seq.indexOf(state.letter);
    showMail();
  });
  $('[data-run]').addEventListener('click', startTree);
  treeState(false);
  showMail(false);
  return () => {
    cancelAnimationFrame(animationId);
    root.replaceChildren();
  };
}
