// Activer seulement après installation d’un serveur authentifié sur la même origine.
const services = { strava: false, meal: false };
function connectionControls() {
  if (!services.strava) return "";
  return '<p><a href="./api/strava/start">Autoriser Strava</a></p><button onclick="pullActivities(this)">Choisir une activité Strava</button><div id=activities></div>';
}
async function requestApi(route, body) {
  if (location.protocol !== "https:" || !navigator.onLine) throw Error();
  const res = await fetch("./api/" + route, {
    method: body ? "POST" : "GET",
    body,
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
    headers: { Accept: "application/json", "X-Sportly-Request": "1" },
  });
  if (!res.ok || !res.headers.get("Content-Type")?.includes("application/json"))
    throw Error();
  return res.json();
}
async function pullActivities(button) {
  if (!services.strava) return;
  button.disabled = true;
  const box = $("activities");
  box.replaceChildren();
  try {
    const { activities } = await requestApi("strava/activities");
    if (!Array.isArray(activities)) throw Error();
    for (const a of activities.slice(0, 30)) {
      const { date, type, km, min, elev = null, hr = 0 } = a;
      const item = { type, km, min, elev, hr, notes: "Strava" };
      if (!/^\d{4}-\d\d-\d\d$/.test(date) || date > today) continue;
      migrate({ ...defaults, logs: { [date]: item } });
      const select = document.createElement("button");
      select.textContent = date + " · " + type + " · " + fmt(km) + " km";
      select.onclick = () => {
        pick(date);
        go("plan");
        if (state.logs[logId]) newSession();
        for (const [k, v] of Object.entries(item))
          $("result").elements[k].value = v ?? "";
        $("result").scrollIntoView();
      };
      box.append(select);
    }
    if (!box.children.length) box.textContent = "Aucune activité importable.";
  } catch {
    box.textContent = "Accès indisponible. Vérifie ton autorisation Strava.";
  } finally {
    button.disabled = false;
  }
}
function analysisControl() {
  if (!services.meal)
    return "<p class=muted>Analyse photo IA non configurée. Saisie et correction manuelles disponibles.</p>";
  return '<label>Photo du repas<input type=file accept="image/*" onchange="analyseMeal(this)"></label><div id=estimate></div>';
}
async function analyseMeal(el) {
  const file = el.files[0],
    date = selected,
    box = $("estimate");
  if (!services.meal || !file) return;
  el.value = "";
  if (
    !confirm(
      "Envoyer uniquement cette photo de repas au service d’analyse configuré ?",
    )
  )
    return;
  box.textContent = "Analyse…";
  el.disabled = true;
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
      .getContext("2d")
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const jpeg = await new Promise((ok) =>
      canvas.toBlob(ok, "image/jpeg", 0.8),
    );
    if (!jpeg) throw Error();
    const { name, grams, kcal100, protein100 } = await requestApi(
      "meal/estimate",
      jpeg,
    );
    if (
      typeof name !== "string" ||
      ![grams, kcal100, protein100].every(
        (v) => Number.isFinite(v) && v >= 0,
      ) ||
      grams > 10000 ||
      !grams ||
      protein100 > 100 ||
      kcal100 > 1000
    )
      throw Error();
    box.innerHTML = `<p>Estimation incertaine · vérifie la portion et les valeurs.</p><form><label>Plat <input name=dish required value="${esc(name)}"></label><label>Grammes <input type=number min=1 max=10000 name=g required value="${Math.round(grams)}"></label><label>kcal / 100 g <input type=number name=k min=0 max=1000 step=any required value="${kcal100}"></label><label>Protéines / 100 g <input type=number name=p min=0 max=100 step=any required value="${protein100}"></label><button>Valider dans le journal</button></form>`;
    box.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target),
        grams = +f.get("g");
      state.food[Date.now()] = {
        date,
        name: f.get("dish"),
        grams,
        kcal: Math.round((grams * f.get("k")) / 100),
        protein: Math.round((grams * f.get("p")) / 100),
      };
      update();
    };
  } catch {
    box.textContent = "Estimation indisponible. Saisis le repas manuellement.";
  } finally {
    el.disabled = false;
  }
}
