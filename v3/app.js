const $ = (id) => document.getElementById(id),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    ),
  fmt = (n) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: 2 }),
  iso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
  parse = (s) => new Date(s + "T12:00:00"),
  shift = (s, n) => {
    let d = parse(s);
    d.setDate(d.getDate() + n);
    return iso(d);
  },
  monday = (s) => shift(s, -((parse(s).getDay() + 6) % 7)),
  dateLabel = (s) =>
    parse(s).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
  initialDate = iso(new Date());
let today = initialDate;
const defaults = {
  schema: 3,
  profile: {},
  waterGoal: 2500,
  kcalGoal: 2400,
  light: {},
  waterCelebrated: {},
  locks: {},
  photos: [],
  quoteQueue: [],
  awards: {},
  weight: [],
  water: {},
  done: {},
  logs: {},
  food: {},
  menus: {},
  checks: {},
  adjustments: {},
  prices: {},
  extras: {},
  pantry: {},
  favorites: [],
  portions: 1,
  settings: {
    intro: true,
    sound: true,
    volume: 0.35,
    scene: 400,
    welcome: 2.5,
  },
  measure: [],
};
let state = structuredClone(defaults);

function update() {
  lifetimeTrophies(true);
  save();
  render();
}
let logId;
let tab = "home",
  selected = today,
  week = monday(today),
  month = selected.slice(0, 7),
  sort = "category",
  hide = false,
  listMode = false,
  period = 365,
  forecast = 12,
  scenario = 1;
const ingredients = {
  poulet: ["Poulet", "Frais", 12, 120, 23],
  riz: ["Riz", "Sec", 2.5, 350, 7],
  carotte: ["Carottes", "Frais", 1.8, 40, 1],
  saumon: ["Saumon", "Surgelés", 20, 200, 20],
  pdt: ["Pommes de terre", "Frais", 2, 80, 2],
  poireau: ["Poireaux", "Frais", 3, 35, 2],
  boeuf: ["Bœuf", "Frais", 15, 180, 21],
  semoule: ["Semoule", "Sec", 2.5, 350, 12],
  oeuf: ["Œufs", "Frais", 5, 145, 13],
  champ: ["Champignons", "Frais", 5, 25, 3],
  endive: ["Endives", "Frais", 3, 20, 1],
  pates: ["Pâtes complètes", "Sec", 2, 350, 13],
  thon: ["Thon en conserve", "Sec", 12, 120, 26],
  tomate: ["Tomates concassées", "Sec", 2.5, 30, 1],
  lentille: ["Lentilles corail", "Sec", 4, 340, 24],
  epinard: ["Épinards", "Surgelés", 3, 25, 3],
  dinde: ["Dinde", "Frais", 12, 115, 23],
  patate: ["Patate douce", "Frais", 3, 85, 2],
  brocoli: ["Brocolis", "Surgelés", 3, 35, 3],
  cabillaud: ["Cabillaud", "Surgelés", 15, 85, 19],
  celeri: ["Céleri-rave", "Frais", 3, 40, 1],
  haricot: ["Haricots rouges cuits", "Sec", 3, 110, 8],
  farine: ["Farine", "Sec", 1.5, 350, 10],
  lait: ["Lait", "Frais", 1.2, 47, 3],
  salade: ["Salade", "Frais", 5, 15, 1],
  pain: ["Pain complet", "Frais", 4, 250, 9],
  parmesan: ["Parmesan", "Frais", 22, 400, 32],
  quinoa: ["Quinoa", "Sec", 6, 360, 14],
  pois: ["Pois chiches cuits", "Sec", 3, 130, 7],
  avoine: ["Flocons d’avoine", "Sec", 2.5, 370, 13],
  banane: ["Bananes", "Frais", 2, 90, 1],
  fb: ["Fromage blanc", "Frais", 3, 75, 8],
  amande: ["Amandes", "Sec", 15, 600, 21],
  skyr: ["Skyr", "Frais", 5, 65, 10],
  pomme: ["Pommes", "Frais", 2.5, 52, 0],
  noix: ["Noix", "Sec", 14, 650, 15],
  huile: ["Huile d’olive", "Sec", 10, 900, 0],
  oignon: ["Oignons", "Frais", 2, 40, 1],
  courgette: ["Courgettes", "Frais", 3, 20, 1],
  poivron: ["Poivrons", "Frais", 4, 30, 1],
  tofu: ["Tofu", "Frais", 9, 145, 15],
};
const raw = [
  [
    "Poulet au curry, riz et carottes",
    "poulet:180 riz:100 carotte:180 oignon:50 huile:10",
  ],
  [
    "Saumon rôti et fondue de poireaux",
    "saumon:180 poireau:200 pdt:300 huile:10",
  ],
  [
    "Bœuf mijoté et semoule",
    "boeuf:170 semoule:100 carotte:150 oignon:50 huile:10",
  ],
  [
    "Omelette aux champignons et endives",
    "oeuf:180 champ:180 endive:150 pain:100 huile:10",
  ],
  ["Pâtes complètes au thon", "pates:110 thon:140 tomate:180 huile:10"],
  [
    "Dahl de lentilles et épinards",
    "lentille:110 epinard:180 riz:70 oignon:50 huile:10",
  ],
  [
    "Dinde, patate douce et brocolis",
    "dinde:180 patate:300 brocoli:180 huile:10",
  ],
  [
    "Cabillaud et purée de céleri",
    "cabillaud:200 celeri:250 pdt:200 lait:80 huile:10",
  ],
  ["Chili con carne", "boeuf:150 haricot:180 tomate:150 riz:80 oignon:50"],
  [
    "Quiche aux poireaux",
    "farine:80 oeuf:120 poireau:180 lait:100 salade:100 huile:10",
  ],
  [
    "Burger maison et frites au four",
    "boeuf:170 pain:120 patate:250 salade:50 huile:10",
  ],
  [
    "Risotto aux champignons",
    "riz:110 champ:200 parmesan:35 oignon:50 huile:10",
  ],
  ["Poulet rôti et légumes racines", "poulet:200 pdt:250 carotte:200 huile:10"],
  [
    "Bowl quinoa, pois chiches et œufs",
    "quinoa:90 pois:150 oeuf:120 carotte:100 huile:10",
  ],
  [
    "Dinde façon bolognaise",
    "dinde:180 pates:110 tomate:180 oignon:50 huile:10",
  ],
  [
    "Saumon et quinoa aux épinards",
    "saumon:180 quinoa:100 epinard:180 huile:10",
  ],
  [
    "Galettes de pois chiches et carottes",
    "pois:220 farine:50 carotte:180 oeuf:60 huile:10",
  ],
  ["Bœuf sauté aux brocolis", "boeuf:180 brocoli:200 riz:100 huile:10"],
  [
    "Gratin de cabillaud et poireaux",
    "cabillaud:180 poireau:180 pdt:250 lait:100 parmesan:20",
  ],
  [
    "Salade tiède de lentilles et œufs",
    "lentille:110 oeuf:120 endive:100 huile:10",
  ],
  [
    "Poulet façon tajine",
    "poulet:180 semoule:100 carotte:180 pois:100 huile:10",
  ],
  [
    "Tortilla de pommes de terre",
    "oeuf:180 pdt:300 oignon:70 salade:100 huile:10",
  ],
  ["Tofu croustillant et riz", "tofu:200 riz:100 brocoli:180 huile:10"],
  [
    "Pâtes aux champignons et parmesan",
    "pates:120 champ:200 parmesan:40 lait:80",
  ],
  [
    "Dinde rôtie et purée de carottes",
    "dinde:200 carotte:250 pdt:200 huile:10",
  ],
  [
    "Thon et haricots rouges en salade",
    "thon:160 haricot:200 salade:100 pain:100 huile:10",
  ],
  [
    "Soupe de lentilles et tartines",
    "lentille:120 carotte:200 poireau:100 pain:100 huile:10",
  ],
  [
    "Saumon et galettes de pommes de terre",
    "saumon:180 pdt:300 oeuf:60 salade:100 huile:10",
  ],
  ["Porridge banane et amandes", "avoine:80 banane:120 fb:200 amande:20"],
  ["Skyr, pomme et noix", "skyr:200 pomme:150 noix:25"],
];
const proteins = [
  ["poulet", "Poulet", 180],
  ["dinde", "Dinde", 180],
  ["boeuf", "Bœuf", 170],
  ["saumon", "Saumon", 180],
  ["cabillaud", "Cabillaud", 200],
  ["tofu", "Tofu", 200],
  ["oeuf", "Œufs", 180],
  ["pois", "Pois chiches", 220],
];
const sides = [
  ["riz", "riz", 95],
  ["quinoa", "quinoa", 90],
  ["pdt", "pommes de terre", 280],
  ["semoule", "semoule", 95],
  ["pates", "pâtes complètes", 100],
  ["patate", "patate douce", 280],
];
const vegs = [
  ["carotte", "carottes", 180],
  ["brocoli", "brocolis", 180],
  ["poireau", "poireaux", 180],
  ["epinard", "épinards", 180],
  ["champ", "champignons", 180],
  ["courgette", "courgettes", 180],
  ["poivron", "poivrons", 180],
];
for (let i = 0; i < proteins.length; i++)
  for (let j = 0; j < sides.length; j++)
    for (let k = 0; k < vegs.length; k++) {
      let [p, pn, pg] = proteins[i],
        [c, cn, cg] = sides[j],
        [v, vn, vg] = vegs[k];
      raw.push([
        `${pn} ${["aux herbes", "au paprika", "au citron", "au curry"][(i + j + k) % 4]}, ${cn} et ${vn}`,
        `${p}:${pg} ${c}:${cg} ${v}:${vg} huile:10 oignon:40`,
      ]);
    }
