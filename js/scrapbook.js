/* =========================================================
   SENTIMENTAL APPLE — STICK HERE (scrapbook.html)
   A sticker playground: drag our stickers onto notebook spreads,
   make as many spreads as you like, then put one of every
   sticker you used in your bag.
   Stickers = every product in the "stickers" category
   (its image if it has one, otherwise its drawn art).
   Pages are saved in this browser (localStorage "scrapbook").
   ========================================================= */
(function () {
  "use strict";
  window.SA_PAGES = Object.assign(window.SA_PAGES || {}, {
    scrapbook(SA) {
      const { S, $, $$, esc, money, art, store, toast, productById } = SA;
      const stickers = S.products.filter((p) => p.category === "stickers" && !p.soldOut)
        .sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0));
      const pic = (p) => p.image ? `<img src="${esc(p.image)}" alt="" draggable="false">` : `<span class="sk-art c-${p.color}">${art(p.icon, p.color)}</span>`;

      /* ---------- state ---------- */
      let book = store.get("scrapbook", null);
      if (!book || !Array.isArray(book.spreads) || !book.spreads.length) book = { spreads: [{ items: [] }], cur: 0 };
      book.spreads.forEach((sp) => { sp.items = (sp.items || []).filter((it) => productById(it.pid)); });
      book.cur = Math.min(book.cur || 0, book.spreads.length - 1);
      let selected = -1;
      const save = () => store.set("scrapbook", book);
      const spread = () => book.spreads[book.cur];

      const layer = $("[data-layer]"), bookEl = $("[data-book]"), tools = $("[data-tools]");

      /* ---------- drawer ---------- */
      $("[data-drawer]").innerHTML = stickers.map((p) => `
        <button type="button" class="sk-chip" data-pid="${p.id}" aria-label="Add ${esc(p.name)} to the page">
          <span class="sk-chip__pic">${pic(p)}</span>
          <span class="sk-chip__name">${esc(p.name)}</span>
          <span class="sk-chip__price">${money(p.price)}</span>
        </button>`).join("") || `<p>No stickers in the shop yet.</p>`;

      function addSticker(pid, x, y) {
        const items = spread().items;
        const z = items.reduce((m, it) => Math.max(m, it.z || 0), 0) + 1;
        items.push({ pid, x: x ?? 12 + Math.random() * 76, y: y ?? 18 + Math.random() * 64, s: 16, r: Math.round(Math.random() * 16 - 8), z });
        selected = items.length - 1;
        save(); draw();
      }

      // drag from the drawer (or tap to drop it somewhere in the middle)
      $$(".sk-chip").forEach((chip) => {
        chip.addEventListener("pointerdown", (e) => {
          if (e.button !== 0) return;
          const pid = chip.dataset.pid, p = productById(pid);
          const sx = e.clientX, sy = e.clientY; let ghost = null;
          const move = (ev) => {
            if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
            if (!ghost) { ghost = document.createElement("div"); ghost.className = "sk-ghost"; ghost.innerHTML = pic(p); document.body.appendChild(ghost); }
            ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
            bookEl.classList.toggle("is-over", inBook(ev));
          };
          const up = (ev) => {
            window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
            bookEl.classList.remove("is-over");
            if (ghost) {
              ghost.remove();
              if (inBook(ev)) { const r = bookEl.getBoundingClientRect(); addSticker(pid, (ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100); }
            } else addSticker(pid);
          };
          const cancel = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel); if (ghost) ghost.remove(); bookEl.classList.remove("is-over"); };
          window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", cancel); // scrolling the drawer on a phone cancels the drag
        });
        chip.addEventListener("click", (e) => { if (e.detail === 0) addSticker(chip.dataset.pid); }); // keyboard "click"
      });
      const inBook = (ev) => { const r = bookEl.getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; };

      /* ---------- the spread ---------- */
      function draw() {
        const items = spread().items;
        layer.innerHTML = items.map((it, i) => {
          const p = productById(it.pid);
          return `<button type="button" class="sk-st${i === selected ? " is-sel" : ""}" data-i="${i}" aria-label="${esc(p.name)} sticker. Arrow keys move it, Delete peels it off"
            style="left:${it.x}%;top:${it.y}%;width:${it.s}%;z-index:${it.z || 1};--r:${it.r}deg">${pic(p)}</button>`;
        }).join("");
        $("[data-empty]").hidden = items.length > 0;
        tools.hidden = selected < 0 || !items[selected];
        drawTabs(); drawUsed();
      }

      layer.addEventListener("pointerdown", (e) => {
        const el = e.target.closest(".sk-st"); if (!el) return;
        e.preventDefault();
        const i = +el.dataset.i, it = spread().items[i], r = bookEl.getBoundingClientRect();
        if (selected !== i) { selected = i; $$(".sk-st", layer).forEach((b) => b.classList.toggle("is-sel", +b.dataset.i === i)); tools.hidden = false; }
        const ox = e.clientX, oy = e.clientY, x0 = it.x, y0 = it.y;
        el.setPointerCapture(e.pointerId); el.classList.add("is-drag");
        const move = (ev) => {
          it.x = Math.max(0, Math.min(100, x0 + (ev.clientX - ox) / r.width * 100));
          it.y = Math.max(0, Math.min(100, y0 + (ev.clientY - oy) / r.height * 100));
          el.style.left = it.x + "%"; el.style.top = it.y + "%";
        };
        const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.classList.remove("is-drag"); save(); };
        el.addEventListener("pointermove", move); el.addEventListener("pointerup", up);
      });
      layer.addEventListener("keydown", (e) => {
        const el = e.target.closest(".sk-st"); if (!el) return;
        selected = +el.dataset.i;
        const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
        if (step) { e.preventDefault(); const it = spread().items[selected]; it.x = Math.max(0, Math.min(100, it.x + step[0])); it.y = Math.max(0, Math.min(100, it.y + step[1])); save(); draw(); focusSel(); }
        else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); act("remove"); }
        else if (e.key === "+" || e.key === "=") act("bigger");
        else if (e.key === "-") act("smaller");
      });
      bookEl.addEventListener("pointerdown", (e) => { if (!e.target.closest(".sk-st")) { selected = -1; draw(); } });
      const focusSel = () => { const b = layer.querySelector(`[data-i="${selected}"]`); if (b) b.focus(); };

      function act(a) {
        const items = spread().items, it = items[selected]; if (!it) return;
        if (a === "rotl") it.r -= 10;
        if (a === "rotr") it.r += 10;
        if (a === "bigger") it.s = Math.min(40, it.s + 2);
        if (a === "smaller") it.s = Math.max(6, it.s - 2);
        if (a === "front") it.z = items.reduce((m, x) => Math.max(m, x.z || 0), 0) + 1;
        if (a === "remove") { items.splice(selected, 1); selected = -1; }
        save(); draw(); if (a !== "remove") focusSel();
      }
      $$("[data-act]", tools).forEach((b) => b.addEventListener("click", () => act(b.dataset.act)));

      /* ---------- spreads (tabs) ---------- */
      function drawTabs() {
        $("[data-tabs]").innerHTML = book.spreads.map((sp, i) => `
          <button type="button" role="tab" class="sk-tab" aria-selected="${i === book.cur}" data-tab="${i}">spread ${i + 1}${sp.items.length ? ` <small>${sp.items.length}</small>` : ""}</button>`).join("")
          + `<button type="button" class="sk-tab sk-tab--new" data-new-spread>+ new spread</button>`;
        $$("[data-tab]").forEach((b) => b.addEventListener("click", () => { book.cur = +b.dataset.tab; selected = -1; save(); draw(); }));
        $("[data-new-spread]").addEventListener("click", () => { book.spreads.push({ items: [] }); book.cur = book.spreads.length - 1; selected = -1; save(); draw(); });
        $("[data-del-spread]").disabled = book.spreads.length < 2;
      }
      $("[data-clear]").addEventListener("click", () => { spread().items = []; selected = -1; save(); draw(); });
      $("[data-del-spread]").addEventListener("click", () => {
        if (book.spreads.length < 2) return;
        book.spreads.splice(book.cur, 1); book.cur = Math.max(0, book.cur - 1); selected = -1; save(); draw();
      });

      /* ---------- what you used → bag ---------- */
      function used() {
        const count = {};
        book.spreads.forEach((sp) => sp.items.forEach((it) => { count[it.pid] = (count[it.pid] || 0) + 1; }));
        return Object.keys(count).map((pid) => ({ p: productById(pid), n: count[pid] })).filter((u) => u.p);
      }
      function drawUsed() {
        const u = used();
        $("[data-used]").innerHTML = u.length ? u.map(({ p, n }) => `
          <li><span class="sk-used__pic">${pic(p)}</span><span>${esc(p.name)}${n > 1 ? ` <small>used ${n}×</small>` : ""}</span><b>${money(p.price)}</b></li>`).join("")
          : `<li class="sk-used__none">Nothing stuck down yet.</li>`;
        const total = u.reduce((t, x) => t + x.p.price, 0);
        $("[data-total]").innerHTML = u.length ? `${u.length} sticker${u.length > 1 ? "s" : ""} · <b>${money(total)}</b>` : "";
        $("[data-buy]").disabled = !u.length;
      }
      $("[data-buy]").addEventListener("click", () => {
        const u = used(); if (!u.length) return;
        u.forEach(({ p }) => SA.addToCart(p.id, 1, "", true));
        toast(`${u.length} sticker${u.length > 1 ? "s are" : " is"} in your bag`, "heart", "pink");
        SA.openCart();
      });

      draw();
    },
  });
})();
