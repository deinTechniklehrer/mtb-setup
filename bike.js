// Zeichnung eines Commencal Supreme DH V5 (29"/27,5"), Proportionen nach dem Seitenfoto des Herstellers. Einheit: 1/2400 der Fotobreite, y nach unten.
const BIKE = (() => {
  const f1 = v => v.toFixed(1), RW = [468, 1021], FW = [1903, 996], rad = Math.PI / 180;
  const pol = (c, r, a) => f1(c[0] + Math.cos(a) * r) + ' ' + f1(c[1] + Math.sin(a) * r);
  const C = (c, r, x) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" ${x}/>`;
  function wheel(c, R, rim, id) {
    const n = Math.round(R / 5.9), st = 2 * Math.PI / n; let out = '', sh = '', edge = '';
    for (let i = 0; i < n; i++) { // Mittelstollen als Silhouette, dahinter versetzt die Schulterstollen
      const a = i * st, w = st * (i % 2 ? .3 : .36), h = i % 2 ? R : R - 4, b = R - 19;
      out += `M${pol(c, b, a - w * 1.25)}L${pol(c, h, a - w)}L${pol(c, h, a + w)}L${pol(c, b, a + w * 1.25)}Z`;
      edge += `M${pol(c, h - 1.5, a - w)}L${pol(c, h - 1.5, a + w)}`;
      const s = a + st / 2, v = st * .27, i0 = R - (i % 2 ? 43 : 38);
      sh += `M${pol(c, i0, s - v)}L${pol(c, R - 21, s - v * 1.2)}L${pol(c, R - 21, s + v * 1.2)}L${pol(c, i0, s + v)}Z`;
    }
    let sp = '', np = ''; for (let i = 0; i < 28; i++) { const a = (i + .5) * 2 * Math.PI / 28, t = a + (i % 4 < 2 ? 1.25 : -1.25); sp += `M${pol(c, 25, t)}L${pol(c, rim - 22, a)}`; np += `M${pol(c, rim - 32, a)}L${pol(c, rim - 21, a)}`; }
    return `<g><path d="M${c[0] - R + 17} ${c[1]}a${R - 17} ${R - 17} 0 1 0 ${2 * R - 34} 0a${R - 17} ${R - 17} 0 1 0 ${34 - 2 * R} 0ZM${c[0] - rim + 4} ${c[1]}a${rim - 4} ${rim - 4} 0 1 0 ${2 * (rim - 4)} 0a${rim - 4} ${rim - 4} 0 1 0 ${-2 * (rim - 4)} 0Z" fill="url(#ty)" fill-rule="evenodd"/><path d="${out}" fill="#15191b"/><path d="${edge}" stroke="#6b767a" stroke-width="2.4" stroke-linecap="butt"/><path d="${sh}" fill="#3a4246"/>
${C(c, R - 50, 'fill="none" stroke="#2c3336" stroke-width="3"')}${C(c, rim + 7, 'fill="none" stroke="#434c50" stroke-width="2.5"')}
<path d="M${c[0] - rim} ${c[1]}a${rim} ${rim} 0 1 0 ${2 * rim} 0a${rim} ${rim} 0 1 0 ${-2 * rim} 0ZM${c[0] - rim + 23} ${c[1]}a${rim - 23} ${rim - 23} 0 1 1 ${2 * (rim - 23)} 0a${rim - 23} ${rim - 23} 0 1 1 ${-2 * (rim - 23)} 0Z" fill="url(#ri)"/>${C(c, rim - 1, 'fill="none" stroke="#6d787c" stroke-width="2"')}${C(c, rim - 23, 'fill="none" stroke="#0d1011" stroke-width="2"')}
<path d="M${c[0] - R + 17} ${c[1]}a${R - 17} ${R - 17} 0 1 0 ${2 * R - 34} 0a${R - 17} ${R - 17} 0 1 0 ${34 - 2 * R} 0ZM${c[0] - rim + 23} ${c[1]}a${rim - 23} ${rim - 23} 0 1 1 ${2 * (rim - 23)} 0a${rim - 23} ${rim - 23} 0 1 1 ${-2 * (rim - 23)} 0Z" fill="url(#gl)"/>
<path d="${sp}" stroke="var(--spk)" stroke-width="2.6"/><path d="${np}" stroke="#aab4b7" stroke-width="4"/></g>`;
  }
  function disc(c, R) { // gelochter Reibring, sechs geschwungene Arme, Innenstern
    const r = R - 29; let h = '', arm = '', wave = '';
    for (let i = 0; i < 180; i++) { const a = i * 2 * rad; wave += (i ? 'L' : 'M') + pol(c, R + 2.2 * Math.sin(a * 12), a); } wave += 'Z';
    for (let i = 0; i < 36; i++) { const a = i * 10 * rad; h += C([+f1(c[0] + Math.cos(a) * (r + 8 + (i % 3) * 7)), +f1(c[1] + Math.sin(a) * (r + 8 + (i % 3) * 7))], 3.5, ''); }
    for (let i = 0; i < 6; i++) { const a = i * 60 * rad; arm += `M${pol(c, 30, a)}Q${pol(c, 60, a + .12)} ${pol(c, r + 4, a + .62)}`; }
    return `<g><path d="${wave}M${c[0] - r} ${c[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z" fill="url(#di)" fill-rule="evenodd" stroke="#6c777b" stroke-width="1.5"/><g fill="#414b4f">${h}</g><path d="${arm}" stroke="#20272a" stroke-width="11" fill="none"/><path d="${arm}" stroke="#9aa5a9" stroke-width="6.5" fill="none"/>${C(c, 34, 'fill="#1c2224" stroke="#566065" stroke-width="2"')}</g>`;
  }
  const chain = d => `<path d="${d}" stroke="#2a3134" stroke-width="11" fill="none"/><path d="${d}" stroke="#b9c2c5" stroke-width="7" stroke-dasharray="9 5" fill="none"/>`;
  const teeth = (c, r, n, h) => { let d = ''; for (let i = 0; i < n * 2; i++) d += (i ? 'L' : 'M') + pol(c, i % 2 ? r : r + h, i * Math.PI / n); return d + 'Z'; };
  // Lineares Bauteil entlang einer Achse: Verlauf quer zur Achse gibt die Rundung
  const bar = (a, b, w, fill, rx = 4, x = '') => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[1] - a[1], b[0] - a[0]) / rad - 90; return `<rect x="${f1(-w / 2)}" y="0" width="${w}" height="${f1(L)}" rx="${rx}" fill="${fill}" transform="translate(${a[0]} ${a[1]}) rotate(${f1(g)})" ${x}/>`; };
  const cyl = (id, a, b, c) => `<linearGradient id="${id}"><stop offset="0" stop-color="${b}"/><stop offset=".28" stop-color="${a}"/><stop offset=".42" stop-color="${c}"/><stop offset=".6" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const LOOK = { fox: { tube: ['#c98a3c', '#7d4b12', '#f3c98a'], low: ['#f26a1b', '#a83e05', '#ffa466'], sp: '#ff7a24', dk: '#c24e0a', ac: '#f26a1b' }, rockshox: { tube: ['#59636a', '#1f2529', '#a9b5bb'], low: ['#d4242c', '#85090f', '#f5767b'], sp: '#dd2a31', dk: '#930d13', ac: '#dd2a31' }, ohlins: { tube: ['#d2a548', '#83601a', '#f7dd9a'], low: ['#2d3437', '#0e1213', '#69757a'], sp: '#f6c517', dk: '#ab8200', ac: '#f6c517' } };
  function svg(coil, bf, br) {
    const F = LOOK[bf], R = LOOK[br], ol = 'stroke="#7f8b8f" stroke-width="3" stroke-linejoin="round"';
    // Gabel: Achse der Standrohre
    const at = (t, o = 0) => [1507 + .4326 * t - .9016 * -o, 268 + .9016 * t - .4326 * o], P = (t, o) => at(t, o).map(f1).join(' ');
    const crown = (t, h, w0, w1) => `<path d="M${P(t, -w0)}L${P(t, w1)}L${P(t + h, w1)}L${P(t + h, -w0)}Z" fill="url(#bk)" stroke="#0b0e0f" stroke-width="3" stroke-linejoin="round"/><path d="M${P(t + 5, -w0 + 6)}L${P(t + 5, w1 - 6)}" stroke="#8a969a" stroke-width="2.5"/>`;
    const fork = `<g id="bf">${bar(at(8), at(470), 46, 'url(#ft)')}
