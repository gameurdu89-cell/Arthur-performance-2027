() => {
  const assert = (test, msg) => {
    if (!test) throw Error(msg);
  };
  const original = state,
    oldWeek = week,
    oldSave = save;
  try {
    save = () => {};
    state = structuredClone(defaults);
    assert(
      recipes.length >= 365 &&
        new Set(recipes.map((r) => r.name)).size === recipes.length,
      "noms",
    );
    for (const r of recipes) {
      assert(
        r.items.every(([k, g]) => ingredients[k] && g > 0),
        "ingrédients",
      );
      assert(
        macros(r).every((x) => x > 0) &&
          mealCost(r) > 0 &&
          preparation(r).length > 30 &&
          !preparation(r).includes("undefined"),
        r.name,
      );
    }
    assert(
      new Set(
        Array.from({ length: 365 }, () => (state.lastQuote = nextQuote())),
      ).size === 365,
      "phrases",
    );
    const weeks = Array.from({ length: 53 }, (_, i) =>
      shift("2026-12-28", 7 * i),
    );
    for (const w of [
      ...weeks.filter((_, i) => i % 2),
      ...weeks.filter((_, i) => !(i % 2)),
    ])
      menu(w);
    for (const w of weeks) {
      week = w;
      const days = Array.from({ length: 7 }, (_, i) => shift(w, i));
      assert(
        days.every((d) => monday(d) === week),
        "heure été",
      );
      const min = days.reduce((a, d) => a + workout(d).min, 0);
      assert(min >= 300 && min <= 420, "durée " + min);
      assert(
        new Set(menu(w)).size === 14 &&
          !menu(w).some((id) => adjacent(w).includes(id)),
        "doublon " + w,
      );
      assert(
        menu(w).every((id) => seasonPool(w).includes(recipes[id])),
        "saison",
      );
      const all = days.flatMap(meals);
      assert(all.length === 28, "28 repas");
      for (const n of [1, 2, 4]) {
        state.portions = n;
        const { a, groups } = aggregate(),
          { consumed, bought } = budget(a);
        assert(
          Object.values(groups).reduce((s, g) => s + g.count, 0) === 28,
          "groupes",
        );
        assert(
          Math.abs(consumed - all.reduce((s, r) => s + n * mealCost(r), 0)) <
            1e-6 && bought >= consumed,
          "coûts",
        );
      }
    }
    state.prices.riz = { value: 2, pack: 500, date: today };
    assert(
      budget({ riz: 510 }).bought === 2 &&
        budget({ riz: 510 }).consumed === 1.02,
      "paquet",
    );
    state.adjustments[week] = { riz: 100 };
    assert(budget({ riz: 510 }).bought === 1, "ajustement");
    state.adjustments[week] = {};
    state.pantry.riz = true;

    assert(budget({ riz: 510 }).bought === 0, "stock");
    const gpx = readTrack(
      '<gpx xmlns="urn:test"><trk><trkseg><trkpt lat="0" lon="0"><time>2027-01-01T10:00:00Z</time><ele>102</ele></trkpt><trkpt lat="0" lon="0.01"><ele>105</ele><time>2027-01-01T10:05:00Z</time></trkpt></trkseg><trkseg><trkpt lat="12" lon="12"><ele>500</ele></trkpt></trkseg></trk></gpx>',
    );
    assert(
      +gpx.km === 1.11 && +gpx.min === 5 && gpx.elev === 3,
      "segments GPX",
    );
    assert(
      ascent([100, 101, 99, 101, 102, 105, 104, 108, 104, 109]) === 14,
      "D+",
    );
    assert(ascent([null, 1, null]) === null, "sans altitude");
    const tcx = readTrack(
      '<TrainingCenterDatabase><Activity Sport="Biking"><Lap><DistanceMeters>30500</DistanceMeters><TotalTimeSeconds>4500</TotalTimeSeconds><Track><Trackpoint><HeartRateBpm><Value>143</Value></HeartRateBpm></Trackpoint></Track></Lap></Activity></TrainingCenterDatabase>',
    );
    assert(
      tcx.type === "Vélo" &&
        tcx.hr === 143 &&
        tcx.elev === null &&
        +tcx.min === 75 &&
        +tcx.km === 30.5,
      "TCX",
    );
    for (const bad of ["<foo/>", "<gpx>", "<!DOCTYPE gpx><gpx/>"]) {
      let rejected = false;
      try {
        readTrack(bad);
      } catch {
        rejected = true;
      }
      assert(rejected, "XML");
    }
    for (const [type, distances] of [
      ["Course", [5, 6, 10, 21.1, 42.2]],
      ["Vélo", [20, 30, 50, 100]],
    ]) {
      for (const d of distances)
        for (let w = 1; w <= 52; w++) {
          const values = [0, 1, 2].map((mode) =>
            projectionData(type, d, w, mode, [], today),
          );
          assert(
            values[0].future > values[1].future &&
              values[1].future > values[2].future &&
              values.every((x) => x.low < x.future && x.future < x.high),
            "projection",
          );
        }
    }
    assert(
      projectionData("Course", 6, 1, 0, [], today).current === 36 &&
        projectionData("Vélo", 30, 1, 0, [], today).current === 72,
      "références",
    );
    assert(migrate(state).schema === 3, "données");
    for (const bad of [
      { weight: [{ date: "xx", value: 1 }] },
      { logs: { bad: {} } },
      { menus: { [week]: [10000] } },
      {
        photos: [
          { id: 1, date: today, url: 'data:image/jpeg;base64," onerror="' },
        ],
      },
      { prices: { bad: 42 } },
      { food: { "x'": { date: today, kcal: 1, name: "test", protein: 0 } } },
    ]) {
      let rejected = false;
      try {
        migrate({ ...state, ...bad });
      } catch {
        rejected = true;
      }
      assert(rejected, "restauration");
    }
    state.logs = { [today]: { type: "Vélo", min: 240, km: 120, elev: 1400 } };
    const awards = lifetimeTrophies();
    assert(
      awards.includes("Mythique") &&
        awards.includes("/156") &&
        state.awards.secret5 === today,
      "trophées",
    );
    state.logs = {};
    lifetimeTrophies();
    assert(state.awards.secret5 === today, "permanence");
    return [recipes.length, weeks.length];
  } finally {
    state = original;
    week = oldWeek;
    save = oldSave;
  }
};
