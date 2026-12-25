(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav: solid background after scrolling, mobile menu */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const burger = document.getElementById("burger"), links = document.getElementById("navLinks");
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  });
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open"); burger.classList.remove("open");
  }));

  /* reveal on scroll + number counters */
  const countUp = el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    en.target.querySelectorAll("[data-count]").forEach(countUp);
    io.unobserve(en.target);
  }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  /* rotating hero phrase */
  const phrases = ["run your business", "grow with you", "fit UAE rules", "replace Tally & Excel"];
  const rot = document.getElementById("rotator");
  if (!reduce && rot) {
    let i = 0;
    setInterval(() => {
      rot.classList.add("out");
      setTimeout(() => { i = (i + 1) % phrases.length; rot.textContent = phrases[i]; rot.classList.remove("out"); }, 400);
    }, 3000);
  }

  /* app tabs */
  document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === tab.dataset.tab));
  }));

  /* card glow + gentle tilt following the mouse */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".tilt").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", x + "px"); card.style.setProperty("--my", y + "px");
        card.style.transform = `perspective(800px) rotateX(${(r.height / 2 - y) / 25}deg) rotateY(${(x - r.width / 2) / 25}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* hero network animation (matches the logo's connected-nodes style) */
  const cv = document.getElementById("net");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d");
    let w, h, pts = [], mouse = { x: -999, y: -999 };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.offsetWidth; h = cv.offsetHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(90, Math.floor(w * h / 16000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
    };
    cv.parentElement.addEventListener("mousemove", e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    cv.parentElement.addEventListener("mouseleave", () => { mouse = { x: -999, y: -999 }; });
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
    const draw = () => {
      requestAnimationFrame(draw);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) { ctx.strokeStyle = `rgba(41,182,240,${(1 - d / 130) * .5})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 180) { ctx.strokeStyle = `rgba(255,255,255,${(1 - md / 180) * .6})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        ctx.fillStyle = "rgba(160,220,255,.9)"; ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, 7); ctx.fill();
      }
    };
    addEventListener("resize", resize); resize(); draw();
  }


  /* country picker: every country, real flag images */
  (function () {
    const root = document.getElementById("cpick"); if (!root) return;
    const CODES = "AF AX AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ VU VE VN VG VI WF EH YE ZM ZW".split(" ");
    const TOP = ["IN", "AE", "SA", "QA", "OM", "BH", "KW"];
    let dn = null; try { dn = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
    const name = c => (dn && dn.of(c)) || c;
    const flag = c => `https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/${c.toLowerCase()}.svg`;
    const rest = CODES.filter(c => !TOP.includes(c)).sort((a, b) => name(a).localeCompare(name(b)));
    const btn = root.querySelector(".cpick-btn"), pop = root.querySelector(".cpick-pop"),
          q = root.querySelector(".cpick-q"), list = root.querySelector(".cpick-list"),
          hid = root.querySelector('input[type="hidden"]');
    let cur = "IN", act = -1;
    function render(filter) {
      const f = (filter || "").trim().toLowerCase();
      const pick = arr => arr.filter(c => !f || name(c).toLowerCase().includes(f) || c.toLowerCase() === f);
      const top = pick(TOP), others = pick(rest);
      const row = c => `<li role="option" data-c="${c}" aria-selected="${c === cur}"><img class="flag" loading="lazy" src="${flag(c)}" alt="">${name(c)}</li>`;
      list.innerHTML = top.map(row).join("") + (top.length && others.length ? '<li class="sep" aria-hidden="true"></li>' : "") +
        others.map(row).join("") + (!top.length && !others.length ? '<li class="none">No country found</li>' : "");
      act = -1;
    }
    function open() { render(""); pop.hidden = false; root.classList.add("open"); btn.setAttribute("aria-expanded", "true"); q.value = ""; setTimeout(() => q.focus(), 0);
      const s = list.querySelector('[aria-selected="true"]'); s && s.scrollIntoView({ block: "nearest" }); }
    function close() { pop.hidden = true; root.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    function choose(c) { cur = c; hid.value = name(c); btn.querySelector(".flag").src = flag(c); btn.querySelector(".cpick-name").textContent = name(c); close(); btn.focus(); }
    btn.addEventListener("click", () => pop.hidden ? open() : close());
    q.addEventListener("input", () => render(q.value));
    list.addEventListener("click", e => { const li = e.target.closest("li[data-c]"); li && choose(li.dataset.c); });
    q.addEventListener("keydown", e => {
      const items = [...list.querySelectorAll("li[data-c]")];
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); act = Math.max(0, Math.min(items.length - 1, act + (e.key === "ArrowDown" ? 1 : -1)));
        items.forEach((li, i) => li.classList.toggle("act", i === act)); items[act] && items[act].scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Enter") { e.preventDefault(); const li = items[act >= 0 ? act : 0]; li && choose(li.dataset.c); }
      else if (e.key === "Escape") { close(); btn.focus(); }
    });
    document.addEventListener("click", e => { if (!root.contains(e.target)) close(); });
    window.__countryCode = () => cur;
  })();

  /* contact form → WhatsApp or email (no server needed) */
  const form = document.getElementById("cform");
  let via = "wa";
  form.querySelectorAll("[data-via]").forEach(b => b.addEventListener("click", () => { via = b.dataset.via; }));
  form.addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(form);
    const text = `Hi Tirthan, I'd like a free ERPNext demo.\n\nName: ${f.get("name")}\nCompany: ${f.get("company") || "-"}\nCountry: ${f.get("country")}\n\n${f.get("msg")}`;
    const gcc = ["AE", "SA", "QA", "OM", "BH", "KW"];
    const num = gcc.includes(window.__countryCode ? window.__countryCode() : "") ? "971504216064" : "917041024961";
    const url = via === "wa"
      ? `https://wa.me/${num}?text=${encodeURIComponent(text)}`
      : `mailto:sales@revanexus.com?subject=${encodeURIComponent("Demo request — " + (f.get("company") || f.get("name")))}&body=${encodeURIComponent(text)}`;
    window.open(url, via === "wa" ? "_blank" : "_self");
  });

  document.getElementById("yr").textContent = new Date().getFullYear();
})();