<path d="M${P(446, -36)}L${P(446, 36)}L${P(486, 37)}L${P(800, 32)}Q${P(846, 42)} 1918 1000Q1922 1022 1900 1030L1886 1058L1846 1060L${P(800, -32)}L${P(486, -37)}Z" fill="url(#fl)" stroke="#0006" stroke-width="3" stroke-linejoin="round"/>
<path d="M${P(446, 20)}C1738 640 1744 590 1722 566C1738 560 1760 568 1762 592C1764 640 1752 690 1745 722Z" fill="${F.low[0]}" stroke="#0005" stroke-width="2.5"/>
${bar(at(441), at(460), 76, 'url(#bk)', 5)}<path d="M${P(600, -33)}L${P(600, 33)}M${P(616, -33)}L${P(616, 33)}" stroke="${bf === 'ohlins' ? F.ac : '#fff'}" stroke-width="7" opacity=".9"/><path d="M${P(520, 12)}L${P(780, 10)}" stroke="#fff" stroke-width="5" opacity=".28" stroke-linecap="round"/>
${crown(0, 32, 34, 34)}${crown(108, 20, 30, 34)}${crown(146, 36, 40, 40)}
${C([1903, 1006], 17, 'fill="#14181a" stroke="#7d898d" stroke-width="4"')}${C([1903, 1006], 6, 'fill="#aab4b7"')}</g>`;
    // Dämpfer: unten Luftkammer bzw. Feder, oben Kopf mit Ausgleichsbehälter
    const s0 = [1076, 764], s1 = [1022, 1000], q = Math.hypot(54, 236), e = [-54 / q, 236 / q], S = (t, o = 0) => [s0[0] + e[0] * t + e[1] * o, s0[1] + e[1] * t - e[0] * o], T = (t, o) => S(t, o).map(f1).join(' ');
    let sp = ''; if (coil) { const back = [], front = []; for (let i = 0; i < 7; i++) { const t = 58 + i * 22; front.push(`M${T(t, -43)}Q${T(t + 16, 0)} ${T(t + 11, 43)}`); if (i < 6) back.push(`M${T(t + 11, 43)}L${T(t + 22, -43)}`); } sp = [`<path d="${back.join('')}" stroke="${R.dk}" stroke-width="12" stroke-linecap="round" fill="none"/>`, `<path d="${front.join('')}" stroke="#0008" stroke-width="18" stroke-linecap="round" fill="none"/><path d="${front.join('')}" stroke="${R.sp}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="${front.join('')}" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round" fill="none" transform="translate(-1 -3)"/>`]; }
    const shock = `<g id="br">${bar(S(30), S(226), 34, 'url(#st)')}${coil ? sp[0] + bar(S(130), S(222), 46, 'url(#bk)', 6) + bar(S(44), S(56), 92, 'url(#bk)', 5) + sp[1] + bar(S(212), S(226), 96, 'url(#bk)', 5) : bar(S(106), S(226), 74, 'url(#bk)', 10, 'stroke="#0b0e0f" stroke-width="2"') + bar(S(104), S(116), 80, 'url(#bk)', 4) + `<path d="M${T(150, -35)}L${T(150, 35)}M${T(160, -35)}L${T(160, 35)}" stroke="${R.ac}" stroke-width="6"/>`}
