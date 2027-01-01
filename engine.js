// Fahrwerks-Setup: Herstellerdaten, Regeln und Fahrwerksmodell. Keine DOM-Zugriffe.
const ENG = (() => {
  // Gewichtsstufen: Mitte der 10-lb-Stufen von Fox (125 … 245 lb) in kg
  const LB = Array.from({ length: 13 }, (_, i) => (125 + 10 * i) / 2.20462);
  const KG5 = Array.from({ length: 13 }, (_, i) => 50 + 5 * i);
  const MON = Array.from({ length: 16 }, (_, i) => 56.5 + 4 * i);
  const RS = [110, 130, 150, 170, 190, 210, 230].map(l => l / 2.20462);
  const tab = (xs, ys) => w => {
    if (w <= xs[0]) return ys[0] + (ys[1] - ys[0]) / (xs[1] - xs[0]) * Math.max(w - xs[0], -8);
    const n = xs.length - 1;
    if (w >= xs[n]) return ys[n] + (ys[n] - ys[n - 1]) / (xs[n] - xs[n - 1]) * Math.min(w - xs[n], 15);
    let i = 0; while (w > xs[i + 1]) i++;
    return ys[i] + (ys[i + 1] - ys[i]) * (w - xs[i]) / (xs[i + 1] - xs[i]);
  };
  const flat = v => () => v;
  const seq = (a, d, n) => Array.from({ length: n }, (_, i) => a + d * i);

  const SRC = {
    fox40: ['Fox 40, Owner’s Guide 2025 (605-00-309)', 'https://www.ridefox.com/dl/bike/my25/605-00-309%20REV%20B%20-%202025%20FOX%2040%20Fork%20Owners%20Guide.pdf'],
    fox38: ['Fox 38, Owner’s Manual 2027', 'https://tech.ridefox.com/bike/owners-manuals/3166/fork--2027-38mm'],
    fox36: ['Fox 36, Owner’s Manual 2027', 'https://tech.ridefox.com/bike/owners-manuals/3164/fork--2027-36mm'],
    x2new: ['Fox Float X2, Owner’s Manual 2027', 'https://tech.ridefox.com/bike/owners-manuals/3183/shock--2027-float-x2'],
    x2old: ['Fox Float X2, Tuning Guide 605-00-253', 'https://www.transitionbikes.com/SupportFiles/605-00-253-FLOAT-X2-Tuning-Guide-revA.pdf'],
    dhx2: ['Fox DHX2, Owner’s Manual 2026', 'https://tech.ridefox.com/bike/owners-manuals/3090/shock--2026-dhx2'],
    com: ['Commencal, Setup-Tabellen Supreme DH V5', 'https://www.commencal.com/uk/en/frame-settings-supreme-dh-v5.html'],
    rs22: ['RockShox, Gabeltabelle 2022 (Kopie bei Velodrop)', 'https://velodrop.com/wp-content/uploads/2024/11/2022-rockshox-fork-chart.pdf'],
    monR: ['Mondraker, Setup Guide Level R 2026', 'https://mondraker.com/storage/resources/product_group/file/68b5a8f70bc18832693843-level-r-2026-suspension-setup-guide.pdf'],
    monX: ['Mondraker, Setup Guide Level XR 2026', 'https://mondraker.com/storage/resources/product_group/file/68b5a8e448581570088842-level-xr-2026-suspension-setup-guide.pdf'],
    forb: ['Forbidden, Setup Supernought mit Vivid Ultimate', 'https://forbiddenbike.com/wp-content/uploads/2024/11/ForbiddenBikeCo_Supernought_ShockSetUp_ROCKSHOX-VIVID-ULTIMATE-.pdf'],
    range: ['RockShox, Klickbereich Charger 3', 'https://support.rockshox.com/hc/en-us/articles/5910471591579-What-is-the-range-of-adjustability-on-Charger-3'],
    knob: ['RockShox, Markierungen an den Druckstufenknöpfen', 'https://www.sram.com/en/rockshox/learn/fork-deep-dives/compression-knob-logic'],
    grip: ['Enduro MTB Magazin, Klickbereiche GRIP X2 und GRIP X', 'https://enduro-mtb.com/en/fox-fork-gripx2-gripx-gripsl-2025-review/'],
    ch3: ['RockShox, Charger 3 Setup', 'https://www.sram.com/en/rockshox/learn/charger-3-setup'],
    rsfine: ['RockShox, Suspension Fine Tuning', 'https://www.sram.com/de/rockshox/learn/suspension-fine-tuning'],
    rxf: ['Öhlins RXF38 m.3, Owner’s Manual', 'https://www.ohlins.com/storage/6E5A61E714D97A19017441AF056D7573DE11607FD8C1DBE108B30091C38A0AC9/f8dcfd6ac688452eb9870cc94bcce413/pdf/media/43170288b694450fbffba2d0e98b2f33/07258-19_OM_RXF38%20m.3.pdf'],
    dh38: ['Öhlins DH38 m.2, Owner’s Manual', 'https://www.ohlins.com/storage/473F6D580AA6A24E329046E243BB3A4E426453D6153E26F76B083077DDE23BD4/dffc3b2189fb43669fde42694b6696f8/pdf/media/fa68fb86b1524d07af8d19d13dd78de2/07258-20_0%20OM_DH38%20m.2.pdf'],
    ttx: ['Öhlins TTX22m.2, Owner’s Manual', 'https://www.ohlins.com/storage/136B69C71F77624D297FA4A78CC2EFA72F2885F0B5F9F1671B017FA1F26B4628/4217d1ac8ed14007a7b8af264e3b26b4/pdf/media/a8594530ef154028969147dcb58ec9b5/Owners%20manual%20TTX22m.2.pdf'],
    ttxa: ['Öhlins TTX Air m.2, Owner’s Manual', 'https://www.ohlins.com/storage/88B2D61904EC2D48D50F7C0CC355B80585740D1E41598B52914FA10AFEEF1DA1/c62a06528c61492487528f91d42f2e82/pdf/media/46d48fd1283a41c584741bbf1a31044e/OM_TTX_Air_m.2.pdf'],
  };

  // Versteller: max = Klickbereich des Reglers, base(w, rate) = Start ab ganz geschlossen
  const A = (max, base, pos) => ({ max, base, pos, min: pos ? 1 : 0 }); // pos: benannte Stellungen statt Klicks
  const g2L = tab(LB, [9, 8, 7, 7, 7, 7, 6, 5, 4, 3, 3, 2, 1]), g2H = tab(LB, [8, 7, 7, 6, 6, 5, 4, 4, 3, 2, 1, 0, 0]);
  const gxR = tab(LB, [16, 14, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  const f40R = tab(LB, [10, 9, 8, 8, 7, 7, 6, 5, 5, 4, 3, 3, 2]);
  const f38p = tab(LB, [54, 58, 62, 67, 71, 75, 80, 84, 88, 93, 97, 100, 104]);
  const f36p = tab(LB, [66, 70, 74, 78, 82, 86, 89, 94, 99, 105, 109, 113, 117]);
  const f36e = tab(LB, [71, 76, 81, 85, 90, 95, 99, 104, 109, 113, 115, 117, 120]);
  const rsLsr = tab(MON, seq(16, -1, 16));
  const ohC = tab(MON, seq(15, -1, 15).concat(1));
  const zeb22 = { 160: tab(RS, [46, 54.5, 63, 71, 79, 87.5, 96]), 180: tab(RS, [38, 46, 54.5, 63, 71, 79, 87]), 190: tab(RS, [30, 38, 46.5, 55, 63, 71, 79]) };
  const lyr22 = { 140: tab(RS, [60, 70, 80, 90, 100, 110, 120]), 160: tab(RS, [50, 60, 70, 80, 90, 100, 110]) };
  const bx = tab(KG5, [77, 80, 98, 109, 119, 130, 140, 151, 162, 172, 183, 193, 205]);
  const coilN = tab([55, 64, 73, 82, 91, 100, 109], [7, 7.9, 8.8, 9.7, 10.6, 11.5, 12.4]);
  const near = (o, t) => o[Object.keys(o).reduce((a, b) => Math.abs(b - t) < Math.abs(a - t) ? b : a)];

  // tok(t,e) = [ab Werk, Maximum]; q: h Hersteller, r Radhersteller, m Mittelstellung/Schätzung
  const FORKS = {
    fox40: { b: 'fox', d: 'fox40', n: 'Fox 40 GRIP2 / GRIP X2 (2021 bis 2025)', tr: [190, 203], psi: f40p(), max: 120, sag: [15, 20], tok: t => t < 197 ? [3, 7] : [2, 5],
      adj: { lsc: A(18, flat(10)), hsc: A(8, flat(5)), lsr: A(16, f40R), hsr: A(10, f40R) }, src: ['fox40', 'grip'], q: 'h' },
    fox38: { b: 'fox', d: 'fox38', n: 'Fox 38 GRIP X2', tr: [160, 180], psi: f38p, max: 140, sag: [15, 20], tok: (t, e) => t > 175 ? [e ? 2 : 1, 4] : t > 165 ? [e ? 2 : 1, 5] : [e ? 3 : 2, 6],
      adj: { lsc: A(18, flat(10)), hsc: A(8, flat(5)), lsr: A(16, g2L), hsr: A(8, g2H) }, src: ['fox38', 'grip'], q: 'h' },
    fox38x: { b: 'fox', d: 'fox38', n: 'Fox 38 GRIP X', tr: [160, 180], psi: f38p, max: 140, sag: [15, 20], tok: (t, e) => t > 175 ? [e ? 2 : 1, 4] : t > 165 ? [e ? 2 : 1, 5] : [e ? 3 : 2, 6],
      adj: { lsc: A(16, flat(5)), hsc: A(15, flat(5)), lsr: A(17, gxR) }, src: ['fox38', 'grip'], q: 'h' },
    fox36: { b: 'fox', d: 'fox36', n: 'Fox 36 GRIP X2', tr: [140, 160], psi: (w, t, e) => (e ? f36e : f36p)(w), max: 120, sag: [15, 20], tok: (t, e) => t < 145 ? [4, 8] : t < 155 ? [e ? 4 : 2, 7] : [e ? 3 : 1, 6],
      adj: { lsc: A(18, flat(10)), hsc: A(8, flat(5)), lsr: A(16, g2L), hsr: A(8, g2H) }, src: ['fox36', 'grip'], q: 'h' },
    fox36x: { b: 'fox', d: 'fox36', n: 'Fox 36 GRIP X', tr: [140, 160], psi: (w, t, e) => (e ? f36e : f36p)(w), max: 120, sag: [15, 20], tok: (t, e) => t < 145 ? [4, 8] : t < 155 ? [e ? 4 : 2, 7] : [e ? 3 : 1, 6],
      adj: { lsc: A(16, flat(5)), hsc: A(15, flat(5)), lsr: A(17, gxR) }, src: ['fox36', 'grip'], q: 'h' },
    boxxer: { b: 'rockshox', d: 'boxxer', mark: 1, n: 'RockShox BoXXer Ultimate (ab 2024)', tr: [180, 200], psi: (w, t) => bx(w) * (1 + (200 - t) * .004), max: 300, sag: [15, 20], tok: () => [0, 6],
      adj: { lsc: A(14, flat(7)), hsc: A(4, flat(2)), lsr: A(18, tab(KG5, [15, 14, 13, 11, 10, 10, 9, 9, 8, 7, 7, 6, 6])) }, src: ['com', 'ch3', 'range', 'knob'], q: 'r', note: 'Drucktabelle von Commencal für 200 mm; kürzere Federwege sind umgerechnet.' },
    zeb: { b: 'rockshox', d: 'zeb', mark: 1, n: 'RockShox ZEB (Modell 2026)', tr: [150, 190], psi: (w, t) => tab(MON, seq(55, 4, 16))(w) + (180 - t) * .4, max: 148, sag: [15, 20], tok: t => t > 175 ? [0, 4] : t > 165 ? [1, 4] : [1, 5],
      adj: { lsc: A(14, flat(7)), hsc: A(4, flat(2)), lsr: A(18, rsLsr) }, src: ['monR', 'ch3', 'range', 'knob', 'rs22'], q: 'r', note: 'Drucktabelle von Mondraker für 180 mm; andere Federwege, Tokens und Maximaldruck nach der Tabelle von 2022.' },
    zeb22: { b: 'rockshox', d: 'zeb22', n: 'RockShox ZEB Ultimate (Modell 2022)', tr: [150, 190], psi: (w, t) => near(zeb22, t < 165 ? 160 : t > 185 ? 190 : 180)(w), max: 148, sag: [15, 20], tok: t => t > 175 ? [0, 4] : t > 165 ? [1, 4] : t > 155 ? [1, 5] : [2, 5],
      adj: { lsc: A(15, flat(7)), hsc: A(5, flat(2)), lsr: A(18, rsLsr) }, src: ['rs22'], q: 'h', note: 'Druck vom Hersteller, Klicks als Mittelstellung und Zugstufe wie ZEB 2026.' },
    lyrik22: { b: 'rockshox', d: 'lyrik', n: 'RockShox Lyrik Ultimate (Modell 2022)', tr: [140, 160], psi: (w, t) => near(lyr22, t < 145 ? 140 : 160)(w), max: 163, sag: [15, 20], tok: t => t < 145 ? [1, 5] : [0, 5],
      adj: { lsc: A(15, flat(7)), hsc: A(5, flat(2)), lsr: A(18, rsLsr) }, src: ['rs22'], q: 'h', note: 'Druck vom Hersteller, Klicks als Mittelstellung und Zugstufe wie ZEB 2026.' },
    rxf38: { b: 'ohlins', d: 'rxf38', n: 'Öhlins RXF38 m.3 Air', tr: [160, 180], psi: tab([55, 65, 75, 85, 95, 105, 115], [75, 85, 95, 105, 115, 125, 135]), max: 200, sag: [10, 15], ramp: tab([55, 65, 75, 85, 95, 105, 115], [165, 175, 185, 195, 205, 215, 225]),
      adj: { lsc: A(15, ohC), hsc: A(4, tab([56, 90, 94, 115], [4, 4, 3, 3])), lsr: A(15, ohC) }, src: ['rxf', 'monX'], q: 'h', note: 'Drücke von Öhlins, Klicks aus der Tabelle von Mondraker. Deren Spalten sind nicht beschriftet, die Zuordnung ist unsere.' },
    dh38: { b: 'ohlins', d: 'dh38', n: 'Öhlins DH38 Air', tr: [180, 200], psi: w => 110 + (w - 75), max: 200, sag: [20, 25], ramp: w => 212 + (w - 75),
      adj: { lsc: A(15, flat(8)), hsc: A(4, flat(3)), lsr: A(15, flat(7)) }, src: ['dh38'], q: 'm', note: 'Öhlins nennt im Handbuch keine Drucktabelle. Der Druck ist aus einem Testwert (75 kg, 110/212 psi) hochgerechnet. Prüf ihn unbedingt über den Sag.' },
    rxf38c: { b: 'ohlins', d: 'rxf38', n: 'Öhlins RXF38 m.3 Coil', tr: [160, 180], coil: coilN, step: .9, unit: 'N/mm', min: 7, maxk: 12.4, sag: [15, 20],
      adj: { lsc: A(15, ohC), hsc: A(4, flat(3)), lsr: A(15, ohC) }, src: ['rxf', 'monX'], q: 'h', note: 'Federhärte von Öhlins, Klicks wie bei der Luftversion.' },
    dh38c: { b: 'ohlins', d: 'dh38', n: 'Öhlins DH38 Coil', tr: [180, 200], coil: coilN, step: .9, unit: 'N/mm', min: 7, maxk: 12.4, sag: [15, 20],
      adj: { lsc: A(15, flat(8)), hsc: A(4, flat(3)), lsr: A(15, flat(7)) }, src: ['dh38'], q: 'h', note: 'Federhärte von Öhlins, Klicks als Mittelstellung.' },
  };
  function f40p() { return tab(LB, [52, 58, 64, 68, 72, 76, 80, 84, 87, 90, 94, 97, 101]); }

  const lb = w => w * 2.20462;
  const xp = [90, 110, 130, 150, 170, 190, 210, 230, 250, 270, 290];
  const by = (xs, ys) => { const f = tab(xs, ys); return (w, v) => f(v); };
  const dx = [200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700];
  const SHOCKS = {
    x2new: { b: 'fox', d: 'x2new', n: 'Fox Float X2 (ab 2025)', psi: lb, max: 350, sag: [28, 32], spc: [3, 9, 'cc'],
      adj: { lsc: A(16, by(xp, [12, 12, 12, 9.5, 9.5, 9.5, 9.5, 9.5, 7.5, 7.5, 7.5])), hsc: A(8, by(xp, [6.5, 6.5, 6.5, 4.5, 4.5, 4.5, 4.5, 4.5, 2.5, 2.5, 2.5])), lsr: A(16, by(xp, [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3])), hsr: A(8, by(xp, [7, 7, 6, 6, 5, 4, 4, 3, 2, 2, 1])) }, src: ['x2new'], q: 'h' },
    x2old: { b: 'fox', d: 'x2old', n: 'Fox Float X2 (bis 2024)', psi: lb, max: 300, sag: [25, 30], spc: [3, 9, 'cc'],
      adj: { lsc: A(18, by([90, 120, 150, 180, 200, 220, 240, 260, 300], [17, 16, 14, 12, 10, 8, 6, 3, 2])), hsc: A(8, by([90, 130, 170, 200, 240, 280, 300], [7.5, 6.5, 5.5, 4.5, 3.5, 2.5, 2.5])), lsr: A(18, by([90, 120, 150, 180, 200, 220, 240, 270, 300], [17, 14, 11, 8, 7, 6, 4, 2, 1.5])), hsr: A(8, by([90, 120, 150, 180, 210, 240, 270, 300], [7.5, 6.5, 5.5, 4.5, 3.5, 2.5, 1.5, .5])) }, src: ['x2old'], q: 'h' },
    dhx2: { b: 'fox', d: 'dhx2', n: 'Fox DHX2 Coil', coil: 1, step: 25, unit: 'lb/in', min: 200, maxk: 725, sag: [28, 32],
      adj: { lsc: A(16, by(dx, [11.5, 11.5, 11.5, 9.5, 9.5, 9.5, 9.5, 7.5, 7.5, 7.5, 7.5])), hsc: A(8, by(dx, [6.5, 6.5, 6.5, 4.5, 4.5, 4.5, 4.5, 2.5, 2.5, 2.5, 2.5])), lsr: A(16, by(dx, [14, 13, 12, 11, 10, 8, 7, 6, 4, 4, 2])), hsr: A(8, by(dx, [8, 7, 7, 6, 5, 4, 3, 2, 2, 1, 1])) }, src: ['dhx2'], q: 'h' },
    vivid: { b: 'rockshox', d: 'vivid', n: 'RockShox Vivid Ultimate Air', psi: tab(LB, seq(165, 10, 13)), max: 325, sag: [28, 30], spc: [2, 5, 'Token'],
      adj: { lsc: A(15, tab([56, 62, 66, 110], [8, 8, 7, 7])), hsc: A(5, tab([56, 62, 66, 110], [3, 3, 2, 2])), lsr: A(20, tab(LB, [16, 15, 14, 14, 13, 12, 12, 11, 10, 9, 8, 8, 7])) }, src: ['forb'], q: 'r', note: 'Werte von Forbidden für ein DH-Rad. RockShox selbst verweist auf die App TrailHead. Prüf den Druck über den Sag.' },
    vividc: { b: 'rockshox', d: 'vividc', n: 'RockShox Vivid Coil', coil: 1, step: 25, unit: 'lb/in', min: 200, maxk: 700, sag: [25, 30],
      adj: { lsc: A(8, flat(3)), hsc: A(5, flat(2)), lsr: A(16, tab(KG5, [9, 9, 9, 8, 8, 8, 8, 7, 7, 7, 6, 6, 6])) }, src: ['com', 'ch3'], q: 'r', note: 'Klicks von Commencal für den Supreme DH V5.' },
    ttx22: { b: 'ohlins', d: 'ttx22', n: 'Öhlins TTX22m.2 Coil', coil: 1, step: 23, unit: 'lb/in', min: 206, maxk: 686, sag: [25, 35],
      adj: { lsc: A(16, ohC), hsc: A(3, tab([56, 98, 102, 115], [3, 3, 2, 2]), ['', 'III', 'II', 'I']), lsr: A(7, tab([56, 70, 86, 98, 107, 115], [6, 6, 5, 4.5, 3.5, 3])) }, src: ['ttx', 'monX'], q: 'r', note: 'Klicks aus der Tabelle von Mondraker (E-Enduro). Deren Spalten sind nicht beschriftet, die Zuordnung ist unsere.' },
    ttxair: { b: 'ohlins', d: 'ttxair', n: 'Öhlins TTX2 Air m.2', psi: lb, max: 325, sag: [25, 35], spc: [5, 8, 'Spacer'],
      adj: { lsc: A(16, flat(8)), hsc: A(3, flat(2), ['', 'P', '2', '1']), lsr: A(7, flat(4)) }, src: ['ttxa'], q: 'm', note: 'Öhlins nennt 170 psi zum Befüllen und dann 25 bis 35 % Sag. Startdruck nach Gewicht und Klicks sind Mittelwerte.' },
  };
  const ANY = b => ({ b, coil: 0, q: 'm', src: [], note: 'Kein Herstellerwert: Startdruck geschätzt, Klicks in Mittelstellung. Trag deinen gemessenen Sag ein.' });
  for (const [b, n] of [['fox', 'Fox'], ['rockshox', 'RockShox'], ['ohlins', 'Öhlins']]) {
    FORKS['any_' + b] = { ...ANY(b), n: 'Andere ' + n + '-Gabel', tr: [100, 230], psi: w => 75 + (w - 75), max: 200, sag: [15, 20], tok: () => [1, 5], adj: { lsc: A(12, flat(6)), hsc: A(5, flat(3)), lsr: A(16, flat(8)) } };
    SHOCKS['any_' + b] = { ...ANY(b), n: 'Anderer ' + n + '-Dämpfer (Luft)', psi: lb, max: 325, sag: [25, 30], spc: [2, 5, 'Spacer'], adj: { lsc: A(12, flat(6)), hsc: A(5, flat(3)), lsr: A(14, flat(7)) } };
    SHOCKS['anyc_' + b] = { ...ANY(b), n: 'Anderer ' + n + '-Dämpfer (Stahlfeder)', coil: 1, step: 25, unit: 'lb/in', min: 200, maxk: 725, sag: [28, 32], note: 'Kein Herstellerwert: Klicks in Mittelstellung.', adj: { lsc: A(12, flat(6)), hsc: A(5, flat(3)), lsr: A(14, flat(7)) } };
  }

  const TYPES = {
    dh: { n: 'Downhill', kg: 17, f: 200, r: 200, st: 75, prog: 25 },
    enduro: { n: 'Enduro', kg: 15.5, f: 170, r: 165, st: 65, prog: 22 },
    eenduro: { n: 'E-Enduro', kg: 23.5, f: 170, r: 165, st: 65, prog: 22 },
    trail: { n: 'Trail', kg: 14, f: 140, r: 135, st: 50, prog: 18 },
  };
  const tyF = tab(KG5, [1.3, 1.4, 1.4, 1.5, 1.6, 1.6, 1.7, 1.7, 1.8, 1.8, 1.9, 2, 2]), tyR = tab(KG5, [1.5, 1.5, 1.5, 1.6, 1.7, 1.7, 1.8, 1.9, 1.9, 2, 2.1, 2.1, 2.2]);

  // ---------- Regeln: Richtung in Schritten, + heißt auf (weniger Dämpfung) ----------
  // Kürzel: fp/rp Druck bzw. Feder in %, fl/fh/fr/fR = Gabel LSC/HSC/LSR/HSR, rl/rh/rr/rR = Dämpfer, ft/rt = Token, ty = Reifen bar
  const COND = {
    grip: { n: 'Grip', o: [
      ['wenig', 'Wenig', 'wenig Grip', { fp: -2, rp: -2, fl: 1, rl: 1, fr: .5, rr: .5, ty: -.05 }],
      ['mittel', 'Mittel', '', {}],
      ['viel', 'Viel', 'viel Grip', { fp: 2, rp: 2, fl: -1, rl: -1, ty: .05 }]] },
    wetter: { n: 'Boden und Wetter', o: [
      ['trocken', 'Trocken', '', {}],
      ['staub', 'Staubig, lose', 'loser Boden', { fl: .5, rl: .5, ty: -.05 }],
      ['nass', 'Nass', 'Nässe', { fl: .5, rl: .5, fr: .5, rr: .5, ty: -.05 }],
      ['matsch', 'Matsch', 'Matsch', { fl: 1, rl: 1, fr: .5, rr: .5, ty: -.1 }]] },
    tempo: { n: 'Tempo', o: [
      ['locker', 'Locker', 'lockeres Tempo', { fp: -3, rp: -3, fh: .5, rh: .5 }],
      ['zuegig', 'Zügig', '', {}],
      ['rennen', 'Rennen', 'Renntempo', { fp: 3, rp: 3, fh: -1, rh: -.5, fl: -.5, rl: -.5 }]] },
  };
  const TERR = {
    wurzeln: ['Wurzeln, Steine', { fh: 1, rh: 1, fR: .5, rR: .5, fr: .5, rr: .5 }],
    steil: ['Steil', { fp: 3, fl: -1, rr: -.5 }],
    spruenge: ['Sprünge, Drops', { fh: -1, rh: -1, ft: 1, rt: 1, rr: -.5 }],
    anlieger: ['Anlieger, Flow', { fl: -1, rl: -1, rp: 2 }],
    bremswellen: ['Bremswellen', { fr: 1, rr: 1, rl: .5, fR: .5, rR: .5 }],
  };
  const BAL = {
    '-2': ['Front taucht stark', { fp: 5, rp: -2, fl: -1, rr: -.5 }], '-1': ['Front etwas tief', { fp: 2.5, fl: -.5 }],
    '0': ['', {}], '1': ['Heck etwas tief', { rp: 2.5, rl: -.5 }], '2': ['Heck hängt stark', { rp: 5, fp: -2, rl: -1 }],
  };
  const SYM = {
    f_tief: ['Taucht beim Bremsen weg', { fl: -1, fp: 2 }], f_durch: ['Schlägt durch', { fh: -1, ft: 1 }], f_wenig: ['Nutzt den Federweg nicht', { fp: -5, ft: -1 }],
    f_hart: ['Hart in den Händen', { fh: 1, fl: 1 }], f_nerv: ['Springt nach, nervös', { fr: -1.5 }], f_pack: ['Verhärtet bei Schlagserien', { fr: 1.5, fR: 1 }],
    r_sack: ['Sackt in Kurven ein', { rl: -1, rp: 2 }], r_durch: ['Schlägt durch', { rh: -1, rt: 1 }], r_wenig: ['Nutzt den Federweg nicht', { rp: -5, rt: -1 }],
    r_hart: ['Hart an den Füßen', { rh: 1, rl: 1 }], r_kick: ['Kickt beim Absprung', { rr: -1.5, rR: -1 }], r_pack: ['Verhärtet bei Schlagserien', { rr: 1.5, rR: 1 }],
  };

  const PADS = ['–', 'Organisch', 'Semi-metallisch', 'Metallisch', 'Gesintert'];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (v, s) => Math.round(v / s) * s;
  const isE = bk => bk.type === 'eenduro';

  // ---------- Feder- und Lastmodell ----------
  const G = 9.81, WB = 1.25, SHARE = .46; // Lastanteil vorn, stehend bergab
  const massB = bk => Math.max(6, bk.kg - 5.5); // gefederter Radanteil
  const load = (bk, e) => (bk.rider + massB(bk)) * G * (e === 'f' ? SHARE : 1 - SHARE);
  const kap = (u, e, s) => {
    let inv = 1 / .62;
    if (e === 'f') { if (u.tok) inv -= .065 * (s.ft - s._ft0); if (u.ramp) inv -= .0035 * (s.fr2 - s._fr20); }
    else if (u.spc) inv -= (u.spc[2] === 'cc' ? .022 : .055) * (s.rt - u.spc[0]);
    return 1 / Math.max(inv, 1.06);
  };
  const airG = (x, k) => Math.pow(1 - clamp(x, 0, 1) * k, -1.35) - Math.pow(1 + 5 * clamp(x, 0, 1), -1.35);
  const mr = (bk, x) => { const L = bk.r / bk.stroke, p = bk.prog / 100; return 1 / (L * (1 + p / 2 - p * x)); };
  const stroke = (bk, x) => { const L = bk.r / bk.stroke, p = Math.max(bk.prog / 100, .001); return bk.r / (L * p) * Math.log((1 + p / 2) / (1 + p / 2 - p * x)); };
  const inv = (f, y) => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; f(m) < y ? a = m : b = m; } return (a + b) / 2; };
  const strokeInv = (bk, mm) => inv(x => stroke(bk, x), mm);
  const mid = a => (a[0] + a[1]) / 200;

  // Einsteller am Rad: bk.adj = { f: { lsc, hsc, lsr, hsr }, r: {...} } mit Klickzahlen, 0 = gibt es nicht. Ohne Angabe gilt das Modell.
  const AK = ['lsc', 'hsc', 'lsr', 'hsr'], adjOf = u => Object.fromEntries(AK.map(k => [k, u.adj[k] ? u.adj[k].max : 0]));
  function withAdj(u, o) {
    if (!o) return u; const adj = {};
    for (const k of AK) { const n = o[k], m = u.adj[k]; if (!n) continue; if (m && m.max === n) { adj[k] = m; continue; } const src = m || (k === 'hsr' && u.adj.lsr), r = src ? n / src.max : 0; adj[k] = { max: n, min: 0, base: src ? (w, p) => src.base(w, p) * r : () => n / 2 }; }
    return { ...u, adj };
  }
  // Eigener Name für „Andere …“
  const own = (u, id, n) => n && id.startsWith('any') ? { ...u, n } : u;
  function units(bk) { const a = bk.adj || {}; return { f: own(withAdj(FORKS[bk.fork], a.f), bk.fork, bk.fn), r: own(withAdj(SHOCKS[bk.shock], a.r), bk.shock, bk.rn) }; }
  // Welche Zeichnung passt: je Modell fest, bei „Andere …“ nach Marke, Radtyp und Feder
  const LK = { fox: ['fox40', 'fox38', 'fox36', 'floatx', 'dhx'], rockshox: ['boxxer', 'zeb', 'pike', 'sdlx', 'vividc'], ohlins: ['dh38', 'rxf38', 'rxf36', 'ttxair', 'ttx22'] };
  const look = bk => { const F = FORKS[bk.fork], R = SHOCKS[bk.shock], l = b => LK[b] || LK.fox; return [F.d || l(F.b)[bk.type === 'dh' ? 0 : bk.type === 'trail' ? 2 : 1], R.d || l(R.b)[R.coil ? 4 : 3]]; };

  // Basis: Tabellenwerte für Gewicht, Federweg und Radtyp; gemessener Sag korrigiert den Druck
  function base(bk) {
    const { f, r } = units(bk), w = bk.rider, e = isE(bk), s = {}, tk = f.tok ? f.tok(bk.f, e) : null;
    s.ft = s._ft0 = tk ? tk[0] : 0;
    if (f.ramp) s.fr2 = s._fr20 = Math.round(f.ramp(w));
    s.rt = r.spc ? r.spc[0] : 0;
    // Federkonstanten eichen
    const cal = bk.cal || {}, out = { s, calF: false, calR: false };
    const pf = f.coil ? rnd(clamp(f.coil(w), f.min, f.maxk) - f.min, f.step) + f.min : f.psi(w, bk.f, e);
    const uf = mid(f.sag), kf = kap(f, 'f', s);
    if (f.coil) {
      out.cf = 1;
      const m = cal.fv > 0 && cal.fmm > 0 ? cal.fv * cal.fmm / (load(bk, 'f') * .62) : 1;
      out.loadF = f.coil(w) * uf * bk.f * m; out.calF = m !== 1; // Hersteller-Feder trifft Hersteller-Sag
      s.fp = out.calF ? clamp(rnd(out.loadF / (uf * bk.f) - f.min, f.step) + f.min, f.min, f.maxk) : pf;
    } else {
      out.loadF = load(bk, 'f');
      if (cal.fv > 0 && cal.fmm > 0) { out.cf = out.loadF / (cal.fv * airG(cal.fmm / bk.f, kf)); out.calF = true; }
      else out.cf = out.loadF / (pf * airG(uf, kf));
      s.fp = clamp(Math.round(out.loadF / (out.cf * airG(uf, kf))), 20, f.max);
    }
    const ur = mid(r.sag), xr = strokeInv(bk, ur * bk.stroke), kr = kap(r, 'r', s);
    const WR = load(bk, 'r'); out.loadR = WR;
    if (r.coil) {
      let m = 1;
      if (cal.rv > 0 && cal.rmm > 0) { m = cal.rv / 5.71 * cal.rmm * mr(bk, strokeInv(bk, cal.rmm)) / WR; out.calR = true; }
      out.loadR = WR * m;
      const k = out.loadR / mr(bk, xr) / (ur * bk.stroke) * 5.71;
      s.rp = clamp(rnd(k - r.min, r.step) + r.min, r.min, r.maxk);
    } else {
      const p0 = r.psi(w), gg = (x, k) => airG(stroke(bk, x) / bk.stroke, k) * mr(bk, x);
      if (cal.rv > 0 && cal.rmm > 0) { out.cr = WR / (cal.rv * gg(strokeInv(bk, cal.rmm), kr)); out.calR = true; }
      else out.cr = WR / (p0 * gg(xr, kr));
      s.rp = clamp(Math.round(WR / (out.cr * gg(xr, kr))), 50, r.max);
    }
    const names = { lsc: 'l', hsc: 'h', lsr: 'r', hsr: 'R' };
    for (const a in f.adj) s['f' + names[a]] = clamp(Math.round(f.adj[a].base(w, s.fp)), 0, f.adj[a].max);
    for (const a in r.adj) s['r' + names[a]] = clamp(Math.round(r.adj[a].base(w, s.rp)), 0, r.adj[a].max);
    const te = isE(bk) ? .1 : 0;
    s.bf = s.br = 0; // Bremsbelag: 0 = nicht eingetragen
    s.tf = +rnd(tyF(w) + te, .05).toFixed(2); s.tr = +rnd(tyR(w) + te, .05).toFixed(2);
    return out;
  }

  // Schieberbeschreibung für die Oberfläche
  function params(bk) {
    const { f, r } = units(bk), P = [], tk = f.tok && f.tok(bk.f, isE(bk));
    const L = { l: ['lsc', 'Druckstufe langsam (LSC)'], h: ['hsc', 'Druckstufe schnell (HSC)'], r: ['lsr', 'Zugstufe langsam (LSR)'], R: ['hsr', 'Zugstufe schnell (HSR)'] };
    P.push(f.coil ? { id: 'fp', e: 'f', n: 'Federhärte', u: f.unit, min: f.min, max: f.maxk, st: f.step, d: 1 } : { id: 'fp', e: 'f', n: f.ramp ? 'Druck Hauptkammer' : 'Luftdruck', u: 'psi', min: 20, max: f.max, st: 1 });
    if (f.ramp) P.push({ id: 'fr2', e: 'f', n: 'Druck Ramp-up-Kammer', u: 'psi', min: 100, max: 260, st: 5 });
    if (tk) P.push({ id: 'ft', e: 'f', n: 'Volumenspacer', u: 'Stück', min: 0, max: tk[1], st: 1 });
    for (const k in L) if (f.adj[L[k][0]]) P.push({ id: 'f' + k, e: 'f', click: 1, one: k === 'r' ? !f.adj.hsr : k === 'l' && !f.adj.hsc, n: k === 'r' && !f.adj.hsr ? 'Zugstufe' : k === 'l' && !f.adj.hsc ? 'Druckstufe' : L[k][1], u: 'Klicks', min: f.adj[L[k][0]].min, pos: f.adj[L[k][0]].pos, max: f.adj[L[k][0]].max, st: 1 });
    P.push({ id: 'tf', e: 'f', w: 1, n: 'Reifendruck', u: 'bar', min: 1, max: 2.6, st: .05, d: 2 });
    P.push(r.coil ? { id: 'rp', e: 'r', n: 'Federhärte', u: r.unit, min: r.min, max: r.maxk, st: r.step } : { id: 'rp', e: 'r', n: 'Luftdruck', u: 'psi', min: 60, max: r.max, st: 1 });
    if (r.spc) P.push({ id: 'rt', e: 'r', n: r.spc[2] === 'Token' ? 'Tokens' : 'Volumenspacer', u: r.spc[2] === 'cc' ? 'cc' : 'Stück', min: 0, max: r.spc[1], st: 1 });
    for (const k in L) if (r.adj[L[k][0]]) P.push({ id: 'r' + k, e: 'r', click: 1, one: k === 'r' ? !r.adj.hsr : k === 'l' && !r.adj.hsc, n: k === 'r' && !r.adj.hsr ? 'Zugstufe' : k === 'l' && !r.adj.hsc ? 'Druckstufe' : L[k][1], u: 'Klicks', min: r.adj[L[k][0]].min, pos: r.adj[L[k][0]].pos, max: r.adj[L[k][0]].max, st: 1 });
    P.push({ id: 'tr', e: 'r', w: 1, n: 'Reifendruck', u: 'bar', min: 1, max: 2.8, st: .05, d: 2 });
    for (const e of ['f', 'r']) P.push({ id: 'b' + e, e, w: 1, n: 'Bremsbelag', u: '', min: 0, max: PADS.length - 1, st: 1, opts: PADS });
    return P;
  }

  // Empfehlung = Bezugswerte + Regeln. ref sind deine zuletzt eingetragenen Werte (sonst die Basis),
  // from die Bedingungen dazu: Was damals schon galt, wird nicht doppelt gerechnet.
  function rules(c) {
    const o = {};
    for (const g in COND) { const x = COND[g].o.find(x => x[0] === c[g]); if (x && x[2]) o[x[2]] = x[3]; }
    for (const t of c.terr || []) if (TERR[t]) o[TERR[t][0]] = TERR[t][1];
    if (c.temp < 8) { const x = c.temp < 0 ? 1.5 : .75; o[c.temp < 0 ? 'Frost, zäheres Öl' : 'Kälte, zäheres Öl'] = { fl: x, rl: x, fr: x, rr: x }; }
    return o;
  }
  function recommend(bk, c, ref, from) {
    const sum = {}, why = {}, add = (o, name, k0 = 1) => { for (const k in o) for (const t of k === 'ty' ? ['tf', 'tr'] : [k]) { const v = o[k] * k0; sum[t] = (sum[t] || 0) + v; (why[t] = why[t] || []).push([name, v]); } };
    const now = rules(c), old = rules(from || {});
    for (const n in now) if (!old[n]) add(now[n], n);
    for (const n in old) if (!now[n]) add(old[n], 'nicht mehr: ' + n, -1);
    const bal = BAL[c.bal]; if (bal) add(bal[1], bal[0]);
    for (const e of ['f', 'r']) { const n = c['d' + e], w = e === 'f' ? ' (vorn)' : ' (hinten)'; if (n === 1) add({ [e + 'p']: 1.5, [e + 'h']: -.5 }, 'einmal durchgeschlagen' + w); if (n === 2) add({ [e + 'p']: 3, [e + 'h']: -1, [e + 't']: 1 }, 'mehrmals durchgeschlagen' + w); }
    for (const t of c.sym || []) if (SYM[t]) add(SYM[t][1], SYM[t][0] + (t[0] === 'f' ? ' (vorn)' : ' (hinten)'));
    const U = units(bk); for (const e of ['f', 'r']) if (!U[e].adj.hsc && U[e].adj.lsc && sum[e + 'h']) { sum[e + 'l'] = (sum[e + 'l'] || 0) + sum[e + 'h'] * .5; why[e + 'l'] = [...(why[e + 'l'] || []), ...why[e + 'h']]; } // nur eine Druckstufe: sie übernimmt beides
    const s = { ...ref }, reasons = {}, r0 = ref; ref = { ...ref };
    // Gemessener Sag: Druck oder Feder auf die Mitte des Ziels bringen, wenn er daneben liegt
    for (const e of ['f', 'r']) { const m = c['s' + e], u = U[e]; if (!m || !(m.mm > 0) || !(m.v > 0)) continue; const pc = m.mm / (e === 'f' ? bk.f : bk.stroke) * 100; if (pc >= u.sag[0] - .5 && pc <= u.sag[1] + .5) continue;
      ref[e + 'p'] = base({ ...bk, cal: { [e + 'v']: m.v, [e + 'mm']: m.mm } }).s[e + 'p']; (why[e + 'p'] = why[e + 'p'] || []).push([`Sag ${Math.round(pc)} % statt ${u.sag[0]} bis ${u.sag[1]} %`, ref[e + 'p'] - r0[e + 'p']]); sum[e + 'p'] = sum[e + 'p'] || 1e-9; }
    for (const p of params(bk)) {
      let d = sum[p.id]; if (!d) continue;
      if (p.id === 'fp' || p.id === 'rp') d = ref[p.id] * clamp(d, -10, 10) / 100;
      else if (p.click) d = clamp(d, -3, 3) * (p.max >= 14 && p.id[1] === 'l' ? 2 : p.max >= 12 ? 1.2 : p.max <= 4 ? .6 : 1);
      else if (p.id === 'ft' || p.id === 'rt') d = clamp(d, -1, 1);
      const off = p.u === 'lb/in' || p.u === 'N/mm' ? p.min : 0;
      const v = +clamp(rnd(ref[p.id] + d - off, p.st) + off, p.min, p.max).toFixed(2);
      if (Math.abs(v - r0[p.id]) > 1e-6) { s[p.id] = v; reasons[p.id] = why[p.id].filter(x => Math.sign(x[1]) === Math.sign(v - r0[p.id])).map(x => x[0]); }
    }
    return { s, reasons };
  }

  // ---------- Kennlinien ----------
  function springs(bk, B, s) {
    const { f, r } = units(bk), S = { ...s, _ft0: B.s._ft0, _fr20: B.s._fr20 }, kf = kap(f, 'f', S), kr = kap(r, 'r', S);
    const F = f.coil ? x => s.fp * x * bk.f : x => B.cf * s.fp * airG(x, kf);
    const R = r.coil ? x => s.rp / 5.71 * stroke(bk, x) * mr(bk, x) : x => B.cr * s.rp * airG(stroke(bk, x) / bk.stroke, kr) * mr(bk, x);
    return { F, R };
  }
  function sag(bk, B, s) {
    const { F, R } = springs(bk, B, s), xf = inv(F, B.loadF), xr = inv(R, B.loadR);
    return { f: xf, r: stroke(bk, xr) / bk.stroke, xr, fmm: xf * bk.f, rmm: stroke(bk, xr) };
  }
  // Dämpfung am Rad: Referenz bei den Basis-Klicks, jeder Klick verändert sie um einen festen Anteil
  function damper(bk, B, s, e) {
    const u = units(bk)[e], base = B.s, W = e === 'f' ? B.loadF : B.loadR, T = (e === 'f' ? bk.f : bk.r) / 1000;
    const k = 1.9 * W / (.2 * T) * .55, c0 = 2 * Math.sqrt(k * W / G);
    const fac = (id, a) => { const ad = u.adj[a]; if (!ad) return 1; const q = ad.max <= 5 ? 1.22 : ad.max <= 10 ? 1.13 : 1.09; return Math.pow(q, base[e + id] - s[e + id]); };
    const cl = .30 * c0 * fac('l', 'lsc'), ch = .13 * c0 * (u.adj.hsc ? fac('h', 'hsc') : fac('l', 'lsc')), rl = .50 * c0 * fac('r', 'lsr'), rh = .27 * c0 * (u.adj.hsr ? fac('R', 'hsr') : fac('r', 'lsr'));
    const kn = .35;
    return v => v >= 0 ? (v < kn ? cl * v : cl * kn + ch * (v - kn)) : (v > -kn ? rl * v : -rl * kn + rh * (v + kn));
  }

  // Druck beim Aufpumpen, damit er bei Streckentemperatur stimmt (ideales Gas)
  const fill = (psi, tFill, tTrail) => (psi + 14.7) * (tFill + 273.15) / (tTrail + 273.15) - 14.7;
  return { FORKS, SHOCKS, TYPES, COND, TERR, BAL, SYM, PADS, adjOf, SRC, base, recommend, params, springs, sag, damper, fill, units, look, stroke, isE };
})();
if (typeof module !== 'undefined') module.exports = ENG;