enrich(ingredients, raw);
const recipes = raw.map(([name, items, steps, kind, pic], id) => ({
  steps,
  pic,
  kind: kind || (id === 28 ? "morning" : id === 29 ? "snack" : "main"),
  id,
  name,
  items: items.split(" ").map((x) => {
    let [k, g] = x.split(":");
    return [k, +g];
  }),
}));
const mainRecipes = recipes.filter((r) => r.kind === "main");
function seasonPool(w) {
  let m = parse(w).getMonth();
  return mainRecipes.filter(
    (r) =>
      !r.items.some(
        ([k]) =>
          ((m < 3 || m > 9) && ["courgette", "poivron"].includes(k)) ||
          (m > 4 && m < 9 && k === "poireau"),
      ),
  );
}
function variety(w, excluded = [], locked = {}, salt = "") {
  let pool = seasonPool(w),
    seed = Array.from(w + salt).reduce(
      (a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0,
      2166136261,
    );
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const styles = new Set(),
    style = (r) => r.name.split(" · ")[0];
  let chosen = Array(14).fill(null),
    counts = {},
    used = new Set();
  const family = (r) => r.items[0][0];
  for (let [i, id] of Object.entries(locked)) {
    if (recipes[id] && mainRecipes.includes(recipes[id]) && !used.has(id)) {
      chosen[i] = id;
      used.add(id);
      styles.add(style(recipes[id]));
      let k = family(recipes[id]);
      counts[k] = (counts[k] || 0) + 1;
    }
  }
  for (let i = 0; i < 14; i++) {
    if (chosen[i] !== null) continue;
    let candidates = pool.filter(
      (r) => !used.has(r.id) && !excluded.includes(r.id),
    );
    if (!candidates.length) candidates = pool.filter((r) => !used.has(r.id));
    let prev = recipes[chosen[i - 1]],
      next = recipes[chosen[i + 1]];
    let best = Infinity,
      r;
    for (const x of candidates) {
      const key = family(x);
      const score =
        (counts[key] || 0) * 5 +
        (styles.has(style(x)) ? 15 : 0) +
        (prev && family(prev) === key ? 20 : 0) +
        (next && family(next) === key ? 20 : 0) +
        rand() * 8;
      if (score < best) {
        best = score;
        r = x;
      }
    }
    chosen[i] = r.id;
    used.add(r.id);
    styles.add(style(r));
    counts[family(r)] = (counts[family(r)] || 0) + 1;
  }
  return chosen;
}
function menu(w) {
  if (!state.menus[w]) {
    state.menus[w] = variety(w, adjacent(w));
    save();
  }
  return state.menus[w];
}
function meals(d) {
  let w = monday(d),
    i = Math.round((parse(d) - parse(w)) / 86400000);
  const [a, b] = lightPair(d);
  return [a, menu(w)[2 * i], b, menu(w)[2 * i + 1]].map((id) => recipes[id]);
}
const slots = ["Petit-déjeuner", "Déjeuner", "Collation", "Dîner"];
function macros(r) {
  return r.items.reduce(
    (a, [k, g]) => [
      a[0] + (ingredients[k][3] * g) / 100,
      a[1] + (ingredients[k][4] * g) / 100,
    ],
    [0, 0],
  );
}

function go(t) {
  if (t === "home") {
    logId = undefined;
    today = iso(new Date());
    selected = today;
    week = monday(today);
    month = today.slice(0, 7);
  }
  tab = t;
  render();
  scrollTo(0, 0);
}
function pick(d) {
  logId = undefined;
  selected = d;
  week = monday(d);
  month = d.slice(0, 7);
  render();
}
function weekMove(n) {
  week = shift(week, n * 7);
  selected = week;
  month = week.slice(0, 7);
  render();
}
function weekbar() {
  return `<div class="row weekly"><button onclick="weekMove(-1)">‹</button><b>${dateLabel(week)} – ${dateLabel(shift(week, 6))}</b><button onclick="weekMove(1)">›</button></div>`;
}
function daybar() {
  return `<div class=cal>${Array.from({ length: 7 }, (_, i) => {
    let d = shift(week, i);
    return `<button class="${d === selected ? "active" : ""}" onclick="pick('${d}')">${["L", "M", "M", "J", "V", "S", "D"][i]}<br>${parse(d).getDate()}</button>`;
  }).join("")}</div>`;
}
function done(d) {
  if (d > today) return alert("Cette séance est à venir.");
  state.done[d] = !state.done[d];
  update();
}
function water(n) {
  if (iso(new Date()) !== today) go("home");
  let before = state.water[selected] || 0;
  state.water[selected] = Math.max(0, before + n);
  state.waterCelebrated ??= {};
  let celebrate =
    before < state.waterGoal &&
    state.water[selected] >= state.waterGoal &&
    !state.waterCelebrated[selected];
  if (celebrate) state.waterCelebrated[selected] = true;
  update();
  if (celebrate) waterParty();
}
function waterParty(message = "🎉 Objectif hydratation atteint !") {
  let box = document.createElement("div");
  box.className = "water-party";
  box.setAttribute("role", "status");
  box.innerHTML = "<strong>" + esc(message) + "</strong>";
  document.body.append(box);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    for (let i = 0; i < 65; i++) {
      let p = document.createElement("i");
      p.style.cssText = `left:${Math.random() * 100}%;background:${["#ff873c", "#65bfff", "#62dc99", "#f6d05b", "#bb83f4"][i % 5]};animation-delay:${Math.random() * 0.6}s;--drift:${Math.random() * 180 - 90}px`;
      box.append(p);
    }
  setTimeout(() => box.remove(), 3200);
}
function currentWeight() {
  return (
    state.weight
      .filter((x) => x.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .at(-1)?.value || 95
  );
}

function monthMove(n) {
  let d = parse(month + "-01");
  d.setMonth(d.getMonth() + n);
  pick(iso(d));
}
function plan() {
  let d = parse(month + "-01"),
    start = monday(iso(d)),
    a = workout(selected),
    sessions = allLogs().filter(([date]) => date === selected);
  if (!logId || logId.slice(0, 10) !== selected)
    logId = sessions[0]?.[2] || selected;
  const l = state.logs[logId] || {};
  return `<h2>Planning sportif</h2><div class=row><button onclick="pick(today)">Aujourd’hui</button><button onclick="pick('2027-01-01')">Saison 2027</button><input type=date aria-label="Aller au jour" value="${selected}" onchange="if(this.value)pick(this.value)"></div><section><div class=row><button onclick="monthMove(-1)">‹</button><b>${d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</b><button onclick="monthMove(1)">›</button></div><p><button onclick="listMode=!listMode;render()">${listMode ? "Calendrier" : "Liste"}</button></p><div class="${listMode ? "" : "cal"}">${Array.from(
    {
      length: listMode
        ? new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
        : 42,
    },
    (_, i) => {
      let s = shift(listMode ? iso(d) : start, i),
        t = workout(s);
      return `<button style="${s.slice(0, 7) !== month ? "opacity:.4;" : ""}color:${s === selected ? "#111" : state.done[s] ? "#69dc96" : { Vélo: "#70baff", Course: "#ff873c", Renforcement: "#c6a0ff", Repos: "#aaa" }[t.type]}" class="${s === selected ? "active" : ""}" onclick="pick('${s}')">${parse(s).getDate()} ${state.done[s] ? "✓" : { Vélo: "🚴", Course: "🏃", Renforcement: "💪", Repos: "·" }[t.type]} ${listMode ? t.type : ""}</button>`;
    },
  ).join(
    "",
  )}</div></section><section><h3>${dateLabel(selected)}</h3><h2>${a.type} · ${a.min} min</h2><small>${a.phase} · Intensité perçue sur 10</small><p>${a.desc}</p><button class=primary onclick="done('${selected}')">${state.done[selected] ? "✓ Terminée (annuler)" : "Marquer terminée"}</button><h3>Résultat réel</h3><div class=row>${sessions.map(([d, x, id], i) => `<button class="${id === logId ? "active" : ""}" onclick="logId='${id}';render()">${i + 1} · ${x.type}</button>`).join("")}${sessions.length ? '<button onclick="newSession()">+ Séance</button>' : ""}</div><form id=result onsubmit="logWorkout(event)"><label>Sport <select name=type>${["Course", "Vélo", "Renforcement", "Autre"].map((x) => `<option ${x === (l.type || a.type) ? "selected" : ""}>${x}</option>`).join("")}</select></label><label>Distance (km) <input name=km type=number min=0 max=20000 step=.01 value="${l.km || ""}"></label><label>Durée (min) <input name=min type=number max=100000 step=.01 min=.01 required value="${l.min || ""}"></label><label>Dénivelé (m) <input name=elev type=number min=0 max=1000000 value="${l.elev ?? ""}"></label><label>FC moyenne <input name=hr type=number min=0 max=240 value="${l.hr || ""}"></label><label>Notes <input name=notes value="${esc(l.notes)}"></label><button class=primary>Enregistrer</button>${l.type ? ' <button type=button onclick="removeSession()">Supprimer la séance</button>' : ""}</form><p><label>Importer GPX / TCX <input type=file accept=".gpx,.tcx" onchange="importTrack(this)"></label></p>${l.km && l.min ? `<p>${fmt((l.km / l.min) * 60)} km/h · ${pace(l.min, l.km)}</p>` : ""}</section><section><h3>Volume prévu cette semaine</h3>${fmt(Array.from({ length: 7 }, (_, i) => workout(shift(monday(selected), i)).min).reduce((a, b) => a + b, 0) / 60)} h</section>`;
}
function logWorkout(e) {
  e.preventDefault();
  let f = new FormData(e.target);
  if (selected > today)
    return alert("Choisis une date passée ou le jour même.");
  state.logs[logId] = {
    type: f.get("type"),
    km: +f.get("km"),
    min: +f.get("min"),
    elev: f.get("elev") === "" ? null : +f.get("elev"),
    hr: +f.get("hr"),
    notes: f.get("notes"),
  };
  state.done[selected] = true;
  update();
}
function ascent(values, threshold = 3) {
  let low = null,
    high = null,
    total = 0,
    n = 0,
    rising = false;
  function flush() {
    if (rising) total += high - low;
    low = high = null;
    rising = false;
  }
  for (const v of values) {
    if (!Number.isFinite(v)) {
      flush();
      continue;
    }
    n++;
    if (low === null) {
      low = high = v;
      continue;
    }
    if (!rising) {
      low = Math.min(low, v);
      if (v - low >= threshold) {
        high = v;
        rising = true;
      }
    } else if (v > high) {
      high = v;
    } else if (high - v >= threshold) {
      total += high - low;
      low = high = v;
      rising = false;
    }
  }
  flush();
  return n >= 2 ? Math.round(total) : null;
}

function renew() {
  delete state.adjustments[week];
  let old = menu(week),
    locks = state.locks?.[week] || {},
    fixed = {};
  old.forEach((id, i) => {
    if (locks[i]) fixed[i] = id;
  });
  let prev = adjacent(week);
  for (let i = 0; i < 7; i++) {
    const d = shift(week, i),
      pair = lightPair(d);
    state.light[d] = pair.map((id, j) => {
      if (locks[slotKey(d, j * 2)]) return id;
      const list = recipes.filter((x) => x.kind === recipes[id].kind);
      return list[(list.findIndex((x) => x.id === id) + 1) % list.length].id;
    });
  }
  state.menus[week] = variety(
    week,
    [...old, ...prev],
    fixed,
    String(Date.now()),
  );
  update();
}
function confirmMeal(slot, id) {
  let key = selected + "-" + slot;
  if (
    state.food[key] &&
    !confirm("Remplacer l’entrée de ce repas dans le journal ?")
  )
    return;
  state.food[key] = {
    name: recipes[id].name,
    grams: recipes[id].items.reduce((s, x) => s + x[1], 0),
    kcal: Math.round(macros(recipes[id])[0]),
    protein: Math.round(macros(recipes[id])[1]),
    date: selected,
  };
  update();
}

function mealCost(r) {
  return r.items.reduce((a, [k, g]) => a + (price(k) * g) / 1000, 0);
}
function nutritionGoal(v) {
  state.kcalGoal = Math.max(1500, Math.min(4000, +v || 2400));
  update();
}
function food() {
  let actual = Object.entries(state.food).filter(
      ([k, v]) => v.date === selected,
    ),
    sum = actual.reduce(
      (a, [k, v]) => [a[0] + v.kcal, a[1] + v.protein],
      [0, 0],
    );
  return `<h2>Nutrition</h2><section>${weekbar()}<p>${daybar()}</p><button onclick="renew()">Renouveler la semaine</button>${portions()}<small>Photos générées par famille de plats. Valeurs approximatives par personne, céréales pesées sèches. Les quantités et courses suivent le nombre de convives.</small></section><section><small>CONSOMMÉ · ${dateLabel(selected)}</small><h2>${sum[0]} / ${state.kcalGoal || 2400} kcal</h2><p>Prévu · ${Math.round(meals(selected).reduce((a, r) => a + macros(r)[0], 0))} kcal</p><p>${fmt(sum[1])} g protéines · objectif calorique indicatif</p><div class="bar nutrition-meter"><i style="width:${Math.min(100, (sum[0] / (state.kcalGoal || 2400)) * 100)}%"></i></div><label>Objectif kcal <input type="number" min="1500" max="4000" value="${state.kcalGoal || 2400}" onchange="nutritionGoal(this.value)"></label></section>${meals(
    selected,
  )
    .map(
      (r, i) =>
        `<section><small>${slots[i]}</small><h3>${r.name}</h3>${mealArt(r)}<div class="meal-meta"><span>≈ ${fmt(mealCost(r))} € / pers.</span><span>${r.items.length} ingrédients</span></div><p>${Math.round(macros(r)[0])} kcal · ${Math.round(macros(r)[1])} g protéines / personne</p><details><summary>Ingrédients et préparation</summary>${r.items.map(([k, g]) => `<p>${ingredients[k][0]} : ${g * state.portions} g</p>`).join("")}<p>${preparation(r)}</p></details><p><button class=primary onclick="confirmMeal(${i},${r.id})">${state.food[selected + "-" + i] ? (state.food[selected + "-" + i].name === r.name ? "✓ Enregistré" : "Remplacer dans le journal") : "J’ai mangé ce repas"}</button> <button onclick="favorite(${r.id})">${state.favorites.includes(r.id) ? "♥" : "♡"}</button></p>${controls(
          i,
          r,
        )}</section>`,
    )
    .join(
      "",
    )}<section><h3>Journal réel</h3>${analysisControl()}${actual.map(([k, v]) => `<div class="row item">${esc(v.name)} · ${v.kcal} kcal · ${v.protein} g protéines ${v.grams ? " · " + v.grams + " g" : ""} <button onclick="editFood('${k}')">Modifier</button><button onclick="delete state.food['${k}'];update()">Supprimer</button></div>`).join("")}<form onsubmit="manualFood(event)"><label>Aliment <select name=food>${Object.entries(
    ingredients,
  )
    .map(([k, v]) => `<option value=${k}>${v[0]}</option>`)
    .join(
      "",
    )}</select></label><label>Quantité (g) <input name=g type=number min=1 max=100000 required></label><button>Ajouter</button></form><form onsubmit="barcode(event)"><button type="button" onclick="scanCode(this)">Scanner avec la caméra (si compatible)</button><label>Code-barres <input name=code inputmode=numeric pattern="[0-9]{8,14}" required></label><label>Quantité (g) <input name=g type=number min=1 max=100000 required></label><button>Rechercher Open Food Facts</button></form></section>`;
}
function favorite(id) {
  state.favorites = state.favorites.includes(id)
    ? state.favorites.filter((x) => x !== id)
    : [...state.favorites, id];
  update();
}
function manualFood(e) {
  e.preventDefault();
  let f = new FormData(e.target),
    v = ingredients[f.get("food")],
    g = +f.get("g");
  state.food[Date.now()] = {
    name: v[0],
    grams: g,
    kcal: Math.round((v[3] * g) / 100),
    protein: Math.round((v[4] * g) / 100),
    date: selected,
  };
  update();
}
async function barcode(e) {
  e.preventDefault();
  let f = new FormData(e.target),
    d = selected;
  try {
    let r = await fetch(
        "https://world.openfoodfacts.org/api/v2/product/" +
          f.get("code") +
          ".json?fields=product_name,nutriments",
      ),
      j = await r.json(),
      p = j.product,
      n = p.nutriments,
      g = +f.get("g");
    if (
      !Number.isFinite(n["energy-kcal_100g"]) ||
      n["energy-kcal_100g"] < 0 ||
      !Number.isFinite(n.proteins_100g ?? 0) ||
      (n.proteins_100g ?? 0) < 0
    )
      throw Error();
    if (confirm(`Ajouter ${p.product_name} (${g} g) ?`)) {
      state.food[Date.now()] = {
        name: String(p.product_name || f.get("code")),
        grams: g,
        kcal: Math.round((n["energy-kcal_100g"] * g) / 100),
        protein: Math.round(((n.proteins_100g || 0) * g) / 100),
        date: d,
      };
      update();
    }
  } catch {
    alert("Produit ou connexion indisponible.");
  }
}
function aggregate() {
  let a = {},
    groups = {};
  for (let i = 0; i < 7; i++)
    for (let r of meals(shift(week, i))) {
      let gr = (groups[r.id] ??= { name: r.name, count: 0, items: {} });
      gr.count++;
      for (let [k, g] of r.items) {
        g *= state.portions;
        a[k] = (a[k] || 0) + g;
        gr.items[k] = (gr.items[k] || 0) + g;
      }
    }
  return { a, groups };
}
function checked(k, g) {
  return state.checks[week]?.[k] === g;
}
function toggle(k, g) {
  state.checks[week] ??= {};
  state.checks[week][k] = checked(k, g) ? 0 : g;
  update();
}
function price(k) {
  return state.prices[k]?.value ?? ingredients[k][2];
}

function pantry(k) {
  state.pantry[k] = !state.pantry[k];
  update();
}
function shop() {
  let { a: base, groups } = aggregate(),
    a = shoppingAmounts(base),
    keys = Object.keys(a).filter((k) => a[k] && !state.pantry[k]),
    count = keys.filter((k) => checked(k, a[k])).length;
  let row = (k, g) =>
    !a[k] || state.pantry[k] || (hide && checked(k, a[k]))
      ? ""
      : `<div class=item><div class=row><label><input type=checkbox ${checked(k, a[k]) ? "checked" : ""} onchange="toggle('${k}',${a[k]})"> ${ingredients[k][0]}</label><b>${g >= 1000 ? fmt(g / 1000) + " kg" : g + " g"}</b></div><div class=row><small>${fmt((g * price(k)) / 1000)} € · ${state.prices[k] ? state.prices[k].date : "estimé"} · ${fmt(price(k))} €/kg<br>${packSize(k) === 1 ? "Vrac" : Math.ceil(a[k] / packSize(k)) + " × " + packSize(k) + " g / sem."}</small><button onclick="adjustQuantity('${k}',${base[k]})">${sort === "recipe" ? "Total semaine" : "Quantité"}</button><button onclick="setPrice('${k}')">Prix</button><button onclick="pantry('${k}')">En stock</button></div></div>`;
  return `<h2>Courses de la semaine</h2><section>${weekbar()}<p>28 repas · 14 plats différents</p>${portions()}${budgetTable(base)}
