const paths = {
  home: "M3 10 12 3 21 10V21H15V14H9V21H3Z",
  plan: "M3 5H21V21H3Z M7 3V7 M17 3V7 M3 10H21 M8 15H11",
  food: "M4 3V9Q7 14 10 9V3 M7 3V21 M19 21V3Q13 7 15 14H19",
  shop: "M2 4H5L8 16H19L22 7H6 M10 20H9 M18 20H17",
  stats: "M4 20V14 M10 20V10 M16 20V6 M22 20V2",
  water: "M12 2C10 6 4 12 4 15A8 8 0 0 0 20 15C20 12 14 6 12 2Z",
  scale: "M3 4H21V21H3Z M7 9Q12 5 17 9 M12 12 15 8",
  gear: "M9 4L10 2H14L15 4L18 5L20 5L22 9L20 11V13L22 15L20 19L17 19L15 20L14 22H10L9 20L6 19H4L2 15L4 13V11L2 9L4 5H6Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12",
};
function icon(name) {
  return (
    '<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
function bar(n) {
  return (
    '<div class=bar><i style="width:' +
    Math.min(100, Math.max(0, n * 100)) +
    '%"></i></div>'
  );
}
function home() {
  const a = workout(today),
    w = currentWeight(),
    waterMl = state.water[today] || 0;
  const logs = allLogs()
    .filter(([d]) => d >= shift(today, -6) && d <= today)
    .map((x) => x[1]);
  const sum = (field, type) =>
    logs.reduce((n, x) => n + (!type || x.type === type ? x[field] : 0), 0);
  const r = meals(today);
  return `<small class=eyebrow>${dateLabel(today)}</small>
 <h2 class=title>Bonjour Arthur<span class=accent>.</span></h2>
 <section class=hero><small class=eyebrow><i></i>${state.done[today] ? "Séance validée" : "Séance du jour"}</small>
 <h2>${a.type}</h2><p>${a.min ? a.min + " min · " : ""}${a.phase}</p>
 <button class=primary onclick="go('plan')">Voir la séance &nbsp; →</button></section>
 <div class="grid tiles">
 <section><b>${icon("water")}Hydratation</b><h2>${fmt(waterMl / 1000)} <small>/ ${fmt(state.waterGoal / 1000)} L</small></h2>${bar(waterMl / state.waterGoal)}
 <div class=adjust><button aria-label="Retirer 250 ml" onclick="water(-250)">−</button><button onclick="water(250)">+ 250 ml</button></div></section>
 <section><b>${icon("scale")}Poids</b><h2>${fmt(w)} <small>kg</small></h2>${bar((95 - w) / 10)}<button class=quiet onclick="go('stats')">Objectif 85 kg →</button></section>
 </div>
 <section><div class=row><h3>7 derniers jours</h3><button class=quiet onclick="go('stats')">Progrès →</button></div>
 <div class="row numbers">${[
   ["Vélo", sum("km", "Vélo"), "km"],
   ["Course", sum("km", "Course"), "km"],
   ["Activité", sum("min") / 60, "h"],
 ]
   .map(
     ([label, n, u]) =>
       `<div><small>${label}</small><h3>${fmt(n)} ${u}</h3></div>`,
   )
   .join("")}</div>
 <small>Départ · 30 km à 25 km/h à vélo · 6 km en 36 min à pied</small></section>
 <section><div class=row><h3>Menu du jour</h3><button class=quiet onclick="go('food')">Recettes →</button></div>
 ${r.map((x, i) => `<div class="dish item">${mealArt(x)}<div><small>${slots[i]} · ${Math.round(macros(x)[0])} kcal</small><br>${x.name}</div></div>`).join("")}</section>`;
}
