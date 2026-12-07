/* =========================================================
   SENTIMENTAL APPLE — OUR VALUES (values.html)
   A desk of papers (index card, polaroid, folder, notes, charms)
   that scatter as you scroll, opening onto the archive cards.
   Words come from js/data.js → story.mission and story.values
   ========================================================= */
(function () {
  "use strict";
  window.SA_PAGES = Object.assign(window.SA_PAGES || {}, {
    values(SA) {
      const { S, $, $$, esc } = SA;
      const M = S.story.mission || {}, V = S.story.values || [];
      const art = (n, c) => (window.SA_ART ? window.SA_ART.svgArt(n, { pink: "#f177ae", butter: "#ffe07d", apple: "#e84a55", teal: "#83c3c3" }[c] || "#f177ae", "sticker") : "");

      $("[data-statement]").textContent = M.statement || "";
      $("[data-statement2]").textContent = M.statement || "";
      $("[data-signoff]").textContent = M.signoff || "";
      $("[data-record]").innerHTML = (M.record || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
      $("[data-words]").innerHTML = (M.words || []).map((w) => `<li><span class="vx-words__art">${art(w.icon, w.color)}</span><b>${esc(w.word)}.</b><span>${esc(w.text)}</span></li>`).join("");
      $("[data-tags]").innerHTML = V.map((v) => `<li><b>${esc(v.title)}</b><span>${esc(v.text)}</span></li>`).join("");

      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

      /* ---------- 1. scroll scatters the desk ---------- */
      // each paper: where it flies to [x vw, y vh, turn deg] as you scroll through the first screen
      const FLY = {
        folder: [0, -18, -3], blue: [-46, 22, -18], sage: [44, 30, 16], card: [-30, -70, -12],
        pol: [42, -60, 22], s1: [-60, -40, 120], s2: [50, -50, -140], fl: [-50, 60, 200], tape: [10, -90, 40], hint: [0, 10, 0],
      };
      const stage = $("[data-stage]"), parts = $$("[data-k]", stage);
      const ease = (t) => 1 - (1 - t) ** 3;
      let ticking = false;
      function draw() {
        ticking = false;
        const r = stage.getBoundingClientRect(), span = r.height - innerHeight;
        const p = Math.max(0, Math.min(1, -r.top / Math.max(1, span)));
        parts.forEach((el, i) => {
          const [x, y, a] = FLY[el.dataset.k] || [0, 0, 0];
          // papers leave one after another, not all at once
          const t = ease(Math.max(0, Math.min(1, (p - i * 0.02) / 0.6)));
          el.style.setProperty("--fx", `${(x * t).toFixed(2)}vw`);
          el.style.setProperty("--fy", `${(y * t).toFixed(2)}vh`);
          el.style.setProperty("--fr", `${(a * t).toFixed(1)}deg`);
          el.style.opacity = el.dataset.k === "folder" ? 1 - t : 1 - Math.max(0, t - 0.55) * 2.2;
        });
      }
      const wide = matchMedia("(min-width: 761px)");
      const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(wide.matches ? draw : reset); } };
      const reset = () => { ticking = false; parts.forEach((el) => { el.style.opacity = ""; el.style.removeProperty("--fx"); el.style.removeProperty("--fy"); el.style.removeProperty("--fr"); }); };
      if (!reduce) {
        addEventListener("scroll", onScroll, { passive: true });
        addEventListener("resize", onScroll);
        onScroll();
      }

      /* ---------- the desk settles in when the page opens ---------- */
      requestAnimationFrame(() => stage.classList.add("is-in"));

      /* ---------- 2. archive cards slide in, the big script name writes itself ---------- */
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.2 });
      $$("[data-reveal], .vx-name").forEach((el) => (reduce ? el.classList.add("is-in") : io.observe(el)));

      /* ---------- little extras: papers lift when you hover, charms spin when clicked ---------- */
      $$(".vx-charm", stage).forEach((c) => c.addEventListener("click", () => { c.classList.remove("spin"); void c.offsetWidth; c.classList.add("spin"); }));
      if (!wide.matches) stage.classList.add("is-phone");
    },
  });
})();
