function intro(gesture = false) {
  if ($("intro")) return;
  const { scene, welcome, volume, sound } = state.settings;
  const el = document.createElement("div");
  el.id = "intro";
  el.className = "intro";
  el.innerHTML =
    '<div id="film"></div><h1>SPORT<span class=accent>LY</span></h1><div class=introline><i></i></div><button id=unlock hidden>Avec musique</button><button id=skipIntro>Passer</button>';
  document.body.append(el);
  const film = $("film"),
    unlock = $("unlock");
  const order = [[], []];
  for (let i = 0; i < 20; i++)
    order[i % 2].splice(
      Math.floor(Math.random() * (order[i % 2].length + 1)),
      0,
      i,
    );
  let context,
    source,
    started,
    closed = false,
    timer;
  function close() {
    closed = true;
    clearTimeout(timer);
    context?.close().catch(() => {});
    el.remove();
    document.removeEventListener("visibilitychange", hide);
  }
  function hide() {
    if (document.hidden) close();
  }
  document.addEventListener("visibilitychange", hide);
  $("skipIntro").onclick = close;
  function sync() {
    if (!source || !started || closed || context.state !== "running") return;
    const delta = (performance.now() - started) / 1000;
    const rate = 9.6 / (scene * 0.02 + 1.5);
    if (delta * rate < 9.6) {
      source.playbackRate.value = rate;
      source.start(0, Math.max(0, delta * rate));
    }
    source = null;
  }
  if (sound && volume > 0) {
    try {
      context = new (window.AudioContext || window.webkitAudioContext)();
      unlock.hidden = context.state === "running";
      unlock.onclick = async () => {
        try {
          await context.resume();
          unlock.hidden = true;
          sync();
        } catch {
          unlock.textContent = "Audio indisponible";
        }
      };
      if (gesture) unlock.click();
      fetch("intro.mp3")
        .then((r) => r.arrayBuffer())
        .then((buf) => context.decodeAudioData(buf))
        .then((buffer) => {
          if (closed) return;
          source = context.createBufferSource();
          source.buffer = buffer;
          const gain = context.createGain();
          gain.gain.value = volume;
          source.connect(gain).connect(context.destination);
          sync();
        })
        .catch(() => {
          unlock.hidden = false;
          unlock.textContent = "Son indisponible";
        });
    } catch {
      unlock.hidden = false;
      unlock.textContent = "Son indisponible";
    }
  }
  const img = new Image();
  img.src = "sport.webp";
  img
    .decode()
    .catch(() => {})
    .then(() => {
      if (closed) return;
      started = performance.now();
      el.querySelector(".introline i").style.animationDuration =
        scene * 20 + 1500 + welcome * 1000 + "ms";
      sync();
      function frame(n) {
        if (n < 20) {
          const id = order[n % 2].pop();
          film.innerHTML =
            '<div class="shot" data-id="' +
            id +
            '" style="background-position:' +
            ((id % 4) * 100) / 3 +
            "% " +
            Math.floor(id / 4) * 25 +
            '%"></div>';
          timer = setTimeout(
            () => frame(n + 1),
            Math.max(1, started + scene * (n + 1) - performance.now()),
          );
        } else {
          film.innerHTML = "<div class=finish></div>";
          unlock.hidden = true;
          timer = setTimeout(() => {
            state.lastQuote = nextQuote();
            save();
            film.innerHTML =
              "<div class=greeting><h2>Bonjour Arthur</h2><p>" +
              esc(state.lastQuote) +
              "</p></div>";
            timer = setTimeout(close, welcome * 1000);
          }, 1500);
        }
      }
      frame(0);
    });
}
