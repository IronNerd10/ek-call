/* Ek Call — simulated seed data for the Round 1 prototype.
   Every person, number, price and map position here is invented for illustration.
   "Today" in the prototype is Wed 27 Jan 2027 (Bogura potato harvest season). */
(() => {
  "use strict";
  const HAAT = { bn: "মহাস্থান হাট", en: "Mahasthan haat", ll: [24.9606, 89.3453] };

  // Shibganj unions used in the pilot (approximate centres, for the demo map only).
  const UNIONS = {
    mokamtola: { bn: "মোকামতলা", en: "Mokamtola", ll: [25.012, 89.333] },
    kichok: { bn: "কিচক", en: "Kichok", ll: [25.045, 89.305] },
    atmul: { bn: "আটমূল", en: "Atmul", ll: [24.985, 89.305] },
    pirob: { bn: "পীরব", en: "Pirob", ll: [25.028, 89.372] },
    raynagar: { bn: "রায়নগর", en: "Raynagar", ll: [24.992, 89.388] },
  };

  const CROPS = {
    potato: { bn: "আলু", en: "Potato" },
    cabbage: { bn: "বাঁধাকপি", en: "Cabbage" },
    cauliflower: { bn: "ফুলকপি", en: "Cauliflower" },
    brinjal: { bn: "বেগুন", en: "Brinjal" },
  };

  // Farmer lots. Status "matched" is derived from MATCHES; "seedStatus" covers the rest.
  const LOTS = [
    { id: "L-1039", farmer: { bn: "আব্দুল কাদের", en: "Abdul Kader" }, union: "kichok", crop: "potato", kg: 3200, ready: "2027-01-29", price: 13, channel: "voice", seedStatus: "listed", off: [0.002, -0.004] },
    { id: "L-1040", farmer: { bn: "শেফালী বেগম", en: "Shefali Begum" }, union: "atmul", crop: "potato", kg: 2800, ready: "2027-01-29", price: 13, channel: "agent", seedStatus: "listed", off: [0.001, -0.003] },
    { id: "L-1041", farmer: { bn: "নূর ইসলাম", en: "Nur Islam" }, union: "mokamtola", crop: "potato", kg: 2600, ready: "2027-01-29", price: 12.5, channel: "voice", seedStatus: "listed", off: [0.006, 0.008] },
    { id: "L-1042", farmer: { bn: "রহিম মিয়া", en: "Rahim Mia" }, union: "mokamtola", crop: "potato", kg: 2400, ready: "2027-01-29", price: 13, channel: "voice", seedStatus: "listed", off: [0, 0] },
    { id: "L-1043", farmer: { bn: "জামাল উদ্দিন", en: "Jamal Uddin" }, union: "pirob", crop: "potato", kg: 4000, ready: "2027-01-30", price: 12.5, channel: "voice", seedStatus: "pooling", off: [0, 0] },
    { id: "L-1045", farmer: { bn: "হাসান আলী", en: "Hasan Ali" }, union: "kichok", crop: "potato", kg: 5200, ready: "2027-01-30", price: 12.5, channel: "agent", seedStatus: "pooling", off: [0.006, 0.007] },
    { id: "L-1044", farmer: { bn: "রোকেয়া খাতুন", en: "Rokeya Khatun" }, union: "raynagar", crop: "cabbage", kg: 1500, ready: "2027-01-31", price: 10, channel: "voice", seedStatus: "calling", off: [0, 0] },
    { id: "L-1046", farmer: { bn: "মোসলেম উদ্দিন", en: "Moslem Uddin" }, union: "atmul", crop: "potato", kg: 3600, ready: "2027-02-01", price: 12, channel: "agent", seedStatus: "listed", off: [-0.006, 0.012] },
  ];

  const DEMANDS = [
    { id: "D-201", buyer: { bn: "করিম এন্টারপ্রাইজ", en: "Karim Enterprise" }, type: "bepari", crop: "potato", kg: 11000, price: 13, dest: { bn: "কারওয়ান বাজার, ঢাকা", en: "Karwan Bazar, Dhaka" }, need: "2027-01-29", licence: true },
    { id: "D-202", buyer: { bn: "ভাই ভাই ট্রেডার্স", en: "Bhai Bhai Traders" }, type: "aratdar", crop: "potato", kg: 11000, price: 12.5, dest: { bn: "কারওয়ান বাজার, ঢাকা", en: "Karwan Bazar, Dhaka" }, need: "2027-01-30", licence: true },
    { id: "D-203", buyer: { bn: "শাপলা ভান্ডার", en: "Shapla Bhandar" }, type: "coldstore", crop: "potato", kg: 20000, price: 12.8, dest: { bn: "শিবগঞ্জ হিমাগার", en: "Shibganj cold store" }, need: "2027-02-01", licence: true },
    { id: "D-204", buyer: { bn: "নিমসার ফ্রেশ", en: "Nimsar Fresh" }, type: "wholesaler", crop: "cabbage", kg: 5000, price: 10, dest: { bn: "নিমসার, কুমিল্লা", en: "Nimsar, Cumilla" }, need: "2027-01-31", licence: true },
  ];

  const BUYER_TYPES = {
    bepari: { bn: "ব্যাপারী", en: "Bepari" },
    aratdar: { bn: "আড়তদার", en: "Aratdar" },
    coldstore: { bn: "হিমাগার", en: "Cold store" },
    wholesaler: { bn: "পাইকার", en: "Wholesaler" },
    retailer: { bn: "খুচরা চেইন", en: "Retail chain" },
  };

  const TRUCKS = [
    { id: "k3", driver: { bn: "মিঠু পিকআপ", en: "Mithu Pickup" }, cap: 5000, base: { bn: "শিবগঞ্জ", en: "Shibganj" }, fare: 9000 },
    { id: "k4", driver: { bn: "বাবুল মিয়া", en: "Babul Mia" }, cap: 10000, base: { bn: "মোকামতলা", en: "Mokamtola" }, fare: 16500 },
    { id: "k1", driver: { bn: "সেলিম রেজা", en: "Selim Reza" }, cap: 11000, base: { bn: "মহাস্থান", en: "Mahasthan" }, fare: 17500 },
    { id: "k2", driver: { bn: "জাহাঙ্গীর আলম", en: "Jahangir Alam" }, cap: 12000, base: { bn: "বগুড়া শহর", en: "Bogura town" }, fare: 18000 },
  ];

  // The loop shown on the Live call tab is already closed in the seed data.
  const MATCHES = [
    { id: "M-0", demand: "D-201", lots: ["L-1039", "L-1040", "L-1041", "L-1042"], truck: "k1", seed: true },
  ];

  const TRADER_CARDS = [
    { ini: "K", name: { bn: "করিম এন্টারপ্রাইজ", en: "Karim Enterprise" }, role: { bn: "ব্যাপারী · মহাস্থান হাট", en: "Bepari · Mahasthan haat" }, crops: { bn: "আলু, বাঁধাকপি", en: "Potato, cabbage" }, vol: { bn: "দিনে ১০–১৫ টন", en: "10–15 t / day" }, loads: 6 },
    { ini: "S", name: { bn: "শাপলা ভান্ডার", en: "Shapla Bhandar" }, role: { bn: "হিমাগার · শিবগঞ্জ", en: "Cold store · Shibganj" }, crops: { bn: "আলু", en: "Potato" }, vol: { bn: "দিনে ২০ টন", en: "20 t / day" }, loads: 3 },
    { ini: "B", name: { bn: "ভাই ভাই ট্রেডার্স", en: "Bhai Bhai Traders" }, role: { bn: "আড়তদার · কারওয়ান বাজার, ঢাকা", en: "Aratdar · Karwan Bazar, Dhaka" }, crops: { bn: "আলু, শীতের সবজি", en: "Potato, winter veg" }, vol: { bn: "দিনে ৮–১২ টন", en: "8–12 t / day" }, loads: 4 },
    { ini: "N", name: { bn: "নিমসার ফ্রেশ", en: "Nimsar Fresh" }, role: { bn: "পাইকার · নিমসার, কুমিল্লা", en: "Wholesaler · Nimsar, Cumilla" }, crops: { bn: "বাঁধাকপি, ফুলকপি", en: "Cabbage, cauliflower" }, vol: { bn: "দিনে ৫–৮ টন", en: "5–8 t / day" }, loads: 2 },
  ];

  const TRUCK_CARDS = [
    { ini: "S", name: { bn: "সেলিম রেজা", en: "Selim Reza" }, role: { bn: "১১ টন ট্রাক · মহাস্থান", en: "11 t truck · Mahasthan" }, next: { bn: "শুক্র ২৯ জানু · বুকড", en: "Fri 29 Jan · booked" }, route: { bn: "বগুড়া → ঢাকা", en: "Bogura → Dhaka" }, ret: null },
    { ini: "J", name: { bn: "জাহাঙ্গীর আলম", en: "Jahangir Alam" }, role: { bn: "১২ টন ট্রাক · বগুড়া শহর", en: "12 t truck · Bogura town" }, next: { bn: "শনি ৩০ জানু · ফাঁকা", en: "Sat 30 Jan · free" }, route: { bn: "বগুড়া → ঢাকা", en: "Bogura → Dhaka" }, ret: { bn: "বৃহস্পতিবার ফিরতি লোড চাই", en: "Return load wanted Thu" } },
    { ini: "M", name: { bn: "মিঠু পিকআপ", en: "Mithu Pickup" }, role: { bn: "৫ টন পিকআপ · শিবগঞ্জ", en: "5 t pickup · Shibganj" }, next: { bn: "প্রতিদিন", en: "Daily" }, route: { bn: "স্থানীয় হাট", en: "Local haat runs" }, ret: null },
    { ini: "B", name: { bn: "বাবুল মিয়া", en: "Babul Mia" }, role: { bn: "১০ টন ট্রাক · মোকামতলা", en: "10 t truck · Mokamtola" }, next: { bn: "সোম ১ ফেব্রু · ফাঁকা", en: "Mon 1 Feb · free" }, route: { bn: "বগুড়া → কুমিল্লা", en: "Bogura → Cumilla" }, ret: { bn: "মঙ্গলবার ফিরতি লোড চাই", en: "Return load wanted Tue" } },
  ];

  window.EKDATA = { HAAT, UNIONS, CROPS, LOTS, DEMANDS, BUYER_TYPES, TRUCKS, MATCHES, TRADER_CARDS, TRUCK_CARDS, TODAY: "2027-01-27" };
})();
