/* =========================================================
   SENTIMENTAL APPLE — A JOURNAL GUIDE (article.html?id=…)
   The guide itself comes from the journal (js/data.js → journal,
   or the posts table). Under it: a pinboard where logged-in
   customers pin sticky notes and little drawings, and comments.
   ========================================================= */
(function () {
  "use strict";
  const COLORS = ["butter", "blush", "mint", "teal", "lilac"];
  const PENS = [["#2e2460", "Navy"], ["#de4e93", "Pink"], ["#3f9c9c", "Teal"], ["#e84a55", "Red"]];

  window.SA_PAGES = Object.assign(window.SA_PAGES || {}, {
    article(SA) {
      const { S, $, $$, esc, art, toast, fmtDate, plural, store, params } = SA;
      const root = $("[data-article-root]");
      const guides = S.journal.filter((p) => p.kind === "guide");
      const post = guides.find((p) => p.id === params.get("id"));
      if (!post) {
        root.innerHTML = `<div class="empty">${art("notebook", "teal")}<h1>We couldn't find that guide</h1><p class="muted">It may have moved. Have a look at the contents page instead.</p><a class="btn" href="journal.html#contents">See all guides</a></div>`;
        return;
      }
      document.title = `${post.title} | ${S.name}`;
      const ONLINE = SA.online && SA.sb;
      const me = () => SA.user;
      const myName = () => { const u = me(); return u ? (u.user_metadata?.full_name || u.user_metadata?.name || (u.email || "").split("@")[0] || "Friend") : ""; };
      const canPost = () => !ONLINE || !!me();
      const loginLink = (what) => `<a class="btn btn--small" href="account.html?next=${encodeURIComponent(`article.html?id=${post.id}#${what}`)}">Log in to join in</a>`;
      const words = post.body.join(" ").split(/\s+/).length;
      const i = guides.indexOf(post), prevG = guides[i + 1], nextG = guides[i - 1];

      /* ---------- the guide's words: headings, lists, steps, pictures, paragraphs ---------- */
      const block = (b) => {
        const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
        if (b.startsWith("## ")) return `<h2>${esc(b.slice(3))}</h2>`;
        const pic = b.match(/^!\[(.*?)\]\((.+?)\)$/);
        if (pic) return `<figure class="art-fig"><img src="${esc(pic[2])}" alt="${esc(pic[1])}" loading="lazy">${pic[1] ? `<figcaption>${esc(pic[1])}</figcaption>` : ""}</figure>`;
        if (lines.every((l) => l.startsWith("- "))) return `<ul class="art-list">${lines.map((l) => `<li>${esc(l.slice(2))}</li>`).join("")}</ul>`;
        if (lines.every((l) => /^\d+\.\s/.test(l))) return `<ol class="art-steps">${lines.map((l) => `<li><span>${esc(l.replace(/^\d+\.\s/, ""))}</span></li>`).join("")}</ol>`;
        return `<p>${lines.map(esc).join("<br>")}</p>`;
      };

      root.innerHTML = `
        <article class="art-page c-${post.color}">
          <a class="art-back" href="journal.html#contents">Back to the contents</a>
          <header class="art-head">
            <div class="sb-labels">${post.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
            <h1>${esc(post.title)}</h1>
            ${post.summary ? `<p class="art-lead">${esc(post.summary)}</p>` : ""}
            <div class="art-meta"><span>by ${esc(post.author)}</span><span>${fmtDate(post.date)}</span><span>${Math.max(1, Math.round(words / 200))} min read</span>${SA.likeBtn(post)}</div>
          </header>
          <figure class="art-cover${post.cover || post.image ? "" : " art-cover--doodle"}">${post.cover || post.image ? `<img src="${esc(post.cover || post.image)}" alt="">` : art(post.icon, post.color)}<span class="sb-tape sb-tape--a"></span><span class="sb-tape sb-tape--b"></span></figure>
          <div class="art-body">${post.body.map(block).join("")}</div>
        </article>

        <section class="art-board-wrap" id="board" aria-labelledby="board-title">
          <div class="art-section-head">
            <div><h2 id="board-title">The pinboard</h2><p>Pin a sticky note or a little drawing for everyone reading this guide.</p></div>
            ${canPost() ? `<button class="btn" type="button" data-compose>Add a sticky note</button>` : loginLink("board")}
          </div>
          ${canPost() ? `<form class="art-compose" data-compose-form hidden>
            <div class="art-compose__note c-butter" data-preview>
              <div class="tabs" role="group" aria-label="Note or drawing"><button class="tab" type="button" data-mode="note" aria-pressed="true">Write</button><button class="tab" type="button" data-mode="drawing" aria-pressed="false">Draw</button></div>
              <label class="sr-only" for="pin-text">Your note</label>
              <textarea id="pin-text" name="body" maxlength="200" placeholder="Write something kind…"></textarea>
              <div class="art-draw" data-draw hidden>
                <canvas width="440" height="440" aria-label="Drawing space. Draw with your mouse or finger."></canvas>
                <div class="art-pens">${PENS.map(([c, n], k) => `<button type="button" class="art-pen" data-pen="${c}" style="--pen:${c}" aria-label="${n} pen" aria-pressed="${k === 0}"></button>`).join("")}
                  <button type="button" class="art-pen art-pen--thick" data-thick aria-pressed="false" aria-label="Thick pen"></button>
                  <button type="button" class="chip-btn" data-clear>Clear</button></div>
              </div>
            </div>
            <div class="art-compose__side">
              <p class="art-compose__label">Note colour</p>
              <div class="art-swatches">${COLORS.map((c, k) => `<button type="button" class="art-swatch c-${c}" data-color="${c}" aria-label="${c}" aria-pressed="${k === 0}"></button>`).join("")}</div>
              ${!ONLINE ? `<label class="art-compose__label" for="pin-name">Your name</label><input id="pin-name" class="field" name="name" maxlength="40" required placeholder="Your name">` : `<p class="muted">Signed as <b>${esc(myName())}</b></p>`}
              <div class="art-compose__btns"><button class="btn" type="submit">Pin it</button><button class="btn btn--plain" type="button" data-cancel>Cancel</button></div>
            </div>
          </form>` : ""}
          <div class="art-board" data-board><p class="art-board__empty sb-hand" data-board-empty>The board is empty. Be the first to pin something!</p></div>
        </section>

        <section class="art-comments" id="comments" aria-labelledby="comments-title">
          <div class="art-section-head"><div><h2 id="comments-title">Comments</h2></div></div>
          <ol class="art-thread" data-thread></ol>
          ${canPost() ? `<form class="art-reply" data-reply>
              ${!ONLINE ? `<label class="sr-only" for="c-name">Your name</label><input id="c-name" class="field" name="name" maxlength="40" required placeholder="Your name">` : ""}
              <label class="sr-only" for="c-text">Your comment</label>
              <textarea id="c-text" class="field" name="text" maxlength="300" required placeholder="Ask a question or share a tip…"></textarea>
              <button class="btn" type="submit">Post comment</button>
            </form>` : `<div class="art-login"><p>Log in to leave a comment.</p>${loginLink("comments")}</div>`}
        </section>

        <nav class="art-more" aria-label="More guides">
          ${prevG ? `<a href="article.html?id=${encodeURIComponent(prevG.id)}"><small>Older guide</small><b>${esc(prevG.title)}</b></a>` : "<span></span>"}
          ${nextG ? `<a class="art-more__next" href="article.html?id=${encodeURIComponent(nextG.id)}"><small>Newer guide</small><b>${esc(nextG.title)}</b></a>` : "<span></span>"}
        </nav>`;
      SA.bindLikes(root);

      /* ================= PINBOARD ================= */
      const board = $("[data-board]");
      let pins = [];
      const localPins = () => store.get("pins_" + post.id, []);
      const mine = (n) => ONLINE ? me() && n.user_id === me().id : true;
      const flowMode = () => matchMedia("(max-width: 680px)").matches; // phones: notes in a neat grid instead of scattered

      function drawPins() {
        $$(".art-pin", board).forEach((el) => el.remove());
        $("[data-board-empty]").hidden = pins.length > 0;
        pins.forEach((n) => {
          const el = document.createElement("div");
          el.className = `art-pin c-${n.color}${n.kind === "drawing" ? " art-pin--draw" : ""}${mine(n) ? " is-mine" : ""}`;
          el.style.left = n.x + "%"; el.style.top = n.y + "%"; el.style.rotate = n.rot + "deg";
          el.dataset.id = n.id;
          el.innerHTML = `<span class="art-pin__tape" aria-hidden="true"></span>
            ${n.kind === "drawing" ? `<img src="${esc(n.drawing)}" alt="A drawing by ${esc(n.name)}">` : `<p>${esc(n.body)}</p>`}
            <b>${esc(n.name)}</b>
            ${mine(n) || SA.isAdmin ? `<button type="button" class="art-pin__x" data-unpin="${n.id}" aria-label="Remove this note">×</button>` : ""}`;
          board.appendChild(el);
          if (mine(n)) makeMovable(el, n);
        });
        $$("[data-unpin]", board).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); unpin(b.dataset.unpin); }));
      }

      // drag your own notes around the board (saved when you let go)
      function makeMovable(el, n) {
        el.tabIndex = 0; el.setAttribute("aria-label", "Your note. Drag it, or use the arrow keys, to move it.");
        let sx, sy, ox, oy, moved = false;
        el.addEventListener("pointerdown", (e) => {
          if (flowMode() || e.target.closest("button")) return;
          e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add("is-dragging");
          sx = e.clientX; sy = e.clientY; ox = n.x; oy = n.y; moved = false;
        });
        el.addEventListener("pointermove", (e) => {
          if (!el.classList.contains("is-dragging")) return;
          const r = board.getBoundingClientRect();
          n.x = clampX(ox + ((e.clientX - sx) / r.width) * 100, el); n.y = clampY(oy + ((e.clientY - sy) / r.height) * 100, el);
          el.style.left = n.x + "%"; el.style.top = n.y + "%"; moved = true;
        });
        const drop = () => { if (!el.classList.contains("is-dragging")) return; el.classList.remove("is-dragging"); if (moved) savePos(n); };
        el.addEventListener("pointerup", drop); el.addEventListener("pointercancel", drop);
        el.addEventListener("keydown", (e) => {
          const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
          if (!step || flowMode()) return;
          e.preventDefault(); n.x = clampX(n.x + step[0], el); n.y = clampY(n.y + step[1], el);
          el.style.left = n.x + "%"; el.style.top = n.y + "%"; clearTimeout(el.t); el.t = setTimeout(() => savePos(n), 500);
        });
      }
      const clampX = (x, el) => Math.max(0, Math.min(100 - (el.offsetWidth / board.offsetWidth) * 100, x));
      const clampY = (y, el) => Math.max(0, Math.min(100 - (el.offsetHeight / board.offsetHeight) * 100, y));
      async function savePos(n) {
        n.x = Math.round(n.x * 10) / 10; n.y = Math.round(n.y * 10) / 10;
        if (!ONLINE) { store.set("pins_" + post.id, pins); return; }
        const { error } = await SA.sb.from("post_notes").update({ x: n.x, y: n.y }).eq("id", n.id);
        if (error) toast("Couldn't save where you moved it.", "cloud", "teal");
      }
      async function unpin(id) {
        if (!ONLINE) { pins = pins.filter((n) => String(n.id) !== String(id)); store.set("pins_" + post.id, pins); drawPins(); return; }
        const { error } = await SA.sb.from("post_notes").delete().eq("id", id);
        if (error) { toast("Couldn't remove that note.", "cloud", "teal"); return; }
        pins = pins.filter((n) => String(n.id) !== String(id)); drawPins();
      }

      // a free-ish spot for a new note: try a few random places and keep the one furthest from the others
      function freeSpot() {
        let best = { x: 40, y: 30, d: -1 };
        for (let k = 0; k < 24; k++) {
          const x = 3 + Math.random() * 74, y = 4 + Math.random() * 62;
          const d = pins.length ? Math.min(...pins.map((n) => Math.hypot(n.x - x, (n.y - y) * 1.4))) : 99;
          if (d > best.d) best = { x, y, d };
        }
        return { x: Math.round(best.x * 10) / 10, y: Math.round(best.y * 10) / 10 };
      }

      async function loadPins() {
        if (!ONLINE) { pins = localPins(); drawPins(); return; }
        const { data, error } = await SA.sb.from("post_notes").select("id, user_id, name, kind, body, drawing, color, x, y, rot, created_at").eq("post_id", post.id).order("created_at");
        if (error) { $("[data-board-empty]").textContent = "The pinboard is getting ready. Check back soon!"; const c = $("[data-compose]"); if (c) c.hidden = true; return; }
        pins = data; drawPins();
      }

      /* ---------- the note maker: write or draw ---------- */
      const form = $("[data-compose-form]");
      if (form) {
        let mode = "note", color = "butter", pen = PENS[0][0], thick = false, drew = false;
        const preview = $("[data-preview]"), canvas = $("canvas", form), g = canvas.getContext("2d");
        const setMode = (m) => {
          mode = m; $$("[data-mode]", form).forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
          $("#pin-text").hidden = m !== "note"; $("[data-draw]").hidden = m !== "drawing";
        };
        $$("[data-mode]", form).forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
        $$("[data-color]", form).forEach((b) => b.addEventListener("click", () => {
          color = b.dataset.color; $$("[data-color]", form).forEach((x) => x.setAttribute("aria-pressed", x === b));
          preview.className = `art-compose__note c-${color}`;
        }));
        $$("[data-pen]", form).forEach((b) => b.addEventListener("click", () => { pen = b.dataset.pen; $$("[data-pen]", form).forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
        $("[data-thick]").addEventListener("click", (e) => { thick = !thick; e.currentTarget.setAttribute("aria-pressed", thick); });
        $("[data-clear]").addEventListener("click", () => { g.clearRect(0, 0, canvas.width, canvas.height); drew = false; });
        // drawing with mouse, pen or finger
        let last = null;
        const pt = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height)]; };
        canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); last = pt(e); dot(last); });
        canvas.addEventListener("pointermove", (e) => { if (!last) return; const p = pt(e); line(last, p); last = p; });
        const end = () => { last = null; };
        canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
        const width = () => (thick ? 14 : 6);
        function line(a, b) { g.strokeStyle = pen; g.lineWidth = width(); g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); drew = true; }
        function dot(a) { g.fillStyle = pen; g.beginPath(); g.arc(a[0], a[1], width() / 2, 0, 7); g.fill(); drew = true; }

        const open = () => { form.hidden = false; $("[data-compose]").hidden = true; (mode === "note" ? $("#pin-text") : canvas).focus(); };
        const close = () => { form.hidden = true; $("[data-compose]").hidden = false; form.reset(); g.clearRect(0, 0, canvas.width, canvas.height); drew = false; };
        $("[data-compose]").addEventListener("click", open);
        $("[data-cancel]", form).addEventListener("click", close);
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const body = $("#pin-text").value.trim();
          if (mode === "note" && !body) { toast("Write something on your note first.", "cloud", "teal"); return; }
          if (mode === "drawing" && !drew) { toast("Draw something first.", "cloud", "teal"); return; }
          let drawing = null;
          if (mode === "drawing") { const small = document.createElement("canvas"); small.width = small.height = 220; small.getContext("2d").drawImage(canvas, 0, 0, 220, 220); drawing = small.toDataURL("image/png"); }
          const spot = freeSpot();
          const n = { post_id: post.id, kind: mode, body: mode === "note" ? body : "", drawing, color, x: spot.x, y: spot.y, rot: Math.round((Math.random() * 10 - 5) * 10) / 10 };
          const btn = $("button[type=submit]", form); btn.disabled = true;
          if (!ONLINE) {
            n.name = (form.name && form.name.value.trim()) || "Friend"; n.id = Date.now();
            pins.push(n); store.set("pins_" + post.id, pins);
          } else {
            n.name = myName();
            const { data, error } = await SA.sb.from("post_notes").insert(n).select("id, user_id, name, kind, body, drawing, color, x, y, rot, created_at").single();
            if (error) { btn.disabled = false; toast("Your note couldn't be pinned. Please try again.", "cloud", "teal"); return; }
            pins.push(data);
          }
          btn.disabled = false; close(); drawPins();
          const el = $(`.art-pin[data-id="${pins[pins.length - 1].id}"]`, board); if (el) { el.classList.add("is-new"); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
          toast("Pinned to the board", "heart", "pink");
        });
      }

      /* ================= COMMENTS ================= */
      const thread = $("[data-thread]");
      let comments = [];
      const drawThread = () => {
        thread.innerHTML = comments.length ? comments.map((c, k) => `<li class="art-comment">
            <span class="avatar c-${COLORS[k % 4] === "lilac" ? "teal" : COLORS[k % 4]}" aria-hidden="true">${esc((c.name || "?")[0])}</span>
            <div><p class="art-comment__who"><b>${esc(c.name)}</b> <span class="muted">${fmtDate(c.date, { day: "numeric", month: "short" })}</span></p><p>${esc(c.text)}</p></div>
            ${c.id && ((ONLINE && me() && c.user_id === me().id) || SA.isAdmin) ? `<button type="button" class="art-comment__x" data-uncomment="${c.id}" aria-label="Delete this comment">×</button>` : ""}
          </li>`).join("") : `<li class="muted art-thread__empty">No comments yet. Ask a question or share a tip!</li>`;
        $("#comments-title").textContent = comments.length ? `Comments (${comments.length})` : "Comments";
        $$("[data-uncomment]", thread).forEach((b) => b.addEventListener("click", async () => {
          const { error } = await SA.sb.from("comments").delete().eq("id", b.dataset.uncomment);
          if (error) { toast("Couldn't delete that comment.", "cloud", "teal"); return; }
          comments = comments.filter((c) => String(c.id) !== b.dataset.uncomment); drawThread();
        }));
      };
      async function loadComments() {
        if (!ONLINE) { comments = SA.allComments(post); drawThread(); return; }
        const { data, error } = await SA.sb.from("comments").select("id, name, body, created_at, user_id").eq("post_id", post.id).order("created_at");
        comments = error ? post.comments : data.map((c) => ({ id: c.id, name: c.name, text: c.body, date: c.created_at, user_id: c.user_id }));
        drawThread();
      }
      const reply = $("[data-reply]");
      if (reply) reply.addEventListener("submit", async (e) => {
        e.preventDefault();
        const text = reply.text.value.trim(); if (!text) return;
        const name = ONLINE ? myName() : reply.name.value.trim();
        if (!name) return;
        const btn = $("button", reply); btn.disabled = true;
        if (ONLINE) {
          const { data, error } = await SA.sb.from("comments").insert({ post_id: post.id, name, body: text }).select("id, created_at, user_id").single();
          btn.disabled = false;
          if (error) { toast("Your comment couldn't be posted. Please try again.", "cloud", "teal"); return; }
          comments.push({ id: data.id, name, text, date: data.created_at, user_id: data.user_id });
        } else {
          const c = { name, text, date: new Date().toISOString() };
          store.set("comments_" + post.id, SA.extraComments(post.id).concat(c)); comments.push(c); btn.disabled = false;
        }
        reply.reset(); drawThread(); toast("Comment posted", "heart", "pink");
      });

      loadPins(); loadComments();
      if (location.hash) setTimeout(() => { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }, 50);
    },
  });
})();
