function workout(d) {
  const day = (parse(d).getDay() + 6) % 7;
  const n = Math.max(
    0,
    Math.round((parse(monday(d)) - parse("2027-01-04")) / 604800000),
  );
  const cycle = n % 52,
    block = Math.floor(cycle / 13),
    easy = cycle % 4 === 3 || cycle >= 50;
  const phase = easy
    ? "Allègement"
    : ["Fondations", "Construction", "Endurance", "Consolidation"][block];
  const load = easy ? 0 : Math.min(10, 1 + Math.floor(cycle / 4) + (cycle % 4));
  const rounds = easy ? 2 : 3 + Number(block > 1);
  const sets = easy ? 0 : 3 + block;
  const sessions = [
    [
      "Repos",
      0,
      "Récupération. Quelques minutes de mobilité douce si tu le souhaites.",
    ],
    [
      "Course",
      40 + load,
      "10 min de marche rapide puis footing à allure conversationnelle. Termine par 5 min de marche. Effort 3/10.",
    ],
    [
      "Vélo",
      65 + 2 * load,
      "10 min en souplesse, puis " +
        (easy
          ? "endurance facile"
          : "4 × 3 min à 85–95 tr/min avec 3 min souples entre les blocs, complète en endurance") +
        ". Termine par 5 min faciles. Effort 3–4/10.",
    ],
    [
      "Renforcement",
      35 + load,
      "5 min de mobilisation. " +
        rounds +
        " tours de " +
        (n % 2
          ? "10 fentes arrière par côté, 8 pompes sur genoux, 12 ponts fessiers, 20 s de gainage latéral par côté"
          : "12 squats, 8 pompes adaptées, 10 extensions bras-jambe opposés par côté à quatre pattes, 30 s de planche") +
        ". Repos 60 à 90 s entre exercices. Termine en mobilité. Effort 5/10, garde 2 répétitions en réserve.",
    ],
    [
      "Course",
      40 + load,
      "12 min faciles. " +
        (sets
          ? sets + " × 2 min à effort soutenu (6/10) suivies de 2 min lentes. "
          : "Footing léger (3/10). ") +
        "Complète à allure facile puis marche 5 min.",
    ],
    [
      "Repos",
      0,
      "Récupération. Marche légère facultative, sans objectif de vitesse.",
    ],
    [
      "Vélo",
      120 + 5 * load,
      "15 min faciles, puis route à allure conversationnelle (3–4/10). Prévois eau, ravitaillement et pauses. Retour au calme 10 min.",
    ],
  ];
  const [type, min, desc] = sessions[day];
  return { type, min, desc, phase };
}
function readTrack(xml) {
  if (/<!DOCTYPE/i.test(xml)) throw Error();
  const x = new DOMParser().parseFromString(xml, "application/xml");
  const all = (p, name) => Array.from(p.getElementsByTagNameNS("*", name));
  const val = (p, name) => all(p, name)[0]?.textContent.trim();
  const num = (s) => (s?.trim() ? Number(s) : NaN);
  if (all(x, "parsererror").length) throw Error();
  const tcx = all(x, "Trackpoint").length > 0;
  let segments = all(x, tcx ? "Track" : "trkseg");
  if (!segments.length) segments = [x];
  let dist = 0,
    elapsed = 0,
    alts = [],
    hearts = [],
    pairs = 0;
  for (const seg of segments) {
    let prev = null,
      first,
      last,
      lastMeter = null,
      meterDistance = 0,
      gps = 0;
    for (const p of all(seg, tcx ? "Trackpoint" : "trkpt")) {
      const lat = num(p.getAttribute("lat") ?? val(p, "LatitudeDegrees"));
      const lon = num(p.getAttribute("lon") ?? val(p, "LongitudeDegrees"));
      const t = Date.parse(val(p, "time") ?? val(p, "Time"));
      const meters = num(val(p, "DistanceMeters"));
      if (meters >= 0 && Number.isFinite(meters)) {
        if (lastMeter !== null && meters >= lastMeter)
          meterDistance += meters - lastMeter;
        lastMeter = meters;
      }
      const hrNode = all(p, "HeartRateBpm")[0];
      const hr = num(hrNode ? val(hrNode, "Value") : val(p, "hr"));
      if (hr > 0 && hr <= 240) hearts.push(hr);
      const z = num(val(p, "ele") ?? val(p, "AltitudeMeters"));
      if (Number.isFinite(z) && Number.isFinite(alts.at(-1))) pairs++;
      alts.push(z);
      if (Number.isFinite(t)) {
        first ??= t;
        if (t < last) throw Error();
        last = t;
      }
      if (
        Math.abs(lat) > 90 ||
        Math.abs(lon) > 180 ||
        !Number.isFinite(lat + lon)
      ) {
        prev = null;
        continue;
      }
      if (prev) {
        const rad = Math.PI / 180;
        const a =
          Math.sin(((lat - prev[0]) * rad) / 2) ** 2 +
          Math.cos(lat * rad) *
            Math.cos(prev[0] * rad) *
            Math.sin(((lon - prev[1]) * rad) / 2) ** 2;
        gps += 12742 * Math.asin(Math.sqrt(Math.min(1, a)));
      }
      prev = [lat, lon];
    }
    dist += meterDistance / 1000 || gps;
    if (last > first) elapsed += last - first;
    alts.push(NaN);
  }
  const laps = all(x, "Lap");
  const sum = (key) =>
    laps.reduce(
      (s, p) =>
        s +
        (num(
          Array.from(p.children).find((c) => c.localName === key)?.textContent,
        ) || 0),
      0,
    );
  if (laps.length) {
    dist = sum("DistanceMeters") / 1000 || dist;
    elapsed = sum("TotalTimeSeconds") * 1000 || elapsed;
  }
  if (!(dist > 0 || elapsed > 0) || !Number.isFinite(dist + elapsed))
    throw Error();
  return {
    km: dist ? dist.toFixed(2) : "",
    min: elapsed ? (elapsed / 60000).toFixed(2) : "",
    elev: pairs ? ascent(alts) : null,
    hr: hearts.length
      ? Math.round(hearts.reduce((a, b) => a + b) / hearts.length)
      : "",
    type: { Biking: "Vélo", Running: "Course" }[
      all(x, "Activity")[0]?.getAttribute("Sport")
    ],
  };
}
async function importTrack(el) {
  const file = el.files[0],
    form = $("result");
  if (!file) return;
  try {
    if (file.size > 20 * 1024 * 1024) throw Error();
    const data = readTrack(await file.text());
    if (!form.isConnected) return;
    for (const k of ["km", "min", "hr", "elev"])
      form.elements[k].value = data[k] ?? "";
    if (data.type) form.elements.type.value = data.type;
    alert(
      "Trace chargée pour le " +
        dateLabel(selected) +
        ". " +
        (data.elev === null
          ? "Altitude absente ou insuffisante."
          : "D+ estimé à " + data.elev + " m.") +
        " Complète les champs manquants et vérifie avant de sauvegarder.",
    );
  } catch {
    alert("Trace illisible ou trop volumineuse (20 Mo maximum).");
  } finally {
    el.value = "";
  }
}
function pace(min, km) {
  const seconds = Math.round((60 * min) / km);
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(seconds % 60).padStart(2, "0") +
    " /km"
  );
}
function review() {
  const valid = (d) => d >= shift(today, 1 - period) && d <= today;
  const logs = allLogs().sort(([a], [b]) => b.localeCompare(a));
  const total = (a, fn) => a.reduce((s, x) => s + fn(x), 0);
  const real = Object.values(state.food).filter((x) => valid(x.date));
  const water = Object.entries(state.water).filter(([d]) => valid(d));
  let planMin = 0;
  for (let i = 0; i < period; i++) planMin += workout(shift(today, -i)).min;
  const days = new Set(real.map((x) => x.date)).size;
  const weeks = Object.keys(state.menus).filter(
    (w) => (w <= today && valid(shift(w, 6))) || valid(w),
  );
  let cost = 0,
    nb = 0;
  for (const w of weeks)
    for (let i = 0; i < 7; i++) {
      const d = shift(w, i);
      if (valid(d)) {
        nb++;
        cost += total(meals(d), mealCost) * state.portions;
      }
    }
  return `<section><h3>Bilan · ${period} jours</h3>
 <p>Sport · ${fmt(
   total(
     logs.filter(([d]) => valid(d)),
     (x) => x[1].min,
   ) / 60,
 )} h sur ${fmt(planMin / 60)} h prévues</p>
 <p>Nutrition · ${days ? fmt(total(real, (x) => x.kcal) / days) + " / " + state.kcalGoal + " kcal par jour renseigné (" + days + " j)" : "Aucune saisie"}</p>
 <p>Eau · ${water.length ? fmt(total(water, (x) => x[1]) / 1000 / water.length) + " / " + fmt(state.waterGoal / 1000) + " L par jour renseigné (" + water.length + " j)" : "Aucune saisie"}</p>
 <p>Repas prévus · ${fmt(cost)} € sur ${nb} jours de menus connus aux prix et portions actuels</p></section>
 <section><details><summary>Historique complet · ${logs.length} séances</summary>${logs.map(([d, l, id]) => `<div class=item><button onclick="pick('${d}');logId='${id}';go('plan')">${d} · ${l.type} →</button><p>${fmt(l.km)} km · ${fmt(l.min)} min ${l.km ? "· " + fmt((60 * l.km) / l.min) + " km/h · " + pace(l.min, l.km) : ""} · D+ ${l.elev ?? "—"} m · ${l.hr || "—"} bpm</p>${esc(l.notes)}</div>`).join("")}</details></section>`;
}
function allLogs() {
  return Object.entries(state.logs).map(([id, l]) => [id.slice(0, 10), l, id]);
}
function newSession() {
  logId = selected + "#" + Date.now();
  render();
}
function removeSession() {
  if (!confirm("Supprimer ce résultat ? Les trophées restent acquis.")) return;
  delete state.logs[logId];
  logId = undefined;
  if (!allLogs().some(([d]) => d === selected)) state.done[selected] = false;
  update();
}
