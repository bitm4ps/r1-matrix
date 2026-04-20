(() => {
  const COLS = 20;
  const ROWS = 20;

  const CHARS = 'ｦｧｨｩｪｫｬｭｮｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789@#$%';

  // [r, g, b] body color
  const THEMES = [
    [0,   255, 65 ],
    [0,   220, 255],
    [255, 40,  40 ],
    [255, 210, 0  ],
    [180, 80,  255],
  ];

  let theme = 0;
  let interval = 60; // ms between steps
  const I_MIN = 20, I_MAX = 140, I_STEP = 15;

  // Build DOM grid
  const grid = document.getElementById('grid');
  const cells = [];

  for (let r = 0; r < ROWS; r++) {
    const rowEl = document.createElement('div');
    rowEl.className = 'row';
    const rowCells = [];
    for (let c = 0; c < COLS; c++) {
      const el = document.createElement('div');
      el.className = 'cell';
      el.textContent = ' ';
      rowEl.appendChild(el);
      rowCells.push(el);
    }
    grid.appendChild(rowEl);
    cells.push(rowCells);
  }

  // Brightness grid: 0 = off, 1.0 = head
  const bright = Array.from({length: COLS}, () => new Float32Array(ROWS));

  function rndChar() { return CHARS[Math.random() * CHARS.length | 0]; }

  // Streams
  const streams = Array.from({length: COLS}, (_, c) => ({
    c,
    row: -(Math.random() * ROWS | 0),
    len: 6 + (Math.random() * 10 | 0),
    spd: 0.3 + Math.random() * 0.5,
    frac: 0,
  }));

  const DECAY = 0.78;

  function hexColor(r, g, b, v) {
    // v: 0..1 brightness
    const vv = v * v; // gamma-ish curve for nicer trail
    const ri = Math.min(255, r * vv | 0);
    const gi = Math.min(255, g * vv | 0);
    const bi = Math.min(255, b * vv | 0);
    return `rgb(${ri},${gi},${bi})`;
  }

  function step() {
    const [tr, tg, tb] = THEMES[theme];

    // Decay brightness
    for (let c = 0; c < COLS; c++)
      for (let r = 0; r < ROWS; r++)
        bright[c][r] *= DECAY;

    // Advance streams
    for (const s of streams) {
      s.frac += s.spd;
      const head = s.row + (s.frac | 0);

      for (let i = 0; i <= s.len; i++) {
        const row = head - i;
        if (row < 0 || row >= ROWS) continue;
        const v = i === 0 ? 1.0 : (1 - i / s.len);
        if (v > bright[s.c][row]) {
          bright[s.c][row] = v;
          if (Math.random() < 0.3) cells[row][s.c].textContent = rndChar();
        }
      }

      if ((head - s.len) >= ROWS) {
        s.row  = -(2 + (Math.random() * 8 | 0));
        s.frac = 0;
        s.len  = 6 + (Math.random() * 10 | 0);
        s.spd  = 0.3 + Math.random() * 0.5;
      }
    }

    // Paint cells
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const v = bright[c][r];
        const el = cells[r][c];
        if (v < 0.04) {
          el.style.color = '#000';
        } else if (v > 0.92) {
          el.style.color = '#fff';
        } else {
          el.style.color = hexColor(tr, tg, tb, v);
        }
      }
    }
  }

  setInterval(step, interval);

  // Speed & theme controls
  const bar = document.getElementById('bar');
  let barTimer;

  function showBar() {
    const [tr, tg, tb] = THEMES[theme];
    bar.style.color = `rgb(${tr},${tg},${tb})`;
    bar.style.width = ((theme + 1) / THEMES.length * 100) + '%';
    bar.classList.add('show');
    clearTimeout(barTimer);
    barTimer = setTimeout(() => bar.classList.remove('show'), 1500);
  }

  function cycleTheme()    { theme = (theme + 1) % THEMES.length; showBar(); }
  function fasterRain()    { interval = Math.max(I_MIN, interval - I_STEP); }
  function slowerRain()    { interval = Math.min(I_MAX, interval + I_STEP); }

  if (typeof PluginMessageHandler !== 'undefined') {
    document.addEventListener('sideClick',  cycleTheme);
    document.addEventListener('scrollUp',   fasterRain);
    document.addEventListener('scrollDown', slowerRain);
  } else {
    document.addEventListener('click',    cycleTheme);
    document.addEventListener('keydown',  e => {
      if (e.key === 'ArrowUp')   fasterRain();
      if (e.key === 'ArrowDown') slowerRain();
      if (e.key === ' ')         cycleTheme();
    });
  }
})();
