function packSize(k) {
  return (
    state.prices[k]?.pack ??
    {
      paprika: 40,
      curry: 40,
      herbes: 25,
      cumin: 40,
      cannelle: 40,
      oeuf: 360,
      huile: 900,
      lait: 1000,
      skyr: 450,
      fb: 1000,
      ail: 60,
      gingembre: 100,
      pesto: 190,
      feta: 200,
      tortilla: 320,
      coco: 400,
      soja: 150,
      fruit: 450,
      tomate: 400,
      pois: 265,
      haricot: 250,
      thon: 140,
      mais: 285,
      parmesan: 100,
      poulet: 400,
      dinde: 400,
      boeuf: 250,
      saumon: 250,
      cabillaud: 400,
      tofu: 200,
      noix: 125,
      amande: 150,
      avoine: 500,
    }[k] ??
    (ingredients[k][1] === "Frais" ? 1 : 500)
  );
}
function setPrice(k) {
  const read = (label, base) => prompt(label, base)?.trim().replace(",", ".");
  const pack = read("Poids du paquet en grammes (1 pour du vrac)", packSize(k));
  if (!pack) return;
  const p = read(
    +pack === 1 ? "Prix au kilo (€)" : "Prix du paquet (€)",
    +(price(k) * (+pack === 1 ? 1 : +pack / 1000)).toFixed(3),
  );
  if (!p) return;
  const date = prompt("Date du relevé (AAAA-MM-JJ)", today);
  if (!date) return;
  if (
    !Number.isInteger(+pack) ||
    +pack < 1 ||
    +pack > 1e6 ||
    !Number.isFinite(+p) ||
    +p < 0 ||
    +p > 1e5 ||
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    iso(parse(date)) !== date ||
    date > today
  )
    return alert("Vérifie le prix, le poids et la date.");
  state.prices[k] = {
    value: +pack === 1 ? +p : (+p * 1000) / +pack,
    pack: +pack,
    date,
  };
  update();
}
function budget(a) {
  const basket = shoppingAmounts(a);
  let consumed = 0,
    bought = 0;
  for (const [k, g] of Object.entries(a)) {
    consumed += (g * price(k)) / 1000;
    if (!state.pantry[k])
      bought +=
        (Math.ceil(basket[k] / packSize(k)) * packSize(k) * price(k)) / 1000;
  }
  const extra = (state.extras[week] || []).reduce(
    (s, x) => s + (x.cost || 0),
    0,
  );
  return { consumed, bought: bought + extra, extra };
}
function budgetTable(a) {
  const { consumed, bought, extra } = budget(a);
  return `<h2>${fmt(bought)} € <small>à acheter</small></h2>
 <table><thead><tr><th>Période</th><th>Utilisé</th><th>Panier</th></tr></thead><tbody>
 ${[
   ["Jour", 1],
   ["Semaine", 7],
   ["Mois", 365 / 12],
   ["An", 365],
 ]
   .map(
     ([label, n]) =>
       `<tr><td>${label}</td><td>${fmt((consumed * n) / 7)} €</td><td>${fmt((bought * n) / 7)} €</td></tr>`,
   )
   .join("")}</tbody></table>
 <small>Moyennes sur cette semaine répétée. Panier arrondi au paquet, hors placard, extras inclus (${fmt(extra)} €). Utilisé = coût des ingrédients prévus, stock compris. Estimations de prix et de formats modifiables. Référence souhaitée E.Leclerc Varennes-sur-Seine (77130), sans relevé automatique.</small>`;
}
function editExtra(i) {
  const item = state.extras[week][i];
  const name = prompt("Produit et quantité", item.name)?.trim();
  if (!name) return;
  const cost = prompt("Prix total (€)", item.cost || 0)?.replace(",", ".");
  if (cost == null || !Number.isFinite(+cost) || +cost < 0 || +cost > 1e6)
    return;
  Object.assign(item, { name, cost: +cost, done: false });
  update();
}
// Les ajustements hebdomadaires ne modifient jamais les recettes.
function shoppingAmounts(a) {
  return Object.fromEntries(
    Object.entries(a).map(([k, g]) => [k, state.adjustments[week]?.[k] ?? g]),
  );
}
function adjustQuantity(k, g) {
  const s = prompt(
    ingredients[k][0] +
      " · grammes à acheter sur la semaine. 0 pour retirer, vide pour recalculer.",
    shoppingAmounts({ [k]: g })[k],
  );
  if (s === null) return;
  const value = Number(s);
  if (!Number.isInteger(value) || value < 0 || value > 1e6)
    return alert("Quantité invalide.");
  state.adjustments[week] ??= {};
  if (!s.trim() || value === g) delete state.adjustments[week][k];
  else state.adjustments[week][k] = value;
  update();
}
function adjustedList(a) {
  const entries = Object.entries(state.adjustments[week] || {}).filter(
    ([k]) => a[k],
  );
  if (!entries.length) return "";
  return (
    "<section><h3>Quantités modifiées</h3>" +
    entries
      .map(
        ([k, g]) =>
          `<p>${ingredients[k][0]} · ${g} g au lieu de ${a[k]} g <button onclick="delete state.adjustments[week]['${k}'];update()">Rétablir</button></p>`,
      )
      .join("") +
    "<small>Les ajustements sont réinitialisés lors d’un changement de menu ou de portions.</small></section>"
  );
}
