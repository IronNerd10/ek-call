# Ek Call (এক কল)

**One phone call turns a farmer's harvest into a confirmed buyer and a truck.**

Team **We_larping** · Aethermind 2026 (BRAC University Computer Club) · Agriculture track · UN SDG target **2.3**

**Live prototype:** https://labib98989.github.io/ek-call/

Open the [dispatcher dashboard](https://labib98989.github.io/ek-call/app.html) and press **▶ Play simulated call**.

## The problem

At harvest, a smallholder in Bangladesh usually has one buyer and no truck.
- **Price:** farmers get about a quarter to a half of the Dhaka retail price. In March 2026, brinjal sold for Tk 12/kg at Mahasthan haat in Bogura and Tk 60/kg in Dhaka the next morning (Prothom Alo, 14 Mar 2026).
- **Deductions:** about 10% of the crop goes unpaid at the haat as weight deductions.
- **Phones and literacy:** 99% of households have a phone, but only 33% of people own a smartphone (BBS 2024-25), and only 56% of rural adults are functionally literate (BBS 2023).
- **Existing services:** every Bangla voice service for farmers that we found gives advice only. None of them sells a harvest.

## How Ek Call works

1. **The farmer calls** from any phone and speaks naturally in Bangla. The voice agent asks one question at a time: crop, maunds, union and village, harvest day, asking price.
2. **Read-back:** the agent repeats the listing in kilograms, and the farmer confirms by pressing **1**.
3. **Pool and match:** nearby small lots are pooled into one full truckload. Licensed buyers are ranked by price, then by distance.
4. **Outbound calls:** the buyer and the truck driver each press **1** to accept. Every farmer then gets a confirmation call with the price, the pickup time and the weight in kilograms.

Farmers pay nothing. Buyers pay 1% of the sale and truckers pay Tk 500 per booking. Ek Call never buys crops, prepays trips or holds money.

## What is in this repository (Round 1)

This is the **static frontend prototype** for the preliminary round. Everything runs in the browser with **simulated data**. Under the Aethermind 2026 rules, backend, database and AI code are written only from **11 December 2026, 12:00 PM**.

| File | What it is |
|---|---|
| `index.html` | Landing page: the problem, how it works, who pays |
| `app.html` | Dispatcher dashboard: a scripted Bangla call, the listing, pooling, buyer and truck matching, the loop timeline, plus Listings (map), Network and Impact (SDG KPIs) tabs |
| `assets/app.js` | The scripted simulation and the static data (no network calls besides map tiles and fonts) |
| `assets/styles.css` | Styles |

To run it locally, open `index.html` in a browser, or serve the folder with `npx serve .`.

Dashboard shortcuts: **Space** plays or pauses, **→** steps forward, **R** resets. `app.html?autoplay=1` starts the call automatically.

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

Shibganj upazila, Bogura (the Mahasthan haat catchment), with potato, January–March 2027. The pilot targets and how they are measured are on the **Impact** tab.

## Data note

All people, phone numbers, prices and map positions in the prototype are invented for illustration. The statistics on the landing page are cited to their sources.

## License

[MIT](LICENSE) © 2026 Team We_larping
