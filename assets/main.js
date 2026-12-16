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

  /* contact form → WhatsApp or email (no server needed) */
  const form = document.getElementById("cform");
  let via = "wa";
  form.querySelectorAll("[data-via]").forEach(b => b.addEventListener("click", () => { via = b.dataset.via; }));
  form.addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(form);
    const text = `Hi Tirthan, I'd like a free ERPNext demo.\n\nName: ${f.get("name")}\nCompany: ${f.get("company") || "-"}\nCountry: ${f.get("country")}\n\n${f.get("msg")}`;
    const num = f.get("country") === "United Arab Emirates" ? "971504216064" : "917041024961";
    const url = via === "wa"
      ? `https://wa.me/${num}?text=${encodeURIComponent(text)}`
      : `mailto:tirthan@revanexus.com?subject=${encodeURIComponent("Demo request — " + (f.get("company") || f.get("name")))}&body=${encodeURIComponent(text)}`;
    window.open(url, via === "wa" ? "_blank" : "_self");
  });

  document.getElementById("yr").textContent = new Date().getFullYear();
})();
