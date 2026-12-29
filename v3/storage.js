// Validation partagée entre l’import et la lecture initiale.
function migrate(input) {
  const check = (ok) => {
    if (!ok) throw Error("Format SPORTLY incompatible");
  };
  const dict = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
  const str = (x) => typeof x === "string";
  const num = (x, lo = 0, hi = 1e9) => Number.isFinite(x) && x >= lo && x <= hi;
  const bool = (x) => typeof x === "boolean";
  const date = (x) =>
    str(x) && /^\d{4}-\d\d-\d\d$/.test(x) && iso(parse(x)) === x;
  const map = (m, fn) =>
    dict(m) && Object.entries(m).every(([k, v]) => fn(v, k));
  const product = (k) => Object.hasOwn(ingredients, k);
  const recipe = (id) => Number.isInteger(id) && !!recipes[id];
  function walk(x) {
    if (x && typeof x === "object")
      for (const [k, v] of Object.entries(x)) {
        check(!["__proto__", "prototype", "constructor"].includes(k));
        walk(v);
      }
  }
  walk(input);
  check(
    dict(input) &&
      [undefined, 3].includes(input.schema) &&
      dict(input.settings) &&
      dict(input.logs) &&
      dict(input.menus) &&
      Array.isArray(input.weight),
  );
  const s = {
    ...structuredClone(defaults),
    ...input,
    settings: { ...defaults.settings, ...input.settings },
  };
  check(
    dict(s.profile) &&
      num(s.profile.age ?? 0, 0, 120) &&
      num(s.profile.height ?? 0, 0, 260) &&
      str(s.profile.bike ?? ""),
  );
  // Les deux repas légers étaient fixes en Bêta. Conserver les semaines déjà consultées.
  if (input.schema === undefined) {
    for (const w of Object.keys(s.menus)) {
      if (!date(w)) throw Error();
      for (let i = 0; i < 7; i++) s.light[shift(w, i)] ??= [28, 29];
    }
  }
  const cfg = s.settings;
  check(
    bool(cfg.intro) &&
      bool(cfg.sound) &&
      num(cfg.volume, 0, 1) &&
      num(cfg.scene, 350, 700) &&
      num(cfg.welcome, 2, 8),
  );
  check(
    num(s.waterGoal, 250, 10000) &&
      num(s.kcalGoal, 1500, 4000) &&
      [1, 2, 4].includes(s.portions),
  );
  check(map(s.water, (x, d) => date(d) && num(x)));
  for (const name of ["done", "waterCelebrated"])
    check(map(s[name], (x, d) => date(d) && bool(x)));
  check(
    map(
      s.logs,
      (l, d) =>
        date(d.slice(0, 10)) &&
        /^(?:#\d+)?$/.test(d.slice(10)) &&
        dict(l) &&
        ["Vélo", "Course", "Renforcement", "Autre", "Repos"].includes(l.type) &&
        num(l.min, 0.001) &&
        num(l.km) &&
        num(l.hr ?? 0) &&
        num(l.elev ?? 0) &&
        str(l.notes ?? ""),
    ),
  );
  check(
    map(
      s.food,
      (x, k) =>
        /^(\d+|\d{4}-\d\d-\d\d-[0-3])$/.test(k) &&
        date(x.date) &&
        str(x.name) &&
        num(x.kcal) &&
        num(x.protein) &&
        num(x.grams ?? 0),
    ),
  );
  check(
    map(
      s.menus,
      (a, w) =>
        date(w) &&
        Array.isArray(a) &&
        a.length === 14 &&
        a.every((id) => recipe(id) && recipes[id].kind === "main"),
    ),
  );
  check(
    map(
      s.locks,
      (v, d) =>
        date(d) &&
        map(v, (x, k) => /^([0-9]|1[0-3]|[ab][0-6])$/.test(k) && bool(x)),
    ),
  );
  check(
    map(
      s.light,
      (v, d) =>
        date(d) &&
        Array.isArray(v) &&
        v.length === 2 &&
        v.every(
          (id, i) => recipe(id) && recipes[id].kind === ["morning", "snack"][i],
        ),
    ),
  );
  check(
    map(s.checks, (v, d) => date(d) && map(v, (x, k) => product(k) && num(x))),
  );
  check(
    map(
      s.prices,
      (x, k) =>
        product(k) && num(x.value) && date(x.date) && num(x.pack ?? 1, 1),
    ),
  );
  check(
    map(
      s.extras,
      (a, w) =>
        date(w) &&
        Array.isArray(a) &&
        a.every((x) => str(x.name) && bool(x.done) && num(x.cost ?? 0)),
    ),
  );
  check(
    map(
      s.adjustments,
      (v, w) => date(w) && map(v, (x, k) => product(k) && num(x)),
    ),
  );
  check(map(s.pantry, (x, k) => product(k) && bool(x)));
  check(Array.isArray(s.favorites) && s.favorites.every(recipe));
  check(s.weight.every((x) => date(x.date) && num(x.value, 1)));
  check(
    Array.isArray(s.measure) &&
      s.measure.every(
        (x) =>
          date(x.date) &&
          map(
            x,
            (v, k) =>
              k === "date" ||
              (["waist", "chest", "hips", "arm", "thigh"].includes(k) &&
                num(v)),
          ),
      ),
  );
  check(
    Array.isArray(s.photos) &&
      s.photos.every(
        (x) =>
          date(x.date) &&
          Number.isSafeInteger(x.id) &&
          str(x.url) &&
          /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.url),
      ),
  );
  check(map(s.awards, date));
  check(
    Array.isArray(s.quoteQueue) &&
      s.quoteQueue.every(str) &&
      str(s.lastQuote ?? ""),
  );
  return s;
}

