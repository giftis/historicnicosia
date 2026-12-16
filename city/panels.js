// Piece P: collapsible HUD (left) and side panel (right), plus the Auto / High / Low quality switch. Self-contained: injects its own CSS.
const CSS = `
.pnl-t { position: fixed; z-index: 6; width: 22px; height: 22px; padding: 0; line-height: 20px; text-align: center; font-size: 11px; letter-spacing: 0; border-radius: 2px; opacity: .85; }
.pnl-t:hover { opacity: 1; }
#pnl-hud { left: 14px; top: 12px; }
#pnl-side { right: 14px; top: 12px; }
#hud:not(.pnl-off) { padding-left: 38px; }
#side:not(.pnl-off) { padding-top: 30px; }
#hud.pnl-off { width: auto; min-width: 0; padding: 6px 12px 6px 38px; }
#hud.pnl-off > :not(#year) { display: none !important; }
#hud.pnl-off #year { margin: 0; }
#side.pnl-off { display: none; }
body.storying .pnl-t { display: none; }
#qual { min-width: 72px; }
`;
const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };

export function initPanels(perf) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const narrow = innerWidth < 1500;
  const mk = (id, key, el, openGlyph, closedGlyph, title) => {
    if (!el) return;
    const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'pnl-t'; b.title = title;
    let off = get(key, narrow ? '1' : '0') === '1';
    const apply = () => { el.classList.toggle('pnl-off', off); b.textContent = off ? closedGlyph : openGlyph; b.setAttribute('aria-expanded', String(!off)); };
    b.onclick = () => { off = !off; set(key, off ? '1' : '0'); apply(); };
    apply(); document.body.appendChild(b);
  };
  mk('pnl-hud', 'city.hudOff', document.getElementById('hud'), '\u25C0', '\u25B6', 'Show or hide the information panel');
  mk('pnl-side', 'city.sideOff', document.getElementById('side'), '\u25B6', '\u25C0', 'Show or hide the side panel (landmarks, events, legend)');
  // the side toggle sits at the panel's top-right corner when open; when closed it stays at the screen edge
  const q = document.createElement('button'); q.id = 'qual'; q.type = 'button'; q.title = 'Picture quality while moving. Auto adapts the resolution to your graphics card; the still picture is always sharp.';
  const names = { auto: 'Auto', high: 'High', low: 'Low' }, order = ['auto', 'high', 'low'];
  const show = () => { q.textContent = 'Quality: ' + names[perf.mode]; };
  q.onclick = () => { perf.setMode(order[(order.indexOf(perf.mode) + 1) % 3]); show(); };
  show(); const bs = document.getElementById('buttons'); if (bs) bs.appendChild(q);
}
