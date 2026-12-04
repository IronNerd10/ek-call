/* Ek Call — Round 1 static prototype.
   Everything here is a scripted, client-side simulation with made-up data.
   There is no backend, no speech recognition and no AI in this build:
   per Aethermind 2026 rules those are built from 11 Dec 2026. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const fmt = (n) => n.toLocaleString("en-IN");

  /* ------------------------------------------------------------------ */
  /* Simulated people and data                                           */
  /* ------------------------------------------------------------------ */
  const PEOPLE = {
    farmer: { name: "Rahim Mia", sub: "Potato farmer · Mokamtola, Shibganj", num: "+880 17•• •••482", ini: "R", cls: "" },
    trader: { name: "Karim Enterprise", sub: "Bepari · Mahasthan haat", num: "+880 18•• •••117", ini: "K", cls: "trader" },
    driver: { name: "Selim Reza", sub: "11 t truck · Mahasthan", num: "+880 19•• •••630", ini: "S", cls: "truck" },
  };

  const SLOTS = [
    { k: "crop", label: "Crop" },
    { k: "qty", label: "Quantity" },
    { k: "place", label: "Location" },
    { k: "date", label: "Ready" },
    { k: "price", label: "Asking price" },
  ];

  const TRUCK_KG = 11000;
  const LOTS = [
    { id: "L-1039", name: "Abdul Kader", place: "Kichok", kg: 3200, color: "#5E9C7E", since: "listed Mon" },
    { id: "L-1040", name: "Shefali Begum", place: "Atmul", kg: 2800, color: "#80B49B", since: "listed Tue" },
    { id: "L-1041", name: "Nur Islam", place: "Mokamtola", kg: 2600, color: "#A6CBB8", since: "listed Tue" },
    { id: "L-1042", name: "Rahim Mia", place: "Mokamtola", kg: 2400, color: "#1E5B43", since: "this call" },
  ];

  const TRADERS = [
    { id: "t1", name: "Karim Enterprise", where: "Bepari · Mahasthan haat", price: 13.0, km: 4.2 },
    { id: "t2", name: "Shapla Bhandar", where: "Cold store · Shibganj", price: 12.8, km: 9.8 },
    { id: "t3", name: "Bhai Bhai Traders", where: "Aratdar · Karwan Bazar", price: 12.5, km: 6.1 },
  ];
  const TRUCKS = [
    { id: "k1", name: "Selim Reza", what: "11 t · Mahasthan", km: 3.1, fare: 17500 },
    { id: "k2", name: "Jahangir Alam", what: "12 t · Bogura town", km: 7.4, fare: 18000 },
    { id: "k3", name: "Mithu Pickup", what: "5 t · Shibganj", km: 2.2, fare: 9000, tooSmall: true },
  ];

  /* ------------------------------------------------------------------ */
  /* State + DOM refs                                                    */
  /* ------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------ */
  /* Rendering helpers                                                   */
  /* ------------------------------------------------------------------ */
  function setChip(node, cls, text) { node.className = "state " + cls; node.textContent = text; }

  function renderSlots() {
    ui.slots.innerHTML = "";
    SLOTS.forEach((s) => {
      const row = el("div", "slot", `<span class="k">${s.label}</span><span class="v pending" data-v="${s.k}">—</span><span class="state wait" data-s="${s.k}">waiting</span>`);
      row.dataset.slot = s.k;
      ui.slots.appendChild(row);
    });
  }

  function fillSlot(k, value, bn) {
    const row = ui.slots.querySelector(`[data-slot="${k}"]`);
    const v = row.querySelector("[data-v]");
    v.classList.remove("pending");
    v.innerHTML = value + (bn ? ` <span class="bn">${bn}</span>` : "");
    setChip(row.querySelector("[data-s]"), "heard", "heard");
    row.classList.add("filled", "flash");
    setTimeout(() => row.classList.remove("flash"), 900);
  }

  function confirmSlots() {
    ui.slots.querySelectorAll("[data-s]").forEach((c) => setChip(c, "ok", "confirmed ✓"));
  }

  function setPerson(key, direction) {
    const p = PEOPLE[key];
    ui.avatar.textContent = p.ini;
    ui.avatar.className = "avatar " + p.cls;
    ui.whoName.textContent = p.name;
    ui.whoSub.textContent = p.sub;
    ui.whoNum.textContent = p.num;
    ui.dir.textContent = direction;
  }

  function setCall(state) {
    clearInterval(timerHandle);
    ui.callState.className = "call-state";
    ui.wave.classList.remove("on");
    ui.avatar.classList.remove("ringing");
    if (state === "ring") {
      ui.callState.classList.add("ring"); ui.callStateText.textContent = "Ringing"; ui.avatar.classList.add("ringing");
      ui.timer.textContent = "0:00";
    } else if (state === "live") {
      ui.callState.classList.add("live"); ui.callStateText.textContent = "Connected"; ui.wave.classList.add("on");
      callStart = performance.now();
      timerHandle = setInterval(() => {
        const sec = Math.floor(((performance.now() - callStart) / 1000) * 2.4 * speed());
        ui.timer.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
      }, 200);
    } else if (state === "ended") {
      ui.callStateText.textContent = "Call ended";
    } else if (state === "matching") {
      ui.avatar.textContent = "⇄"; ui.avatar.className = "avatar";
      ui.whoName.textContent = "Matching"; ui.whoSub.textContent = "Pooling lots · ranking buyers · checking trucks";
      ui.whoNum.textContent = ""; ui.dir.textContent = "Ek Call engine"; ui.callStateText.textContent = "No call";
      ui.timer.textContent = "—";
    }
  }

  function clearEmpty() { const e = $("#empty"); if (e) e.remove(); }
  function scrollDown() { ui.transcript.scrollTop = ui.transcript.scrollHeight; }

  function say(role, bn, en) {
    clearEmpty();
    const isBot = role === "bot";
    const tag = isBot ? "Ek Call agent" : PEOPLE[role].name;
    const m = el("div", "msg " + (isBot ? "bot" : "human"),
      `<div class="bubble"><div class="who-tag">${tag}</div><div class="bn-line">${bn}</div><div class="en-line">${en}</div></div>`);
    ui.transcript.appendChild(m);
    ui.wave.classList.add("on");
    scrollDown();
  }

  function sys(text, kind) {
    clearEmpty();
    ui.transcript.appendChild(el("div", "sys" + (kind ? " " + kind : ""), `<span>${text}</span>`));
    scrollDown();
  }

  function press(k, note) {
    const key = [...document.querySelectorAll("#keypad .key")].find((n) => n.textContent === k);
    if (key) { key.classList.add("hit"); setTimeout(() => key.classList.remove("hit"), 700); }
    sys(`Keypad ${k} pressed · ${note}`, "keypress");
  }

  function tl(time, text) {
    const prev = ui.timeline.querySelector("li.done");
    if (prev) prev.classList.remove("done");
    const li = el("li", "done", `<b class="tnum">${time}</b> · ${text}`);
    ui.timeline.appendChild(li);
  }

  function renderPool(n) {
    ui.poolBar.innerHTML = ""; ui.poolLegend.innerHTML = "";
    let total = 0;
    LOTS.slice(0, n).forEach((l) => {
      total += l.kg;
      const seg = el("div", "pool-seg", `${(l.kg / 1000).toFixed(1)} t`);
      seg.style.background = l.color; seg.style.width = "0%";
      ui.poolBar.appendChild(seg);
      requestAnimationFrame(() => { seg.style.width = (l.kg / TRUCK_KG) * 100 + "%"; });
      ui.poolLegend.appendChild(el("div", "pool-row",
        `<span><span class="sw" style="background:${l.color}"></span>${l.name} · ${l.place}</span><span class="tnum muted">${fmt(l.kg)} kg · ${l.since}</span>`));
    });
    ui.poolTotal.textContent = `${fmt(total)} / ${fmt(TRUCK_KG)} kg`;
  }

  function renderCands(target, list, render) {
    target.innerHTML = "";
    list.forEach((item) => {
      const row = el("div", "cand", render(item));
      row.dataset.id = item.id;
      target.appendChild(row);
    });
  }
  function candState(target, id, cls, text, best) {
    const row = target.querySelector(`[data-id="${id}"]`);
    if (!row) return;
    setChip(row.querySelector(".state"), cls, text);
    if (best) row.classList.add("best");
  }

  /* ------------------------------------------------------------------ */
  /* The scripted loop: farmer call → pool → buyer call → truck call →   */
  /* confirmation. [delay ms before step, action]                        */
  /* ------------------------------------------------------------------ */
  const S = [
    [300, () => { ui.phase.textContent = "Call 1 of 4 · farmer calls in"; setPerson("farmer", "Incoming call"); setCall("ring");
      ui.callLabel.textContent = "Call 1 · inbound · farmer"; setChip(ui.listingState, "call", "on call"); ui.loopClock.textContent = "10:14"; }],
    [1400, () => { setCall("live"); sys("Connected · Bangla voice agent", "call"); tl("10:14", "Rahim Mia calls the Ek Call line"); }],
    [700, () => say("bot", "আসসালামু আলাইকুম, এক কল-এ স্বাগতম। ফসল বিক্রি করতে চাইলে বলুন। আপনার অর্ডার ঠিক রাখতে কলটি রেকর্ড হবে। রাজি থাকলে ১ চাপুন।",
      "Welcome to Ek Call. Tell us what you want to sell. This call is recorded only to get your order right. Press 1 to agree.")],
    [2600, () => { press("1", "consent recorded"); }],
    [1100, () => say("bot", "কী ফসল বিক্রি করবেন?", "What crop will you sell?")],
    [1400, () => say("farmer", "আলু। ডায়মন্ড আলু।", "Potato. Diamond variety.")],
    [700, () => { fillSlot("crop", "Potato · Diamond", "আলু"); ui.listingId.textContent = "· L-1042"; }],
    [900, () => say("bot", "কত মণ হবে?", "How many maunds?")],
    [1300, () => say("farmer", "ষাট মণের মতো।", "About sixty maunds.")],
    [700, () => fillSlot("qty", "60 maund ≈ 2,400 kg", "৬০ মণ")],
    [900, () => say("bot", "কোন ইউনিয়ন, কোন গ্রাম?", "Which union and village?")],
    [1300, () => say("farmer", "মোকামতলা, শিবগঞ্জ।", "Mokamtola, Shibganj.")],
    [700, () => fillSlot("place", "Mokamtola union, Shibganj", "matched to union list")],
    [900, () => say("bot", "কবে তুলবেন?", "When will you harvest?")],
    [1300, () => say("farmer", "এই শুক্রবার সকালে।", "This Friday morning.")],
    [700, () => fillSlot("date", "Fri 29 Jan, morning", "শুক্রবার")],
    [900, () => say("bot", "কেজিতে কত দাম চান? না জানলে বলুন ‘জানি না’।", "What price per kg do you want? Say ‘don’t know’ if unsure.")],
    [1400, () => say("farmer", "তেরো টাকা হলে ভালো।", "Thirteen taka would be good.")],
    [700, () => fillSlot("price", "Tk 13 / kg", "today’s Bogura ref. Tk 11.5")],
    [1000, () => say("bot", "মিলিয়ে নিই: ডায়মন্ড আলু, ৬০ মণ, মানে প্রায় ২,৪০০ কেজি; মোকামতলা, শিবগঞ্জ; শুক্রবার সকাল; কেজি ১৩ টাকা। ঠিক থাকলে ১, ভুল হলে ২ চাপুন।",
      "Let me read it back: Diamond potato, 60 maunds, about 2,400 kg; Mokamtola, Shibganj; Friday morning; Tk 13 per kg. Press 1 if correct, 2 if wrong.")],
    [3000, () => { press("1", "farmer confirmed the listing"); confirmSlots(); setChip(ui.listingState, "ok", "confirmed"); tl("10:17", "Listing L-1042 confirmed by voice + keypad"); }],
    [1000, () => say("bot", "ধন্যবাদ, রহিম ভাই। ব্যাপারী আর ট্রাক ঠিক হলেই আপনাকে ফোন করে জানাব।", "Thank you, Rahim bhai. We will call you back as soon as a buyer and a truck are fixed.")],
    [1700, () => { setCall("ended"); sys("Call 1 ended · 2 min 41 s · listing saved"); }],

    // Matching
    [1100, () => { ui.phase.textContent = "Matching · pooling small lots into one truck"; setCall("matching"); ui.callLabel.textContent = "Matching";
      setChip(ui.matchState, "heard", "pooling"); renderPool(3); sys("Engine: 3 nearby potato lots for Friday are waiting for a truck"); }],
    [1600, () => { renderPool(4); sys("Engine: Rahim’s 2,400 kg completes an 11-tonne truckload (4 farmers within 6 km)"); tl("10:17", "4 lots pooled into one full 11 t truck"); }],
    [1500, () => { setChip(ui.matchState, "heard", "ranking buyers");
      renderCands(ui.traders, TRADERS, (t) => `<div><div class="n">${t.name}</div><div class="small muted">${t.where} · ${t.km} km</div></div><div style="text-align:right"><div class="tnum" style="font-weight:650">Tk ${t.price.toFixed(1)}/kg</div><span class="state wait">ranked</span></div>`);
      candState(ui.traders, "t1", "wait", "#1 best offer", true); sys("Engine: 3 licensed buyers want potato this week · best offer meets the asking price"); }],

    // Call 2 — trader
    [1300, () => { ui.phase.textContent = "Call 2 of 4 · calling the buyer"; setPerson("trader", "Outgoing call"); setCall("ring"); ui.callLabel.textContent = "Call 2 · outbound · buyer";
      candState(ui.traders, "t1", "call", "calling…"); }],
    [1300, () => { setCall("live"); sys("Connected · Karim Enterprise", "call"); }],
    [600, () => say("bot", "আসসালামু আলাইকুম, করিম সাহেব। এক কল থেকে বলছি। শুক্রবার সকালে মোকামতলা–কিচক এলাকায় চারজন কৃষকের ১১ টন ডায়মন্ড আলু, কেজি ১৩ টাকা। নিতে চাইলে ১, অন্য দাম বলতে ২ চাপুন।",
      "Assalamu alaikum, Karim saheb, this is Ek Call. Friday morning: 11 tonnes of Diamond potato from four farmers around Mokamtola–Kichok, Tk 13 per kg. Press 1 to take it, 2 to offer another price.")],
    [3000, () => { press("1", "buyer accepted 11 t at Tk 13/kg"); candState(ui.traders, "t1", "ok", "accepted ✓");
      ui.feeBuyer.textContent = "Tk 1,430"; setChip(ui.matchState, "ok", "buyer found"); tl("10:21", "Karim Enterprise accepts 11 t at Tk 13/kg"); }],
    [900, () => { say("bot", "ধন্যবাদ। ট্রাক ঠিক করে আপনাকে জানাচ্ছি।", "Thank you. We’ll confirm the truck shortly."); }],
    [1200, () => { setCall("ended"); sys("Call 2 ended · 0 min 52 s"); }],

    // Trucks
    [900, () => { setChip(ui.matchState, "heard", "finding truck");
      renderCands(ui.trucks, TRUCKS, (k) => `<div><div class="n">${k.name}</div><div class="small muted">${k.what} · ${k.km} km</div></div><div style="text-align:right"><div class="tnum" style="font-weight:650">Tk ${fmt(k.fare)}</div><span class="state wait">free Fri</span></div>`);
      candState(ui.trucks, "k3", "no", "too small"); candState(ui.trucks, "k1", "wait", "#1 nearest fit", true);
      sys("Engine: nearest free truck with ≥ 11 t capacity on Friday"); }],

    // Call 3 — driver
    [1200, () => { ui.phase.textContent = "Call 3 of 4 · booking the truck"; setPerson("driver", "Outgoing call"); setCall("ring"); ui.callLabel.textContent = "Call 3 · outbound · truck";
      candState(ui.trucks, "k1", "call", "calling…"); }],
    [1300, () => { setCall("live"); sys("Connected · Selim Reza", "call"); }],
    [600, () => say("bot", "সেলিম ভাই, শুক্রবার সকাল ৭টায় মোকামতলা থেকে ১১ টন আলু, কারওয়ান বাজার পর্যন্ত। ভাড়া ১৭,৫০০ টাকা, ব্যাপারী দেবেন। রাজি থাকলে ১ চাপুন।",
      "Selim bhai: Friday 7 am, 11 tonnes of potato from Mokamtola to Karwan Bazar. Fare Tk 17,500, paid by the buyer. Press 1 if you agree.")],
    [2800, () => { press("1", "truck booked"); candState(ui.trucks, "k1", "ok", "booked ✓"); ui.feeTruck.textContent = "Tk 500";
      setChip(ui.matchState, "ok", "buyer + truck"); tl("10:26", "Selim Reza’s 11 t truck booked for Fri 7:00"); }],
    [1000, () => { setCall("ended"); sys("Call 3 ended · 0 min 44 s"); }],

    // Call 4 — confirmation
    [1000, () => { ui.phase.textContent = "Call 4 of 4 · confirming with farmers"; setPerson("farmer", "Outgoing call"); setCall("ring"); ui.callLabel.textContent = "Call 4 · outbound · farmer"; }],
    [1300, () => { setCall("live"); sys("Connected · Rahim Mia", "call"); }],
    [600, () => say("bot", "রহিম ভাই, সুখবর! করিম এন্টারপ্রাইজ আপনার আলু কেজি ১৩ টাকায় নেবে। শুক্রবার সকাল ৭টায় ট্রাক আসবে। ওজন হবে কেজিতে, টাকা পাবেন মাল তোলার সময়।",
      "Good news, Rahim bhai! Karim Enterprise will buy your potato at Tk 13 per kg. The truck comes Friday at 7 am. It will be weighed in kilograms, and you are paid at loading.")],
    [2600, () => say("farmer", "আলহামদুলিল্লাহ, ঠিক আছে।", "Alhamdulillah, okay.")],
    [1100, () => { setCall("ended"); sys("Same confirmation call placed to Abdul Kader, Shefali Begum and Nur Islam · 4/4 confirmed");
      tl("10:31", "All 4 farmers confirmed by call"); }],
    [900, () => { ui.closed.classList.add("show"); ui.phase.textContent = "Loop closed in 17 minutes (simulated)"; ui.loopClock.textContent = "10:14 → 10:31";
      ui.callLabel.textContent = "Done"; playing = false; ui.play.textContent = "↻ Replay"; ui.step.disabled = true; }],
  ];

  /* ------------------------------------------------------------------ */
  /* Playback                                                            */
  /* ------------------------------------------------------------------ */
  function progress() { ui.prog.style.width = (idx / S.length) * 100 + "%"; }
  function runNext() {
    if (idx >= S.length) return;
    S[idx][1](); idx++; progress();
  }
  function schedule() {
    if (!playing || idx >= S.length) return;
    handle = setTimeout(() => { runNext(); schedule(); }, S[idx][0] / speed());
  }
  function play() {
    if (idx >= S.length) reset();
    if (playing) { playing = false; clearTimeout(handle); ui.play.textContent = "▶ Resume"; return; }
    playing = true; ui.play.textContent = "❚❚ Pause"; schedule();
  }
  function step() {
    if (playing) { playing = false; clearTimeout(handle); ui.play.textContent = "▶ Resume"; }
    runNext();
  }
  function reset() {
    playing = false; clearTimeout(handle); clearInterval(timerHandle); idx = 0; progress();
    ui.transcript.innerHTML = `<div class="empty" id="empty"><div><div class="big">Press “Play simulated call”</div><div class="small">A farmer in Mokamtola calls to sell 60 maunds of potato.<br>Watch the call become a confirmed buyer and truck.</div></div></div>`;
    renderSlots();
    ui.poolBar.innerHTML = ""; ui.poolLegend.innerHTML = ""; ui.poolTotal.textContent = `0 / ${fmt(TRUCK_KG)} kg`;
    ui.traders.innerHTML = `<div class="small faint">Appears after the listing is confirmed</div>`;
    ui.trucks.innerHTML = `<div class="small faint">Appears after a buyer accepts</div>`;
    ui.timeline.innerHTML = ""; ui.closed.classList.remove("show");
    ui.feeBuyer.textContent = "—"; ui.feeTruck.textContent = "—"; ui.loopClock.textContent = "";
    setChip(ui.listingState, "wait", "waiting"); setChip(ui.matchState, "wait", "not started"); ui.listingId.textContent = "";
    ui.avatar.textContent = "☎"; ui.avatar.className = "avatar"; ui.whoName.textContent = "No active call";
    ui.whoSub.textContent = "Farmers call from any phone"; ui.whoNum.textContent = "09xx-xxx-xxx"; ui.dir.textContent = "Ek Call line";
    ui.callState.className = "call-state"; ui.callStateText.textContent = "Idle"; ui.timer.textContent = "0:00"; ui.wave.classList.remove("on");
    ui.callLabel.textContent = "—"; ui.phase.textContent = "Waiting for a call";
    ui.play.textContent = "▶ Play simulated call"; ui.step.disabled = false;
  }

  ui.play.addEventListener("click", play);
  ui.step.addEventListener("click", step);
  $("#reset").addEventListener("click", reset);
  $("#showEn").addEventListener("change", (e) => document.body.classList.toggle("hide-en", !e.target.checked));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    if (e.code === "Space") { e.preventDefault(); play(); }
    if (e.key === "ArrowRight") step();
    if (e.key === "r") reset();
  });

  /* ------------------------------------------------------------------ */
  /* Listings, network, impact (static, simulated)                       */
  /* ------------------------------------------------------------------ */
  const LISTINGS = [
    { id: "L-1042", farmer: "Rahim Mia", place: "Mokamtola", crop: "Potato", qty: "2,400 kg", ready: "Fri 29 Jan", status: ["ok", "Matched"], note: "Karim Enterprise · truck Selim Reza", ll: [25.012, 89.333] },
    { id: "L-1041", farmer: "Nur Islam", place: "Mokamtola", crop: "Potato", qty: "2,600 kg", ready: "Fri 29 Jan", status: ["ok", "Matched"], note: "Same truckload", ll: [25.018, 89.341] },
    { id: "L-1040", farmer: "Shefali Begum", place: "Atmul", crop: "Potato", qty: "2,800 kg", ready: "Fri 29 Jan", status: ["ok", "Matched"], note: "Same truckload", ll: [24.986, 89.302] },
    { id: "L-1039", farmer: "Abdul Kader", place: "Kichok", crop: "Potato", qty: "3,200 kg", ready: "Fri 29 Jan", status: ["ok", "Matched"], note: "Same truckload", ll: [25.043, 89.301] },
    { id: "L-1043", farmer: "Jamal Uddin", place: "Pirob", crop: "Potato", qty: "4,000 kg", ready: "Sat 30 Jan", status: ["heard", "Pooling"], note: "9,200 / 11,000 kg with L-1045", ll: [25.028, 89.372] },
    { id: "L-1045", farmer: "Hasan Ali", place: "Kichok", crop: "Potato", qty: "5,200 kg", ready: "Sat 30 Jan", status: ["heard", "Pooling"], note: "Needs 1.8 t more", ll: [25.051, 89.312] },
    { id: "L-1044", farmer: "Rokeya Khatun", place: "Raynagar", crop: "Cabbage", qty: "1,500 kg", ready: "Sun 31 Jan", status: ["call", "Calling buyers"], note: "2 offers so far", ll: [24.992, 89.388] },
    { id: "L-1046", farmer: "Moslem Uddin", place: "Atmul", crop: "Potato", qty: "3,600 kg", ready: "Mon 1 Feb", status: ["wait", "Listed"], note: "Listed by voice today", ll: [24.979, 89.318] },
  ];
  const rows = $("#lotRows");
  LISTINGS.forEach((l) => {
    rows.appendChild(el("tr", "", `<td class="tnum"><b>${l.id}</b></td><td>${l.farmer}<div class="sub">${l.place}</div></td><td>${l.crop}<div class="sub tnum">${l.qty}</div></td><td>${l.ready}</td><td><span class="state ${l.status[0]}">${l.status[1]}</span><div class="sub">${l.note}</div></td>`));
  });
  $("#lotCount").textContent = `${LISTINGS.length} lots · 4 matched`;

  let map = null;
  function initMap() {
    if (map || typeof L === "undefined") { if (map) map.invalidateSize(); return; }
    map = L.map("map", { scrollWheelZoom: false }).setView([25.005, 89.335], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map);
    const dot = (ll, color, r) => L.circleMarker(ll, { radius: r || 8, color: "#fff", weight: 2, fillColor: color, fillOpacity: 1 }).addTo(map);
    LISTINGS.forEach((l) => dot(l.ll, l.status[0] === "ok" ? "#1E5B43" : "#2C7A58").bindTooltip(`${l.id} · ${l.farmer} · ${l.crop} ${l.qty} · ${l.status[1]}`));
    dot([24.9606, 89.3453], "#1C2420", 10).bindTooltip("Mahasthan haat", { permanent: true, direction: "right" });
    dot([24.966, 89.352], "#D99A1E").bindTooltip("Karim Enterprise (buyer)");
    dot([24.972, 89.311], "#D99A1E").bindTooltip("Shapla Bhandar (cold store)");
    dot([24.955, 89.334], "#2B679A").bindTooltip("Truck · Selim Reza · 11 t");
    dot([24.940, 89.360], "#2B679A").bindTooltip("Truck · Jahangir Alam · 12 t");
  }

  const TRADER_CARDS = [
    { ini: "K", name: "Karim Enterprise", role: "Bepari · Mahasthan haat", crops: "Potato, cabbage", vol: "10–15 t / day", loads: 6 },
    { ini: "S", name: "Shapla Bhandar", role: "Cold store · Shibganj", crops: "Potato", vol: "20 t / day", loads: 3 },
    { ini: "B", name: "Bhai Bhai Traders", role: "Aratdar · Karwan Bazar, Dhaka", crops: "Potato, winter veg", vol: "8–12 t / day", loads: 4 },
    { ini: "N", name: "Nimsar Fresh", role: "Wholesaler · Nimsar, Cumilla", crops: "Cabbage, cauliflower", vol: "5–8 t / day", loads: 2 },
  ];
  TRADER_CARDS.forEach((t) => {
    $("#traderCards").appendChild(el("div", "card person", `<div class="top"><div class="ini" style="background:#D99A1E">${t.ini}</div><div><div class="name">${t.name}</div><div class="role">${t.role}</div></div></div>
      <dl><dt>Buys</dt><dd>${t.crops}</dd><dt>Volume</dt><dd>${t.vol}</dd><dt>Trade licence</dt><dd><span class="badge">verified</span></dd><dt>Loads via Ek Call</dt><dd class="tnum">${t.loads}</dd></dl>`));
  });
  const TRUCK_CARDS = [
    { ini: "S", name: "Selim Reza", role: "11 t truck · Mahasthan", next: "Fri 29 Jan · booked", route: "Bogura → Dhaka", note: "" },
    { ini: "J", name: "Jahangir Alam", role: "12 t truck · Bogura town", next: "Sat 30 Jan · free", route: "Bogura → Dhaka", note: "Return load wanted Thu" },
    { ini: "M", name: "Mithu Pickup", role: "5 t pickup · Shibganj", next: "Daily", route: "Local haat runs", note: "" },
    { ini: "B", name: "Babul Mia", role: "10 t truck · Mokamtola", next: "Mon 1 Feb · free", route: "Bogura → Cumilla", note: "Return load wanted Tue" },
  ];
  TRUCK_CARDS.forEach((k) => {
    $("#truckCards").appendChild(el("div", "card person", `<div class="top"><div class="ini" style="background:#2B679A">${k.ini}</div><div><div class="name">${k.name}</div><div class="role">${k.role}</div></div></div>
      <dl><dt>Next free</dt><dd>${k.next}</dd><dt>Usual route</dt><dd>${k.route}</dd><dt>Empty return</dt><dd>${k.note ? `<span class="badge warn">${k.note}</span>` : "—"}</dd></dl>`));
  });

  const KPIS = [
    ["Truckloads matched", "150–300", "in year 1 (Bogura pilot)", "A loop counts only when buyer, truck and every farmer pressed 1."],
    ["Matched within 48 h", "≥ 60%", "of listings", "Time from the farmer's confirmed listing to an accepted buyer."],
    ["Farmers with 2+ offers", "≥ 40%", "of listings", "Buyer offers logged per listing: real price discovery."],
    ["Price vs DAM benchmark", "≥ +5%", "farm-gate price", "Agreed price against the same day's Bogura reference price."],
    ["Truck load factor", "≥ 85%", "of capacity", "Pooled kg divided by truck capacity: fewer half-empty trips."],
    ["Ready → sold", "≤ 36 h", "median", "From the “ready” call to loading. Shorter waits mean less loss (SDG 12.3)."],
    ["Weighed in kg", "100%", "of matched sales", "Every confirmation states kilograms, so no unpaid “dhalta” deduction."],
    ["Women & smallholders", "15% · 90%", "women sellers · under 2.5 acres", "Asked once at onboarding by the field agent."],
    ["Completed by voice", "≥ 90%", "of calls", "Calls finished with speech or keypad only: no reading needed."],
  ];
  KPIS.forEach(([t, v, d, how]) => {
    $("#kpis").appendChild(el("div", "card kpi", `<div class="eyebrow">${t}</div><div class="v tnum">${v}</div><div class="d">${d}</div><div class="how">${how}</div>`));
  });

  /* ------------------------------------------------------------------ */
  /* Tabs                                                                */
  /* ------------------------------------------------------------------ */
  function show(view) {
    document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.view === view)));
    document.querySelectorAll(".view").forEach((v) => { v.hidden = v.id !== "view-" + view; });
    if (view === "listings") setTimeout(initMap, 30);
    if (location.hash.slice(1) !== view) history.replaceState(null, "", "#" + view);
  }
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => show(t.dataset.view)));

  reset();
  const start = location.hash.slice(1);
  show(["live", "listings", "network", "impact"].includes(start) ? start : "live");
  if (new URLSearchParams(location.search).has("autoplay")) play();
  // For screenshots: ?state=done renders the finished loop instantly; ?state=N runs the first N steps.
  const st = new URLSearchParams(location.search).get("state");
  if (st) {
    const n = st === "done" ? S.length : Math.min(S.length, parseInt(st, 10) || 0);
    ui.transcript.style.scrollBehavior = "auto";
    while (idx < n) runNext();
    clearInterval(timerHandle); if (ui.callStateText.textContent === "Connected") ui.timer.textContent = "0:38";
    scrollDown();
  }
})();
