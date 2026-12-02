/* 为没有照片的回忆生成一幅随花而生的水彩小画 */
(function () {
  "use strict";

  let artCount = 0;
  const palettes = {
    flowers: { sky1: "#f4ead8", sky2: "#d8cdb9", deep: "#71816a", table: "#b7a48a", light: "#fff6df" },
    kitchen: { sky1: "#eee0c6", sky2: "#cdb99b", deep: "#70806b", table: "#d1b897", light: "#fff5d9" },
    door:    { sky1: "#d7ccb7", sky2: "#b9aa90", deep: "#655f51", table: "#8d7a62", light: "#f3cb87" },
    sea:     { sky1: "#d9dfd7", sky2: "#aebfc1", deep: "#6e8b8f", table: "#b8a588", light: "#f6dcae" },
    portrait:{ sky1: "#e4d3ce", sky2: "#c7b2ac", deep: "#806b69", table: "#b3977d", light: "#fff1d8" },
    dinner:  { sky1: "#5e6652", sky2: "#445042", deep: "#27352b", table: "#897a61", light: "#f2e2c5" }
  };

  function color(value) {
    return /^#[0-9a-f]{6}$/i.test(value || "") ? value : "#c58a7f";
  }

  function frame(kind, accent, content) {
    const p = palettes[kind] || palettes.flowers;
    const id = "memory-art-" + (++artCount);
    return `
      <svg class="photo-art" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="${p.sky1}"/><stop offset="1" stop-color="${p.sky2}"/>
          </linearGradient>
          <radialGradient id="${id}-glow" cx=".68" cy=".2" r=".65">
            <stop offset="0" stop-color="${p.light}" stop-opacity=".85"/><stop offset="1" stop-color="${p.light}" stop-opacity="0"/>
          </radialGradient>
          <filter id="${id}-grain">
            <feTurbulence type="fractalNoise" baseFrequency=".92" numOctaves="3" stitchTiles="stitch"/>
            <feColorMatrix type="saturate" values="0"/>
            <feComponentTransfer><feFuncA type="linear" slope=".09"/></feComponentTransfer>
          </filter>
          <filter id="${id}-blur"><feGaussianBlur stdDeviation="18"/></filter>
        </defs>
        <rect width="600" height="600" fill="url(#${id}-sky)"/>
        <rect width="600" height="600" fill="url(#${id}-glow)"/>
        ${content(p, accent)}
        <rect width="600" height="600" filter="url(#${id}-grain)" opacity=".45" style="mix-blend-mode:soft-light"/>
        <rect x="14" y="14" width="572" height="572" fill="none" stroke="#fff" stroke-opacity=".13"/>
      </svg>`;
  }

  function stem(x1, y1, x2, y2, bend) {
    return `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + (bend || 0)} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="#667a60" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>`;
  }

  function leaf(x, y, rotate, scale) {
    return `<ellipse cx="${x}" cy="${y}" rx="${14 * (scale || 1)}" ry="${5 * (scale || 1)}" fill="#748569" opacity=".86" transform="rotate(${rotate || 0} ${x} ${y})"/>`;
  }

  const painters = {
    flowers(p, accent) {
      return `
        <path d="M0 454 C138 426 241 452 346 449 C458 446 526 424 600 443 L600 600 L0 600Z" fill="${p.table}"/>
        <path d="M0 484 C150 460 233 485 362 482 C480 479 542 459 600 476" fill="none" stroke="#fff8e9" stroke-opacity=".2" stroke-width="2"/>
        <ellipse cx="309" cy="523" rx="108" ry="19" fill="#5d5140" opacity=".16" filter="url(#memory-art-${artCount}-blur)"/>
        ${stem(300, 462, 236, 309, -38)}${stem(302, 458, 305, 268, 7)}${stem(306, 460, 378, 314, 34)}
        ${leaf(255, 388, -28, 1.2)}${leaf(338, 353, 36, 1.1)}${leaf(285, 324, -60, .9)}${leaf(323, 300, 58, .85)}
        <path d="M267 448 C253 490 259 527 286 536 C317 546 351 529 359 486 C363 462 345 445 310 438Z" fill="${accent}" opacity=".76"/>
        <path d="M278 452 C287 488 331 493 348 458" fill="none" stroke="#fff6e5" stroke-opacity=".42" stroke-width="3"/>
        <g transform="translate(235 292)" fill="${accent}">
          <ellipse rx="15" ry="34"/><ellipse rx="15" ry="34" transform="rotate(55)"/><ellipse rx="15" ry="34" transform="rotate(110)"/><ellipse rx="15" ry="34" transform="rotate(165)"/>
          <circle r="13" fill="#f6e8c9"/><circle r="5" fill="#c39b5a"/>
        </g>
        <g transform="translate(303 244)">
          <g fill="${accent}" opacity=".96"><circle cx="0" cy="-28" r="25"/><circle cx="25" cy="-8" r="25"/><circle cx="17" cy="21" r="25"/><circle cx="-17" cy="21" r="25"/><circle cx="-25" cy="-8" r="25"/></g>
          <circle r="17" fill="#f6e7c8" opacity=".82"/><circle r="6" fill="#c39b5a"/>
        </g>
        <g transform="translate(380 300)" fill="#f8eddb">
          <ellipse rx="11" ry="24"/><ellipse rx="11" ry="24" transform="rotate(60)"/><ellipse rx="11" ry="24" transform="rotate(120)"/><ellipse rx="11" ry="24" transform="rotate(180)"/><ellipse rx="11" ry="24" transform="rotate(240)"/><ellipse rx="11" ry="24" transform="rotate(300)"/>
          <circle r="7" fill="#d6b45e"/>
        </g>
        <circle cx="178" cy="202" r="68" fill="#fff3d3" opacity=".2" filter="url(#memory-art-${artCount}-blur)"/>
        <path d="M66 279 C112 243 151 255 178 286" fill="none" stroke="#829178" stroke-opacity=".3" stroke-width="2"/>
        <circle cx="177" cy="286" r="5" fill="#87947b" opacity=".42"/><circle cx="105" cy="261" r="4" fill="#87947b" opacity=".32"/>
      `;
    },

    kitchen(p, accent) {
      return `
        <rect x="74" y="72" width="452" height="320" fill="${p.light}" opacity=".38"/>
        <rect x="74" y="72" width="452" height="320" fill="none" stroke="#6f7b69" stroke-opacity=".4" stroke-width="4"/>
        <path d="M300 72V392M74 232H526" stroke="#6f7b69" stroke-opacity=".33" stroke-width="5"/>
        <g opacity=".34"><circle cx="153" cy="163" r="54" fill="#819673"/><circle cx="205" cy="139" r="38" fill="#9aaa84"/><circle cx="442" cy="172" r="67" fill="#71866b"/></g>
        <path d="M0 399 C137 381 250 407 373 394 C473 383 538 375 600 391 L600 600 L0 600Z" fill="${p.table}"/>
        <path d="M0 420 C141 404 242 423 362 413 C486 402 542 398 600 408" fill="none" stroke="#fff9e9" stroke-opacity=".25" stroke-width="2"/>
        <rect x="0" y="467" width="600" height="133" fill="#7f745f" opacity=".15"/>
        <g transform="translate(202 446)">
          <ellipse cx="60" cy="30" rx="72" ry="16" fill="#503f2f" opacity=".16"/>
          <path d="M17 3h82v30c0 23-18 36-41 36S17 56 17 33Z" fill="${accent}" opacity=".85"/>
          <path d="M99 9c28-2 31 37 2 38" fill="none" stroke="${accent}" stroke-width="10" opacity=".72"/>
          <path d="M33-18c-13-17 15-22 1-41M62-18c-12-18 14-23 1-41" fill="none" stroke="#fff7e6" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
        </g>
        <g transform="translate(393 461)">
          <ellipse cx="63" cy="24" rx="73" ry="15" fill="#4e3c2d" opacity=".13"/>
          <path d="M14 0h98c0 36-22 57-49 57S14 36 14 0Z" fill="#f3e4cc"/>
          <path d="M24 8h78" stroke="${p.deep}" stroke-opacity=".25" stroke-width="2"/>
          <path d="M45 25c17-19 40-18 54 2" fill="none" stroke="${accent}" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>
          <circle cx="84" cy="17" r="9" fill="#c89958" opacity=".7"/><circle cx="102" cy="26" r="7" fill="#89a174" opacity=".75"/>
        </g>
        <g transform="translate(503 413)">
          <rect x="0" y="15" width="46" height="89" rx="9" fill="#c9bda6" opacity=".65"/>
          <rect x="5" y="-2" width="36" height="23" rx="5" fill="${p.deep}" opacity=".53"/>
          <path d="M7 38h32M7 53h32M7 68h32" stroke="#fff8e8" stroke-opacity=".34" stroke-width="2"/>
          <circle cx="23" cy="84" r="4" fill="${accent}" opacity=".7"/>
        </g>
        <path d="M33 600 C28 517 48 470 33 416" fill="none" stroke="#61795f" stroke-width="3" opacity=".42"/>
        <ellipse cx="20" cy="467" rx="28" ry="10" fill="#61795f" opacity=".3" transform="rotate(-30 20 467)"/>
        <ellipse cx="45" cy="502" rx="31" ry="11" fill="#61795f" opacity=".27" transform="rotate(24 45 502)"/>
      `;
    },

    door(p, accent) {
      return `
        <path d="M0 0H600V525L0 550Z" fill="${p.sky2}" opacity=".33"/>
        <g stroke="#fff8e9" stroke-opacity=".14" stroke-width="2"><path d="M75 0V600M526 0V600M0 148H600M0 325H600"/></g>
        <path d="M132 520V235C132 143 201 88 275 88S418 143 418 235V520Z" fill="#574f43"/>
        <path d="M157 520V245C157 166 211 114 275 114S393 166 393 245V520Z" fill="${p.light}" opacity=".82"/>
        <path d="M157 520V245C157 166 211 114 275 114S393 166 393 245V520Z" fill="#f0b867" opacity=".18"/>
        <path d="M418 183L538 231V528L418 520Z" fill="${accent}" opacity=".53"/>
        <path d="M418 183L538 231V528L418 520Z" fill="none" stroke="#6f5d46" stroke-opacity=".3" stroke-width="3"/>
        <path d="M139 520H561L600 600H0Z" fill="${p.table}"/>
        <path d="M161 532 C221 504 291 505 348 520 C432 541 486 528 538 512" fill="none" stroke="#f5ead5" stroke-opacity=".22" stroke-width="4"/>
        <path d="M198 520 L319 523 L241 600 L125 600Z" fill="#f4cf8d" opacity=".34"/>
        <path d="M251 520 L389 520 L490 600 L302 600Z" fill="#f4cf8d" opacity=".27"/>
        <g transform="translate(68 437)">
          <path d="M0 15h88l-11 83H12Z" fill="#b07d5e" opacity=".72"/>
          <path d="M8 28h72" stroke="#f2e4cd" stroke-opacity=".25" stroke-width="3"/>
          <path d="M43 15C36-24 17-34 1-31M43 15C48-25 69-42 90-36M43 15C35-4 26-7 12-8M43 15C57 0 71-1 84 5" fill="none" stroke="#657c61" stroke-width="4" stroke-linecap="round"/>
          <g fill="${accent}" opacity=".8"><circle cx="2" cy="-33" r="10"/><circle cx="91" cy="-39" r="11"/><circle cx="12" cy="-10" r="7"/></g>
        </g>
        <g transform="translate(466 421)">
          <path d="M0 28h52l-7 72H9Z" fill="#d7c4a4" opacity=".85"/>
          <path d="M25 29C18-9 3-17-9-8M25 29C30-4 45-15 59-9" fill="none" stroke="#6a7c64" stroke-width="3"/>
          <circle cx="-8" cy="-9" r="7" fill="#8b9b7d"/><circle cx="60" cy="-10" r="6" fill="#8b9b7d"/>
        </g>
        <ellipse cx="301" cy="531" rx="196" ry="19" fill="#564633" opacity=".25" filter="url(#memory-art-${artCount}-blur)"/>
        <circle cx="463" cy="97" r="84" fill="#fff0c5" opacity=".17" filter="url(#memory-art-${artCount}-blur)"/>
      `;
    },

    sea(p, accent) {
      return `
        <rect y="290" width="600" height="235" fill="#839fa3" opacity=".72"/>
        <circle cx="429" cy="230" r="55" fill="${p.light}" opacity=".76"/>
        <circle cx="429" cy="230" r="100" fill="#f4dca4" opacity=".13" filter="url(#memory-art-${artCount}-blur)"/>
        <path d="M0 340 C106 329 183 342 270 337 C365 332 442 322 600 334" fill="none" stroke="#f5e9d1" stroke-opacity=".42" stroke-width="2"/>
        <path d="M0 379 C111 368 206 385 308 376 C408 367 507 376 600 365" fill="none" stroke="#f5e9d1" stroke-opacity=".23" stroke-width="2"/>
        <path d="M0 421 C135 406 226 426 361 412 C470 401 547 408 600 401" fill="none" stroke="#f5e9d1" stroke-opacity=".18" stroke-width="2"/>
        <path d="M0 526 C143 489 244 523 382 510 C481 501 549 488 600 502 L600 600 L0 600Z" fill="#c3ad8c"/>
        <path d="M0 551 C111 527 236 551 356 543 C461 536 548 523 600 532 L600 600 L0 600Z" fill="#ad997b" opacity=".85"/>
        <g fill="#4e554d" opacity=".87">
          <circle cx="407" cy="405" r="14"/>
          <path d="M385 522 C385 462 395 425 409 425 C425 425 434 464 434 522Z"/>
          <circle cx="455" cy="443" r="10"/>
          <path d="M442 522 C441 484 447 462 456 462 C466 462 471 486 471 522Z"/>
          <path d="M431 463 C438 457 446 457 451 461" fill="none" stroke="#4e554d" stroke-width="5" stroke-linecap="round"/>
        </g>
        <g fill="none" stroke="#f8edda" stroke-width="2" opacity=".44">
          <path d="M76 185c13-12 21-12 33 0 12-12 21-12 33 0M203 115c9-8 14-8 22 0 8-8 14-8 22 0M344 166c8-7 13-7 20 0 7-7 13-7 20 0"/>
        </g>
        <path d="M0 320 C83 309 137 313 196 320" fill="none" stroke="#e1c68e" stroke-opacity=".27" stroke-width="3"/>
        <path d="M488 540 C516 534 541 537 568 544" fill="none" stroke="#f2e3c9" stroke-opacity=".2" stroke-width="2"/>
      `;
    },

    portrait(p, accent) {
      return `
        <g stroke="#fff8e9" stroke-opacity=".13"><path d="M61 0V600M146 0V600M475 0V600M548 0V600"/><path d="M0 82H600M0 188H600"/></g>
        <ellipse cx="297" cy="272" rx="170" ry="220" fill="#5b4b3f" opacity=".13" filter="url(#memory-art-${artCount}-blur)"/>
        <ellipse cx="296" cy="267" rx="154" ry="203" fill="#b4956d" opacity=".8"/>
        <ellipse cx="296" cy="267" rx="135" ry="183" fill="${p.deep}" opacity=".6"/>
        <ellipse cx="296" cy="267" rx="118" ry="165" fill="#e6d6bf" opacity=".7"/>
        <ellipse cx="296" cy="267" rx="118" ry="165" fill="none" stroke="#fff4df" stroke-opacity=".3" stroke-width="2"/>
        <path d="M208 245 C242 190 354 180 389 250" fill="none" stroke="#fff4dc" stroke-opacity=".26" stroke-width="18" stroke-linecap="round"/>
        <path d="M186 442 C253 421 339 427 408 451 L437 600H157Z" fill="${p.table}"/>
        <path d="M159 456 C249 436 342 444 431 467" fill="none" stroke="#fff5e4" stroke-opacity=".25" stroke-width="3"/>
        <ellipse cx="305" cy="526" rx="125" ry="35" fill="#4f3e2f" opacity=".17"/>
        <g transform="translate(228 473)">
          <rect x="0" y="0" width="82" height="106" rx="5" fill="#f6ead5" transform="rotate(-8 41 53)"/>
          <path d="M13 21h57M13 36h48M13 51h55M13 66h37" stroke="${p.deep}" stroke-opacity=".27" stroke-width="2" transform="rotate(-8 41 53)"/>
          <path d="M35 82c20-18 26-5 34-13" fill="none" stroke="${accent}" stroke-opacity=".55" stroke-width="2" transform="rotate(-8 41 53)"/>
        </g>
        <g transform="translate(395 462)">
          <rect x="0" y="29" width="54" height="63" rx="4" fill="#d8c1a2" opacity=".8"/>
          <rect x="8" y="0" width="38" height="47" rx="9" fill="${accent}" opacity=".56"/>
          <rect x="15" y="-10" width="24" height="18" rx="4" fill="#6c5b49" opacity=".6"/>
          <path d="M2 40h50" stroke="#fff6e5" stroke-opacity=".32" stroke-width="2"/>
        </g>
        <g transform="translate(164 478)">
          <circle cx="0" cy="0" r="7" fill="#fbf0da"/><circle cx="16" cy="10" r="7" fill="#fbf0da"/><circle cx="32" cy="0" r="7" fill="#fbf0da"/><circle cx="48" cy="11" r="7" fill="#fbf0da"/><circle cx="64" cy="1" r="7" fill="#fbf0da"/>
        </g>
        <g transform="translate(118 421)">
          <path d="M45 85C31 41 41 10 67-6M47 50C19 43 7 25 10 2M47 50C72 43 86 26 84 1" fill="none" stroke="#66795f" stroke-width="3" opacity=".64"/>
          <g fill="${accent}" opacity=".66"><ellipse cx="10" cy="0" rx="10" ry="22" transform="rotate(-55 10 0)"/><ellipse cx="85" cy="-1" rx="10" ry="22" transform="rotate(52 85 -1)"/><ellipse cx="67" cy="-10" rx="9" ry="18"/></g>
        </g>
        <circle cx="458" cy="150" r="86" fill="#fff0ca" opacity=".19" filter="url(#memory-art-${artCount}-blur)"/>
      `;
    },

    dinner(p, accent) {
      return `
        <circle cx="300" cy="304" r="278" fill="${p.table}" opacity=".78"/>
        <circle cx="300" cy="304" r="261" fill="none" stroke="#f4e6cc" stroke-opacity=".16" stroke-width="2"/>
        <circle cx="300" cy="304" r="235" fill="#5a5a47" opacity=".13"/>
        <g opacity=".96">
          <circle cx="187" cy="218" r="87" fill="#eee0c8"/><circle cx="187" cy="218" r="65" fill="none" stroke="${p.deep}" stroke-opacity=".2"/>
          <path d="M159 208c19-24 42-22 54 4" fill="none" stroke="${accent}" stroke-opacity=".4" stroke-width="8" stroke-linecap="round"/>
          <circle cx="206" cy="225" r="10" fill="#b29258" opacity=".55"/>
          <circle cx="397" cy="189" r="75" fill="#eadbc2"/><circle cx="397" cy="189" r="54" fill="none" stroke="${p.deep}" stroke-opacity=".18"/>
          <path d="M363 190c15-21 35-20 50 1" fill="none" stroke="#788d6d" stroke-opacity=".58" stroke-width="7" stroke-linecap="round"/>
          <circle cx="300" cy="341" r="119" fill="#f4e8d3"/><circle cx="300" cy="341" r="98" fill="none" stroke="${accent}" stroke-opacity=".21" stroke-width="2"/>
          <path d="M242 342c20-43 88-51 120-4" fill="none" stroke="#9a845e" stroke-opacity=".4" stroke-width="8" stroke-linecap="round"/>
          <circle cx="270" cy="330" r="15" fill="${accent}" opacity=".46"/><circle cx="310" cy="321" r="13" fill="#c7a365" opacity=".55"/><circle cx="336" cy="345" r="12" fill="#7f936d" opacity=".54"/>
        </g>
        <g fill="#e9d9bf" opacity=".95">
          <path d="M101 410c25-20 48-17 57 1 8 19-12 37-34 35-22-1-36-21-23-36Z"/>
          <path d="M450 430c24-18 45-13 53 5 7 18-13 33-32 31-21-1-33-21-21-36Z"/>
        </g>
        <g fill="none" stroke="${p.deep}" stroke-opacity=".5" stroke-width="4" stroke-linecap="round">
          <path d="M94 363l66-19M96 374l68-17M470 368l-67-17M471 379l-67-18"/>
        </g>
        <g transform="translate(433 288)">
          <circle r="35" fill="#d9c4a5"/><circle r="25" fill="#6e7a61" opacity=".34"/><path d="M-26-6c-24-1-34-13-30-30 18-2 29 10 30 30Z" fill="none" stroke="#6a7d64" stroke-width="3"/>
        </g>
        <g transform="translate(87 248)">
          <path d="M0 0h57v46c0 24-13 37-29 37S0 70 0 46Z" fill="${accent}" opacity=".62"/>
          <path d="M56 10c22-1 22 30 0 29" fill="none" stroke="${accent}" stroke-width="7" opacity=".55"/>
          <path d="M18-14c-10-15 10-20 1-35M38-14c-9-16 9-20 1-35" fill="none" stroke="#f2e7d2" stroke-opacity=".24" stroke-width="4" stroke-linecap="round"/>
        </g>
        <circle cx="300" cy="304" r="287" fill="none" stroke="#f2e6cf" stroke-opacity=".12"/>
      `;
    }
  };

  window.createMemoryArt = function (memory) {
    const kind = painters[memory && memory.motif] ? memory.motif : "flowers";
    return frame(kind, color(memory && memory.color), painters[kind]);
  };
})();
