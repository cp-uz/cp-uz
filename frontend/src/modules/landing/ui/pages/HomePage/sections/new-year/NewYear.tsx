import './post-office.css';

import { appRoutes } from 'shared/config';
import { useState, useEffect } from 'react';

import Link from '@mui/material/Link';
import Dialog from '@mui/material/Dialog';

import Pine from './Pine';
import WinterRail from './WinterRail';
import { wishes } from './post-office';

const seenKey = 'cpuz:new-year:2027:seen';
let seenHere = false;
const order = [16, 0, 1, 2, 16, 3, 4, 5, 16, 6, 7, 8, 16, 9, 10, 11, 16, 12, 13, 14, 16, 15];

function seen() {
  if (seenHere) return true;
  try {
    return localStorage.getItem(seenKey) === '1';
  } catch {
    return false;
  }
}

function markSeen() {
  seenHere = true;
  try {
    localStorage.setItem(seenKey, '1');
  } catch {
    // Still show the greeting only once while navigating in this tab.
  }
}

export default function NewYear() {
  const [mode, setMode] = useState<'closed' | 'auto' | 'manual'>('closed');
  const [english, setEnglish] = useState(false);
  const [tree, setTree] = useState(false);
  const [index, setIndex] = useState(0);
  const [code, title, text, enTitle, enText] = wishes[order[index]];

  useEffect(() => {
    if (seen()) return undefined;
    const delay = document.documentElement.dataset.loaderExperience === 'fact' ? 2100 : 350;
    const show = () => {
      if (document.visibilityState === 'visible' && !seen()) setMode('auto');
    };
    const id = window.setTimeout(() => {
      show();
      document.addEventListener('visibilitychange', show);
    }, delay);
    const sync = (event: StorageEvent) => {
      if (event.key === seenKey && event.newValue === '1') {
        setMode((current) => (current === 'auto' ? 'closed' : current));
      }
    };
    window.addEventListener('storage', sync);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('visibilitychange', show);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const close = () => {
    markSeen();
    setMode('closed');
  };
  return (
    <>
      <Link
        component="button"
        type="button"
        onClick={() => {
          setTree(false);
          setIndex(0);
          setMode('manual');
        }}
        sx={{ mt: 1.5, fontSize: '0.875rem', fontWeight: 600 }}
      >
        Yangi yil tabrigi
      </Link>
      <Dialog
        className="cp-holiday"
        aria-labelledby="cp-holiday-title"
        aria-describedby="cp-holiday-copy"
        open={mode !== 'closed'}
        maxWidth={false}
        onClose={close}
        slotProps={{ transition: { onEntered: markSeen }, paper: { lang: english ? 'en' : 'uz' } }}
      >
        <div className="cp-journey">
          {tree ? <Pine /> : <WinterRail />}
          <div className="cp-rail-top">
            <strong>
              cp<span>.</span>uz
            </strong>
            <button
              type="button"
              onClick={() => setEnglish(!english)}
              aria-label={english ? 'O‘zbekcha' : 'English'}
            >
              {english ? 'UZ' : 'EN'}
            </button>
            <button type="button" onClick={close} aria-label={english ? 'Close' : 'Yopish'}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M3 3l12 12M3 15L15 3" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </button>
          </div>
        </div>
        <div className="cp-letter">
          {tree ? (
            <span className="cp-code">Kruskal · DSU</span>
          ) : (
            <label className="cp-code">
              {english ? 'Verdict' : 'Verdikt'}
              <select
                value={order[index]}
                aria-label={english ? 'Verdict' : 'Verdikt'}
                onChange={(event) => setIndex(order.indexOf(Number(event.target.value)))}
              >
                {wishes.map(([verdict], id) => (
                  <option value={id} key={verdict}>
                    {verdict}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="cp-wish" key={tree ? 'pine' : code} aria-live="polite">
            <h2 id="cp-holiday-title">
              {tree
                ? english
                  ? 'A tree of 21 stars'
                  : '21 yulduzdan bir archa'
                : english
                  ? enTitle
                  : title}
            </h2>
            <p id="cp-holiday-copy">
              {tree
                ? english
                  ? 'Kruskal connects the stars with 20 edges. Their minimum total weight is exactly 2027.'
                  : 'Kruskal algoritmi yulduzlarni 20 ta qirra bilan bog‘laydi. Eng kichik jami vazn esa roppa-rosa 2027!'
                : english
                  ? enText
                  : text}
            </p>
          </div>
          <div className="cp-actions">
            <button type="button" className="cp-tree-switch" onClick={() => setTree(!tree)}>
              {tree
                ? english
                  ? '← Greetings'
                  : '← Tabriklar'
                : english
                  ? 'Kruskal’s tree'
                  : 'Kruskal archasi'}
            </button>
            {tree ? (
              <a href={appRoutes.algorithm('graph', 'mst_kruskal_with_dsu')}>
                {english ? 'Explore Kruskal' : 'Algoritmni o‘rganish'} →
              </a>
            ) : (
              <button type="button" onClick={() => setIndex((index + 1) % order.length)}>
                {english ? 'Next wish' : 'Keyingi tabrik'} <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </div>
      </Dialog>
    </>
  );
}
