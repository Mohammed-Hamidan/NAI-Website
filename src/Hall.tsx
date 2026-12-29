const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export default function Hall() {
  return (
    <svg
      className="hall"
      preserveAspectRatio="xMinYMax slice"
      viewBox="0 0 820 500"
      aria-hidden="true"
    >
      <defs>
        {[
          ["sky", "#dd985b", "#ffe7a6"],
          ["wall", "#052f39", "#197778"],
          ["chair", "#237877", "#06333d"],
          ["wood", "#f3bd74", "#994b26"],
          ["floor", "#edb469", "#306467"],
          ["fade", "#073f4500", "#073f45"],
        ].map(([id, a, b]) => (
          <linearGradient
            id={id}
            key={id}
            x2={id === "fade" ? "100%" : "25%"}
            y2={id === "fade" ? "0%" : "100%"}
          >
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <clipPath id="windows">
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${i * 167 - 65} 323v-158a73 92 0 0 1 146 0v158Z`}
            />
          ))}
        </clipPath>
        <g id="seat">
          <path
            d="M-4 48V17Q-4 0 10 0H49Q63 0 63 15V48"
            fill="#031f2b"
            stroke="#528884"
          />
          <rect width="60" height="53" rx="11" y="3" fill="url(#chair)" />
          <path d="M0 30V15Q0 3 12 3H47" stroke="#d6b779" fill="none" />
          <path d="M-7 34h8v19h-8z" fill="#99562d" />
          <rect x="-8" y="32" width="10" height="4" fill="#efb773" rx="2" />
        </g>
        <g id="palm" fill="#356464">
          <path d="M-5 0Q3 -70 0 -105Q8 -73 4 0" />
          {range(10).map((i) => (
            <path
              key={i}
              transform={`translate(0 -102) rotate(${i * 29 - 128})`}
              d="M0 0Q-9 -36 29 -52Q11 -36 11 -25L7 -29L8 -19L4 -23Z"
            />
          ))}
        </g>
      </defs>
      <path fill="url(#wall)" d="M0 0h820v500H0z" />
      {range(5).map((i) => (
        <g key={i} transform={`translate(${i * 167 - 65})`}>
          <path
            d="M-8 317V164a81 104 0 0 1 162 0v153"
            fill="none"
            stroke="#b7985c"
          />
          <path
            d="M-2 320V165a75 94 0 0 1 150 0v155"
            fill="none"
            stroke="#032831"
            strokeWidth="6"
          />
          <path d="M146 165h21l-4 10h-13zM150 176h3v143h-3z" fill="#bf9757" />
        </g>
      ))}
      <g clipPath="url(#windows)">
        <rect width="650" height="330" fill="url(#sky)" />
        <circle cx="350" cy="168" r="53" fill="#fff4c6" />
        {[65, 82, 102, 128].map((r) => (
          <circle
            key={r}
            cx="350"
            cy="168"
            r={r}
            fill="none"
            stroke="#fff3ba"
            opacity=".48"
          />
        ))}
        <path
          fill="#ffebbb"
          d="M20 157h277l-61 -5 -53 -1 -24 -6 -46 7zm330 52h255l-72 -6 -26 -4 -51 6z"
        />
        <path d="M0 254Q160 212 301 247T672 236V330H0" fill="#ce9661" />
        {[0, 1, 2].map((j) => (
          <g key={j} fill={["#e5ac71", "#b77a50", "#796955"][j]}>
            {range(21).map((i) => (
              <rect
                key={i}
                x={i * 32}
                y={230 + j * 24 + 17 * Math.sin(i * 5 + j * 4)}
                width="34"
                height="98"
              />
            ))}
          </g>
        ))}
        <path
          d="M154 282v-35h6a36 36 0 0 1 72 0h6v35m-6 -12v-76l-4 -6h5l4 -29 5 29h4l-4 6v76M196 214v-16"
          fill="#a46a45"
          stroke="#a46a45"
        />
        <use href="#palm" transform="translate(91 324) scale(1.3)" />
        <use href="#palm" transform="translate(127 328) scale(.75)" />
        <use href="#palm" transform="translate(407 330) scale(.72)" />
        <path
          d="M277 155q9 -3 15 5q4 -8 15 -7m-42 -18q6 -1 10 4q4 -5 9 -5"
          fill="none"
          stroke="#8b603b"
          strokeWidth="2"
        />
      </g>
      <path fill="#062f36" d="M0 313h790v187H0z" />
      <path d="M0 318h650l120 65H0" fill="url(#floor)" />
      <path
        d="M0 384h680l20 11H0m0 11h704l30 13H0"
        fill="#276263"
        stroke="#e3aa65"
      />
      {[87, 254, 421, 588].map((x, i) => (
        <g
          key={x}
          transform={`translate(${x} ${i % 2 ? 39 : 74})`}
          fill="#edbb71"
        >
          <path d="M0 0v-100" stroke="#eac780" />
          <path d="M-4 -7h8l2 10 15 12h-42L-6 3Z" />
          <ellipse cy="15" rx="19" ry="3" fill="#fff2b5" />
        </g>
      ))}
      <g transform="translate(460 226)">
        <path
          d="M56 22Q55 -16 23 -16"
          stroke="#032930"
          strokeWidth="4"
          fill="none"
        />
        <rect x="14" y="-20" width="16" height="8" rx="4" fill="#052b30" />
        <path fill="#522e21" d="M0 18h104v12H0zm9 107h86v9H9z" />
        <path d="M10 29h84l-12 97H22" fill="url(#wood)" />
        <path
          d="M26 36h52l-6 80H32Z"
          fill="#084247"
          stroke="#ffdf8a"
          strokeWidth="2"
        />
        <path d="M0 19h104M10 126h84" stroke="#ffdc94" strokeWidth="3" />
      </g>
      {range(5).map((j) => (
        <g
          key={j}
          transform={`translate(${-28 - j * 13} ${340 + j * 33}) scale(${0.71 + j * 0.15})`}
        >
          {range(15).map((i) => (
            <use
              key={i}
              href="#seat"
              x={i * 71 + (i > 7 ? 100 : 0)}
              y={Math.sin(i * 0.32) * 17}
            />
          ))}
        </g>
      ))}
      <rect x="530" width="291" height="500" fill="url(#fade)" />
    </svg>
  );
}