<path d="M${T(8, -30)}L${T(6, 84)}L${T(40, 84)}L${T(46, -30)}Z" fill="url(#bk)" stroke="#0b0e0f" stroke-width="2.5" stroke-linejoin="round"/>${bar(S(36, 66), S(122, 66), 42, 'url(#bk)', 9, 'stroke="#0b0e0f" stroke-width="2"')}<path d="M${T(78, 46)}L${T(78, 86)}" stroke="${R.ac}" stroke-width="8"/>
${C(S(8, 74), 14, 'fill="#2f86ee" stroke="#0c3f80" stroke-width="3"')}${C(S(34, 46), 11, 'fill="#e1343a" stroke="#7a0e12" stroke-width="3"')}${[S(4), S(236)].map(p => C(p, 15, 'fill="#1d2325" stroke="#8d999d" stroke-width="4"')).join('')}</g>`;
    return `<defs><radialGradient id="ty"><stop offset=".8" stop-color="#1b2022"/><stop offset=".93" stop-color="#2e3538"/><stop offset="1" stop-color="#121617"/></radialGradient><linearGradient id="ri" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5559"/><stop offset=".5" stop-color="#1f2527"/><stop offset="1" stop-color="#333b3e"/></linearGradient><linearGradient id="gl" x1=".1" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".17"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="di" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2f3"/><stop offset=".45" stop-color="#9ca7ab"/><stop offset=".6" stop-color="#d7dee0"/><stop offset="1" stop-color="#8b979b"/></linearGradient><linearGradient id="fr" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef1f2"/><stop offset="1" stop-color="#c3ccd0"/></linearGradient><radialGradient id="gs"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>${cyl('bk', '#30383b', '#101415', '#66727a')}${cyl('ft', ...F.tube)}${cyl('fl', ...F.low)}${cyl('st', ...R.tube)}</defs>
