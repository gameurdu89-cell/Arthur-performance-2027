// Poids des céréales à sec, légumineuses en conserve égouttées.
function enrich(ingredients, raw) {
  Object.assign(ingredients, {
    curry: ["Curry", "Sec", 35, 325, 14],
    paprika: ["Paprika", "Sec", 28, 280, 14],
    herbes: ["Herbes de Provence", "Sec", 40, 260, 8],
    citron: ["Jus de citron", "Frais", 6, 25, 0.4],
    coco: ["Lait de coco", "Sec", 6, 180, 2],
    feta: ["Feta", "Frais", 13, 265, 14],
    soja: ["Sauce soja", "Sec", 9, 55, 8],
    gingembre: ["Gingembre", "Frais", 9, 80, 2],
    moutarde: ["Moutarde", "Sec", 6, 150, 7],
    ail: ["Ail", "Frais", 9, 130, 6],
    miel: ["Miel", "Sec", 12, 310, 0],
    cumin: ["Cumin", "Sec", 36, 375, 18],
    olive: ["Olives dénoyautées", "Sec", 9, 145, 1],
    pesto: ["Pesto", "Sec", 13, 440, 5],
    cacahuete: ["Purée de cacahuète", "Sec", 10, 600, 26],
    tortilla: ["Galettes de blé", "Sec", 7, 310, 8],
    nouille: ["Nouilles de riz", "Sec", 6, 355, 6],
    mais: ["Maïs égoutté", "Sec", 4, 90, 3],
    fruit: ["Fruits rouges surgelés", "Surgelés", 8, 50, 1],
    poire: ["Poires", "Frais", 3, 55, 0.4],
    cacao: ["Cacao non sucré", "Sec", 20, 360, 20],
    cannelle: ["Cannelle", "Sec", 40, 250, 4],
  });
  raw[0][1] += " curry:3";
  const classic = [
    "Faire dorer l’oignon et le poulet en dés. Ajouter carottes, curry et un fond d’eau. Laisser mijoter 20 min. Servir sur le riz.",
    "Émincer les poireaux et les laisser fondre à couvert 15 min. Cuire les pommes de terre vapeur puis rôtir le saumon à 180 °C environ 15 min.",
    "Saisir les cubes de bœuf avec les oignons. Ajouter les carottes, couvrir d’eau et mijoter à feu doux 90 min. Réhydrater la semoule.",
    "Sauter les champignons puis verser les œufs battus. Cuire à couvert. Servir avec endive émincée et pain grillé.",
    "Cuire les pâtes al dente. Réduire les tomates 10 min, incorporer le thon égoutté et mélanger aux pâtes.",
    "Suer l’oignon, couvrir les lentilles de trois volumes d’eau et cuire 15 min. Ajouter les épinards et laisser frémir jusqu’à cuisson. Servir avec le riz.",
    "Rôtir la patate douce en quartiers à 200 °C 30 min. Cuire les brocolis vapeur et saisir la dinde en lamelles.",
    "Cuire le céleri et les pommes de terre en cubes à l’eau 20 min. Écraser avec le lait chaud. Poêler le poisson à couvert.",
    "Colorer les oignons et le bœuf haché. Ajouter tomates et haricots rincés, mijoter 20 min et servir avec le riz.",
    "Pétrir farine, huile et un peu d’eau. Foncer un moule et précuire 10 min à 180 °C. Garnir de poireaux fondus, œufs battus et lait. Cuire 30 min et servir avec la salade.",
    "Rôtir les frites de patate douce huilées 30 min à 210 °C. Façonner et griller le steak. Monter dans le pain grillé avec la salade.",
    "Faire suer oignon et champignons. Nacrer le riz, mouiller à l’eau chaude louche après louche 18 min. Incorporer le parmesan hors du feu.",
    "Tailler les racines en dés, huiler et enfourner 15 min à 200 °C. Ajouter les morceaux de poulet et poursuivre 25 min.",
    "Rincer et cuire le quinoa. Cuire les œufs durs 10 min, écaler et couper. Dresser avec les pois chiches rincés et la carotte râpée.",
    "Émietter la dinde et la saisir avec l’oignon. Mijoter dans la tomate 20 min et napper les pâtes cuites.",
    "Cuire le quinoa. Faire tomber les épinards puis cuire le saumon à couvert sur ce lit de légumes. Émietter et mélanger.",
    "Écraser les pois égouttés, incorporer carotte râpée, farine et œuf. Former de fines galettes. Dorer 6 min par face et vérifier la cuisson au centre.",
    "Blanchir les brocolis 4 min. Sauter le bœuf en lanières et ajouter les fleurettes. Servir sur le riz chaud.",
    "Précuire les pommes de terre en tranches et les poireaux. Alterner avec le poisson en dés dans un plat. Verser le lait, couvrir de parmesan et gratiner 25 min à 190 °C.",
    "Cuire les lentilles en les gardant entières. Ajouter les endives crues et les œufs durs en quartiers puis arroser d’huile.",
    "Dorer la volaille, ajouter carottes et un verre d’eau. Cuire à couvert 25 min. Ajouter les pois rincés en fin de cuisson et servir sur la semoule.",
    "Précuire les pommes de terre en rondelles, dorer avec l’oignon puis verser les œufs battus. Cuire à couvert sur les deux faces. Accompagner de salade.",
    "Presser et sécher le tofu. Dorer sur chaque face. Ajouter les brocolis cuits vapeur et servir sur le riz.",
    "Cuire les pâtes. Poêler les champignons à sec puis réduire avec le lait. Lier au parmesan et mélanger.",
    "Rôtir la dinde à 190 °C. Cuire pommes de terre et carottes 25 min à l’eau et écraser avec l’huile.",
    "Rincer les haricots, émietter le thon et les mélanger à la salade lavée. Ajouter l’huile et le pain en croûtons.",
    "Couvrir les légumes émincés et les lentilles d’eau. Cuire 25 min puis mixer. Servir avec le pain grillé.",
    "Râper et essorer les pommes de terre. Mélanger avec l’œuf et cuire en galettes fines 7 min par face. Poêler le saumon et dresser avec la salade.",
    "Cuire les flocons dans deux volumes d’eau 5 min. Hors du feu ajouter fromage blanc, banane et amandes.",
    "Couper la pomme, fouetter le skyr et répartir les noix concassées.",
  ];
  classic.forEach((v, i) => (raw[i][2] = v));
  for (let i = 30; i < raw.length; i++) {
    const [name] = raw[i];
    raw[i][1] +=
      " " +
      (name.includes("citron")
        ? "citron:15"
        : name.includes("paprika")
          ? "paprika:3"
          : name.includes("curry")
            ? "curry:3"
            : "herbes:2");
  }
  const styles = [
    [
      "Curry doux",
      "riz:75 coco:70 curry:4",
      "Faire chauffer le curry dans l’huile, ajouter les légumes et le lait de coco. Mijoter 15 min. Servir sur le riz.",
    ],
    [
      "Tacos au maïs",
      "tortilla:90 mais:60 paprika:3",
      "Émincer et sauter les légumes au paprika. Réchauffer les galettes, ajouter le maïs et plier en deux.",
    ],
    [
      "Gratin provençal",
      "pdt:250 tomate:100 parmesan:25 herbes:2",
      "Superposer rondelles précuites, légumes fondants et tomate aux herbes. Parsemer de parmesan. Gratiner 15 min à 200 °C.",
    ],
    [
      "Wok au gingembre",
      "nouille:80 soja:12 gingembre:6",
      "Râper le gingembre, saisir avec les légumes en julienne. Faire sauter les nouilles égouttées avec la sauce soja.",
    ],
    [
      "Bowl grec",
      "quinoa:75 feta:35 olive:20 citron:15",
      "Griller les légumes. Arroser le quinoa de citron, ajouter olives et feta émiettée.",
    ],
    [
      "Tartines gratinées",
      "pain:110 moutarde:10 parmesan:25",
      "Faire fondre les légumes hachés. Tartiner de moutarde, répartir la garniture et le parmesan puis gratiner 5 min.",
    ],
    [
      "Velouté au cumin",
      "lentille:85 cumin:3 lait:100",
      "Torréfier le cumin puis cuire les légumes avec les lentilles et 350 ml d’eau par personne 20 min. Mixer au lait, garnir au dernier moment.",
    ],
    [
      "Pâtes au pesto",
      "pates:95 pesto:20 citron:10",
      "Rôtir les légumes en dés. Détendre le pesto au citron et à l’eau de cuisson des pâtes. Mélanger hors du feu.",
    ],
    [
      "Parmentier",
      "patate:300 lait:70 parmesan:20",
      "Écraser la patate douce cuite avec le lait. Recouvrir la garniture poêlée de purée et parmesan. Gratiner 12 min à 210 °C.",
    ],
    [
      "Couscous aux amandes",
      "semoule:80 amande:20 cumin:2",
      "Mijoter les légumes au cumin. Réhydrater la semoule au jus de cuisson et parsemer d’amandes torréfiées.",
    ],
    [
      "Riz sauté",
      "riz:80 soja:12 ail:5",
      "Faire revenir l’ail avec les légumes, ajouter le riz fraîchement cuit bien égoutté et déglacer à la sauce soja.",
    ],
    [
      "Salade tiède au miel",
      "pdt:280 miel:10 moutarde:12 noix:15",
      "Mélanger miel, huile et moutarde. Enrober les pommes de terre vapeur coupées et les légumes rôtis, ajouter les noix.",
    ],
    [
      "Wrap crémeux",
      "tortilla:95 fb:75 citron:15 herbes:2",
      "Assaisonner le fromage blanc aux herbes et au citron. Garnir les galettes avec la sauce et les légumes poêlés. Rouler serré.",
    ],
    [
      "Nouilles satay",
      "nouille:75 cacahuete:22 soja:10",
      "Délayer la purée de cacahuète à l’eau chaude et à la sauce soja. Napper les nouilles et les légumes sautés.",
    ],
    [
      "Chili fumé",
      "haricot:170 mais:75 tomate:150 paprika:3",
      "Dorer les légumes au paprika. Ajouter les conserves égouttées et la tomate, laisser réduire 15 min.",
    ],
    [
      "Quinoa façon risotto",
      "quinoa:90 parmesan:25 champ:70",
      "Faire rissoler les champignons avec les légumes. Incorporer le quinoa rincé et deux volumes d’eau. Cuire 18 min et lier au parmesan.",
    ],
    [
      "Polpettes à la tomate",
      "pates:80 tomate:160 olive:20 herbes:2",
      "Hacher finement la garniture cuite. Former de petits tas sur les pâtes et napper de tomate réduite aux olives et aux herbes.",
    ],
    [
      "Bouillon japonais",
      "nouille:90 soja:12 gingembre:5 champ:60",
      "Frémir 400 ml d’eau par personne avec gingembre, soja et champignons. Pocher les légumes puis ajouter les nouilles cuites.",
    ],
    [
      "Poêlée méditerranéenne",
      "pois:190 feta:30 herbes:2",
      "Faire griller les pois chiches rincés à la poêle avec les herbes. Ajouter les légumes cuits. Émietter la feta hors du feu.",
    ],
    [
      "Galettes croustillantes",
      "farine:75 oeuf:60 lait:80",
      "Battre lait, farine et œuf. Ajouter les légumes cuits hachés. Dorer en galettes fines 5 min par face, jusqu’à cuisson complète. Garnir au service.",
    ],
    [
      "Pilaf aux épices",
      "riz:80 curry:3 amande:15",
      "Nacrer le riz avec curry et légumes émincés. Ajouter deux volumes d’eau et cuire à couvert puis parsemer d’amandes grillées.",
    ],
    [
      "Dahl au gingembre",
      "lentille:90 coco:75 gingembre:6",
      "Râper le gingembre. Mijoter lentilles et légumes avec le lait de coco et 250 ml d’eau par personne pendant 20 min.",
    ],
    [
      "Taboulé chaud",
      "semoule:85 olive:20 citron:15 herbes:2",
      "Égrainer la semoule réhydratée à la fourchette. Mélanger aux petits dés de légumes poêlés, ajouter olives, citron et herbes.",
    ],
    [
      "Barquettes de patate douce",
      "patate:300 skyr:80 moutarde:10",
      "Fendre et cuire la patate douce 40 min à 200 °C. Creuser, mélanger la chair aux légumes poêlés. Garnir et napper de skyr à la moutarde.",
    ],
  ];
  for (const [name, base, steps] of styles)
    for (const [p, g] of [
      ["poulet", 160],
      ["saumon", 140],
      ["tofu", 180],
      ["dinde", 160],
    ])
      for (const v of [
        "brocoli",
        "carotte",
        "poivron",
        "poireau",
        "courgette",
      ]) {
        raw.push([
          name +
            " · " +
            ingredients[p][0].toLowerCase() +
            " et " +
            ingredients[v][0].toLowerCase(),
          p + ":" + g + " " + v + ":160 huile:7 " + base,
          steps,
        ]);
      }
  for (const [fruit, label] of [
    ["pomme", "pomme"],
    ["banane", "banane"],
    ["poire", "poire"],
    ["fruit", "fruits rouges"],
  ]) {
    for (const [name, base, step, kind, pic] of [
      [
        "Pancakes",
        "farine:65 lait:100 oeuf:60 huile:5",
        "Battre lait, farine et œuf. Dorer en pancakes à feu doux sur les deux faces jusqu’à cuisson complète.",
        "morning",
        10,
      ],
      [
        "Muesli",
        "avoine:65 skyr:180 noix:18",
        "Torréfier les flocons et les noix à sec 3 min. Laisser tiédir et servir avec le skyr.",
        "morning",
        10,
      ],
      [
        "Tartines",
        "pain:100 cacahuete:22 miel:8",
        "Griller le pain, étaler la purée de cacahuète puis ajouter un filet de miel.",
        "morning",
        10,
      ],
      [
        "Smoothie",
        "lait:180 avoine:25 cacao:5",
        "Mixer les flocons, le lait, le cacao et le fruit jusqu’à consistance lisse.",
        "snack",
        11,
      ],
      [
        "Verrine",
        "fb:150 cannelle:2 amande:15",
        "Fouetter le fromage blanc avec la cannelle, répartir en couches avec les amandes et le fruit.",
        "snack",
        11,
      ],
      [
        "Compotée",
        "noix:18 skyr:120 miel:6",
        "Cuire les fruits 10 min avec un peu d’eau. Servir tiède avec noix, miel et skyr.",
        "snack",
        11,
      ],
    ])
      raw.push([
        name + " · " + label,
        base + " " + fruit + ":120",
        (fruit === "fruit"
          ? "Cuire les fruits surgelés selon le sachet et laisser refroidir. "
          : "Laver ou peler le fruit et le couper. ") + step,
        kind,
        pic,
      ]);
  }
}
function mealArt(r) {
  const pics = {
    poulet: 0,
    saumon: 1,
    boeuf: 2,
    oeuf: 3,
    pates: 4,
    lentille: 5,
    dinde: 6,
    cabillaud: 7,
    tofu: 8,
    pois: 9,
    avoine: 10,
    skyr: 11,
    farine: 12,
    riz: 14,
    thon: 9,
    quinoa: 9,
  };
  const n =
    r.pic ?? { 10: 13, 21: 15, 23: 14 }[r.id] ?? pics[r.items[0][0]] ?? 9;
  return (
    '<div class=plate title="Suggestion de présentation générée" style="background-position:' +
    ((n % 4) * 100) / 3 +
    "% " +
    (Math.floor(n / 4) * 100) / 3 +
    '%"></div>'
  );
}
function preparation(r) {
  const keys = r.items.map((x) => x[0]);
  const safety =
    keys.includes("poulet") || keys.includes("dinde")
      ? "Volaille à 74 °C à cœur."
      : keys.includes("saumon") || keys.includes("cabillaud")
        ? "Poisson à 63 °C à cœur."
        : keys.includes("boeuf")
          ? "Bœuf haché à 71 °C à cœur."
          : keys.includes("oeuf")
            ? "Cuire les œufs jusqu’à prise complète."
            : "";
  const steps = [];
  if (r.kind === "main" && r.id >= 30) {
    const [p, c, v] = keys;
    steps.push(
      "Laver et découper les légumes. " +
        ({
          oeuf: "Battre les œufs et les brouiller à feu doux.",
          pois: "Rincer les pois chiches et les faire dorer.",
          tofu: "Presser puis dorer le tofu en dés 8 min.",
          saumon: "Poêler le saumon à couvert, puis émietter.",
          cabillaud: "Cuire le cabillaud vapeur puis effeuiller.",
        }[p] ||
          "Émincer et saisir séparément la viande à la poêle, puis poursuivre la cuisson à cœur."),
    );
    if (!r.steps)
      steps.push(
        ["pdt", "patate"].includes(c)
          ? "Rôtir les tubercules en cubes à 200 °C pendant 30 min."
          : "Cuire les céréales selon le paquet.",
        "Faire revenir l’oignon et les " +
          ingredients[v][0].toLowerCase() +
          " dans l’huile jusqu’à tendreté. Assaisonner avec " +
          ingredients[keys.at(-1)][0].toLowerCase() +
          ".",
      );
    else
      steps.push(
        "Préparer la base selon les indications du paquet si la cuisson n’est pas précisée.",
        r.steps,
      );
    steps.push("Réunir la garniture et la base au service.");
  } else steps.push(r.steps);
  return (
    steps.map((step, i) => i + 1 + ". " + step).join("<br>") +
    "<p>" +
    safety +
    "</p>"
  );
}
function lightPair(d) {
  if (state.light[d]) return state.light[d];
  const day = Math.floor(Date.parse(d) / 86400000);
  return ["morning", "snack"].map((kind, i) => {
    const choices = recipes.filter((r) => r.kind === kind);
    return choices[(day + i + choices.length * 100000) % choices.length].id;
  });
}
function slotKey(d, slot) {
  const i = (parse(d).getDay() + 6) % 7;
  return slot % 2 ? i * 2 + (slot === 3 ? 1 : 0) : (slot === 0 ? "a" : "b") + i;
}
function lockMeal(i) {
  state.locks[week] ??= {};
  const k = slotKey(selected, i);
  state.locks[week][k] = !state.locks[week][k];
  update();
}
function adjacent(w) {
  return [
    ...(state.menus[shift(w, -7)] || []),
    ...(state.menus[shift(w, 7)] || []),
  ];
}
function replaceMeal(i, id) {
  const k = slotKey(selected, i);
  if (state.locks[week]?.[k]) return alert("Déverrouille ce repas.");
  if (i % 2) {
    if (menu(week).includes(id) || adjacent(week).includes(id))
      return alert("Ce plat figure déjà dans les menus voisins.");
    menu(week)[k] = id;
  } else {
    const pair = lightPair(selected);
    pair[i / 2] = id;
    state.light[selected] = pair;
  }
  delete state.adjustments[week];
  update();
}
function controls(i, r) {
  const lock = state.locks[week]?.[slotKey(selected, i)];
  return `<button onclick="lockMeal(${i})">${lock ? "🔒 Déverrouiller" : "Verrouiller"}</button>
 ${lock ? "" : `<div><input class=meal-search type=search placeholder="Rechercher une recette" oninput="filterMeals(this,${i},${r.id})"><select data-slot="${i}" aria-label="Remplacer le repas" onchange="if(this.value)replaceMeal(${i},+this.value)">${options(r.id)}</select></div>`}`;
}
function options(id, q = "") {
  const excluded = new Set([...menu(week), ...adjacent(week), id]);
  const fav = new Set(state.favorites);
  return (
    '<option value="">Remplacer le repas</option>' +
    recipes
      .filter(
        (r) =>
          r.kind === recipes[id].kind &&
          !excluded.has(r.id) &&
          r.name.toLowerCase().includes(q.toLowerCase()),
      )
      .sort((a, b) => fav.has(b.id) - fav.has(a.id))
      .map(
        (x) =>
          "<option value=" +
          x.id +
          ">" +
          (fav.has(x.id) ? "♥ " : "") +
          x.name +
          "</option>",
      )
      .join("")
  );
}
function filterMeals(el, i, id) {
  el.nextElementSibling.innerHTML = options(id, el.value);
}
function editFood(k) {
  const x = state.food[k];
  const name = prompt("Aliment", x.name)?.trim();
  if (!name) return;
  const g = prompt("Portion en g (facultative)", x.grams || "");
  if (g === null) return;
  const ratio = x.grams && +g ? +g / x.grams : 1;
  const kcal = prompt("Énergie totale en kcal", Math.round(x.kcal * ratio));
  if (!kcal) return;
  const protein = prompt(
    "Protéines totales en g",
    Math.round(x.protein * ratio),
  );
  if (!protein) return;
  if (
    [+g, +kcal, +protein].some((n) => !Number.isFinite(n) || n < 0 || n > 1e6)
  )
    return alert("Quantités incorrectes.");
  Object.assign(x, { name, grams: +g, kcal: +kcal, protein: +protein });
  update();
}
function loadReader() {
  if (window.ZXingBrowser) return Promise.resolve();
  return new Promise((ok, fail) => {
    const script = document.createElement("script");
    script.src = "./scan.min.js";
    script.onload = ok;
    script.onerror = fail;
    document.head.append(script);
  });
}
function portions() {
  return (
    '<label>Personnes <select onchange="state.portions=+this.value;state.adjustments={};update()">' +
    [1, 2, 4]
      .map(
        (n) =>
          "<option " +
          (state.portions === n ? "selected" : "") +
          ">" +
          n +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
