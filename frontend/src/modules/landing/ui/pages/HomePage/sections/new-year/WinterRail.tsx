/** A winter night on the railway. The artwork scales as one continuous scene. */
export default function WinterRail() {
  return (
    <svg
      className="cp-rail"
      viewBox="0 0 720 314"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cp-dusk" x2="0" y2="1">
          <stop stopColor="#081f4b" />
          <stop offset=".51" stopColor="#326495" />
          <stop offset=".78" stopColor="#fcc296" />
        </linearGradient>
        <linearGradient id="cp-peaks" x2=".1" y2="1">
          <stop stopColor="#fff4db" />
          <stop offset="1" stopColor="#80b5e4" />
        </linearGradient>
        <path id="cp-fir" d="M0 0l-6 19 3-1-8 17 5-2-9 17 12-2v6h6v-6l12 2-10-17 6 2-8-17 4 1Z" />
        <path id="cp-shine" d="M0-8L1-1 6 0 1 1 0 8-1 1-6 0-1-1Z" />
        <g id="cp-wagon">
          <path fill="#bd3033" d="M0 2h74v20H0z" />
          <path fill="#ffc085" d="M0 17h74v1H0z" />
          <path fill="#162944" d="M-2 0h78v4H-2zM-1 21h78v3H-1z" />
          <path fill="#f1ebd9" d="M-2 0l4-2h68l6 2z" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={6 + i * 8}
              y="6"
              width="5"
              height="8"
              rx="1"
              fill={i === 2 ? '#ef9543' : '#fff0aa'}
            />
          ))}
          <path stroke="#091d3d" strokeWidth="4" d="M7 24h13m34 0h13" />
        </g>
        <pattern id="cp-arches" width="89" height="90" patternUnits="userSpaceOnUse" y="239">
          <path d="M0 0h89v90H77V45a32.5 32.5 0 0 0-65 0v45H0Z" fill="#0b2645" />
          <path d="M5 90V44a39 39 0 0 1 78 0v46" fill="none" stroke="#1a4266" strokeWidth="3" />
        </pattern>
      </defs>
      <path fill="url(#cp-dusk)" d="M0 0h720v314H0z" />
      <g fill="#fff6d7">
        {Array.from({ length: 98 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 173 + 37) % 719}
            cy={(i * i * 31 + 17 * i) % 184}
            r={i % 5 === 0 ? 1 : 0.65}
            opacity={0.35 + (i % 4) * 0.17}
          />
        ))}
        <circle cx="530" cy="97" r="31" opacity=".08" />
        <circle cx="530" cy="97" r="24" />
        <use href="#cp-shine" x="204" y="72" />
        <use href="#cp-shine" x="440" y="40" />
        <use href="#cp-shine" x="130" y="133" />
        <text
          x="360"
          y="132"
          fontSize="94"
          fontFamily="Georgia,serif"
          textAnchor="middle"
          letterSpacing="-4"
        >
          2027
        </text>
      </g>
      <path
        fill="#628cb4"
        d="M0 112l84 46 32-17 131 46 69-24 56 26 64-28 47 7 58-38 118 45 61-58v197H0Z"
      />
      <path
        fill="url(#cp-peaks)"
        d="M0 89l58 36 24-16 60 57 35-36 85 66 63 8 66 24 119-74 17 5 73-61 25 17 20-8 75 42v165H0Z"
      />
      <path
        fill="#3d6d9e"
        d="M0 100l43 39 39-30-12 35 18-12-6 23 70 38-14-16 39-47-9 30 10-6 30 47 59 1 22 24 105 10 116-82-12 25 30-12-9 20 81-89-14 48 17-17-15 39 57-61-14 38 89 41v128H0Z"
      />
      <path fill="#264e7e" d="M0 148q120 31 231 85t264-5Q653 149 720 168v146H0Z" />
      <path fill="#759fc5" d="M0 249q170-33 362 11t358-52v106H0Z" />
      <path fill="#ccdfee" d="M0 314v-20q143-28 249 0t231-12 240-22v54Z" />
      <path d="M0 239h720v75H0Z" fill="url(#cp-arches)" />
      <path fill="#081d38" d="M0 234h720v8H0Z" />
      <path stroke="#f8ead5" strokeWidth="3" d="M0 233h720" />
      <g className="cp-train">
        <g transform="translate(133 207)">
          {[0, 77, 154, 231].map((x) => (
            <use key={x} href="#cp-wagon" x={x} />
          ))}
          <path
            fill="#091d39"
            d="M308 5h37v17h-37zM348-4h26v8h20v-8h-3v-4h14v4h-3v9h6v11l10 8h-70Z"
          />
          <path fill="#b82f30" d="M348-2h24v19h-24zM346 18h65v3h-65z" />
          <path fill="#ffe399" d="M353 1h6v10h-6zM362 1h6v10h-6zM407 6h4v6h-4z" />
          <path fill="#fff2a3" opacity=".32" d="M411 7l78-10v22l-78-8z" />
          <path stroke="#d2e2f1" d="M346-4h28m2 7h21" />
          <g fill="#e2eef9" opacity=".8">
            <path d="M397-9q-1-13-18-12c-13 0-13-11-29-10-10 1-19-10-42-5q-36 4-75-3c20 12 67 11 81 10 25 6 37 8 47 7 17 9 28 0 36 13" />
            <path d="M309-42q-38-10-67 0 35-4 67 0M223-40l-39-6q22 7 39 6" />
          </g>
        </g>
      </g>
      <path fill="#092343" d="M0 205q73 9 181 86l125 23H0Zm720-24v133H432q165-41 288-133" />
      {[
        [-4, 138, 2.7],
        [36, 171, 1.8],
        [65, 115, 3.2],
        [112, 181, 1.9],
        [135, 221, 1.2],
        [160, 265, 0.68],
        [695, 97, 3.4],
        [638, 137, 2.6],
        [599, 196, 1.6],
        [568, 240, 0.88],
        [539, 264, 0.7],
      ].map(([x, y, s]) => (
        <use key={x} href="#cp-fir" transform={`translate(${x} ${y}) scale(${s})`} fill="#092343" />
      ))}
      <path fill="#e6eff9" d="M0 257q144 24 220 48l96 9H0Zm720 9q-110 14-161 36l-143 12h304Z" />
      <g className="cp-flakes" fill="white">
        {Array.from({ length: 45 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 133 + 131) % 720}
            cy={((i * 83) % 384) - 78}
            r={i % 4 === 0 ? 1.9 : 1}
            opacity=".7"
          />
        ))}
      </g>
    </svg>
  );
}