<ellipse cx="${RW[0]}" cy="1408" rx="330" ry="17" fill="url(#gs)"/><ellipse cx="${FW[0]}" cy="1408" rx="350" ry="17" fill="url(#gs)"/>
<g fill="none">${disc([478, 1018], 112)}${wheel(RW, 384, 325, 'r')}${disc([1903, 998], 118)}${wheel(FW, 410, 347, 'f')}</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="M424 898L520 878L530 906L498 926L488 964L456 958L452 926Z" fill="url(#bk)" stroke="#0b0e0f" stroke-width="3"/>${C([470, 910], 9, 'fill="#8d999d"')}${C([503, 896], 7, 'fill="#8d999d"')}
<path d="M500 880C540 828 560 880 630 906" stroke="#15191b" stroke-width="7"/>
<path d="M1752 952L1796 930L1806 962L1794 1014L1770 1024L1758 992Z" fill="url(#bk)" stroke="#0b0e0f" stroke-width="3"/>${C([1775, 1008], 8, 'fill="#8d999d"')}
<path d="M1575 246C1612 268 1634 300 1650 340C1690 450 1700 520 1738 592M1738 760C1726 830 1740 900 1772 944" stroke="#15191b" stroke-width="7"/>
<path d="M1524 782C1566 720 1620 660 1690 622C1750 590 1794 590 1838 572L1830 606C1790 628 1740 634 1700 656C1640 690 1594 728 1552 792Z" fill="#1d2325" stroke="#4b565a" stroke-width="3"/>
<path d="${teeth([470, 1021], 50, 22, 5)}" fill="#22292b" stroke="#6e7a7e" stroke-width="2"/>${C([470, 1021], 36, 'stroke="#59646a" stroke-width="4"')}
${chain('M466 968L868 896')}${chain('M482 1212L938 1100')}
<path d="M455 1068L500 1092L528 1136L504 1160L470 1208L448 1196L470 1142L428 1094Z" fill="url(#bk)" stroke="#0b0e0f" stroke-width="3"/>${C([492, 1172], 17, 'fill="#14181a" stroke="#8d999d" stroke-width="4"')}${C([474, 1204], 17, 'fill="#14181a" stroke="#8d999d" stroke-width="4"')}
<path d="M946 824L982 838L962 926L918 1020L894 1008L930 900Z" fill="url(#bk)" stroke="#0b0e0f" stroke-width="3"/>
<path d="M902 620L938 608C948 644 966 672 1000 685L1018 680L1400 436C1440 412 1466 380 1474 330L1516 322L1556 432C1560 448 1520 456 1496 470L1480 480L1226 892C1206 930 1188 968 1164 1000C1150 1020 1130 1026 1100 1026L960 1044L930 1010L948 930L990 820L974 770L950 730Z
M1046 690L1018 770C1012 752 1002 748 986 744C992 720 1020 704 1046 690Z M1112 642L1084 720C1060 800 1020 880 1000 938C1010 962 1030 982 1062 998L1108 996C1134 992 1146 972 1160 948L1190 906L1458 462C1464 436 1456 426 1440 426Z" fill="url(#fr)" fill-rule="evenodd" ${ol}/>
<path d="M1010 694L1410 440M1454 478L1196 902" stroke="#fff" stroke-width="5" opacity=".9"/><path d="M1232 884L1228 898C1210 934 1188 976 1168 1002L1146 1012L1180 964L1216 900Z" fill="#1b2123"/>
<path d="M1474 330L1516 322L1556 432L1512 446Z" fill="#dfe5e7" ${ol}/>
<path d="M938 762C900 770 860 790 750 838L494 950C474 960 466 980 446 1012C434 1032 440 1046 462 1046L900 1048C924 1048 934 1018 906 1014L570 1012C540 1010 520 1012 504 1006C496 998 512 974 534 962L800 868L950 822C980 812 974 758 938 762Z" fill="url(#fr)" ${ol}/>
<path d="M580 1012L820 1012L812 1024L700 1026L682 1048L622 1046Z" fill="#1b2123"/><path d="M546 954L790 862L784 876L570 962Z" fill="#1b2123"/>
<path d="M942 792L1000 800" stroke="#0b0e0f" stroke-width="58"/><path d="M948 792L1000 800" stroke="#2a3235" stroke-width="50"/>${C([943, 792], 30, 'fill="#eef1f2" stroke="#7f8b8f" stroke-width="3"')}${[[943, 792], [458, 1031], [515, 1031], [913, 1032]].map(p => C(p, 12, 'fill="#1b2123" stroke="#8d999d" stroke-width="3"')).join('')}
</g>${shock}
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M838 902C850 882 882 878 896 886L908 922L884 912Z" fill="#1d2325" stroke="#4b565a" stroke-width="2.5"/><path d="${teeth([879, 932], 25, 12, 6)}" fill="#262d30" stroke="#8d999d" stroke-width="2"/>${C([879, 932], 8, 'fill="#aab4b7"')}
${chain('M890 904C930 920 960 944 1010 966')}<path d="${teeth([961, 1026], 71, 34, 6)}" fill="#15191b" stroke="#8d999d" stroke-width="2.5"/>${C([961, 1026], 58, 'stroke="#465156" stroke-width="3"')}${[0, 1, 2, 3, 4].map(i => { const a = (i * 72 + 20) * rad; return `<path d="M${pol([961, 1026], 26, a)}L${pol([961, 1026], 54, a)}" stroke="#465156" stroke-width="15"/>`; }).join('')}
<path d="M838 1064L900 1062L916 1098L880 1100Z" fill="#1d2325" stroke="#4b565a" stroke-width="2.5"/>
<path d="M961 998C1010 998 1080 1000 1138 1000C1166 1000 1168 1038 1140 1040C1080 1044 1010 1054 961 1054C924 1054 924 998 961 998Z" fill="#262d30" stroke="#0b0e0f" stroke-width="3"/><path d="M990 1012L1124 1010" stroke="#7d898d" stroke-width="4"/>${C([961, 1026], 14, 'fill="#101415" stroke="#9aa5a9" stroke-width="4"')}<path d="M1092 1016L1192 1016L1196 1030L1092 1032Z" fill="#14181a" stroke="#6e7a7e" stroke-width="3"/><path d="M1104 1012V1004M1128 1012V1004M1156 1012V1004M1182 1012V1004M1104 1036V1042M1140 1036V1042M1176 1036V1042" stroke="#9aa5a9" stroke-width="4"/>
${bar([880, 478], [918, 612], 31, 'url(#bk)', 4)}<path d="M888 614L938 600" stroke="#0b0e0f" stroke-width="18"/><path d="M890 613L936 600" stroke="#3a4448" stroke-width="12"/><path d="M806 482L846 486L906 466L920 444" stroke="#3a4448" stroke-width="7"/>
<path d="M734 458C738 446 760 444 800 446C860 446 900 412 990 406C1006 405 1006 418 992 422C950 434 930 436 906 452C870 474 830 484 780 480C752 478 730 470 734 458Z" fill="#22292b" stroke="#566166" stroke-width="3"/><path d="M752 455C840 462 890 424 984 413" stroke="#7d898d" stroke-width="3" opacity=".7"/>
<path d="M1474 300L1500 236L1536 226L1552 262L1520 292Z" fill="url(#bk)" stroke="#0b0e0f" stroke-width="3"/></g>${fork}
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M1484 194L1534 200L1572 232L1564 256L1530 244L1500 232Z" fill="url(#bk)" stroke="#0b0e0f" stroke-width="3"/><path d="M1534 212C1510 236 1470 250 1444 246" stroke="#8d999d" stroke-width="8"/>${bar([1496, 212], [1422, 206], 38, '#1b2123', 10, 'stroke="#566166" stroke-width="2.5"')}<path d="M1446 192V224M1456 192V225M1466 193V226M1476 194V227" stroke="#566166" stroke-width="3"/>${C([1428, 207], 20, 'fill="#262d30" stroke="#6e7a7e" stroke-width="3"')}</g>`;
  }
  return { svg, fork: [1600, 470], shock: [1068, 800], box: [60, 130, 2280, 1300] };
})();
