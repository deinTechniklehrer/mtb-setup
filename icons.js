// Kleine Symbole, 24er-Raster
const ICON = (() => {
  const D = {
    fork: '<path d="M8 2v9M16 2v9M6 7h12M7 11h2v10H7zM15 11h2v10h-2z"/>', shock: '<circle cx="12" cy="3.5" r="1.5"/><circle cx="12" cy="20.5" r="1.5"/><path d="M12 5v3M8 8h8v8a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM8 12h8"/>',
    spring: '<path d="M7 3h10M7 21h10M7 6l10 3M17 9 7 12M7 12l10 3M17 15 7 18"/>', gauge: '<path d="M4.5 18a9 9 0 1 1 15 0M12 14l4-5"/><circle cx="12" cy="14" r="1.6"/>',
    token: '<path d="M4 8c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 8v8c0 1.700 3.600 3 8 3s8-1.300 8-3V8M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>',
    comp: '<path d="M12 2v7M8.500 6 12 9.500 15.500 6M12 22v-7M8.500 18l3.500-3.500 3.500 3.500M5 12h14"/>', reb: '<path d="M12 9.500V2.500M8.500 6 12 2.500 15.500 6M12 14.500v7M8.500 18l3.500 3.500 3.500-3.500M5 12h14"/>',
    tyre: '<circle cx="12" cy="12" r="9.500" stroke-dasharray="3.200 1.770" stroke-width="2.600"/><circle cx="12" cy="12" r="5"/>', pad: '<path d="M5 6h14l1 9H4zM8 15v3h8v-3M12 6v9"/>',
    bearing: '<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="12" r="4"/><path d="M12 5.200v.1M12 18.700v.1M5.200 12h.1M18.700 12h.1M7.200 7.200v.1M16.800 7.200v.1M7.200 16.800v.1M16.800 16.800v.1" stroke-width="2.600"/>',
    dial: '<circle cx="12" cy="12" r="6.500"/><path d="M12 9V5.500M3 17l1.500-1M21 17l-1.500-1M2.500 9.500 4 10M21.500 9.500 20 10M12 1.500v1.200"/>', day: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11.500 3.300 3.300 0 0 0 7 18zM9 21v.1M13 21v.1"/>',
    curve: '<path d="M3 3v18h18M7 17c5 0 6-10 13-11"/>', box: '<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>', log: '<path d="M3.500 12a8.500 8.500 0 1 0 2.800-6.300L3 8.500M3 3.500v5h5M12 7.500V12l3 2"/>',
    seal: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/>', tool: '<path d="M14.500 6.500a4.500 4.500 0 0 1 6-1.500l-3 3 .5 2 2 .5 2-2a4.500 4.500 0 0 1-6.500 4.500L8 20.500A2.500 2.500 0 0 1 4 17z"/>', bike: '<circle cx="5.500" cy="16" r="4"/><circle cx="18.500" cy="16" r="4"/><path d="M5.500 16l4-7h6l-4 7zM18.500 16 15 6h3M8 7h3"/>', plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>', back: '<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>'
  };
  return (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${D[n]}</svg>`;
})();
