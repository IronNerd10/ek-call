/* Ek Call — Round 1 static prototype (dashboard).
   Everything here is a client-side simulation with made-up data. There is no backend,
   no speech recognition and no AI in this build: per Aethermind 2026 rules those are
   built from 11 Dec 2026. Lots and demands added here are saved in this browser only. */
(() => {
  "use strict";
  const D = window.EKDATA, ST = window.EKSTORE, EK = window.EK;
  const t = EK.t;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const fmt = (n) => Math.round(n).toLocaleString("en-IN");
  const tk = (n) => "৳" + fmt(n);
  const L = (o) => t(o.bn, o.en);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- dates ---------- */
  const WD = { bn: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
  const MO = { bn: ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলাই", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
  const parts = (iso) => { const [y, m, d] = iso.split("-").map(Number); return { w: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), d, m: m - 1 }; };
  const dateBn = (iso) => { const p = parts(iso); return `${WD.bn[p.w]} ${EK.bnNum(p.d)} ${MO.bn[p.m]}`; };
  const dateEn = (iso) => { const p = parts(iso); return `${WD.en[p.w]} ${p.d} ${MO.en[p.m]}`; };
  const dateL = (iso) => t(dateBn(iso), dateEn(iso));
  const dayDiff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);

  /* ---------- geo ---------- */
  function km(a, b) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const lotLL = (l) => { const u = D.UNIONS[l.union].ll; const o = l.off || [0, 0]; return [u[0] + o[0], u[1] + o[1]]; };

  /* ---------- state ---------- */
  let lots = ST.load("lots", D.LOTS);
  let demands = ST.load("demands", D.DEMANDS);
  let matches = ST.load("matches", D.MATCHES);
  function persist() { ST.save("lots", lots); ST.save("demands", demands); ST.save("matches", matches); }
  const lotById = (id) => lots.find((l) => l.id === id);
  const demandById = (id) => demands.find((d) => d.id === id);
  const truckById = (id) => D.TRUCKS.find((k) => k.id === id);
  const matchOfLot = (id) => matches.find((m) => m.lots.includes(id));
  const matchOfDemand = (id) => matches.find((m) => m.demand === id);
  const nextId = (arr, prefix) => prefix + (Math.max(...arr.map((x) => parseInt(x.id.split("-")[1], 10))) + 1);

  const STATUS = {
    matched: ["ok", { bn: "মিলেছে", en: "Matched" }],
    pooling: ["heard", { bn: "একত্র হচ্ছে", en: "Pooling" }],
    calling: ["call", { bn: "ক্রেতাকে কল চলছে", en: "Calling buyers" }],
    listed: ["wait", { bn: "তালিকাভুক্ত", en: "Listed" }],
  };
  const lotStatus = (l) => (matchOfLot(l.id) ? "matched" : l.seedStatus || "listed");
  const chip = (key) => `<span class="state ${STATUS[key][0]}">${L(STATUS[key][1])}</span>`;
  const channelBadge = (c) => c === "agent"
    ? `<span class="badge warn">${t("মাঠকর্মী", "Field agent")}</span>`
    : `<span class="badge">${t("ভয়েস কল", "Voice call")}</span>`;

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(html) {
    const n = $("#toast"); n.innerHTML = html; n.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => n.classList.remove("show"), 3200);
  }

  /* ================================================================== */
  /* LIVE CALL — scripted simulation (unchanged flow, now bilingual)     */
  /* ================================================================== */
  const PEOPLE = {
    farmer: { name: { bn: "রহিম মিয়া", en: "Rahim Mia" }, sub: { bn: "আলুচাষি · মোকামতলা, শিবগঞ্জ", en: "Potato farmer · Mokamtola, Shibganj" }, num: "+880 17•• •••482", ini: "R", cls: "" },
    trader: { name: { bn: "করিম এন্টারপ্রাইজ", en: "Karim Enterprise" }, sub: { bn: "ব্যাপারী · মহাস্থান হাট", en: "Bepari · Mahasthan haat" }, num: "+880 18•• •••117", ini: "K", cls: "trader" },
    driver: { name: { bn: "সেলিম রেজা", en: "Selim Reza" }, sub: { bn: "১১ টন ট্রাক · মহাস্থান", en: "11 t truck · Mahasthan" }, num: "+880 19•• •••630", ini: "S", cls: "truck" },
  };
  const SLOTS = [
    { k: "crop", label: { bn: "ফসল", en: "Crop" } },
    { k: "qty", label: { bn: "পরিমাণ", en: "Quantity" } },
    { k: "place", label: { bn: "এলাকা", en: "Location" } },
    { k: "date", label: { bn: "প্রস্তুত", en: "Ready" } },
    { k: "price", label: { bn: "চাওয়া দাম", en: "Asking price" } },
  ];
  const TRUCK_KG = 11000;
  const POOL = [
    { name: { bn: "আব্দুল কাদের · কিচক", en: "Abdul Kader · Kichok" }, kg: 3200, color: "#5E9C7E", since: { bn: "সোমবার লিস্টেড", en: "listed Mon" } },
    { name: { bn: "শেফালী বেগম · আটমূল", en: "Shefali Begum · Atmul" }, kg: 2800, color: "#80B49B", since: { bn: "মঙ্গলবার লিস্টেড", en: "listed Tue" } },
    { name: { bn: "নূর ইসলাম · মোকামতলা", en: "Nur Islam · Mokamtola" }, kg: 2600, color: "#A6CBB8", since: { bn: "মঙ্গলবার লিস্টেড", en: "listed Tue" } },
    { name: { bn: "রহিম মিয়া · মোকামতলা", en: "Rahim Mia · Mokamtola" }, kg: 2400, color: "#1E5B43", since: { bn: "এই কলে", en: "this call" } },
  ];
  const TRADERS = [
    { id: "t1", name: { bn: "করিম এন্টারপ্রাইজ", en: "Karim Enterprise" }, where: { bn: "ব্যাপারী · মহাস্থান হাট", en: "Bepari · Mahasthan haat" }, price: 13.0, km: 4.2 },
    { id: "t2", name: { bn: "শাপলা ভান্ডার", en: "Shapla Bhandar" }, where: { bn: "হিমাগার · শিবগঞ্জ", en: "Cold store · Shibganj" }, price: 12.8, km: 9.8 },
    { id: "t3", name: { bn: "ভাই ভাই ট্রেডার্স", en: "Bhai Bhai Traders" }, where: { bn: "আড়তদার · কারওয়ান বাজার", en: "Aratdar · Karwan Bazar" }, price: 12.5, km: 6.1 },
  ];
  const TRUCKS_LIVE = [
    { id: "k1", name: { bn: "সেলিম রেজা", en: "Selim Reza" }, what: { bn: "১১ টন · মহাস্থান", en: "11 t · Mahasthan" }, km: 3.1, fare: 17500 },
    { id: "k2", name: { bn: "জাহাঙ্গীর আলম", en: "Jahangir Alam" }, what: { bn: "১২ টন · বগুড়া শহর", en: "12 t · Bogura town" }, km: 7.4, fare: 18000 },
    { id: "k3", name: { bn: "মিঠু পিকআপ", en: "Mithu Pickup" }, what: { bn: "৫ টন · শিবগঞ্জ", en: "5 t · Shibganj" }, km: 2.2, fare: 9000 },
  ];

  const ui = {
    transcript: $("#transcript"), slots: $("#slots"), poolBar: $("#poolBar"), poolLegend: $("#poolLegend"),
    poolTotal: $("#poolTotal"), traders: $("#traders"), trucks: $("#trucks"), timeline: $("#timeline"),
    closed: $("#closed"), prog: $("#prog"), phase: $("#phaseLabel"), play: $("#play"), step: $("#step"),
    avatar: $("#avatar"), whoName: $("#whoName"), whoSub: $("#whoSub"), whoNum: $("#whoNum"), dir: $("#dir"),
    callState: $("#callState"), callStateText: $("#callStateText"), timer: $("#timer"), wave: $("#wave"),
    callLabel: $("#callLabel"), listingId: $("#listingId"), listingState: $("#listingState"),
    matchState: $("#matchState"), feeBuyer: $("#feeBuyer"), feeTruck: $("#feeTruck"), loopClock: $("#loopClock"),
  };
  let idx = 0, playing = false, handle = null, callStart = 0, timerHandle = null;
  const speed = () => ($("#fast").checked ? 2 : 1);
  const setChip = (node, cls, html) => { node.className = "state " + cls; node.innerHTML = html; };
  const setPlay = (bn, en) => { ui.play.innerHTML = t(bn, en); };

  function renderSlots() {
    ui.slots.innerHTML = "";
    SLOTS.forEach((s) => {
      const row = el("div", "slot", `<span class="k">${L(s.label)}</span><span class="v pending" data-v="${s.k}">—</span><span class="state wait" data-s="${s.k}">${t("অপেক্ষা", "waiting")}</span>`);
      row.dataset.slot = s.k;
      ui.slots.appendChild(row);
    });
  }
  function fillSlot(k, valueHtml, subHtml) {
    const row = ui.slots.querySelector(`[data-slot="${k}"]`);
    const v = row.querySelector("[data-v]");
    v.classList.remove("pending");
    v.innerHTML = valueHtml + (subHtml ? ` <span class="sub">${subHtml}</span>` : "");
    setChip(row.querySelector("[data-s]"), "heard", t("শোনা হলো", "heard"));
    row.classList.add("filled", "flash");
    setTimeout(() => row.classList.remove("flash"), 900);
  }
  const confirmSlots = () => ui.slots.querySelectorAll("[data-s]").forEach((c) => setChip(c, "ok", t("নিশ্চিত ✓", "confirmed ✓")));

  function setPerson(key, dirBn, dirEn) {
    const p = PEOPLE[key];
    ui.avatar.textContent = p.ini; ui.avatar.className = "avatar " + p.cls;
    ui.whoName.innerHTML = L(p.name); ui.whoSub.innerHTML = L(p.sub); ui.whoNum.textContent = p.num;
    ui.dir.innerHTML = t(dirBn, dirEn);
  }
  function setCall(state) {
    clearInterval(timerHandle);
    ui.callState.className = "call-state"; ui.wave.classList.remove("on"); ui.avatar.classList.remove("ringing");
    if (state === "ring") {
      ui.callState.classList.add("ring"); ui.callStateText.innerHTML = t("রিং হচ্ছে", "Ringing"); ui.avatar.classList.add("ringing"); ui.timer.textContent = "0:00";
    } else if (state === "live") {
      ui.callState.classList.add("live"); ui.callStateText.innerHTML = t("সংযুক্ত", "Connected"); ui.wave.classList.add("on");
      callStart = performance.now();
      timerHandle = setInterval(() => {
        const sec = Math.floor(((performance.now() - callStart) / 1000) * 2.4 * speed());
        ui.timer.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
      }, 200);
    } else if (state === "ended") {
      ui.callStateText.innerHTML = t("কল শেষ", "Call ended");
    } else if (state === "matching") {
      ui.avatar.textContent = "⇄"; ui.avatar.className = "avatar";
      ui.whoName.innerHTML = t("মিলানো হচ্ছে", "Matching");
      ui.whoSub.innerHTML = t("লট একত্র · ক্রেতা বাছাই · ট্রাক খোঁজা", "Pooling lots · ranking buyers · checking trucks");
      ui.whoNum.textContent = ""; ui.dir.innerHTML = t("এক কল ইঞ্জিন", "Ek Call engine");
      ui.callStateText.innerHTML = t("কল নেই", "No call"); ui.timer.textContent = "—";
    }
  }
  const clearEmpty = () => { const e = $("#empty"); if (e) e.remove(); };
  const scrollDown = () => { ui.transcript.scrollTop = ui.transcript.scrollHeight; };

  function say(role, bn, en) {
    clearEmpty();
    const isBot = role === "bot";
    const tag = isBot ? t("এক কল এজেন্ট", "Ek Call agent") : L(PEOPLE[role].name);
    // Call speech keeps class "bn-line" (no lang attr) so it shows in both UI languages.
    ui.transcript.appendChild(el("div", "msg " + (isBot ? "bot" : "human"),
      `<div class="bubble"><div class="who-tag">${tag}</div><div class="bn-line">${bn}</div><div class="en-line">${en}</div></div>`));
    ui.wave.classList.add("on");
    scrollDown();
  }
  function sys(html, kind) {
    clearEmpty();
    ui.transcript.appendChild(el("div", "sys" + (kind ? " " + kind : ""), `<span>${html}</span>`));
    scrollDown();
  }
  function press(k, noteBn, noteEn) {
    const key = $$("#keypad .key").find((n) => n.textContent === k);
    if (key) { key.classList.add("hit"); setTimeout(() => key.classList.remove("hit"), 700); }
    sys(t(`কীপ্যাডে ${EK.bnNum(k)} · ${noteBn}`, `Keypad ${k} pressed · ${noteEn}`), "keypress");
  }
  function tl(time, bn, en) {
    const prev = ui.timeline.querySelector("li.done"); if (prev) prev.classList.remove("done");
    ui.timeline.appendChild(el("li", "done", `<b class="tnum">${time}</b> · ${t(bn, en)}`));
  }
  function renderPool(n) {
    ui.poolBar.innerHTML = ""; ui.poolLegend.innerHTML = "";
    let total = 0;
    POOL.slice(0, n).forEach((l) => {
      total += l.kg;
      const seg = el("div", "pool-seg", `${(l.kg / 1000).toFixed(1)} t`);
      seg.style.background = l.color; seg.style.width = "0%";
      ui.poolBar.appendChild(seg);
      requestAnimationFrame(() => { seg.style.width = (l.kg / TRUCK_KG) * 100 + "%"; });
      ui.poolLegend.appendChild(el("div", "pool-row", `<span><span class="sw" style="background:${l.color}"></span>${L(l.name)}</span><span class="tnum muted">${fmt(l.kg)} kg · ${L(l.since)}</span>`));
    });
    ui.poolTotal.textContent = `${fmt(total)} / ${fmt(TRUCK_KG)} kg`;
  }
  function renderCands(target, list, render) {
    target.innerHTML = "";
    list.forEach((item) => { const row = el("div", "cand", render(item)); row.dataset.id = item.id; target.appendChild(row); });
  }
  function candState(target, id, cls, html, best) {
    const row = target.querySelector(`[data-id="${id}"]`); if (!row) return;
    setChip(row.querySelector(".state"), cls, html);
    if (best) row.classList.add("best");
  }

  const S = [
    [300, () => { ui.phase.innerHTML = t("কল ১/৪ · কৃষকের কল আসছে", "Call 1 of 4 · farmer calls in"); setPerson("farmer", "আসা কল", "Incoming call"); setCall("ring");
      ui.callLabel.innerHTML = t("কল ১ · আসা · কৃষক", "Call 1 · inbound · farmer"); setChip(ui.listingState, "call", t("কলে আছে", "on call")); ui.loopClock.textContent = "10:14"; }],
    [1400, () => { setCall("live"); sys(t("সংযুক্ত · বাংলা ভয়েস এজেন্ট", "Connected · Bangla voice agent"), "call"); tl("10:14", "রহিম মিয়া এক কল লাইনে কল করলেন", "Rahim Mia calls the Ek Call line"); }],
    [700, () => say("bot", "আসসালামু আলাইকুম, এক কল-এ স্বাগতম। ফসল বিক্রি করতে চাইলে বলুন। আপনার অর্ডার ঠিক রাখতে কলটি রেকর্ড হবে। রাজি থাকলে ১ চাপুন।",
      "Welcome to Ek Call. Tell us what you want to sell. This call is recorded only to get your order right. Press 1 to agree.")],
    [2600, () => press("1", "সম্মতি রেকর্ড হলো", "consent recorded")],
    [1100, () => say("bot", "কী ফসল বিক্রি করবেন?", "What crop will you sell?")],
    [1400, () => say("farmer", "আলু। ডায়মন্ড আলু।", "Potato. Diamond variety.")],
    [700, () => { fillSlot("crop", t("আলু · ডায়মন্ড", "Potato · Diamond")); ui.listingId.textContent = "· L-1042"; }],
    [900, () => say("bot", "কত মণ হবে?", "How many maunds?")],
    [1300, () => say("farmer", "ষাট মণের মতো।", "About sixty maunds.")],
    [700, () => fillSlot("qty", t("৬০ মণ ≈ ২,৪০০ কেজি", "60 maund ≈ 2,400 kg"))],
    [900, () => say("bot", "কোন ইউনিয়ন, কোন গ্রাম?", "Which union and village?")],
    [1300, () => say("farmer", "মোকামতলা, শিবগঞ্জ।", "Mokamtola, Shibganj.")],
    [700, () => fillSlot("place", t("মোকামতলা ইউনিয়ন, শিবগঞ্জ", "Mokamtola union, Shibganj"), t("ইউনিয়ন তালিকায় মিলেছে", "matched to union list"))],
    [900, () => say("bot", "কবে তুলবেন?", "When will you harvest?")],
    [1300, () => say("farmer", "এই শুক্রবার সকালে।", "This Friday morning.")],
    [700, () => fillSlot("date", t("শুক্র ২৯ জানু, সকাল", "Fri 29 Jan, morning"))],
    [900, () => say("bot", "কেজিতে কত দাম চান? না জানলে বলুন ‘জানি না’।", "What price per kg do you want? Say ‘don’t know’ if unsure.")],
    [1400, () => say("farmer", "তেরো টাকা হলে ভালো।", "Thirteen taka would be good.")],
    [700, () => fillSlot("price", "৳13 / kg", t("আজকের বগুড়া রেফারেন্স ৳11.5", "today’s Bogura ref. ৳11.5"))],
    [1000, () => say("bot", "মিলিয়ে নিই: ডায়মন্ড আলু, ৬০ মণ, মানে প্রায় ২,৪০০ কেজি; মোকামতলা, শিবগঞ্জ; শুক্রবার সকাল; কেজি ১৩ টাকা। ঠিক থাকলে ১, ভুল হলে ২ চাপুন।",
      "Let me read it back: Diamond potato, 60 maunds, about 2,400 kg; Mokamtola, Shibganj; Friday morning; Tk 13 per kg. Press 1 if correct, 2 if wrong.")],
    [3000, () => { press("1", "কৃষক লট নিশ্চিত করলেন", "farmer confirmed the listing"); confirmSlots(); setChip(ui.listingState, "ok", t("নিশ্চিত", "confirmed"));
      tl("10:17", "ভয়েস ও কীপ্যাডে লট L-1042 নিশ্চিত", "Listing L-1042 confirmed by voice + keypad"); }],
    [1000, () => say("bot", "ধন্যবাদ, রহিম ভাই। ব্যাপারী আর ট্রাক ঠিক হলেই আপনাকে ফোন করে জানাব।", "Thank you, Rahim bhai. We will call you back as soon as a buyer and a truck are fixed.")],
    [1700, () => { setCall("ended"); sys(t("কল ১ শেষ · ২ মিনিট ৪১ সেকেন্ড · লট সংরক্ষিত", "Call 1 ended · 2 min 41 s · listing saved")); }],

    [1100, () => { ui.phase.innerHTML = t("মিলানো হচ্ছে · ছোট লট একত্র করে এক ট্রাক", "Matching · pooling small lots into one truck"); setCall("matching"); ui.callLabel.innerHTML = t("মিলান", "Matching");
      setChip(ui.matchState, "heard", t("একত্র হচ্ছে", "pooling")); renderPool(3); sys(t("ইঞ্জিন: শুক্রবারের জন্য কাছের ৩টি আলুর লট ট্রাকের অপেক্ষায়", "Engine: 3 nearby potato lots for Friday are waiting for a truck")); }],
    [1600, () => { renderPool(4); sys(t("ইঞ্জিন: রহিমের ২,৪০০ কেজিতে ১১ টনের ট্রাক পূর্ণ (৬ কিমির মধ্যে ৪ কৃষক)", "Engine: Rahim’s 2,400 kg completes an 11-tonne truckload (4 farmers within 6 km)"));
      tl("10:17", "৪টি লট মিলে এক পূর্ণ ১১ টনের ট্রাক", "4 lots pooled into one full 11 t truck"); }],
    [1500, () => { setChip(ui.matchState, "heard", t("ক্রেতা বাছাই", "ranking buyers"));
      renderCands(ui.traders, TRADERS, (x) => `<div><div class="n">${L(x.name)}</div><div class="small muted">${L(x.where)} · ${x.km} km</div></div><div style="text-align:right"><div class="tnum" style="font-weight:650">৳${x.price.toFixed(1)}/kg</div><span class="state wait">${t("তালিকায়", "ranked")}</span></div>`);
      candState(ui.traders, "t1", "wait", t("#১ সেরা দাম", "#1 best offer"), true);
      sys(t("ইঞ্জিন: এ সপ্তাহে ৩ জন লাইসেন্সধারী ক্রেতা আলু চান · সেরা প্রস্তাব চাওয়া দামের সমান", "Engine: 3 licensed buyers want potato this week · best offer meets the asking price")); }],

    [1300, () => { ui.phase.innerHTML = t("কল ২/৪ · ক্রেতাকে কল", "Call 2 of 4 · calling the buyer"); setPerson("trader", "যাওয়া কল", "Outgoing call"); setCall("ring");
      ui.callLabel.innerHTML = t("কল ২ · যাওয়া · ক্রেতা", "Call 2 · outbound · buyer"); candState(ui.traders, "t1", "call", t("কল হচ্ছে…", "calling…")); }],
    [1300, () => { setCall("live"); sys(t("সংযুক্ত · করিম এন্টারপ্রাইজ", "Connected · Karim Enterprise"), "call"); }],
    [600, () => say("bot", "আসসালামু আলাইকুম, করিম সাহেব। এক কল থেকে বলছি। শুক্রবার সকালে মোকামতলা–কিচক এলাকায় চারজন কৃষকের ১১ টন ডায়মন্ড আলু, কেজি ১৩ টাকা। নিতে চাইলে ১, অন্য দাম বলতে ২ চাপুন।",
      "Assalamu alaikum, Karim saheb, this is Ek Call. Friday morning: 11 tonnes of Diamond potato from four farmers around Mokamtola–Kichok, Tk 13 per kg. Press 1 to take it, 2 to offer another price.")],
    [3000, () => { press("1", "ক্রেতা ১১ টন, কেজি ১৩ টাকায় রাজি", "buyer accepted 11 t at Tk 13/kg"); candState(ui.traders, "t1", "ok", t("রাজি ✓", "accepted ✓"));
      ui.feeBuyer.textContent = "৳1,430"; setChip(ui.matchState, "ok", t("ক্রেতা পাওয়া গেছে", "buyer found")); tl("10:21", "করিম এন্টারপ্রাইজ কেজি ১৩ টাকায় ১১ টন নিলেন", "Karim Enterprise accepts 11 t at Tk 13/kg"); }],
    [900, () => say("bot", "ধন্যবাদ। ট্রাক ঠিক করে আপনাকে জানাচ্ছি।", "Thank you. We’ll confirm the truck shortly.")],
    [1200, () => { setCall("ended"); sys(t("কল ২ শেষ · ৫২ সেকেন্ড", "Call 2 ended · 0 min 52 s")); }],

    [900, () => { setChip(ui.matchState, "heard", t("ট্রাক খোঁজা", "finding truck"));
      renderCands(ui.trucks, TRUCKS_LIVE, (k) => `<div><div class="n">${L(k.name)}</div><div class="small muted">${L(k.what)} · ${k.km} km</div></div><div style="text-align:right"><div class="tnum" style="font-weight:650">${tk(k.fare)}</div><span class="state wait">${t("শুক্রবার ফাঁকা", "free Fri")}</span></div>`);
      candState(ui.trucks, "k3", "no", t("ছোট", "too small")); candState(ui.trucks, "k1", "wait", t("#১ কাছের উপযুক্ত", "#1 nearest fit"), true);
      sys(t("ইঞ্জিন: শুক্রবারে ফাঁকা, ১১ টন বা বেশি ধারণক্ষমতার কাছের ট্রাক", "Engine: nearest free truck with ≥ 11 t capacity on Friday")); }],
    [1200, () => { ui.phase.innerHTML = t("কল ৩/৪ · ট্রাক বুকিং", "Call 3 of 4 · booking the truck"); setPerson("driver", "যাওয়া কল", "Outgoing call"); setCall("ring");
      ui.callLabel.innerHTML = t("কল ৩ · যাওয়া · ট্রাক", "Call 3 · outbound · truck"); candState(ui.trucks, "k1", "call", t("কল হচ্ছে…", "calling…")); }],
    [1300, () => { setCall("live"); sys(t("সংযুক্ত · সেলিম রেজা", "Connected · Selim Reza"), "call"); }],
    [600, () => say("bot", "সেলিম ভাই, শুক্রবার সকাল ৭টায় মোকামতলা থেকে ১১ টন আলু, কারওয়ান বাজার পর্যন্ত। ভাড়া ১৭,৫০০ টাকা, ব্যাপারী দেবেন। রাজি থাকলে ১ চাপুন।",
      "Selim bhai: Friday 7 am, 11 tonnes of potato from Mokamtola to Karwan Bazar. Fare Tk 17,500, paid by the buyer. Press 1 if you agree.")],
    [2800, () => { press("1", "ট্রাক বুক হলো", "truck booked"); candState(ui.trucks, "k1", "ok", t("বুকড ✓", "booked ✓")); ui.feeTruck.textContent = "৳500";
      setChip(ui.matchState, "ok", t("ক্রেতা + ট্রাক", "buyer + truck")); tl("10:26", "শুক্র ৭টায় সেলিম রেজার ১১ টন ট্রাক বুক", "Selim Reza’s 11 t truck booked for Fri 7:00"); }],
    [1000, () => { setCall("ended"); sys(t("কল ৩ শেষ · ৪৪ সেকেন্ড", "Call 3 ended · 0 min 44 s")); }],

    [1000, () => { ui.phase.innerHTML = t("কল ৪/৪ · কৃষকদের নিশ্চিত করা", "Call 4 of 4 · confirming with farmers"); setPerson("farmer", "যাওয়া কল", "Outgoing call"); setCall("ring");
      ui.callLabel.innerHTML = t("কল ৪ · যাওয়া · কৃষক", "Call 4 · outbound · farmer"); }],
    [1300, () => { setCall("live"); sys(t("সংযুক্ত · রহিম মিয়া", "Connected · Rahim Mia"), "call"); }],
    [600, () => say("bot", "রহিম ভাই, সুখবর! করিম এন্টারপ্রাইজ আপনার আলু কেজি ১৩ টাকায় নেবে। শুক্রবার সকাল ৭টায় ট্রাক আসবে। ওজন হবে কেজিতে, টাকা পাবেন মাল তোলার সময়।",
      "Good news, Rahim bhai! Karim Enterprise will buy your potato at Tk 13 per kg. The truck comes Friday at 7 am. It will be weighed in kilograms, and you are paid at loading.")],
    [2600, () => say("farmer", "আলহামদুলিল্লাহ, ঠিক আছে।", "Alhamdulillah, okay.")],
    [1100, () => { setCall("ended"); sys(t("আব্দুল কাদের, শেফালী বেগম ও নূর ইসলামকেও একই কল · ৪/৪ নিশ্চিত", "Same confirmation call placed to Abdul Kader, Shefali Begum and Nur Islam · 4/4 confirmed"));
      tl("10:31", "৪ কৃষকই কলে নিশ্চিত করলেন", "All 4 farmers confirmed by call"); }],
    [900, () => { ui.closed.classList.add("show"); ui.phase.innerHTML = t("১৭ মিনিটে লুপ সম্পন্ন (সিমুলেশন)", "Loop closed in 17 minutes (simulated)"); ui.loopClock.textContent = "10:14 → 10:31";
      ui.callLabel.innerHTML = t("সম্পন্ন", "Done"); playing = false; setPlay("↻ আবার দেখুন", "↻ Replay"); ui.step.disabled = true; }],
  ];

  const progress = () => { ui.prog.style.width = (idx / S.length) * 100 + "%"; };
  function runNext() { if (idx >= S.length) return; S[idx][1](); idx++; progress(); }
  function schedule() {
    if (!playing || idx >= S.length) return;
    handle = setTimeout(() => { runNext(); schedule(); }, S[idx][0] / speed());
  }
  function play() {
    if (idx >= S.length) reset();
    if (playing) { playing = false; clearTimeout(handle); setPlay("▶ আবার চালান", "▶ Resume"); return; }
    playing = true; setPlay("❚❚ থামান", "❚❚ Pause"); schedule();
  }
  function step() {
    if (playing) { playing = false; clearTimeout(handle); setPlay("▶ আবার চালান", "▶ Resume"); }
    runNext();
  }
  function reset() {
    playing = false; clearTimeout(handle); clearInterval(timerHandle); idx = 0; progress();
    ui.transcript.innerHTML = `<div class="empty" id="empty"><div><div class="big">${t("“সিমুলেটেড কল চালান” চাপুন", "Press “Play simulated call”")}</div><div class="small">${t("মোকামতলার একজন কৃষক ৬০ মণ আলু বিক্রির জন্য কল করছেন।<br>দেখুন কলটি কীভাবে নিশ্চিত ক্রেতা ও ট্রাকে পরিণত হয়।", "A farmer in Mokamtola calls to sell 60 maunds of potato.<br>Watch the call become a confirmed buyer and truck.")}</div></div></div>`;
    renderSlots();
    ui.poolBar.innerHTML = ""; ui.poolLegend.innerHTML = ""; ui.poolTotal.textContent = `0 / ${fmt(TRUCK_KG)} kg`;
    ui.traders.innerHTML = `<div class="small faint">${t("লট নিশ্চিত হলে দেখা যাবে", "Appears after the listing is confirmed")}</div>`;
    ui.trucks.innerHTML = `<div class="small faint">${t("ক্রেতা রাজি হলে দেখা যাবে", "Appears after a buyer accepts")}</div>`;
    ui.timeline.innerHTML = ""; ui.closed.classList.remove("show");
    ui.feeBuyer.textContent = "—"; ui.feeTruck.textContent = "—"; ui.loopClock.textContent = "";
    setChip(ui.listingState, "wait", t("অপেক্ষা", "waiting")); setChip(ui.matchState, "wait", t("শুরু হয়নি", "not started")); ui.listingId.textContent = "";
    ui.avatar.textContent = "☎"; ui.avatar.className = "avatar";
    ui.whoName.innerHTML = t("চলতি কল নেই", "No active call"); ui.whoSub.innerHTML = t("যেকোনো ফোন থেকে কৃষক কল করেন", "Farmers call from any phone");
    ui.whoNum.textContent = "09xx-xxx-xxx"; ui.dir.innerHTML = t("এক কল লাইন", "Ek Call line");
    ui.callState.className = "call-state"; ui.callStateText.innerHTML = t("নিষ্ক্রিয়", "Idle"); ui.timer.textContent = "0:00"; ui.wave.classList.remove("on");
    ui.callLabel.textContent = "—"; ui.phase.innerHTML = t("কলের অপেক্ষা", "Waiting for a call");
    setPlay("▶ সিমুলেটেড কল চালান", "▶ Play simulated call"); ui.step.disabled = false;
  }
  ui.play.addEventListener("click", play);
  ui.step.addEventListener("click", step);
  $("#reset").addEventListener("click", reset);
  $("#showEn").addEventListener("change", (e) => document.body.classList.toggle("hide-en", !e.target.checked));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select") || !$("#modal").hidden) return;
    if (currentView !== "live") return;
    if (e.code === "Space") { e.preventDefault(); play(); }
    if (e.key === "ArrowRight") step();
    if (e.key === "r") reset();
  });

  /* ================================================================== */
  /* LOTS & MAP                                                          */
  /* ================================================================== */
  let map = null, markerLayer = null;
  function lotNote(l) {
    const m = matchOfLot(l.id);
    if (m) {
      const d = demandById(m.demand), k = truckById(m.truck);
      return `${d ? L(d.buyer) : ""}${k ? " · " + t("ট্রাক ", "truck ") + L(k.driver) : ""}`;
    }
    if (l.user) return t("এই ব্রাউজারে সংরক্ষিত", "saved in this browser");
    if (l.seedStatus === "pooling") return t("আরও ১.৮ টন হলে পূর্ণ ট্রাক", "needs 1.8 t more for a full truck");
    if (l.seedStatus === "calling") return t("২টি প্রস্তাব এসেছে", "2 offers so far");
    return t("আজ ভয়েসে লিস্টেড", "listed by voice today");
  }
  function renderLots() {
    const rows = $("#lotRows"); rows.innerHTML = "";
    const sorted = [...lots].sort((a, b) => (a.ready === b.ready ? b.id.localeCompare(a.id) : a.ready.localeCompare(b.ready)));
    sorted.forEach((l) => {
      const u = D.UNIONS[l.union], c = D.CROPS[l.crop];
      const tr = el("tr", l.user ? "new-row" : "", `<td class="tnum"><b>${l.id}</b></td>
        <td>${L(l.farmer)}<div class="sub">${L(u)} ${channelBadge(l.channel)}</div></td>
        <td>${L(c)}<div class="sub tnum">${fmt(l.kg)} kg${l.price ? " · ৳" + l.price + "/kg" : ""}</div></td>
        <td>${dateL(l.ready)}</td>
        <td>${chip(lotStatus(l))}<div class="sub">${lotNote(l)}</div></td>`);
      rows.appendChild(tr);
    });
    const nMatched = lots.filter((l) => matchOfLot(l.id)).length;
    $("#lotCount").innerHTML = t(`মোট ${EK.bnNum(lots.length)}টি লট · ${EK.bnNum(nMatched)}টি মিলেছে`, `${lots.length} lots · ${nMatched} matched`);
    filterRows("#lotSearch", "#lotRows");
    renderMarkers();
  }
  function renderMarkers() {
    if (!map) return;
    markerLayer.clearLayers();
    const dot = (ll, color, r) => L_.circleMarker(ll, { radius: r || 8, color: "#fff", weight: 2, fillColor: color, fillOpacity: 1 }).addTo(markerLayer);
    lots.forEach((l) => {
      const c = D.CROPS[l.crop];
      dot(lotLL(l), matchOfLot(l.id) ? "#1E5B43" : "#2C7A58").bindTooltip(`${l.id} · ${EK.pick(l.farmer.bn, l.farmer.en)} · ${EK.pick(c.bn, c.en)} ${fmt(l.kg)} kg`);
    });
    dot(D.HAAT.ll, "#1C2420", 10).bindTooltip(EK.pick(D.HAAT.bn, D.HAAT.en), { permanent: true, direction: "right" });
    dot([24.966, 89.352], "#D99A1E").bindTooltip(EK.pick("করিম এন্টারপ্রাইজ (ক্রেতা)", "Karim Enterprise (buyer)"));
    dot([24.972, 89.311], "#D99A1E").bindTooltip(EK.pick("শাপলা ভান্ডার (হিমাগার)", "Shapla Bhandar (cold store)"));
    dot([24.955, 89.334], "#2B679A").bindTooltip(EK.pick("ট্রাক · সেলিম রেজা · ১১ টন", "Truck · Selim Reza · 11 t"));
    dot([24.940, 89.360], "#2B679A").bindTooltip(EK.pick("ট্রাক · জাহাঙ্গীর আলম · ১২ টন", "Truck · Jahangir Alam · 12 t"));
  }
  const L_ = window.L; // Leaflet (named to avoid clashing with the L() language helper)
  function initMap() {
    if (!L_) return;
    if (map) { map.invalidateSize(); return; }
    map = L_.map("map", { scrollWheelZoom: false }).setView([25.005, 89.335], 12);
    L_.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map);
    markerLayer = L_.layerGroup().addTo(map);
    renderMarkers();
  }

  function filterRows(inputSel, bodySel) {
    const q = ($(inputSel).value || "").trim().toLowerCase();
    $$(bodySel + " tr").forEach((tr) => { tr.hidden = q && !tr.textContent.toLowerCase().includes(q); });
  }
  $("#lotSearch").addEventListener("input", () => filterRows("#lotSearch", "#lotRows"));
  $("#demandSearch").addEventListener("input", () => filterRows("#demandSearch", "#demandRows"));

  /* ================================================================== */
  /* BUYER DEMAND                                                        */
  /* ================================================================== */
  function renderDemands() {
    const rows = $("#demandRows"); rows.innerHTML = "";
    demands.forEach((d) => {
      const m = matchOfDemand(d.id), c = D.CROPS[d.crop], ty = D.BUYER_TYPES[d.type] || D.BUYER_TYPES.bepari;
      const status = m ? `<span class="state ok">${t("মিলেছে", "Matched")}</span>` : `<span class="state call">${t("খোলা", "Open")}</span>`;
      const lic = d.licence ? `<span class="badge">${t("লাইসেন্স ✓", "Licence ✓")}</span>` : `<span class="badge warn">${t("লাইসেন্স যাচাই বাকি", "Licence check pending")}</span>`;
      rows.appendChild(el("tr", d.user ? "new-row" : "", `<td><b>${L(d.buyer)}</b><div class="sub">${L(ty)} ${lic}</div></td>
        <td>${L(c)}</td><td class="tnum">${fmt(d.kg)} kg</td><td class="tnum">৳${d.price}/kg</td><td>${L(d.dest)}</td><td>${dateL(d.need)}</td>
        <td>${status}</td><td><button class="btn sm" data-match="${d.id}">${m ? t("দেখুন →", "View →") : t("মিলান →", "Match →")}</button></td>`));
    });
    filterRows("#demandSearch", "#demandRows");
  }
  $("#demandRows").addEventListener("click", (e) => {
    const b = e.target.closest("[data-match]"); if (!b) return;
    selectDemand(b.dataset.match); show("match");
  });

  /* ================================================================== */
  /* POOL & MATCH                                                        */
  /* ================================================================== */
  const pick = { demand: null, truck: null, selected: new Set() };
  function eligibleLots(d) {
    return lots
      .filter((l) => l.crop === d.crop && Math.abs(dayDiff(l.ready, d.need)) <= 1 && !matchOfLot(l.id))
      .map((l) => ({ l, km: km(lotLL(l), D.HAAT.ll) }))
      .sort((a, b) => a.km - b.km);
  }
  function defaultTruck(kg) {
    const fit = D.TRUCKS.filter((k) => k.cap >= kg).sort((a, b) => a.cap - b.cap)[0];
    return (fit || D.TRUCKS[D.TRUCKS.length - 1]).id;
  }
  function selectDemand(id) {
    const d = demandById(id) || demands.find((x) => !matchOfDemand(x.id)) || demands[0];
    pick.demand = d.id;
    const m = matchOfDemand(d.id);
    pick.truck = m ? m.truck : defaultTruck(d.kg);
    pick.selected = new Set();
    if (!m) { // greedy pre-selection, nearest first, up to truck capacity
      const cap = truckById(pick.truck).cap; let sum = 0;
      eligibleLots(d).forEach(({ l }) => { if (sum + l.kg <= cap) { pick.selected.add(l.id); sum += l.kg; } });
    }
    $("#matchTimeline").innerHTML = "";
    renderMatch();
  }
  function renderPickers() {
    const dp = $("#demandPick"); dp.innerHTML = "";
    demands.forEach((d) => {
      const c = D.CROPS[d.crop], done = matchOfDemand(d.id);
      const o = el("option"); o.value = d.id;
      o.dataset.bn = `${d.buyer.bn} · ${c.bn} ${fmt(d.kg)} কেজি · ${dateBn(d.need)}${done ? " · মিলেছে" : ""}`;
      o.dataset.en = `${d.buyer.en} · ${c.en} ${fmt(d.kg)} kg · ${dateEn(d.need)}${done ? " · matched" : ""}`;
      dp.appendChild(o);
    });
    dp.value = pick.demand;
    const kp = $("#truckPick"); kp.innerHTML = "";
    D.TRUCKS.forEach((k) => {
      const o = el("option"); o.value = k.id;
      o.dataset.bn = `${k.driver.bn} · ${EK.bnNum(k.cap / 1000)} টন · ভাড়া ৳${fmt(k.fare)}`;
      o.dataset.en = `${k.driver.en} · ${k.cap / 1000} t · fare ৳${fmt(k.fare)}`;
      kp.appendChild(o);
    });
    kp.value = pick.truck;
    EK.applyAttrs(dp.parentNode); EK.applyAttrs(kp.parentNode);
    kp.disabled = !!matchOfDemand(pick.demand);
  }
  function renderMatch() {
    if (!pick.demand) { selectDemand(null); return; }
    renderPickers();
    const d = demandById(pick.demand), k = truckById(pick.truck), m = matchOfDemand(d.id);
    const list = $("#candList"); list.innerHTML = "";
    const rows = m ? m.lots.map((id) => ({ l: lotById(id), km: lotById(id) ? km(lotLL(lotById(id)), D.HAAT.ll) : 0 })).filter((x) => x.l) : eligibleLots(d);
    if (!rows.length) list.innerHTML = `<div class="empty-sm">${t("এই চাহিদার জন্য এখন কোনো খোলা লট নেই। মাঠকর্মী দিয়ে একটি লট যোগ করুন।", "No open lots for this demand yet. Add one through the field agent.")}</div>`;
    rows.forEach(({ l, km: dist }) => {
      const checked = m ? true : pick.selected.has(l.id);
      const u = D.UNIONS[l.union];
      const askWarn = !m && l.price && l.price > d.price ? `<span class="badge warn">${t("চাওয়া ৳" + l.price, "asks ৳" + l.price)}</span>` : "";
      const row = el("label", "cand-row" + (checked ? " on" : ""), `<input type="checkbox" ${checked ? "checked" : ""} ${m ? "disabled" : ""} value="${l.id}">
        <span class="cr-main"><b>${L(l.farmer)}</b> <span class="muted small">${l.id}</span><br><span class="small muted">${L(u)} · ${dist.toFixed(1)} km · ${dateL(l.ready)}</span> ${channelBadge(l.channel)} ${askWarn}</span>
        <span class="cr-kg tnum">${fmt(l.kg)} kg</span>`);
      list.appendChild(row);
    });
    const sel = m ? rows.map((x) => x.l) : rows.map((x) => x.l).filter((l) => pick.selected.has(l.id));
    const kg = sel.reduce((s, l) => s + l.kg, 0);
    const cap = k.cap, load = kg / cap, sale = kg * d.price;
    const pct = Math.round(load * 100);
    $("#loadText").textContent = `${fmt(kg)} / ${fmt(cap)} kg · ${pct}%`;
    const bar = $("#loadBar"); bar.style.width = Math.min(100, load * 100) + "%";
    bar.className = load > 1 ? "over" : load >= 0.85 ? "full" : "";
    const ls = $("#loadState");
    if (m) setChip(ls, "ok", t("লুপ সম্পন্ন", "Loop closed"));
    else if (!kg) setChip(ls, "wait", t("লট টিক দিন", "Tick lots"));
    else if (load > 1) setChip(ls, "no", t("ধারণক্ষমতার বেশি", "Over capacity"));
    else if (load < 0.85) setChip(ls, "heard", t("লোড ৮৫%-এর কম", "Under 85% load"));
    else setChip(ls, "ok", t("পূর্ণ ট্রাক", "Full truck"));

    const note = $("#matchNote");
    const gap = Math.min(cap, d.kg) - kg;
    if (m) {
      note.hidden = false;
      note.innerHTML = t(`এই চাহিদা মিলে গেছে · ${EK.bnNum(sel.length)} কৃষক · ট্রাক: ${k.driver.bn}`, `This demand is matched · ${sel.length} farmers · truck: ${k.driver.en}`);
    } else if (gap > 0 && load < 0.85) {
      note.hidden = false;
      note.innerHTML = `${t(`পূর্ণ ট্রাকের জন্য আরও ${fmt(gap)} কেজি দরকার।`, `${fmt(gap)} kg more fills the truck.`)} <button class="btn sm" id="addGapLot">${t("＋ মাঠকর্মী দিয়ে লট যোগ করুন", "＋ Add a lot via the field agent")}</button>`;
      $("#addGapLot").addEventListener("click", () => openModal("lot", { crop: d.crop, ready: d.need, qty: Math.max(1, Math.ceil(gap / 40)), unit: "mon", fromMatch: true }));
    } else { note.hidden = true; note.innerHTML = ""; }

    const commission = sale * 0.08, fee = sale * 0.01;
    $("#sumRows").innerHTML = [
      [t("কৃষক", "Farmers"), `${sel.length}`],
      [t("ক্রেতার চাহিদা পূরণ", "Buyer's order filled"), `${Math.round((kg / d.kg) * 100)}% <span class="muted small">(${fmt(kg)} / ${fmt(d.kg)} kg)</span>`],
      [t(`কৃষকেরা পাবেন (৳${d.price}/কেজি)`, `Farmers receive (৳${d.price}/kg)`), `<b>${tk(sale)}</b>`],
      [t("ট্রাক ভাড়া (ক্রেতা দেন চালককে)", "Truck fare (buyer pays driver)"), tk(k.fare)],
      [t("এক কল ফি: ক্রেতা ১%", "Ek Call fee: buyer 1%"), tk(fee)],
      [t("এক কল ফি: ট্রাক বুকিং", "Ek Call fee: truck booking"), "৳500"],
      [t("কৃষকের খরচ", "Farmer pays"), `<span class="free">৳0</span>`],
      [t("তুলনা: হাটে ৮% কমিশন", "Compare: 8% haat commission"), `<span class="muted">${tk(commission)}</span>`],
    ].map(([a, b]) => `<div><span>${a}</span><span class="tnum">${b}</span></div>`).join("");

    const btn = $("#confirmMatch");
    btn.disabled = !!m || !kg || load > 1;
    btn.innerHTML = m ? t("✓ নিশ্চিতকরণ কল পাঠানো হয়েছে", "✓ Confirmation calls sent") : t("নিশ্চিতকরণ কল পাঠান (সিমুলেশন)", "Send confirmation calls (simulated)");
  }
  $("#demandPick").addEventListener("change", (e) => selectDemand(e.target.value));
  $("#truckPick").addEventListener("change", (e) => { pick.truck = e.target.value; renderMatch(); });
  $("#candList").addEventListener("change", (e) => {
    const cb = e.target.closest("input[type=checkbox]"); if (!cb) return;
    if (cb.checked) pick.selected.add(cb.value); else pick.selected.delete(cb.value);
    renderMatch();
  });
  $("#confirmMatch").addEventListener("click", () => {
    const d = demandById(pick.demand), k = truckById(pick.truck);
    const ids = [...pick.selected].filter((id) => lotById(id) && !matchOfLot(id));
    if (!ids.length) return;
    const id = "M-" + (matches.length);
    matches.push({ id, demand: d.id, lots: ids, truck: k.id, ts: Date.now() });
    persist();
    const steps = [
      t(`ক্রেতা ${d.buyer.bn}-কে কল → ১ চাপলেন`, `Called ${d.buyer.en} → pressed 1`),
      t(`চালক ${k.driver.bn}-কে কল → ১ চাপলেন`, `Called driver ${k.driver.en} → pressed 1`),
      t(`${EK.bnNum(ids.length)} কৃষককে নিশ্চিতকরণ কল → ${EK.bnNum(ids.length)}/${EK.bnNum(ids.length)} নিশ্চিত`, `Confirmation calls to ${ids.length} farmers → ${ids.length}/${ids.length} confirmed`),
      t("লুপ সম্পন্ন · লটগুলো এখন “মিলেছে”", "Loop closed · lots now “Matched”"),
    ];
    const ul = $("#matchTimeline"); ul.innerHTML = "";
    $("#confirmMatch").disabled = true;
    steps.forEach((s, i) => setTimeout(() => {
      const prev = ul.querySelector("li.done"); if (prev) prev.classList.remove("done");
      ul.appendChild(el("li", "done", s));
      if (i === steps.length - 1) {
        renderLots(); renderDemands(); renderMatch();
        toast(t(`✓ ${d.buyer.bn}: ${EK.bnNum(ids.length)} কৃষক · ট্রাক ${k.driver.bn}`, `✓ ${d.buyer.en}: ${ids.length} farmers · truck ${k.driver.en}`));
      }
    }, 450 * (i + 1)));
  });

  /* ================================================================== */
  /* MODALS: add a lot (field agent) / add a demand                      */
  /* ================================================================== */
  let modalCtx = {};
  function fillSelect(sel, obj) {
    sel.innerHTML = "";
    Object.entries(obj).forEach(([v, o]) => { const op = el("option"); op.value = v; op.dataset.bn = o.bn; op.dataset.en = o.en; sel.appendChild(op); });
    EK.applyAttrs(sel.parentNode);
  }
  function openModal(kind, preset) {
    modalCtx = Object.assign({ kind }, preset || {});
    const lotF = $("#lotForm"), demF = $("#demandForm");
    lotF.hidden = kind !== "lot"; demF.hidden = kind !== "demand";
    $("#modalKicker").innerHTML = kind === "lot" ? t("মাঠকর্মীর এন্ট্রি", "Field agent entry") : t("ক্রেতার চাহিদা", "Buyer demand");
    $("#modalTitle").innerHTML = kind === "lot" ? t("লট যোগ করুন", "Add a lot") : t("চাহিদা যোগ করুন", "Add a demand");
    if (kind === "lot") {
      lotF.reset();
      fillSelect($("#unionSelect"), Object.fromEntries(Object.entries(D.UNIONS).map(([k, u]) => [k, u])));
      fillSelect(lotF.querySelector(".cropSelect"), D.CROPS);
      if (preset && preset.crop) lotF.crop.value = preset.crop;
      if (preset && preset.ready) lotF.ready.value = preset.ready;
      if (preset && preset.qty) { lotF.qty.value = preset.qty; lotF.unit.value = preset.unit || "mon"; }
      lotF.union.value = "kichok";
    } else {
      demF.reset();
      fillSelect($("#typeSelect"), D.BUYER_TYPES);
      fillSelect(demF.querySelector(".cropSelect"), D.CROPS);
    }
    EK.applyAttrs($("#modal"));
    $("#modal").hidden = false;
    setTimeout(() => (kind === "lot" ? lotF.farmer : demF.buyer).focus(), 30);
  }
  function closeModal() { $("#modal").hidden = true; }
  $$("[data-open]").forEach((b) => b.addEventListener("click", () => openModal(b.dataset.open)));
  $("#modalClose").addEventListener("click", closeModal);
  $$("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modal").hidden) closeModal(); });

  $("#lotForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const name = f.farmer.value.trim(); if (!name) return;
    const qty = Number(f.qty.value), kg = f.unit.value === "mon" ? qty * 40 : qty;
    const phone = f.phone.value.trim();
    const lot = {
      id: nextId(lots, "L-"), farmer: { bn: esc(name), en: esc(name) }, union: f.union.value, crop: f.crop.value,
      kg: Math.round(kg), ready: f.ready.value, price: f.price.value ? Number(f.price.value) : null, channel: f.channel.value,
      seedStatus: "listed", user: true, phone: phone ? phone.slice(0, 2) + "•••••••" + phone.slice(-2) : null,
      off: [(Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.012],
    };
    lots.push(lot); persist(); closeModal();
    renderLots();
    toast(t(`✓ লট ${lot.id} সংরক্ষিত · ${fmt(lot.kg)} কেজি`, `✓ Lot ${lot.id} saved · ${fmt(lot.kg)} kg`));
    if (modalCtx.fromMatch) {
      const d = demandById(pick.demand);
      if (d && lot.crop === d.crop && Math.abs(dayDiff(lot.ready, d.need)) <= 1) pick.selected.add(lot.id);
      renderMatch();
    } else if (pick.demand) renderMatch();
  });
  $("#demandForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const buyer = f.buyer.value.trim(), dest = f.dest.value.trim(); if (!buyer || !dest) return;
    const d = {
      id: nextId(demands, "D-"), buyer: { bn: esc(buyer), en: esc(buyer) }, type: f.type.value, crop: f.crop.value,
      kg: Number(f.kg.value), price: Number(f.price.value), dest: { bn: esc(dest), en: esc(dest) }, need: f.need.value,
      licence: f.licence.checked, user: true,
    };
    demands.push(d); persist(); closeModal();
    renderDemands();
    toast(t(`✓ চাহিদা ${d.id} সংরক্ষিত`, `✓ Demand ${d.id} saved`));
  });

  $("#resetDemo").addEventListener("click", () => {
    ST.resetAll();
    lots = ST.load("lots", D.LOTS); demands = ST.load("demands", D.DEMANDS); matches = ST.load("matches", D.MATCHES);
    pick.demand = null; $("#matchTimeline").innerHTML = "";
    renderLots(); renderDemands(); selectDemand(null);
    toast(t("ডেমোর তথ্য আগের অবস্থায় ফিরেছে", "Demo data reset"));
  });

  /* ================================================================== */
  /* NETWORK + IMPACT (static)                                           */
  /* ================================================================== */
  D.TRADER_CARDS.forEach((x) => {
    $("#traderCards").appendChild(el("div", "card person", `<div class="top"><div class="ini" style="background:#D99A1E">${x.ini}</div><div><div class="name">${L(x.name)}</div><div class="role">${L(x.role)}</div></div></div>
      <dl><dt>${t("কেনেন", "Buys")}</dt><dd>${L(x.crops)}</dd><dt>${t("পরিমাণ", "Volume")}</dt><dd>${L(x.vol)}</dd><dt>${t("ট্রেড লাইসেন্স", "Trade licence")}</dt><dd><span class="badge">${t("যাচাই করা", "verified")}</span></dd><dt>${t("এক কলে লোড", "Loads via Ek Call")}</dt><dd class="tnum">${x.loads}</dd></dl>`));
  });
  D.TRUCK_CARDS.forEach((x) => {
    $("#truckCards").appendChild(el("div", "card person", `<div class="top"><div class="ini" style="background:#2B679A">${x.ini}</div><div><div class="name">${L(x.name)}</div><div class="role">${L(x.role)}</div></div></div>
      <dl><dt>${t("পরের ফাঁকা দিন", "Next free")}</dt><dd>${L(x.next)}</dd><dt>${t("সাধারণ রুট", "Usual route")}</dt><dd>${L(x.route)}</dd><dt>${t("খালি ফেরা", "Empty return")}</dt><dd>${x.ret ? `<span class="badge warn">${L(x.ret)}</span>` : "—"}</dd></dl>`));
  });
  const KPIS = [
    [["ম্যাচ হওয়া ট্রাকলোড", "Truckloads matched"], "150–300", ["প্রথম বছরে (বগুড়া পাইলট)", "in year 1 (Bogura pilot)"], ["ক্রেতা, ট্রাক ও প্রত্যেক কৃষক ১ চাপলেই একটি লুপ গোনা হয়।", "A loop counts only when buyer, truck and every farmer pressed 1."]],
    [["৪৮ ঘণ্টায় মিলেছে", "Matched within 48 h"], "≥ 60%", ["লটের", "of listings"], ["কৃষকের নিশ্চিত লট থেকে ক্রেতা রাজি হওয়া পর্যন্ত সময়।", "Time from the farmer's confirmed listing to an accepted buyer."]],
    [["২+ প্রস্তাব পাওয়া কৃষক", "Farmers with 2+ offers"], "≥ 40%", ["লটের", "of listings"], ["প্রতি লটে ক্রেতার প্রস্তাব গোনা হয়: আসল দাম যাচাই।", "Buyer offers logged per listing: real price discovery."]],
    [["DAM দামের তুলনায়", "Price vs DAM benchmark"], "≥ +5%", ["খামার-দরজার দাম", "farm-gate price"], ["একই দিনের বগুড়ার রেফারেন্স দামের সঙ্গে চুক্তির দাম।", "Agreed price against the same day's Bogura reference price."]],
    [["ট্রাক লোড", "Truck load factor"], "≥ 85%", ["ধারণক্ষমতার", "of capacity"], ["একত্র কেজি ÷ ট্রাকের ধারণক্ষমতা: অর্ধেক খালি ট্রিপ কম।", "Pooled kg divided by truck capacity: fewer half-empty trips."]],
    [["প্রস্তুত → বিক্রি", "Ready → sold"], "≤ 36 h", ["মাঝামাঝি", "median"], ["“প্রস্তুত” কল থেকে মাল তোলা পর্যন্ত। কম অপেক্ষা মানে কম অপচয় (এসডিজি ১২.৩)।", "From the “ready” call to loading. Shorter waits mean less loss (SDG 12.3)."]],
    [["কেজিতে ওজন", "Weighed in kg"], "100%", ["মিলে যাওয়া বিক্রির", "of matched sales"], ["প্রতিটি নিশ্চিতকরণে কেজি বলা হয়, তাই বিনা দামের “ঢলতা” থাকে না।", "Every confirmation states kilograms, so no unpaid “dhalta” deduction."]],
    [["নারী ও ক্ষুদ্র কৃষক", "Women & smallholders"], "15% · 90%", ["নারী বিক্রেতা · ২.৫ একরের কম", "women sellers · under 2.5 acres"], ["যুক্ত হওয়ার সময় মাঠকর্মী একবার জিজ্ঞেস করেন।", "Asked once at onboarding by the field agent."]],
    [["কথায় সম্পন্ন কল", "Completed by voice"], "≥ 90%", ["কলের", "of calls"], ["শুধু কথা বা কীপ্যাডে শেষ হওয়া কল: পড়তে হয় না।", "Calls finished with speech or keypad only: no reading needed."]],
  ];
  KPIS.forEach(([title, v, d, how]) => {
    $("#kpis").appendChild(el("div", "card kpi", `<div class="eyebrow">${t(...title)}</div><div class="v tnum">${v}</div><div class="d">${t(...d)}</div><div class="how">${t(...how)}</div>`));
  });

  /* ================================================================== */
  /* TABS + start-up                                                     */
  /* ================================================================== */
  const VIEWS = ["live", "listings", "demand", "match", "network", "impact"];
  let currentView = "live";
  function show(view) {
    currentView = VIEWS.includes(view) ? view : "live";
    $$(".tab").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.view === currentView)));
    $$(".view").forEach((v) => { v.hidden = v.id !== "view-" + currentView; });
    if (currentView === "listings") setTimeout(initMap, 30);
    if (currentView === "match") renderMatch();
    if (location.hash.slice(1) !== currentView) history.replaceState(null, "", location.pathname + location.search + "#" + currentView);
  }
  $$(".tab").forEach((x) => x.addEventListener("click", () => show(x.dataset.view)));
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));
  document.addEventListener("ek:lang", () => { if (pick.demand) renderPickers(); renderMarkers(); });

  reset();
  renderLots();
  renderDemands();
  selectDemand(null);
  show(location.hash.slice(1));
  const qs = new URLSearchParams(location.search);
  if (qs.has("autoplay") && currentView === "live") play();
  // Screenshot hooks: ?state=done renders the finished loop; ?state=N runs the first N steps.
  const st = qs.get("state");
  if (st) {
    const n = st === "done" ? S.length : Math.min(S.length, parseInt(st, 10) || 0);
    ui.transcript.style.scrollBehavior = "auto";
    while (idx < n) runNext();
    clearInterval(timerHandle);
    if (ui.callState.classList.contains("live")) ui.timer.textContent = "0:38";
    $$("#keypad .key.hit, .slot.flash").forEach((k) => k.classList.remove("hit", "flash"));
    scrollDown();
  }
})();
