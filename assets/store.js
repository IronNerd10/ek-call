/* Ek Call — browser-only storage for the prototype (localStorage).
   Nothing leaves the browser; "Reset demo" restores the seed data. */
(() => {
  "use strict";
  const KEYS = { lots: "ekcall.lots.v1", demands: "ekcall.demands.v1", matches: "ekcall.matches.v1" };
  const clone = (x) => JSON.parse(JSON.stringify(x));

  function load(name, seed) {
    try {
      const raw = localStorage.getItem(KEYS[name]);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* storage blocked or corrupt: fall back to seed */ }
    return clone(seed);
  }
  function save(name, value) {
    try { localStorage.setItem(KEYS[name], JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function resetAll() {
    Object.values(KEYS).forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } });
  }
  window.EKSTORE = { load, save, resetAll, KEYS };
})();
