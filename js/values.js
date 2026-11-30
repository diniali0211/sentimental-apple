/* =========================================================
   SENTIMENTAL APPLE — OUR VALUES (values.html)
   Words come from js/data.js → story.mission and story.values
   ========================================================= */
(function () {
  "use strict";
  window.SA_PAGES = Object.assign(window.SA_PAGES || {}, {
    values(SA) {
      const { S, $, $$, esc, art } = SA;
      const M = S.story.mission || {}, V = S.story.values || [];
      $("[data-statement]").textContent = M.statement || "";
      $("[data-signoff]").textContent = M.signoff || "";

      // postage stamps: hover or tap to "post" one (a postmark stamps across it)
      $("[data-stamps]").innerHTML = (M.words || []).map((w, i) => `
        <button class="vals-stamp c-${w.color}" type="button" aria-pressed="false" style="--tilt:${[-3, 2, -1.5][i % 3]}deg">
          <span class="vals-stamp__in">
            <span class="vals-stamp__value">1st class</span>
            ${art(w.icon, w.color, "vals-stamp__art")}
            <span class="vals-stamp__word">${esc(w.word)}.</span>
            <span class="vals-stamp__text">${esc(w.text)}</span>
          </span>
          <svg class="vals-postmark" viewBox="0 0 200 120" aria-hidden="true"><circle cx="70" cy="60" r="38" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="70" cy="60" r="30" fill="none" stroke="currentColor" stroke-width="2"/><text x="70" y="56" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">SENT WITH</text><text x="70" y="72" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">LOVE ♡</text><path d="M112 42c12-8 24 8 36 0s24 8 36 0M112 60c12-8 24 8 36 0s24 8 36 0M112 78c12-8 24 8 36 0s24 8 36 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
        </button>`).join("");
      $$(".vals-stamp").forEach((b) => b.addEventListener("click", () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true")));

      // gift tags hanging on a string
      $("[data-tags]").innerHTML = V.map((v, i) => `
        <li class="vals-tag c-${v.color}" style="--swing:${i % 2 ? 4 : -4}deg; --d:${i * -.9}s">
          <span class="vals-tag__hole" aria-hidden="true"></span>
          ${art(v.icon, v.color, "vals-tag__art")}
          <h3>${esc(v.title)}</h3>
          <p>${esc(v.text)}</p>
        </li>`).join("");
    },
  });
})();
