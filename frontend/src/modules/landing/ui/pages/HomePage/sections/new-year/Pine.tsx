import { useState, useEffect } from 'react';

import { plan, starMap, pineMap, kruskal } from './tree';

const steps = kruskal(
  plan.map(([a, b, weight]) => ({ a, b, weight })),
  starMap.length
);
const tree = steps.filter((step) => step.accepted);
const last = steps[steps.length - 1];

export default function Pine() {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFrame(1);
      return undefined;
    }
    const start = performance.now();
    let id: number;
    const draw = (now: number) => {
      const progress = Math.min(1, (now - start) / 3200);
      setFrame(progress);
      if (progress < 1) id = window.requestAnimationFrame(draw);
    };
    id = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(id);
  }, []);

  const step = steps[Math.floor(frame * steps.length) - 1];
  const t = Math.max(0, (frame - 0.55) / 0.45);
  const f = t * t * (3 - 2 * t);
  const points = starMap.map(([x, y], i) => [
    x + (pineMap[i][0] - x) * f,
    y + (pineMap[i][1] - y) * f,
  ]);

  return (
    <svg className="cp-pine" viewBox="0 0 640 315" aria-hidden="true">
      <g transform="translate(20 16)">
        {tree.slice(0, step?.count ?? 0).map(({ e }) => (
          <line
            key={e.a + '-' + e.b}
            x1={points[e.a][0]}
            y1={points[e.a][1]}
            x2={points[e.b][0]}
            y2={points[e.b][1]}
            stroke="#92e7d1"
            strokeWidth="3"
          />
        ))}
        {points.map(([cx, cy], i) => (
          <g key={starMap[i].join('-')} transform={`translate(${cx} ${cy})`}>
            <circle r={i ? 10 : 18} fill="#ffdf9d" opacity=".18" />
            <circle r={i ? 4 : 8} fill="#ffe4a7" />
          </g>
        ))}
      </g>
      <text x="514" y="282" textAnchor="middle" fontSize="22" fill="#f5f9ff" fontFamily="monospace">
        Σ = {frame === 1 ? last.length : (step?.length ?? 0)}
      </text>
    </svg>
  );
}
