# Ek Call (এক কল)

**One phone call turns a farmer's harvest into a confirmed buyer and a truck.**

Team **We_larping**, made up of Farhan Labib Karim (lead) and Sharif Md. Arefin (design and field agent), built this for Aethermind 2026 (BRAC University Computer Club), Agriculture track, UN SDG target **2.3**.

**Live prototype:** https://labib98989.github.io/ek-call/

Open the [dispatcher dashboard](https://labib98989.github.io/ek-call/app.html) and press **▶ Play simulated call**. The interface is **Bangla-first**; the **English** button is at the top right.

## Documents

| Document | Link |
|---|---|
| Pitch deck (7 slides, PDF) | [docs/Ek_Call_We_larping_Pitch_Deck.pdf](docs/Ek_Call_We_larping_Pitch_Deck.pdf) |
| Prototype demonstration (working frontend walkthrough) | [Prototype Demonstration](docs/Prototype_Demo.md) |
| Research report: problem evidence, competitors, technology, market sizing, regulation, SDG, field kit (every figure sourced and dated) | [docs/Research_Report.md](docs/Research_Report.md) |

**Prototype demonstration:** [Watch on YouTube](https://youtu.be/FH0Fj6lhTJ0)

## The problem

At harvest, a smallholder in Bangladesh usually has one buyer and no truck.

- **Price:** farmers get about a quarter to a half of the Dhaka retail price. In March 2026, brinjal sold for Tk 12/kg at Mahasthan haat in Bogura and Tk 60/kg in Dhaka the next morning (Prothom Alo, 14 Mar 2026).
- **Deductions:** about 10% of the crop goes unpaid at the haat as weight deductions.
- **Phones and literacy:** 99% of households have a phone, but only 33% of people own a smartphone (BBS 2024-25), and only 56% of rural adults are functionally literate (BBS 2023).
- **Existing services:** every Bangla voice service for farmers that we found gives advice only. None of them sells a harvest.

> "Transport costs exceed the selling price, so what's the point?" (Gias Uddin Sarkar, tomato farmer, Chandpur, to [UNB](https://unb.com.bd/category/Special/tomato-farmers-in-chandpur-struggle-as-prices-plummet/156757), 2 Apr 2025)

## How Ek Call works

1. **The farmer calls** from any phone and speaks naturally in Bangla. The voice agent asks one question at a time: crop, maunds, union and village, harvest day, asking price. Alternatively, a **field agent** at the haat enters the lot for them.
2. **Read-back:** the agent repeats the listing in kilograms, and the farmer confirms by pressing **1**.
3. **Pool and match:** buyers post their demands. Nearby small lots are pooled into one full truckload, and licensed buyers are ranked by price, then by distance.
4. **Outbound calls:** the buyer and the truck driver each press **1** to accept. Every farmer then gets a confirmation call with the price, the pickup time and the weight in kilograms.

Farmers pay nothing. Buyers pay 1% of the sale and truckers pay Tk 500 per booking. Ek Call never buys crops, prepays trips or holds money.

## What is in this repository (Round 1)

This is the **static frontend prototype** for the preliminary round. Everything runs in the browser with **simulated data**. Under the Aethermind 2026 rules, backend, database and AI code are written only from **11 December 2026, 12:00 PM**.

| Page / tab | What you can do |
|---|---|
| `index.html` | Photo-led landing page: the problem, **voices from the field** (quotes from news reports), how it works, **how it's built** (planned architecture, accuracy, cost, privacy), who pays, pilot and roadmap, team |
| Live call | Watch a scripted Bangla call become a confirmed buyer and truck, with English subtitles |
| Lots & map | **Add a lot as the field agent** (maund or kg, union, harvest date); search; see lots on the map |
| Buyer demand | **Add a buyer demand** (crop, quantity, price, destination, date, licence check); open it in Pool & match |
| Pool & match | Pick a demand and a truck, **tick lots to fill the truck**; load, sale value and fees update live; send simulated confirmation calls |
| Network | Licensed buyers, trucks with return-load needs, and the field agent |
| Impact | SDG 2.3 baseline and the pilot KPIs, all logged automatically by the call system |

- **Storage:** lots, demands and matches you add are saved in **this browser only** (`localStorage`). **↺ Reset demo** restores the seed data, and phone numbers are stored masked.
- **Run locally:** open `index.html`, or serve the folder with `python -m http.server`. Use a server if your browser blocks `localStorage` on `file://` pages.
- **Shortcuts on the Live call tab:** **Space** plays or pauses, **→** steps forward, **R** resets.
- **Useful URLs:**
  - `app.html?autoplay=1` starts the call automatically.
  - `?lang=en` opens in English.

| File | Purpose |
|---|---|
| `assets/i18n.js` | Bangla/English toggle (Bangla by default; the choice is remembered) |
| `assets/data.js` | Simulated seed data: unions, lots, demands, trucks |
| `assets/store.js` | Browser-only storage and reset |
| `assets/app.js` | Live call simulation, forms, pool & match logic |
| `assets/styles.css` | Styles |
| `assets/img/` | `farmers.webp` from the team's collection, used with permission; crop images |

## Planned architecture (built from 11 Dec)

| Layer | Plan |
|---|---|
| Phone line | Local 09 number (IPTSP, SIP); fallback: missed call, then we call back |
| Speech to text | Sarvam or Soniox Bangla streaming, chosen after testing on recorded Bogura phone audio |
| Dialogue | LLM fills five fields inside a fixed state machine (Pipecat orchestration); every answer is read back and confirmed on the keypad; human fallback |
| Text to speech | Sarvam Bulbul or Azure bn-BD voices; fixed prompts pre-recorded |
| Matching | FastAPI and PostgreSQL/PostGIS: crop, distance, capacity and date; lots pooled to fill a truck |
| Outbound calls | Buyer, then driver, then farmers; two retries, then the next candidate |
| Dashboard | This frontend, wired to the live backend |

## Pilot

Shibganj upazila, Bogura (the Mahasthan haat catchment), with potato, January–March 2027.

## Data note

All people, phone numbers, prices and map positions in the prototype are invented for illustration. The statistics and quotes on the landing page are cited to their sources.

## License

[MIT](LICENSE) © 2026 Team We_larping