<p>${count} / ${keys.length} produits cochés</p><div class=bar><i style="width:${(100 * count) / (keys.length || 1)}%"></i></div></section>${adjustedList(base)}<div class=row><button class="${sort === "category" ? "active" : ""}" onclick="sort='category';render()">Par catégorie</button><button class="${sort === "recipe" ? "active" : ""}" onclick="sort='recipe';render()">Par recette</button></div><label><input type=checkbox ${hide ? "checked" : ""} onchange="hide=this.checked;render()"> Masquer les produits achetés</label>${
    sort === "category"
      ? ["Frais", "Surgelés", "Sec"]
          .map(
            (c) =>
              `<section><h3>${c}</h3>${keys
                .filter((k) => ingredients[k][1] === c)
                .map((k) => row(k, a[k]))
                .join("")}</section>`,
          )
          .join("")
      : Object.values(groups)
          .map(
            (gr) =>
              `<section><h3>${gr.name}</h3><small>${gr.count} repas · cocher valide le total hebdomadaire du produit</small>${Object.entries(
                gr.items,
              )
                .map(([k, g]) => row(k, g))
                .join("")}</section>`,
          )
          .join("")
  }<section><h3>Placard</h3>${Object.keys(state.pantry)
    .filter((k) => state.pantry[k] && ingredients[k])
    .map(
      (k) =>
        `<p>${ingredients[k][0]} <button onclick="pantry('${k}')">Remettre</button></p>`,
    )
    .join(
      "",
    )}<h3>Produits supplémentaires</h3>${(state.extras[week] || []).map((x, i) => `<p><label><input type=checkbox ${x.done ? "checked" : ""} onchange="state.extras[week][${i}].done=this.checked;update()">${esc(x.name)} · ${fmt(x.cost || 0)} €</label><button onclick="editExtra(${i})">Modifier</button><button onclick="state.extras[week].splice(${i},1);update()">Supprimer</button></p>`).join("")}<form onsubmit="extra(event)"><input name=name placeholder="Produit et quantité" required><input type=number min=0 max=1000000 step=.01 name=cost placeholder="Prix €"><button>Ajouter</button></form></section><button class=primary onclick="shareList()">Partager la liste</button> <button onclick="shareList(true)">Copier</button>`;
}
function extra(e) {
  e.preventDefault();
  state.extras[week] ??= [];
  state.extras[week].push({
    name: new FormData(e.target).get("name"),
    cost: +new FormData(e.target).get("cost"),
    done: false,
  });
  update();
}
async function shareList(copy = false) {
  let a = shoppingAmounts(aggregate().a),
    s =
      "Courses du " +
      week +
      "\n" +
      ["Frais", "Surgelés", "Sec"]
        .map(
          (c) =>
            c +
            "\n" +
            Object.keys(a)
              .filter(
                (k) => ingredients[k][1] === c && a[k] && !state.pantry[k],
              )
              .map(
                (k) =>
                  (checked(k, a[k]) ? "✓ " : "☐ ") +
                  ingredients[k][0] +
                  " " +
                  a[k] +
                  " g",
              )
              .join("\n"),
        )
        .join("\n\n") +
      "\n" +
      (state.extras[week] || []).map((x) => x.name).join("\n");
  try {
    if (!copy && navigator.share) await navigator.share({ text: s });
    else {
      await navigator.clipboard.writeText(s);
      alert("Liste copiée.");
    }
  } catch {
    prompt("Copier la liste", s);
  }
}
function lifetimeTrophies(notify = false) {
  let logs = allLogs()
      .filter(([d]) => d <= today)
      .map((x) => x[1]),
    sum = (t, k) =>
      logs
        .filter((l) => !t || l.type === t)
        .reduce((a, l) => a + (l[k] || 0), 0),
    defs = [];
  for (let [name, value, unit, steps] of [
    [
      "Vélo",
      sum("Vélo", "km"),
      "km",
      [
        10, 25, 50, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000, 3000,
        4000, 5000, 7500, 10000, 15000, 20000, 25000, 30000, 40075, 50000,
        75000,
      ],
    ],
    [
      "Course",
      sum("Course", "km"),
      "km",
      [
        1, 5, 10, 15, 21.1, 30, 42.195, 50, 75, 100, 150, 200, 300, 400, 500,
        750, 1000, 1500, 2000, 3000, 4000, 5000, 7500, 10000, 15000,
      ],
    ],
    [
      "Sport",
      sum(null, "min") / 60,
      "h",
      Array.from({ length: 25 }, (_, i) => (i + 1) * 10),
    ],
    [
      "Renforcement",
      sum("Renforcement", "min") / 60,
      "h",
      Array.from({ length: 25 }, (_, i) => i + 1),
    ],
    [
      "Séances",
      logs.length,
      "séances",
      Array.from({ length: 25 }, (_, i) => (i + 1) * 5),
    ],
    [
      "Pesées",
      state.weight.length,
      "pesées",
      Array.from({ length: 25 }, (_, i) => (i + 1) * 5),
    ],
  ])
    steps.forEach((v, i) =>
      defs.push({
        id: name + i,
        label: `${name} · ${v} ${unit}`,
        ok: value >= v,
        tier: ["Bronze", "Argent", "Or", "Platine", "Légendaire", "Mythique"][
          Math.min(5, Math.floor((i * 6) / 25))
        ],
      }),
    );

  for (const [label, ok] of [
    ["Grimpeur · 1 000 m de D+ cumulés", sum(null, "elev") >= 1000],
    [
      "Duathlon · 10 km à pied et 50 km à vélo",
      sum("Course", "km") >= 10 && sum("Vélo", "km") >= 50,
    ],
    [
      "Sept jours hydratés",
      Object.values(state.waterCelebrated).filter(Boolean).length >= 7,
    ],
    ["Endurance · une sortie de 3 heures", logs.some((l) => l.min >= 180)],
    [
      "Régularité · sport sur deux années",
      new Set(Object.keys(state.logs).map((d) => d.slice(0, 4))).size >= 2,
    ],
    ["Traversée · 100 km en une sortie", logs.some((l) => l.km >= 100)],
  ].entries()) {
    const [title, won] = ok;
    defs.push({
      id: "secret" + label,
      label: title,
      secret: true,
      ok: won,
      tier: ["Bronze", "Argent", "Or", "Platine", "Légendaire", "Mythique"][
        label
      ],
    });
  }
  const fresh = defs.filter((d) => d.ok && !state.awards[d.id]);
  for (const d of fresh) state.awards[d.id] = today;
  if (notify) {
    if (fresh.length)
      waterParty(
        "🏆 " +
          fresh[0].label +
          (fresh.length > 1 ? " + " + (fresh.length - 1) : ""),
      );
    return;
  }
  if (fresh.length) save();

  return `<h3>Collection permanente · ${Object.keys(state.awards).length}/${defs.length}</h3>${[
    "Bronze",
    "Argent",
    "Or",
    "Platine",
    "Légendaire",
    "Mythique",
  ]
    .map(
      (t) =>
        `<details><summary>${t} · ${defs.filter((d) => d.tier === t && state.awards[d.id]).length}/${defs.filter((d) => d.tier === t).length}</summary>${defs
          .filter((d) => d.tier === t)
          .map(
            (d) =>
              `<p>${state.awards[d.id] ? "🏆" : "🔒"} ${d.secret && !state.awards[d.id] ? "Exploit secret" : d.label}${state.awards[d.id] ? " · " + state.awards[d.id] : ""}</p>`,
          )
          .join("")}</details>`,
    )
    .join("")}`;
}
function baseStats() {
  let cutoff = shift(today, -period + 1),
    logs = allLogs().filter(([d]) => d >= cutoff && d <= today),
    sum = (t, k) =>
      logs
        .filter(([d, l]) => !t || l.type === t)
        .reduce((a, [d, l]) => a + (l[k] || 0), 0),
    bike = sum("Vélo", "km"),
    run = sum("Course", "km"),
    min = sum(null, "min"),
    w = state.weight
      .filter((x) => x.date >= cutoff && x.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date));
  let scores = [
    Math.min(100, (bike / Math.max(1, period / 7) / 80) * 100),
    Math.min(100, (run / Math.max(1, period / 7) / 12) * 100),
    Math.min(
      100,
      (sum("Renforcement", "min") / Math.max(1, period / 7) / 30) * 100,
    ),
  ];
  let coords = (s) =>
    s
      .map((v, i) => {
        let a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
        return `${150 + v * Math.cos(a)},${125 + v * Math.sin(a)}`;
      })
      .join(" ");
  const initial = [37.5, 50, 0],
    projected = scores.map((v) =>
      Math.min(100, v * (1 + [0, 0.0015, 0.003][scenario]) ** forecast),
    );
  let destinations = [
      ["Paris–Lyon (route approx.)", 465],
      ["Paris–Amsterdam (route approx.)", 510],
      ["Paris–Barcelone (route approx.)", 1035],
      ["Paris–Rome (route approx.)", 1420],
      ["Paris–Lisbonne (route approx.)", 1730],
      ["Paris–New York", 5840],
      ["Paris–Tokyo", 9710],
      ["Paris–Sydney", 16960],
      ["Tour de la Terre (équateur)", 40075],
      ["Distance moyenne Terre–Lune", 384400],
    ],
    dest = destinations.find((x) => x[1] > bike + run) || destinations.at(-1);
  let trophies = [
    ["Premier entraînement", logs.length > 0],
    ["100 km à vélo", bike >= 100],
    ["Premier marathon cumulé", run >= 42.195],
    ["10 heures de sport", min >= 600],
    ["Objectif 85 kg", currentWeight() <= 85],
  ];
  return `<h2>Progression</h2><section><div class=row>${[7, 30, 90, 365].map((n) => `<button class="${period === n ? "active" : ""}" onclick="period=${n};render()">${n} j</button>`).join("")}</div><h3>Poids : ${fmt(currentWeight())} kg</h3><form onsubmit="weight(event)"><input name=value type=number min=40 max=200 step=.1 required placeholder="kg"><input name=date type=date value="${today}" max="${today}" required><button>Ajouter</button></form>${w.length ? `<svg viewBox="0 0 320 130" aria-label="Évolution du poids"><polyline fill="none" stroke="#ff873c" stroke-width="3" points="${w.map((x, i) => `${15 + (i * 290) / Math.max(1, w.length - 1)},${110 - ((x.value - Math.min(...w.map((z) => z.value))) * 90) / Math.max(1, Math.max(...w.map((z) => z.value)) - Math.min(...w.map((z) => z.value)))}`).join(" ")}"/>${w.map((x, i) => `<circle fill="#ff873c" cx="${15 + (i * 290) / Math.max(1, w.length - 1)}" cy="${110 - ((x.value - Math.min(...w.map((z) => z.value))) * 90) / Math.max(1, Math.max(...w.map((z) => z.value)) - Math.min(...w.map((z) => z.value)))}" r="5"><title>${x.date} : ${x.value} kg</title></circle>`).join("")}</svg>` : "<p class=muted>Aucune pesée enregistrée.</p>"}</section><section><h3>Mes exploits en chiffres</h3><div class=grid><div>🚴 <h2>${fmt(bike)} km</h2></div><div>🏃 <h2>${fmt(run)} km</h2></div></div><p>${fmt(run / 42.195)} marathons · ${fmt(run / 0.4)} tours de piste</p><p>${fmt(min / 60)} h de sport · ${fmt(min / 120)} films de 2 h</p><h3>Mon tour du monde</h3>${worldMap(bike + run)}<p>${dest[0]} · vélo + course : ${fmt(bike + run)} / ${dest[1]} km</p><div class=bar><i style="width:${Math.min(100, ((bike + run) / dest[1]) * 100)}%"></i></div></section><section><h3>Équilibre sportif</h3><svg viewBox="0 0 300 245"><polygon points="${coords([100, 100, 100])}" fill="none" stroke="#777"/><polygon points="${coords([50, 50, 50])}" fill="none" stroke="#555"/><polygon points="${coords(scores)}" fill="#ff873c55" stroke="#ff873c" stroke-width="2"/><polygon points="${coords(initial)}" fill="none" stroke="#76bcff" stroke-width="2"/><polygon points="${coords(projected)}" fill="none" stroke="#7ae5bc" stroke-dasharray="4 4" stroke-width="2"/><g fill="#ddd" font-size="12"><text x="150" y="15" text-anchor="middle">Vélo</text><text x="240" y="192">Course</text><text x="5" y="192">Force</text></g></svg><p><span style="color:#76bcff">Départ*</span> · <span class=accent>Actuel</span> · <span style="color:#7ae5bc">Projeté à ${forecast} sem.</span></p><small>* Hypothèse de départ par semaine, une sortie de 30 km, une course de 6 km et aucune séance de force renseignée. Projection illustrant une hausse de volume selon le scénario ci-dessous.<br>Scores de volume hebdomadaire moyen : 80 km vélo, 12 km course, 30 min force = 100. Ce ne sont pas des scores de performance physiologique.</small></section>${advancedProjection()}<section>${lifetimeTrophies()}<h3>Trophées de la période</h3>${trophies.map(([n, v]) => `<p>${v ? "🏆" : "🔒"} ${n}</p>`).join("")}</section>`;
}
function weight(e) {
  e.preventDefault();
  let f = new FormData(e.target);
  state.weight = state.weight.filter((x) => x.date !== f.get("date"));
  state.weight.push({ date: f.get("date"), value: +f.get("value") });
  update();
}
function settings() {
  return `<h2>Réglages</h2><section><label><input type=checkbox ${state.settings.intro ? "checked" : ""} onchange="state.settings.intro=this.checked;save()"> Animation au lancement</label><label><input type=checkbox ${state.settings.sound ? "checked" : ""} onchange="state.settings.sound=this.checked;save()"> Musique originale</label><label>Volume <input type=range min=0 max=1 step=.05 value=${state.settings.volume} onchange="state.settings.volume=+this.value;save()"></label><label>Scène · ${state.settings.scene} ms<input type=range min=350 max=700 step=50 value=${state.settings.scene} onchange="state.settings.scene=+this.value;update()"></label><label>Accueil · ${fmt(state.settings.welcome)} s<input type=range min=2 max=8 step=.5 value=${state.settings.welcome} onchange="state.settings.welcome=+this.value;update()"></label><button onclick="intro(true)">Tester l’intro</button></section><section><h3>Arthur · Profil sportif</h3><p>95 → 85 kg · Renforcement sans matériel<br>5 à 7 h/semaine</p>
 <form onsubmit="saveProfile(event)"><label>Âge <input type=number name=age min=1 max=120 value="${state.profile.age || ""}"></label>
 <label>Taille (cm) <input name=height type=number min=50 max=260 value="${state.profile.height || ""}"></label>
 <label>Vélo <input name=bike maxlength=100 value="${esc(state.profile.bike)}"></label><button>Enregistrer le profil</button></form>
 <label>Importer mon profil privé<input type=file accept=".json" onchange="importProfile(this)"></label><label>Objectif hydrique (ml) <input type=number min=250 max=10000 step=250 value=${state.waterGoal} onchange="if(this.value&&this.checkValidity()){state.waterGoal=+this.value;update()}else this.reportValidity()"></label></section><section><h3>Données</h3><p>Le fichier JSON contient tes photos et tes données de santé en clair. Conserve-le dans un espace privé chiffré.</p><button onclick="persist()">Protéger le stockage local</button><button onclick="backup()">Exporter JSON</button><label>Restaurer une sauvegarde V3 <input type=file accept=".json" onchange="restore(this)"></label><small>Les données restent sur ce navigateur. La V2 n’est pas modifiée.</small></section><div id=offline>${installationPanel()}</div>${integrationPanel()}`;
}
function backup() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
  );
  a.download = "sportly-v3-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function render() {
  $("gear").innerHTML = icon("gear");
  $("main").innerHTML = (
    { home, plan, food, shop, stats, settings }[tab] || home
  )();
  $("nav").innerHTML = [
    ["home", "⌂", "Accueil"],
    ["plan", "▦", "Planning"],
    ["food", "🍴", "Repas"],
    ["shop", "🛒", "Courses"],
    ["stats", "↗", "Progrès"],
  ]
    .map(
      ([k, i, n]) =>
        `<button class="${tab === k ? "active" : ""}" aria-current="${tab === k ? "page" : "false"}" onclick="go('${k}')">${icon(k)}<br>${n}</button>`,
    )
    .join("");
}

function nextQuote() {
  if (!state.quoteQueue?.length) {
    state.quoteQueue = quoteBank.slice();
    for (let i = state.quoteQueue.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [state.quoteQueue[i], state.quoteQueue[j]] = [
        state.quoteQueue[j],
        state.quoteQueue[i],
      ];
    }
    if (state.quoteQueue.at(-1) === state.lastQuote)
      state.quoteQueue.unshift(state.quoteQueue.pop());
  }
  return state.quoteQueue.pop();
}

function worldMap(km) {
  let places = [
    ["Paris", 2.35, 48.86, 0],
    ["Lyon", 4.84, 45.76, 465],
    ["Amsterdam", 4.9, 52.37, 510],
    ["Barcelone", 2.17, 41.39, 1035],
    ["Rome", 12.5, 41.9, 1420],
    ["Lisbonne", -9.14, 38.72, 1730],
    ["New York", -74, 40.7, 5840],
    ["Tokyo", 139.7, 35.7, 9710],
    ["Sydney", 151.2, -33.9, 16960],
  ];
  let xy = (x, y) => [(x + 180) * 0.9, (90 - y) * 0.9];
  return `<svg viewBox="0 0 324 162" style="background:#152c3a;border-radius:12px;width:100%" aria-label="Carte schématique des destinations virtuelles"><g fill="#526b63" stroke="#81958b" stroke-width=".5"><path d="M12 30L45 12 95 18 115 38 88 60 65 67 54 92 35 65Z"/><path d="M83 83L117 85 130 105 110 150 94 137Z"/><path d="M144 32L165 17 194 24 207 48 185 63 166 53Z"/><path d="M146 63L183 61 199 84 179 122 160 110Z"/><path d="M195 25L270 14 310 40 288 66 256 84 232 62 205 55Z"/><path d="M264 111L294 103 310 126 282 139Z"/></g>${places
    .map(([n, x, y, d], i) => {
      let [a, b] = xy(x, y);
      return `<circle cx="${a}" cy="${b}" r="4" fill="${km >= d ? "#69dc96" : "#ff873c"}" stroke="white" onclick="document.getElementById('mapInfo').textContent='${n} : ${d} km — ${km >= d ? "atteint" : "à atteindre"}'"><title>${n}</title></circle>`;
    })
    .join(
      "",
    )}</svg><p id="mapInfo">Touche un point pour afficher sa distance.</p><small>Carte schématique ; distances virtuelles depuis Paris, route en Europe et vol d’oiseau ailleurs. Pas un trajet GPS.</small>`;
}
async function scanCode(btn) {
  if (!navigator.mediaDevices?.getUserMedia)
    return alert(
      "Scanner natif indisponible sur ce navigateur. Saisis le code manuellement.",
    );
  let stream,
    video = document.createElement("video"),
    stop = false,
    box = document.createElement("div");
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
    });
    video.muted = true;
    video.srcObject = stream;
    video.playsInline = true;
    video.style.width = "100%";
    box.append(video);
    let close = document.createElement("button");
    close.type = "button";
    close.textContent = "Fermer";
    box.append(close);
    btn.after(box);
    close.onclick = () => {
      stop = true;
      stream.getTracks().forEach((t) => t.stop());
      box.remove();
    };
    await video.play();
    let detector, reader;
    try {
      detector = new BarcodeDetector({
        formats: ["ean_13", "ean_8", "upc_a", "upc_e"],
      });
    } catch {}
    if (!detector) {
      await loadReader();
      reader = new ZXingBrowser.BrowserMultiFormatOneDReader();
    }
    for (let i = 0; i < 120 && !stop && btn.isConnected; i++) {
      let code;
      try {
        code = detector
          ? (await detector.detect(video))[0]?.rawValue
          : reader.decode(video).getText();
      } catch {}
      if (/^\d{8,14}$/.test(code)) {
        btn.form.elements.code.value = code;
        return;
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!stop && btn.isConnected)
      alert("Code non détecté. Réessaie ou saisis les chiffres.");
  } catch {
    alert("Caméra ou lecture indisponible. Utilise la saisie manuelle.");
  } finally {
    stream?.getTracks().forEach((t) => t.stop());
    box.remove();
  }
}

let metric = "weight",
  chartWindow = 100,
  chartOffset = 100;
function measureSave(e) {
  e.preventDefault();
  let f = new FormData(e.target),
    date = f.get("date"),
    v = { date };
  for (let k of ["waist", "chest", "hips", "arm", "thigh"])
    if (f.get(k) !== "") v[k] = +f.get(k);
  if (Object.keys(v).length === 1)
    return alert("Renseigne au moins une mesure.");
  v = { ...state.measure.find((x) => x.date === date), ...v };
  state.measure = state.measure.filter((x) => x.date !== date);
  state.measure.push(v);
  update();
}
async function photoSave(e) {
  e.preventDefault();
  let f = new FormData(e.target),
    file = f.get("photo");
  if (!file?.size) return;
  try {
    let img = await createImageBitmap(file),
      c = document.createElement("canvas"),
      ratio = Math.min(1, 640 / Math.max(img.width, img.height));
    c.width = Math.round(img.width * ratio);
    c.height = Math.round(img.height * ratio);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    img.close();
    state.photos ??= [];

    state.photos.push({
      id: Date.now(),
      date: f.get("date"),
      url: c.toDataURL("image/jpeg", 0.65),
    });
    update();
  } catch {
    alert("Photo non lisible. Essaie un JPEG.");
  }
}
function metricData() {
  let cut = shift(today, -period + 1),
    valid = (d) => d >= cut && d <= today;
  if (metric === "weight")
    return state.weight
      .filter((x) => valid(x.date))
      .map((x) => [x.date, x.value]);
  if (["waist", "chest", "hips", "arm", "thigh"].includes(metric))
    return state.measure
      .filter((x) => valid(x.date) && Number.isFinite(x[metric]))
      .map((x) => [x.date, x[metric]]);
  return allLogs()
    .filter(
      ([d, l]) =>
        valid(d) &&
        (metric === "duration" ||
          (metric === "hr" && l.hr > 0) ||
          (metric === "bike" && l.type === "Vélo" && l.min > 0 && l.km > 0) ||
          (metric === "run" && l.type === "Course" && l.min > 0 && l.km > 0)),
    )
    .map(([d, l]) => [
      d,
      metric === "duration"
        ? l.min
        : metric === "hr"
          ? l.hr
          : metric === "bike"
            ? (60 * l.km) / l.min
            : l.min / l.km,
    ]);
}
const metricLabels = {
  weight: "Poids (kg)",
  waist: "Tour de taille (cm)",
  chest: "Poitrine (cm)",
  hips: "Hanches (cm)",
  arm: "Bras (cm)",
  thigh: "Cuisse (cm)",
  duration: "Durée (min)",
  hr: "Fréquence cardiaque (bpm)",
  bike: "Vitesse vélo (km/h)",
  run: "Allure course (min/km)",
};
function graph() {
  let a = metricData().sort((x, y) => x[0].localeCompare(y[0])),
    n = Math.max(2, Math.ceil((a.length * chartWindow) / 100)),
    start = Math.round((Math.max(0, a.length - n) * chartOffset) / 100);
  a = a.slice(start, start + n);
  if (!a.length) return "<p>Aucune donnée réelle sur cette période.</p>";
  let lo = Math.min(...a.map((x) => x[1])),
    hi = Math.max(...a.map((x) => x[1])),
    x = (i) => 28 + (264 * i) / Math.max(1, a.length - 1),
    y = (v) => 112 - (90 * (v - lo)) / Math.max(0.01, hi - lo);
  return `<svg viewBox="0 0 320 145" style="width:100%" aria-label="Graphique interactif"><path d="M28 15V112H292" stroke="#777" fill="none"/><polyline points="${a.map((p, i) => x(i) + "," + y(p[1])).join(" ")}" stroke="#ff873c" stroke-width="2" fill="none"/>${a.map((p, i) => `<g onclick="document.getElementById('graphRead').textContent='${p[0]} : ${fmt(p[1])}'"><circle cx="${x(i)}" cy="${y(p[1])}" r="12" fill="transparent"/><circle cx="${x(i)}" cy="${y(p[1])}" r="4" fill="#ff873c" pointer-events="none"/></g>`).join("")}<text x="28" y="137" fill="#aaa" font-size="10">${a[0][0]}</text><text x="292" y="137" text-anchor="end" fill="#aaa" font-size="10">${a.at(-1)[0]}</text></svg><p id="graphRead">Dernière valeur : ${fmt(a.at(-1)[1])} · variation ${fmt(a.at(-1)[1] - a[0][1])}</p>`;
}
function stats() {
  let photos = (state.photos || [])
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date)),
    logs = allLogs()
      .filter(([d]) => d >= shift(today, -period + 1) && d <= today)
      .map((x) => x[1]),
    best = (type, fn, mode) => {
      let a = logs
        .filter((l) => l.type === type && l.km > 0 && l.min > 0)
        .map(fn);
      return a.length ? fmt(Math[mode](...a)) : "—";
    };
  return (
    baseStats() +
    review() +
    `<section><h3>Graphiques avancés</h3><label>Indicateur <select onchange="metric=this.value;render()">${Object.entries(
      metricLabels,
    )
      .map(
        ([k, v]) =>
          `<option value="${k}" ${metric === k ? "selected" : ""}>${v}</option>`,
      )
      .join(
        "",
      )}</select></label><label>Fenêtre visible <input type="range" min="10" max="100" value="${chartWindow}" onchange="chartWindow=+this.value;render()"></label><label>Position <input type="range" min="0" max="100" value="${chartOffset}" onchange="chartOffset=+this.value;render()"></label>${graph()}<small>Touche un point pour afficher sa valeur. Les données manquantes ne sont pas inventées.</small></section><section><h3>Records de la période</h3><p>Vélo : ${best("Vélo", (l) => l.km, "max")} km · ${best("Vélo", (l) => (60 * l.km) / l.min, "max")} km/h</p><p>Course : ${best("Course", (l) => l.km, "max")} km · ${best("Course", (l) => l.min / l.km, "min")} min/km</p><small>Meilleures moyennes de séances enregistrées, pas des records homologués.</small></section><section><h3>Mesures corporelles</h3><form onsubmit="measureSave(event)"><input name="date" type="date" max="${today}" value="${today}" required>${Object.entries(
      metricLabels,
    )
      .filter(([k]) => ["waist", "chest", "hips", "arm", "thigh"].includes(k))
      .map(
        ([k, v]) =>
          `<label>${v}<input name="${k}" type="number" min="10" max="250" step=".1"></label>`,
      )
      .join("")}<button>Enregistrer</button></form>${state.measure
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(
        (m) =>
          `<p>${esc(m.date)} · ${Object.keys(m)
            .filter((k) => metricLabels[k])
            .map((k) => metricLabels[k] + ": " + fmt(m[k]))
            .join(
              " · ",
            )} <button onclick="state.measure=state.measure.filter(x=>x.date!=='${m.date}');update()">Supprimer</button></p>`,
      )
      .join(
        "",
      )}</section><section><h3>Photos avant / après</h3><small>Photos compressées, stockées localement et incluses dans les exports JSON. Ne partage pas tes sauvegardes sans précaution.</small><form onsubmit="photoSave(event)"><input name="date" type="date" max="${today}" value="${today}" required><input name="photo" type="file" accept="image/*" required><button>Ajouter une photo</button></form><div class="grid">${(photos.length > 1 ? [photos[0], photos.at(-1)] : photos).map((p, i) => `<div><img alt="Photo de progression" style="width:100%;border-radius:12px" src="${p.url.startsWith("data:image/jpeg;base64,") ? p.url : ""}"><p>${i ? "Après" : "Avant"} · ${esc(p.date)}</p></div>`).join("")}</div>${photos.map((p) => `<p>${esc(p.date)} <button onclick="if(confirm('Supprimer la photo ?'))state.photos=state.photos.filter(x=>x.id!==${p.id});update()">Supprimer</button></p>`).join("")}</section>`
  );
}

function projectionData(type, distance, weeks, mode, entries, date) {
  const recent = entries
    .filter(
      ([d, l]) =>
        d >= shift(date, -89) &&
        d <= date &&
        l.type === type &&
        Number.isFinite(l.km) &&
        Number.isFinite(l.min) &&
        l.km > 0 &&
        l.min > 0,
    )
    .sort((a, b) => a[0].localeCompare(b[0]));
  const baseline = type === "Vélo" ? 2.4 : 6;
  const comparable = recent.filter(
    ([d, l]) => l.km >= distance * 0.5 && l.km <= distance * 2,
  );
  const sample = comparable.length >= 2 ? comparable : recent;
  const median = (a) => {
    let b = a.slice().sort((x, y) => x - y);
    return b.length % 2
      ? b[(b.length - 1) / 2]
      : (b[b.length / 2 - 1] + b[b.length / 2]) / 2;
  };
  const pace = sample.length
    ? median(sample.map(([d, l]) => l.min / l.km))
    : baseline;
  const longest = sample.length
    ? Math.max(...sample.map(([d, l]) => l.km))
    : type === "Vélo"
      ? 30
      : 6;
  const penalty = Math.pow(
    Math.max(1, distance / longest),
    type === "Course" ? 0.08 : 0.04,
  );
  const rate = [0, 0.0015, 0.003][mode];
  const current = distance * pace * penalty,
    future = current / Math.pow(1 + rate, weeks);
  const spread =
    sample.length >= 6 && distance <= longest
      ? 0.12
      : sample.length >= 2 && distance <= longest * 2
        ? 0.22
        : 0.35;
  return {
    current,
    future,
    low: future * (1 - spread),
    high: future * (1 + spread),
    n: sample.length,
    longest,
    source: sample.length ? "Séances réelles (90 j)" : "Référence initiale",
    confidence:
      sample.length >= 6 && distance <= longest
        ? "Données modérées"
        : sample.length >= 2 && distance <= longest * 2
          ? "Données limitées"
          : "Très incertain",
  };
}
function durationLabel(m) {
  let sec = Math.round(m * 60);
  return (
    Math.floor(sec / 3600) +
    " h " +
    String(Math.floor(sec / 60) % 60).padStart(2, "0") +
    " min " +
    String(sec % 60).padStart(2, "0") +
    " s"
  );
}
function advancedProjection() {
  let entries = allLogs();
  return `<section><h3>Projections sportives personnalisées</h3><label>Horizon : ${forecast} semaines <input type=range min=1 max=52 value=${forecast} onchange="forecast=+this.value;render()"></label><select onchange="scenario=+this.value;render()">${["Prudent : maintien", "Modéré : +0,15 %/semaine", "Optimiste : +0,30 %/semaine"].map((x, i) => `<option value=${i} ${scenario === i ? "selected" : ""}>${x}</option>`).join("")}</select>${[
    ["Course", [5, 6, 10, 21.1, 42.2]],
    ["Vélo", [20, 30, 50, 100]],
  ]
    .map(
      ([type, distances]) =>
        `<h4>${type}</h4>${distances
          .map((k) => {
            let r = projectionData(type, k, forecast, scenario, entries, today);
            return `<div style="padding:12px 0;border-bottom:1px solid #444"><b>${k} km · ${durationLabel(r.future)}</b><p>Référence estimée : ${durationLabel(r.current)}</p><small>${r.source} · ${r.n} séance(s) · ${r.confidence}<br>Fourchette illustrative : ${durationLabel(r.low)} – ${durationLabel(r.high)}</small></div>`;
          })
          .join("")}`,
    )
    .join(
      "",
    )}<small>Médiane des allures enregistrées, correction indicative pour les distances plus longues et scénario choisi. Les fourchettes ne sont pas des intervalles statistiques. Terrain, météo, fatigue et préparation ne sont pas modélisés. Aucun résultat garanti.</small></section>`;
}
function integrationPanel() {
  return `<section><h3>Connexions externes</h3>${connectionControls()}<p><b>Strava · ${services.strava ? "accès à autoriser" : "non configuré"}</b></p><p>Importe tes fichiers GPX/TCX depuis le planning en attendant une connexion OAuth sécurisée.</p><p><b>Analyse photo IA · ${services.meal ? "sur demande" : "non configurée"}</b></p><p>Utilise la saisie manuelle ou Open Food Facts. Aucune photo envoyée automatiquement.</p><p><b>Prix E.Leclerc — manuels</b></p><p>Les prix sont des estimations modifiables, pas des tarifs en direct.</p><small>Les secrets et jetons d’accès ne doivent jamais être intégrés au HTML public.</small></section>`;
}

let offlineReady = false;
function installationPanel() {
  return `<section><h3>Installation et connexion</h3><p>${navigator.onLine ? "En ligne" : "Hors connexion"} · ${offlineReady ? "Cache hors ligne prêt" : "Cache hors ligne non confirmé"}</p><p>Sur iPhone : ouvrir dans Safari, toucher Partager puis Sur l’écran d’accueil.</p><small>Les données restent sur cet appareil. Exporte régulièrement une sauvegarde. Les services externes nécessitent Internet.</small></section>`;
}
boot();
if ("serviceWorker" in navigator && window.isSecureContext) {
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      offlineReady = true;
      if ($("offline")) $("offline").innerHTML = installationPanel();
    })
    .catch(() => {});
}
for (const event of ["online", "offline"])
  window.addEventListener(event, () => {
    if ($("offline")) $("offline").innerHTML = installationPanel();
  });
