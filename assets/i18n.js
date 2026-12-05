/* Ek Call — Bangla-first UI with an English toggle.
   Static text is written as <span lang="bn">…</span><span lang="en">…</span>; CSS shows one.
   Attributes: data-bn / data-en swap textContent (for <option>, buttons);
   data-ph-bn / data-ph-en swap placeholders. ?lang=en|bn overrides the saved choice. */
(() => {
  "use strict";
  const KEY = "ekcall.lang";
  const fromUrl = new URLSearchParams(location.search).get("lang");
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
  let lang = fromUrl || saved || "bn";
  if (lang !== "bn" && lang !== "en") lang = "bn";
  document.documentElement.dataset.lang = lang; // set early to avoid a flash of both languages

  const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  const EK = (window.EK = window.EK || {});
  EK.t = (bn, en) => `<span lang="bn">${bn}</span><span lang="en">${en}</span>`;
  EK.lang = () => lang;
  EK.bnNum = (s) => String(s).replace(/[0-9]/g, (d) => BN_DIGITS[d]);
  EK.pick = (bn, en) => (lang === "bn" ? bn : en);

  function applyAttrs(root) {
    (root || document).querySelectorAll("[data-bn]").forEach((n) => { n.textContent = lang === "bn" ? n.dataset.bn : n.dataset.en; });
    (root || document).querySelectorAll("[data-ph-bn]").forEach((n) => { n.placeholder = lang === "bn" ? n.dataset.phBn : n.dataset.phEn; });
  }
  EK.applyAttrs = applyAttrs;

  EK.setLang = (l) => {
    lang = l === "en" ? "en" : "bn";
    document.documentElement.dataset.lang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
    document.querySelectorAll("[data-lang-toggle]").forEach((b) => {
      b.textContent = lang === "bn" ? "English" : "বাংলা";
      b.setAttribute("aria-label", lang === "bn" ? "Switch to English" : "বাংলায় দেখুন");
    });
    applyAttrs();
    document.dispatchEvent(new CustomEvent("ek:lang", { detail: lang }));
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-lang-toggle]").forEach((b) =>
      b.addEventListener("click", () => EK.setLang(lang === "bn" ? "en" : "bn")));
    EK.setLang(lang);
  });
})();
