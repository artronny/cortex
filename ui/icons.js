window.CORTEX_ICONS = {
  mark:
    '<svg class="cx-mark" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="cxQuad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#2b3025"/>' +
          '<stop offset="100%" stop-color="#15180f"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<rect x="1.5" y="1.5" width="7.2" height="7.2" rx="2.1" fill="url(#cxQuad)" stroke="rgba(255,255,255,0.12)" stroke-width="0.6"/>' +
      '<rect x="11.3" y="1.5" width="7.2" height="7.2" rx="2.1" fill="url(#cxQuad)" stroke="rgba(255,255,255,0.12)" stroke-width="0.6"/>' +
      '<rect x="1.5" y="11.3" width="7.2" height="7.2" rx="2.1" fill="url(#cxQuad)" stroke="rgba(255,255,255,0.12)" stroke-width="0.6"/>' +
      '<rect x="11.3" y="11.3" width="7.2" height="7.2" rx="2.1" fill="url(#cxQuad)" stroke="rgba(255,255,255,0.12)" stroke-width="0.6"/>' +
      '<circle class="mark-halo" cx="10" cy="10" r="4.6" fill="#b7f21a" opacity="0.28"/>' +
      '<rect class="mark-core" x="7.7" y="7.7" width="4.6" height="4.6" rx="1.4" fill="#e3ff8c"/>' +
    '</svg>',

  edit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11.3 2.3l2.4 2.4-8.1 8.1H3.2v-2.4l8.1-8.1z"/></svg>',
  settings: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="2.5" y1="4.5" x2="13.5" y2="4.5"/><circle cx="6" cy="4.5" r="1.5" fill="#121410"/><line x1="2.5" y1="8.5" x2="13.5" y2="8.5"/><circle cx="10.5" cy="8.5" r="1.5" fill="#121410"/><line x1="2.5" y1="12.5" x2="13.5" y2="12.5"/><circle cx="5.5" cy="12.5" r="1.5" fill="#121410"/></svg>',
  chev: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3.5 4.5 6 7 8.5 4.5"/></svg>',
  grip: '<svg viewBox="0 0 10 10" fill="currentColor"><circle cx="3" cy="2.5" r="0.9"/><circle cx="7" cy="2.5" r="0.9"/><circle cx="3" cy="5.5" r="0.9"/><circle cx="7" cy="5.5" r="0.9"/><circle cx="3" cy="8.5" r="0.9"/><circle cx="7" cy="8.5" r="0.9"/></svg>',
  eyeOff: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M2 7c1.4-2.4 3.2-3.5 5-3.5S10.6 4.6 12 7c-1.4 2.4-3.2 3.5-5 3.5S3.4 9.4 2 7z"/><line x1="2.5" y1="11.5" x2="11.5" y2="2.5"/></svg>',
  eyeOn: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M2 7c1.4-2.4 3.2-3.5 5-3.5S10.6 4.6 12 7c-1.4 2.4-3.2 3.5-5 3.5S3.4 9.4 2 7z"/><circle cx="7" cy="7" r="1.6"/></svg>',
  close: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="3" y1="3" x2="9" y2="9"/><line x1="9" y1="3" x2="3" y2="9"/></svg>',
  plus: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="7" y1="3" x2="7" y2="11"/><line x1="3" y1="7" x2="11" y2="7"/></svg>',
  check: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="2.8 7.4 5.7 10.3 11.2 4.2"/></svg>',
  none: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="3" y1="11" x2="11" y2="3"/></svg>',

  // TIME
  in: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><line x1="3.5" y1="2.5" x2="3.5" y2="13.5"/><polyline points="8.5 5 5.5 8 8.5 11"/><line x1="5.8" y1="8" x2="13" y2="8"/></svg>',
  out: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12.5" y1="2.5" x2="12.5" y2="13.5"/><polyline points="7.5 5 10.5 8 7.5 11"/><line x1="3" y1="8" x2="10.2" y2="8"/></svg>',
  trimIn: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="5" y1="2.5" x2="5" y2="13.5"/><rect x="5" y="5.5" width="8.5" height="5" rx="1"/><line x1="2" y1="8" x2="3.5" y2="8" stroke-dasharray="1.2 1.2"/></svg>',
  trimOut: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="11" y1="2.5" x2="11" y2="13.5"/><rect x="2.5" y="5.5" width="8.5" height="5" rx="1"/><line x1="12.5" y1="8" x2="14" y2="8" stroke-dasharray="1.2 1.2"/></svg>',
  split: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="8" y1="2.2" x2="8" y2="13.8"/><rect x="2" y="5.8" width="4.2" height="4.4" rx="1"/><rect x="9.8" y="5.8" width="4.2" height="4.4" rx="1"/></svg>',
  freeze: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><line x1="8" y1="2.3" x2="8" y2="13.7"/><line x1="3.1" y1="5.1" x2="12.9" y2="10.9"/><line x1="12.9" y1="5.1" x2="3.1" y2="10.9"/></svg>',
  trimWa: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3.5 3v10M12.5 3v10"/><rect x="5.2" y="5.8" width="5.6" height="4.4" rx="1"/></svg>',
  setWa: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10"/><polyline points="4.8 2.8 3 4.5 4.8 6.2"/><polyline points="11.2 2.8 13 4.5 11.2 6.2"/><rect x="3.5" y="8.5" width="9" height="4" rx="1"/></svg>',

  // TRANSFORM
  anchor: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="2.2"/><line x1="8" y1="2.5" x2="8" y2="4.5"/><line x1="8" y1="11.5" x2="8" y2="13.5"/><line x1="2.5" y1="8" x2="4.5" y2="8"/><line x1="11.5" y1="8" x2="13.5" y2="8"/></svg>',
  align: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><line x1="2.5" y1="3" x2="2.5" y2="13"/><rect x="5" y="4.5" width="8" height="3" rx="0.8"/><rect x="5" y="9.2" width="5.5" height="3" rx="0.8"/></svg>',
  precomp: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="2.5" y="4.5" width="8.5" height="8.5" rx="1.5"/><path d="M5.5 4.5V3.5A1 1 0 0 1 6.5 2.5h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1"/></svg>',
  center: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><rect x="3" y="3" width="10" height="10" rx="2" stroke-opacity="0.5"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/></svg>',
  fit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.3" y="3.3" width="11.4" height="9.4" rx="1.6"/><rect x="5" y="5.3" width="6" height="5.4" rx="0.8"/></svg>',
  fill: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="11" height="9" rx="1.6"/><rect x="4.6" y="5.2" width="6.8" height="5.6" rx="0.8" fill="currentColor"/></svg>',

  // LAYERS
  nullLyr: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3.8" y="3.8" width="8.4" height="8.4" rx="1.2"/><line x1="3.8" y1="2.2" x2="3.8" y2="3.8"/><line x1="2.2" y1="3.8" x2="3.8" y2="3.8"/></svg>',
  adjust: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="4.8"/><path d="M8 3.2A4.8 4.8 0 0 0 8 12.8V3.2z" fill="currentColor"/></svg>',
  solid: '<svg viewBox="0 0 16 16" fill="none"><rect x="3.8" y="3.8" width="8.4" height="8.4" rx="1.5" fill="currentColor"/></svg>',
  bg: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="4" y="4" width="8" height="5.2" rx="1" fill="currentColor"/><line x1="3" y1="11.8" x2="13" y2="11.8"/></svg>',
  text: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 3.8h8M8 3.8v8.6M6.2 12.4h3.6"/></svg>',
  shape: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35"><circle cx="6.5" cy="9.5" r="3.2"/><rect x="7.3" y="3.5" width="5.2" height="5.2" rx="1"/></svg>',
  camera: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="M2.5 5.5h2.2l1-1.5h4.6l1 1.5h2.2a1 1 0 0 1 1 1v5.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1z"/><circle cx="8" cy="9" r="2.1"/></svg>',
  light: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path d="M8 3.2a3.4 3.4 0 0 1 2.1 6.1c-.4.3-.7.8-.7 1.3H6.6c0-.5-.3-1-.7-1.3A3.4 3.4 0 0 1 8 3.2z"/><line x1="6.7" y1="12.5" x2="9.3" y2="12.5"/><line x1="8" y1="1.3" x2="8" y2="2.1"/></svg>',
  label: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="M3 3.5h5.2l4.8 4.8-4.7 4.7-4.8-4.8V3.5z"/><circle cx="5.7" cy="6.2" r="0.9" fill="currentColor"/></svg>',

  // TOOLS
  rename: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><rect x="2.5" y="5.2" width="11" height="5.6" rx="1.4"/><line x1="5.5" y1="6.8" x2="5.5" y2="9.2"/></svg>',
  stretch: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="11" height="9" rx="1.5"/><polyline points="5.2 9.8 5.2 7.4 7.6 7.4"/><polyline points="10.8 6.2 10.8 8.6 8.4 8.6"/></svg>',
  match: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><rect x="3" y="3.5" width="10" height="3.2" rx="0.9"/><rect x="5" y="9.3" width="6" height="3.2" rx="0.9"/><line x1="8" y1="6.9" x2="8" y2="9.1"/></svg>',
  replace: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6.2A4.6 4.6 0 0 1 12 4.8"/><polyline points="12.3 2.7 12.3 5.2 9.8 5.2"/><path d="M12.5 9.8A4.6 4.6 0 0 1 4 11.2"/><polyline points="3.7 13.3 3.7 10.8 6.2 10.8"/></svg>',
  save: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="10" height="10" rx="1.8"/><line x1="8" y1="5.2" x2="8" y2="9.8"/><polyline points="6 8 8 10 10 8"/></svg>',
  clean: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><line x1="11.8" y1="3.2" x2="7.2" y2="7.8"/><path d="M4.2 10.8l3-3 2 2-3 3-2.5.5.5-2.5z"/></svg>',
  sequence: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><rect x="2.2" y="3.5" width="4" height="2.4" rx="0.7"/><rect x="6" y="6.8" width="4" height="2.4" rx="0.7"/><rect x="9.8" y="10.1" width="4" height="2.4" rx="0.7"/></svg>',
  reverse: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><line x1="3.5" y1="5.5" x2="12" y2="5.5"/><polyline points="10.2 3.8 12.2 5.5 10.2 7.2"/><line x1="12.5" y1="10.5" x2="4" y2="10.5"/><polyline points="5.8 8.8 3.8 10.5 5.8 12.2"/></svg>'
};