let db,
  revision = 0,
  blocked = false;
function warnStorage(message) {
  blocked = true;
  $("warning").hidden = false;
  $("warning").textContent =
    message +
    " Les modifications ne seront pas enregistrées. Exporte tes données avant de quitter.";
}
function openStorage() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("sportly-v3", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("snapshot");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      const read = db
        .transaction("snapshot")
        .objectStore("snapshot")
        .get("current");
      read.onerror = () => reject(read.error);
      read.onsuccess = () => resolve(read.result);
    };
  });
}
// Chaque transaction lit la révision avant de remplacer la copie locale.
function save(value = state) {
  if (blocked || !db) return Promise.resolve(false);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction("snapshot", "readwrite"),
        store = tx.objectStore("snapshot");
      const read = store.get("revision");
      let stale = false;
      read.onsuccess = () => {
        if ((read.result ?? 0) !== revision) {
          stale = true;
          tx.abort();
          return;
        }
        try {
          store.put({ revision: revision + 1, value }, "current");
          store.put(revision + 1, "revision");
        } catch {
          tx.abort();
        }
      };
      tx.oncomplete = () => {
        revision++;
        resolve(true);
      };
      tx.onabort = () => {
        warnStorage(
          stale
            ? "Une autre fenêtre a modifié les données. Recharge cette page."
            : "Écriture locale impossible.",
        );
        resolve(false);
      };
    } catch {
      warnStorage("Stockage indisponible.");
      resolve(false);
    }
  });
}
async function restore(el) {
  const file = el.files[0];
  el.value = "";
  if (!file) return;
  try {
    const candidate = migrate(JSON.parse(await file.text()));
    if (
      !confirm(
        "Remplacer les données V3 actuelles, photos incluses ? Exporte d’abord ta version actuelle.",
      )
    )
      return;
    document.body.inert = true;
    if (await save(candidate)) {
      state = candidate;
      go("home");
      alert("Sauvegarde restaurée.");
    }
  } catch {
    alert("Sauvegarde V3 invalide. Données inchangées.");
  } finally {
    document.body.inert = false;
  }
}
async function boot() {
  try {
    const row = await openStorage();
    revision = row?.revision ?? 0;
    const old = row
      ? row.value
      : JSON.parse(localStorage.getItem("sportly-v3-beta01") || "null");
    if (old) state = migrate(old);
    if (!row) await save();
  } catch {
    warnStorage("Lecture impossible. La copie existante reste intacte.");
  }
  render();
  if (
    state.settings.intro &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    intro();
}
async function persist() {
  try {
    if (await navigator.storage.persist())
      return alert(
        "Stockage persistant accordé. Continue à exporter régulièrement.",
      );
  } catch {}
  alert("Persistance non accordée. Exporte régulièrement tes données.");
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && iso(new Date()) !== today) {
    today = iso(new Date());
    if (tab === "home") go("home");
  }
});
function saveProfile(e) {
  e.preventDefault();
  const form = new FormData(e.target);
  state.profile = {
    age: +form.get("age"),
    height: +form.get("height"),
    bike: form.get("bike"),
  };
  update();
}
async function importProfile(el) {
  try {
    const { age, height, bike } = JSON.parse(await el.files[0].text());
    if (!age || !height || !bike) throw Error();
    const { profile } = migrate({ ...state, profile: { age, height, bike } });
    if (
      confirm("Importer ces informations de profil sans toucher au journal ?")
    ) {
      state.profile = profile;
      update();
    }
  } catch {
    alert("Fichier de profil invalide.");
  }
}
