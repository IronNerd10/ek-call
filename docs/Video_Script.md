# Ek Call: 3-minute pitch video script

**Visuals:** only the live website, walked through in its own order.
**Presenter:** one person, Farhan Labib Karim, Team We_larping. If Arefin records instead, swap the name in the first line.
**Site:** https://labib98989.github.io/ek-call/

The four sections follow the rulebook's timing (section 3.3). Speak at about 150 words a minute. The whole video is one continuous screen recording of the site with your voice over it, so no slides are needed.

## The route through the site

1. **Landing page, scrolling down:** hero → *The problem* → *Voices from the field* → *How it works* → *How it's built*
2. **▶ Watch it happen** opens the dashboard. Then go through its tabs left to right: *Live call* → *Lots & map* → *Buyer demand* → *Pool & match* → *Network* → *Impact*.
3. **Click the Ek Call logo** to return to the landing page, then scroll to *Pilot* (roadmap) → *Team*.

## Before you record (2 minutes)
1. **Browser:** open the site in Chrome at full screen (F11), with the window at least 1280 px wide.
2. **Reset the demo data:**
   - Open the dashboard (**Open prototype →**) and press **↺ Reset demo**.
   - Switch the language to **বাংলা**.
   - Go back to the landing page by clicking the logo.
3. **Practise:** do the field-agent step in *Pool & match* once, then press **Reset demo** again so it's fresh.
4. **Record:**
   - Screen: OBS or the Windows Game Bar (Win+Alt+R).
   - Voice: record live or as a voice-over afterwards. Hold the microphone about 15 cm from your mouth, in a quiet room.
   - Scrolling: smooth and slow. Pause about a second on each section you talk about.
5. **Caption:** while the simulated call plays, add **"Prototype: simulated call"** in the editor, or point at the yellow "simulated data" chip. AI code isn't allowed before 11 Dec, so never say the agent is live.

---

## 0:00–0:30 · Introduction: team, product, problem (≈80 words)

| Time | Say | Do on screen |
|---|---|---|
| 0:00 | "Hi, I'm Farhan from Team We_larping. This is **Ek Call**, এক কল: sell your harvest with one phone call." | Landing hero, in Bangla. Click **English** in the header while you say "sell your harvest". |
| 0:08 | "Last March, brinjal sold for **12 taka** a kilo at Bogura's Mahasthan haat, and **60** in Dhaka the next morning. Farmers keep a quarter to a half of the price, lose 10% of the crop to unpaid weight deductions, and only a third of people even own a smartphone." | Scroll to **The problem at harvest time**; let the four cards sit on screen. |
| 0:22 | "As one Chandpur tomato farmer told UNB: *'Transport costs exceed the selling price, so what's the point?'*" | Scroll to **Voices from the field**; hold on the first quote card. |

## 0:30–2:25 · How it works and the technology (≈285 words)

| Time | Say | Do on screen |
|---|---|---|
| 0:30 | "Ek Call fixes the moment of harvest. The farmer calls one number from any phone and talks in Bangla. The agent reads everything back in kilograms and the farmer presses 1. Small lots are pooled into one full truck, and the buyer, driver and farmers each confirm by phone." | Scroll to **How it works**; move the cursor across the four steps. |
| 0:45 | "Here's how it's built. A local 09 phone line. Bangla speech-to-text from Sarvam or Soniox, the top two in a 2026 benchmark. A language model that fills just five fields inside a fixed state machine. Bangla voices, and a matching engine on PostGIS. Every answer is read back and confirmed on the keypad, and a full loop costs about 20 to 60 taka." | Scroll to **How it's built**; pause on the six-step pipeline, then the three cards below it. |
| 1:05 | "Let's watch one." | Click **▶ Watch it happen**. The dashboard opens and the call starts. Tick **2× speed** at once. |
| 1:07 | "Rahim calls to sell sixty maunds of potato. The agent asks one thing at a time, fills in his listing, and reads it back; he presses 1. His lot completes a pooled 11-tonne truck with three neighbours. The best licensed buyer accepts at 13 taka, the nearest truck is booked, and everyone gets a confirmation call. Loop closed." | *Live call* tab: let the simulation run to **Loop closed** (about 27 seconds at 2×). |
| 1:34 | "Every lot in Shibganj shows here, whether it came in by voice or from our field agent at the haat." | Click the **Lots & map** tab; hover a pin on the map. |
| 1:40 | "Buyers post what they need. This Dhaka aratdar wants 11 tonnes on Saturday." | Click **Buyer demand**, then **Match →** on *Bhai Bhai Traders*. |
| 1:46 | "The nearby lots only reach 84%, 1,800 kilos short. The field agent adds one more farmer's 45 maunds, and the truck is full." | *Pool & match*: click **＋ Add a lot via the field agent**, type a farmer name (e.g. *Monirul Islam*) and click **Save lot**. The load bar turns green at 100%. |
| 1:58 | "Look at the money. Farmers pay nothing. The buyer pays 1% and the truck 500 taka: about 1,900 taka for us, against the 8% commission charged at the haat today. We never buy crops or hold money." | Point at **The numbers** card: *Farmer pays ৳0*, the fee rows, *Compare: 8% haat commission*. |
| 2:13 | "One click sends the confirmation calls." | Click **Send confirmation calls (simulated)**; let the four steps appear. |
| 2:18 | "Every buyer is licence-checked, and trucks can post their empty return trips." | Click the **Network** tab. |

## 2:25–2:45 · UN SDG target (≈50 words)

| Time | Say | Do on screen |
|---|---|---|
| 2:25 | "Ek Call targets **SDG 2.3**: raising small farmers' incomes through access to markets. Every deal happens on a call, so impact is logged automatically: price against the government benchmark, buyer offers per farmer, hours from harvest to sale, and how full each truck runs." | Click the **Impact** tab; scroll slowly over the KPI cards. |

## 2:45–3:00 · Future plan (≈35 words)

| Time | Say | Do on screen |
|---|---|---|
| 2:45 | "We pilot in Shibganj, Bogura, with potato this January, then winter vegetables, Jashore, and booking combine harvesters by phone. Ek Call: one call, and the harvest is sold. Thank you!" | Click the **Ek Call** logo → scroll to **Pilot**; hold on the roadmap row, then finish on **Team**. |

---

## Checks before uploading
- [ ] Length is **3:00 or less**.
- [ ] The words "simulated" or "prototype" are visible or said while the call plays.
- [ ] No browser bookmarks bar or other tabs are visible.

**Upload:**
- Upload to YouTube as **Unlisted**, titled `Ek Call (এক কল) – Team We_larping – Aethermind 2026`.
- Open the link in a private window and confirm it plays.

## If you run long
- Trim the *Network* line (2:18) first.
- Then shorten the tech line to: "Local phone line, Bangla speech recognition, a tightly controlled language model, and a matching engine."
- Never cut the SDG or future-plan sections; the rulebook scores both.
