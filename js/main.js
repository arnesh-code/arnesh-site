  // Marquee content (duplicated for a seamless loop)
  (function(){
    var words = ["QA Testing","Python","HTML","CSS","Java","SQL","Tamil","Sinhala","English","Hatton"];
    var html = "";
    for (var r = 0; r < 2; r++) {
      for (var i = 0; i < words.length; i++) html += "<span>" + words[i] + " ✦</span>";
    }
    document.querySelectorAll(".marquee-track").forEach(function(t){ t.innerHTML = html; });
  })();

  // Stagger index per group (skills, services, experience, languages, facts)
  (function(){
    [".skill-rows",".svc-grid",".xp",".lang-words",".facts",".proj-grid"].forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(group){
        Array.prototype.forEach.call(group.children, function(el, i){
          el.style.setProperty("--i", i);
        });
      });
    });
  })();

  // Skill filter
  (function(){
    var buttons = document.querySelectorAll(".filters button");
    var rows = document.querySelectorAll("#skillRows .skill");
    buttons.forEach(function(btn){
      btn.addEventListener("click", function(){
        buttons.forEach(function(b){ b.setAttribute("aria-pressed","false"); });
        btn.setAttribute("aria-pressed","true");
        var f = btn.getAttribute("data-filter");
        rows.forEach(function(row){
          row.classList.toggle("hide", f !== "all" && row.getAttribute("data-cat") !== f);
        });
      });
    });
  })();

  // Scroll reveal: fires slightly before the block enters, then settles
  // (settled removes stagger delays so hover states respond instantly)
  (function(){
    var els = document.querySelectorAll(".reveal");
    function show(e){
      e.classList.add("in");
      setTimeout(function(){ e.classList.add("settled"); }, 1400);
    }
    if (!("IntersectionObserver" in window)) {
      els.forEach(show);
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0, rootMargin: "0px 0px 25% 0px" });
    els.forEach(function(e){ io.observe(e); });
    /* Jump-scroll safety: anything already reached shows, observer or
       not. On phones the CSS already renders every reveal visible, so
       this is only a belt-and-braces class sync; it runs on timers and
       navigation events, never in a per-scroll-frame layout loop, so
       hero scrolling stays smooth. Desktop keeps the scroll check. */
    var smallScreen = window.matchMedia("(max-width: 860px)").matches;
    var revealTick = false;
    function revealCheck(){
      revealTick = false;
      var limit = window.innerHeight * 1.05;
      els.forEach(function(e){
        if (!e.classList.contains("in") && e.getBoundingClientRect().top < limit) {
          show(e); io.unobserve(e);
        }
      });
    }
    if (!smallScreen) {
      window.addEventListener("scroll", function(){
        if (!revealTick) { revealTick = true; requestAnimationFrame(revealCheck); }
      }, { passive: true });
    }
    setTimeout(revealCheck, 400);
    setTimeout(revealCheck, 1600);
    window.addEventListener("load", revealCheck);
    window.addEventListener("pageshow", revealCheck);
    window.addEventListener("hashchange", function(){ setTimeout(revealCheck, 350); });
  })();

  // Mobile photo reveal: fade / slide / scale photos in as they
  // scroll into view. Safe by construction - photos are visible by
  // default, and this script is the only thing that ever adds the
  // .img-wait (pre-reveal) state, only to blocks still below the
  // screen, only on phones, and only when IntersectionObserver is
  // available and motion is welcome. If anything here fails, the
  // catch shows every waiting photo. Transform/opacity only, so a
  // photo can never be clipped or masked black, and the lightbox
  // tap target inside each block keeps working throughout. The
  // portrait banner right after the hero is excluded: like the hero
  // photo itself, it is simply always visible.
  (function(){
    try {
      if (!window.matchMedia("(max-width: 860px)").matches) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!("IntersectionObserver" in window)) return;
      var photos = Array.prototype.slice.call(
        document.querySelectorAll(".media-block:not(.portrait-banner), .about-media .art, .svc figure"));
      var waiting = [];
      function showPhoto(el){
        el.classList.add("img-in");
        var i = waiting.indexOf(el);
        if (i > -1) waiting.splice(i, 1);
        setTimeout(function(){ el.style.transitionDelay = ""; }, 1600);
      }
      var pio = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (en.isIntersecting) { showPhoto(en.target); pio.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
      photos.forEach(function(el, idx){
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top < window.innerHeight * 0.94) {
          /* already on (or above) the screen: shown, never hidden */
          el.classList.add("img-wait", "img-in");
          return;
        }
        el.classList.add("img-wait");
        el.style.transitionDelay = ((idx % 2) * 90) + "ms";
        waiting.push(el);
        pio.observe(el);
      });
      /* Jump-scroll safety: an anchor jump, restored scroll or a
         very fast flick can pass a photo without the observer
         reporting it as intersecting. Anything already reached is
         shown. Runs on timers/navigation events and on scroll only
         after 80px of movement, checking just the photos still
         waiting, so hero scrolling stays smooth. */
      var lastY = window.scrollY || 0, tick = false;
      function photoCheck(){
        tick = false;
        lastY = window.scrollY || 0;
        if (!waiting.length) return;
        var limit = window.innerHeight * 1.02;
        waiting.slice().forEach(function(el){
          if (el.getBoundingClientRect().top < limit) {
            showPhoto(el); pio.unobserve(el);
          }
        });
      }
      window.addEventListener("scroll", function(){
        if (!waiting.length || tick) return;
        if (Math.abs((window.scrollY || 0) - lastY) < 80) return;
        tick = true;
        requestAnimationFrame(photoCheck);
      }, { passive: true });
      window.addEventListener("resize", photoCheck, { passive: true });
      setTimeout(photoCheck, 400);
      setTimeout(photoCheck, 1600);
      window.addEventListener("load", photoCheck);
      window.addEventListener("pageshow", photoCheck);
      window.addEventListener("hashchange", function(){ setTimeout(photoCheck, 350); });
    } catch (e) {
      document.querySelectorAll(".img-wait").forEach(function(el){
        el.classList.add("img-in");
      });
    }
  })();

  // Hero parallax + scroll progress (passive + rAF-throttled; parallax
  // off for reduced motion and on phones, where moving the giant name
  // every scroll frame was the hero scroll lag. Measurements are
  // cached so a scroll frame reads no layout at all.)
  (function(){
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var smallScreen = window.matchMedia("(max-width: 768px)").matches;
    var hero = document.querySelector(".hero");
    var bar = document.getElementById("progress");
    var ticking = false, heroH = 0, maxScroll = 0;
    function measure(){
      heroH = hero ? hero.offsetHeight : 0;
      maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    }
    function update(){
      ticking = false;
      var y = window.scrollY || 0;
      if (bar) bar.style.transform = "scaleX(" + (maxScroll > 0 ? Math.min(y / maxScroll, 1) : 0) + ")";
      if (!reduced && !smallScreen && hero && y < heroH) {
        hero.style.setProperty("--py", Math.min(y * 0.14, 130) + "px");
      }
    }
    window.addEventListener("scroll", function(){
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", function(){ measure(); update(); }, { passive: true });
    window.addEventListener("load", function(){ measure(); update(); });
    measure();
    update();
    /* pause the scroll cue + marquee tickers while off screen */
    if ("IntersectionObserver" in window) {
      var pauseIO = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          en.target.classList.toggle("anim-paused", !en.isIntersecting);
        });
      }, { threshold: 0 });
      document.querySelectorAll(".hero, .marquee").forEach(function(el){ pauseIO.observe(el); });
    }
  })();

  /* ================= interactive layer ================= */
  (function(){
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    function buzz(ms){ if (!reduced && navigator.vibrate) { try { navigator.vibrate(ms); } catch(e){} } }

    /* ---- giant name: tap / hover -> 3D flip wave, scatter + reassemble ---- */
    var giant = document.querySelector(".giant");
    var letters = Array.prototype.slice.call(document.querySelectorAll(".giant .hl"));
    var flipBusyUntil = 0;
    function flipName(origin){
      if (reduced || !letters.length) return;
      var now = Date.now();
      if (now < flipBusyUntil) return;
      flipBusyUntil = now + 1250;
      if (giant) giant.classList.add("flipping");
      letters.forEach(function(el, i){
        var dist = Math.abs(i - origin);
        var dir = i === origin ? 0 : (i > origin ? 1 : -1);
        el.style.setProperty("--sx", (dir * (0.05 + dist * 0.045)).toFixed(3) + "em");
        el.style.setProperty("--sy", (-0.13 - dist * 0.035 - (i % 2) * 0.05).toFixed(3) + "em");
        el.style.setProperty("--sr", (dir * (5 + dist * 3) + (i % 2 ? -4 : 4)) + "deg");
        el.style.animationDelay = (dist * 85) + "ms";
        el.classList.remove("flip");
        void el.offsetWidth; /* restart animation */
        el.classList.add("flip");
      });
      setTimeout(function(){
        letters.forEach(function(el){ el.classList.remove("flip"); el.style.animationDelay = ""; });
        if (giant) giant.classList.remove("flipping");
      }, 1250);
    }
    letters.forEach(function(el, i){
      el.addEventListener("click", function(){ flipName(i); buzz(18); });
      if (finePointer) el.addEventListener("pointerenter", function(){ flipName(i); });
    });

    /* ---- skill rows: tap to light up (touch hover) ---- */
    var skillRows = document.querySelectorAll("#skillRows .skill");
    skillRows.forEach(function(row){
      row.addEventListener("click", function(){
        var was = row.classList.contains("tapped");
        skillRows.forEach(function(r){ r.classList.remove("tapped"); });
        if (!was) row.classList.add("tapped");
      });
    });

    /* ---- animated counters ---- */
    var counters = document.querySelectorAll("[data-count]");
    function runCounter(el){
      var target = parseInt(el.getAttribute("data-count"), 10);
      var from = parseInt(el.getAttribute("data-from") || "0", 10);
      if (reduced) { el.textContent = target; return; }
      el.textContent = from;
      var start = null, dur = 1300;
      function step(ts){
        if (!start) start = ts;
        var t = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(from + (target - from) * eased);
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function(c){ cio.observe(c); });
    } else {
      counters.forEach(runCounter);
    }

    /* ---- nav: highlight the section on screen ---- */
    var navLinks = {};
    document.querySelectorAll("nav a").forEach(function(a){
      navLinks[a.getAttribute("href").slice(1)] = a;
    });
    if ("IntersectionObserver" in window) {
      var nio = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (!en.isIntersecting) return;
          Object.keys(navLinks).forEach(function(k){
            navLinks[k].classList.remove("active");
            navLinks[k].removeAttribute("aria-current");
          });
          var link = navLinks[en.target.id];
          if (link) { link.classList.add("active"); link.setAttribute("aria-current","true"); }
        });
      }, { rootMargin: "-38% 0px -55% 0px" });
      ["about","skills","experience","services","languages","contact"].forEach(function(id){
        var sec = document.getElementById(id);
        if (sec) nio.observe(sec);
      });
    }

    /* ---- language switcher demo ---- */
    var LANGS = {
      ta: { greet: "வணக்கம்! நான் அர்னேஷ்.",
            line: "சமூக ஊடகப் பதிவுகள், மொழிபெயர்ப்பு மற்றும் எளிய இணையப் பக்கங்கள்.",
            note: "Tamil — Vanakkam! Naan Arnesh · I speak this language" },
      en: { greet: "Hello! I’m Arnesh.",
            line: "Social media posts, translation, and simple web pages.",
            note: "English — I speak this language" },
      si: { greet: "ආයුබෝවන්! මම අර්නේෂ්.",
            line: "සමාජ මාධ්‍ය සටහන්, පරිවර්තනය සහ සරල වෙබ් පිටු.",
            note: "Sinhala — Ayubowan! Mama Arnesh · I speak this language" },
      ml: { greet: "നമസ്കാരം! ഞാൻ അർനേഷ്.",
            line: "എനിക്ക് അടിസ്ഥാന മലയാളം സംസാരിക്കാൻ കഴിയും.",
            note: "Malayalam — Namaskaram! Njan Arnesh · A little, for talking" }
    };
    var greetEl = document.getElementById("langGreet");
    var lineEl = document.getElementById("langLine");
    var noteEl = document.getElementById("langNote");
    var stageEl = document.getElementById("langStage");
    var langBtns = document.querySelectorAll("[data-lang]");
    function setLang(code){
      var d = LANGS[code];
      if (!d || !greetEl) return;
      greetEl.textContent = d.greet;
      lineEl.textContent = d.line;
      noteEl.textContent = d.note;
      langBtns.forEach(function(b){
        b.setAttribute("aria-pressed", b.getAttribute("data-lang") === code ? "true" : "false");
      });
      if (stageEl && !reduced) {
        stageEl.classList.remove("swap");
        void stageEl.offsetWidth;
        stageEl.classList.add("swap");
      }
      buzz(8);
    }
    langBtns.forEach(function(b){
      b.addEventListener("click", function(){ setLang(b.getAttribute("data-lang")); });
    });

    /* ---- QA bug hunt ---- */
    var tiles = document.querySelectorAll(".phone .tile");
    var bugCount = document.getElementById("bugCount");
    var bugMsg = document.getElementById("bugMsg");
    var bugDots = document.querySelectorAll("#bugDots i");
    var found = 0, totalBugs = 3;
    function paintBugs(){
      if (bugCount) bugCount.textContent = found;
      bugDots.forEach(function(d, i){ d.classList.toggle("on", i < found); });
    }
    tiles.forEach(function(tile){
      tile.addEventListener("click", function(){
        var bug = tile.getAttribute("data-bug");
        if (bug) {
          if (tile.classList.contains("found")) {
            bugMsg.textContent = "You already found that one. " + (totalBugs - found) + " to go.";
            bugMsg.classList.remove("bad");
            return;
          }
          tile.classList.add("found");
          tile.setAttribute("aria-label", "Bug found: " + bug);
          found++;
          paintBugs();
          buzz([18, 40, 18]);
          bugMsg.classList.remove("bad");
          bugMsg.textContent = found === totalBugs
            ? "All 3 bugs found. That is QA — check the details before users do. Reset and try again, faster."
            : "Bug " + found + " of 3 found. " + bug;
        } else {
          tile.classList.remove("wrong");
          void tile.offsetWidth;
          tile.classList.add("wrong");
          bugMsg.classList.add("bad");
          bugMsg.textContent = "That part looks fine. Keep hunting — check spelling, numbers, and layout.";
        }
      });
    });
    var bugReset = document.getElementById("bugReset");
    if (bugReset) bugReset.addEventListener("click", function(){
      found = 0;
      tiles.forEach(function(t){ t.classList.remove("found","wrong"); t.removeAttribute("aria-label"); });
      paintBugs();
      bugMsg.classList.remove("bad");
      bugMsg.textContent = "Fresh screen, same 3 bugs. Tap a part to test it.";
    });

    /* ---- test case pass / fail demo ---- */
    var tcStatus = document.getElementById("tcStatus");
    var tcMsg = document.getElementById("tcMsg");
    var tcPass = document.getElementById("tcPass");
    var tcFail = document.getElementById("tcFail");
    function setResult(result){
      tcPass.setAttribute("aria-pressed", result === "pass" ? "true" : "false");
      tcFail.setAttribute("aria-pressed", result === "fail" ? "true" : "false");
      tcStatus.className = "tc-status" + (result ? " " + result : "");
      tcStatus.textContent = result === "pass" ? "Pass ✓" : result === "fail" ? "Fail ✕" : "Not run yet";
      tcMsg.classList.toggle("bad", result === "fail");
      tcMsg.textContent = result === "pass"
        ? "Result recorded: PASS. The app did what the test case expected."
        : result === "fail"
          ? "Result recorded: FAIL. Now I write a clear bug report — steps, expected, actual."
          : "Run the test in your mind, then tap Pass or Fail.";
      if (result) buzz(result === "pass" ? 14 : [14, 40, 14]);
    }
    if (tcPass && tcFail) {
      tcPass.addEventListener("click", function(){ setResult("pass"); });
      tcFail.addEventListener("click", function(){ setResult("fail"); });
      document.getElementById("tcReset").addEventListener("click", function(){ setResult(null); });
    }

    /* ---- services: swipe / drag + arrows + dots ---- */
    var svcGrid = document.getElementById("svcGrid");
    var svcCards = svcGrid ? svcGrid.querySelectorAll(".svc") : [];
    var svcDots = document.querySelectorAll("#svcDots i");
    function svcIndex(){
      if (!svcGrid || !svcCards.length) return 0;
      var step = svcCards[0].offsetWidth + 14;
      return Math.max(0, Math.min(svcCards.length - 1, Math.round(svcGrid.scrollLeft / step)));
    }
    function paintSvcDots(){
      var idx = svcIndex();
      svcDots.forEach(function(d, i){ d.classList.toggle("on", i === idx); });
    }
    function goSvc(idx){
      if (!svcGrid || !svcCards.length) return;
      idx = Math.max(0, Math.min(svcCards.length - 1, idx));
      svcGrid.scrollTo({ left: idx * (svcCards[0].offsetWidth + 14),
        behavior: reduced ? "auto" : "smooth" });
    }
    if (svcGrid) {
      var scrollTick = false;
      svcGrid.addEventListener("scroll", function(){
        if (!scrollTick) { scrollTick = true; requestAnimationFrame(function(){ scrollTick = false; paintSvcDots(); }); }
      }, { passive: true });
      var prev = document.getElementById("svcPrev"), next = document.getElementById("svcNext");
      if (prev) prev.addEventListener("click", function(){ goSvc(svcIndex() - 1); });
      if (next) next.addEventListener("click", function(){ goSvc(svcIndex() + 1); });
      /* mouse drag to scroll (touch keeps native swipe) */
      var dragging = false, dragX = 0, dragScroll = 0;
      svcGrid.addEventListener("pointerdown", function(e){
        if (e.pointerType !== "mouse" || svcGrid.scrollWidth <= svcGrid.clientWidth) return;
        dragging = true; dragX = e.clientX; dragScroll = svcGrid.scrollLeft;
        svcGrid.classList.add("dragging");
      });
      window.addEventListener("pointermove", function(e){
        if (!dragging) return;
        svcGrid.scrollLeft = dragScroll - (e.clientX - dragX);
      }, { passive: true });
      window.addEventListener("pointerup", function(){
        if (!dragging) return;
        dragging = false;
        svcGrid.classList.remove("dragging");
        goSvc(svcIndex());
      });
    }

    /* ---- tilt panels + magnetic buttons (fine pointers only) ---- */
    if (finePointer && !reduced) {
      document.querySelectorAll(".svc, .art, .lang-demo, .tc-card").forEach(function(panel){
        panel.addEventListener("pointermove", function(e){
          var r = panel.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          panel.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) +
            "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)";
        });
        panel.addEventListener("pointerleave", function(){ panel.style.transform = ""; });
      });
      document.querySelectorAll(".cta").forEach(function(btn){
        btn.addEventListener("pointermove", function(e){
          var r = btn.getBoundingClientRect();
          var x = e.clientX - r.left - r.width / 2;
          var y = e.clientY - r.top - r.height / 2;
          btn.style.transform = "translate(" + (x * 0.16).toFixed(1) + "px," +
            (y * 0.28 - 2).toFixed(1) + "px)";
        });
        btn.addEventListener("pointerleave", function(){ btn.style.transform = ""; });
      });
    }

    /* ---- cursor glow trail (fine pointer + larger screens only;
       on phones the full-screen blended canvas repainted while
       scrolling, so it is not created there at all) ---- */
    var canvas = document.getElementById("glowTrail");
    var smallScreen = window.matchMedia("(max-width: 768px)").matches;
    if (canvas && !reduced && finePointer && !smallScreen && canvas.getContext) {
      var ctx = canvas.getContext("2d");
      var particles = [], rafOn = false, lastX = -99, lastY = -99;
      function sizeCanvas(){
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      sizeCanvas();
      window.addEventListener("resize", sizeCanvas);
      function drawTrail(){
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        particles = particles.filter(function(pt){ return pt.life > 0; });
        particles.forEach(function(pt){
          pt.life -= 0.045;
          pt.r += 0.55;
          var a = Math.max(pt.life, 0) * 0.5;
          var g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r);
          g.addColorStop(0, "rgba(125,255,26," + a.toFixed(3) + ")");
          g.addColorStop(1, "rgba(125,255,26,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
        });
        if (particles.length) requestAnimationFrame(drawTrail);
        else { rafOn = false; ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
      }
      window.addEventListener("pointermove", function(e){
        var dx = e.clientX - lastX, dy = e.clientY - lastY;
        if (dx * dx + dy * dy < 180) return;
        lastX = e.clientX; lastY = e.clientY;
        particles.push({ x: e.clientX, y: e.clientY, r: e.pointerType === "touch" ? 16 : 22, life: 1 });
        if (particles.length > 42) particles.shift();
        if (!rafOn) { rafOn = true; requestAnimationFrame(drawTrail); }
      }, { passive: true });
    }


    /* ---- image parallax (gentle, rAF-throttled; desktop only —
       on phones the images sit still at their centre crop) ---- */
    var parImgs = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
    if (!reduced && !smallScreen && parImgs.length) {
      var parTick = false;
      function parUpdate(){
        parTick = false;
        var vh = window.innerHeight;
        parImgs.forEach(function(img){
          var r = img.parentElement.getBoundingClientRect();
          if (r.bottom < -80 || r.top > vh + 80) return;
          var prog = (r.top + r.height / 2 - vh / 2) / vh; /* -0.5..0.5-ish */
          img.style.setProperty("--par", (prog * -26).toFixed(1) + "px");
        });
      }
      window.addEventListener("scroll", function(){
        if (!parTick) { parTick = true; requestAnimationFrame(parUpdate); }
      }, { passive: true });
      window.addEventListener("resize", parUpdate);
      parUpdate();
    }

    /* ---- lightbox: tap any image to enlarge ---- */
    var lbItems = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
    var lb = document.getElementById("lightbox");
    var lbImg = document.getElementById("lbImg");
    var lbCaption = document.getElementById("lbCaption");
    var lbCount = document.getElementById("lbCount");
    var lbIndex = 0, lbLastFocus = null, lbToken = 0;
    function lbShow(i){
      lbIndex = (i + lbItems.length) % lbItems.length;
      var btn = lbItems[lbIndex];
      /* some tap targets are empty buttons over a sibling photo
         (hero, About frame): use that photo, never the previous one */
      var inner = btn.querySelector("img") ||
        (btn.parentElement ? btn.parentElement.querySelector("img") : null);
      var full = btn.getAttribute("data-full");
      lbImg.alt = inner ? inner.alt : "";
      lbCaption.innerHTML = btn.getAttribute("data-caption") || "";
      lbCount.textContent = (lbIndex + 1) + " / " + lbItems.length;
      /* Show the tapped photo itself straight away (it is already on
         the page, so it is cached), then swap in the full-size file
         once it has actually loaded. The dialog never sits black
         waiting on a lazy/hidden image load, and if the full file
         ever fails, the visible photo stays. */
      var token = ++lbToken;
      if (inner && inner.currentSrc) lbImg.src = inner.currentSrc;
      else if (inner) lbImg.src = inner.src;
      else if (full) lbImg.src = full;
      if (full) {
        var pre = new Image();
        pre.decoding = "async";
        pre.onload = function(){ if (token === lbToken) lbImg.src = full; };
        pre.onerror = function(){ /* keep the photo already shown */ };
        pre.src = full;
      }
    }
    function lbOpen(i, opener){
      lbLastFocus = opener || null;
      /* open first, then load: an image set while the dialog is still
         hidden can be deferred as "lazy" by phone browsers */
      lb.hidden = false;
      lb.classList.add("open");
      document.body.classList.add("lb-open");
      lbShow(i);
      document.getElementById("lbClose").focus();
      buzz(8);
    }
    function lbClose(){
      lbToken++; /* cancel any full-size swap still loading */
      lb.classList.remove("open");
      lb.hidden = true;
      document.body.classList.remove("lb-open");
      if (lbLastFocus) lbLastFocus.focus();
    }
    lbItems.forEach(function(btn, i){
      btn.addEventListener("click", function(){ lbOpen(i, btn); });
    });
    if (lb) {
      document.getElementById("lbClose").addEventListener("click", lbClose);
      document.getElementById("lbPrev").addEventListener("click", function(){ lbShow(lbIndex - 1); });
      document.getElementById("lbNext").addEventListener("click", function(){ lbShow(lbIndex + 1); });
      lb.addEventListener("click", function(e){ if (e.target === lb) lbClose(); });
      document.addEventListener("keydown", function(e){
        if (!lb.classList.contains("open")) return;
        if (e.key === "Escape") lbClose();
        else if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
        else if (e.key === "ArrowRight") lbShow(lbIndex + 1);
      });
      var touchX = null;
      lb.addEventListener("touchstart", function(e){ touchX = e.changedTouches[0].clientX; }, { passive: true });
      lb.addEventListener("touchend", function(e){
        if (touchX === null) return;
        var dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 48) lbShow(lbIndex + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }

    /* ---- contact message form -> Supabase ----
       Messages are inserted into the public.messages table in
       Arnesh's Supabase project (see database/supabase.sql in the
       downloadable project: Row Level Security ON, anonymous
       visitors may INSERT only — they cannot read messages).
       Keys live in window.SUPABASE_CONFIG above (js/config.js in
       the ZIP project). While the placeholders are still there,
       the form honestly says it is not connected yet and points
       visitors to LinkedIn. It never fakes sending. */
    var SB = window.SUPABASE_CONFIG || {};
    var supabaseReady =
      typeof SB.SUPABASE_URL === "string" &&
      /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(SB.SUPABASE_URL.trim()) &&
      typeof SB.SUPABASE_ANON_KEY === "string" &&
      SB.SUPABASE_ANON_KEY.trim().length > 20 &&
      SB.SUPABASE_ANON_KEY.indexOf("PASTE") === -1;

    var msgForm = document.getElementById("messageForm");
    if (msgForm) {
      var fName = document.getElementById("msgName");
      var fEmail = document.getElementById("msgEmail");
      var fSubject = document.getElementById("msgSubject");
      var fBody = document.getElementById("msgBody");
      var fCompany = document.getElementById("msgCompany");
      var sendBtn = document.getElementById("sendBtn");
      var formStatus = document.getElementById("formStatus");
      var msgCount = document.getElementById("msgCount");
      var LINKEDIN_URL = "https://www.linkedin.com/in/arnesh-karunagaran-656621333";
      var formNote = document.getElementById("formNote");
      if (!supabaseReady && formNote) {
        formNote.textContent = "Message form is being connected — LinkedIn is the fastest way to reach Arnesh right now.";
      }

      fBody.addEventListener("input", function(){
        msgCount.textContent = fBody.value.length + " / 2000";
      });

      function setError(input, errId, text){
        var err = document.getElementById(errId);
        if (text) {
          err.textContent = text;
          err.classList.add("show");
          input.setAttribute("aria-invalid", "true");
        } else {
          err.textContent = "";
          err.classList.remove("show");
          input.removeAttribute("aria-invalid");
        }
        return !text;
      }
      function validate(){
        var ok = true;
        ok = setError(fName, "errName",
          fName.value.trim().length >= 2 ? "" : "Please write your name (at least 2 letters).") && ok;
        ok = setError(fEmail, "errEmail",
          /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fEmail.value.trim()) ? "" :
          "Please write a correct email, like you@example.com — Arnesh replies to this address.") && ok;
        ok = setError(fBody, "errBody",
          fBody.value.trim().length >= 10 ? "" : "Please write a little more (at least 10 characters).") && ok;
        return ok;
      }
      [fName, fEmail, fBody].forEach(function(el){
        el.addEventListener("input", function(){
          el.removeAttribute("aria-invalid");
        });
      });

      function showStatus(kind, html){
        formStatus.className = "form-status show " + kind;
        formStatus.innerHTML = html;
      }
      function messageText(){
        return "Name: " + fName.value.trim() +
          "\nEmail: " + fEmail.value.trim() +
          "\nSubject: " + (fSubject.value.trim() || "Message from your portfolio") +
          "\n\n" + fBody.value.trim();
      }
      function notConnected(){
        var copyId = "copyMsgBtn";
        showStatus("bad",
          "<strong>Not sent yet — honestly.</strong> The Supabase database is not " +
          "connected to this website copy yet, so nothing was delivered. " +
          "Please send it on <a href=\"" + LINKEDIN_URL + "\" target=\"_blank\" rel=\"noopener\">LinkedIn ↗</a> " +
          "or <button type=\"button\" class=\"mini-btn\" id=\"" + copyId + "\">Copy my message</button> " +
          "and paste it there. Your words stay in the boxes above — nothing is lost.");
        var btn = document.getElementById(copyId);
        if (btn) btn.addEventListener("click", function(){
          function done(ok){ btn.textContent = ok ? "Copied ✓" : "Copy failed — select and copy manually"; }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(messageText()).then(function(){ done(true); }, function(){ done(false); });
          } else done(false);
        });
      }

      msgForm.addEventListener("submit", function(e){
        e.preventDefault();
        formStatus.className = "form-status";
        formStatus.innerHTML = "";
        if (fCompany.value) return; /* spam bot filled the honeypot */
        if (!validate()) {
          showStatus("bad", "Please fix the red boxes above, then tap Send again.");
          var firstBad = msgForm.querySelector("[aria-invalid='true']");
          if (firstBad) firstBad.focus();
          return;
        }

        if (supabaseReady && window.supabase && window.supabase.createClient) {
          sendBtn.disabled = true;
          sendBtn.textContent = "Sending\u2026";
          var client = window.supabase.createClient(
            SB.SUPABASE_URL.trim(), SB.SUPABASE_ANON_KEY.trim());
          client.from("messages").insert([{
            name: fName.value.trim(),
            email: fEmail.value.trim(),
            subject: fSubject.value.trim(),
            message: fBody.value.trim()
          }]).then(function(result){
            if (result.error) throw result.error;
            showStatus("ok", "<strong>Message sent \u2713</strong> Thank you. " +
              "Arnesh will reply to your email address.");
            msgForm.reset();
            msgCount.textContent = "0 / 2000";
            buzz(16);
          }).catch(function(){
            showStatus("bad", "<strong>Could not send just now.</strong> Please check your " +
              "internet and try again, or message Arnesh on " +
              "<a href=\"" + LINKEDIN_URL + "\" target=\"_blank\" rel=\"noopener\">LinkedIn \u2197</a>. " +
              "Your message is still in the boxes above.");
          }).then(function(){
            sendBtn.disabled = false;
            sendBtn.textContent = "Send message \u2192";
          });
        } else {
          notConnected();
        }
      });
    }

    /* ---- copy LinkedIn link with feedback ---- */
    var copyBtn = document.getElementById("copyLinkedIn");
    var copyFeedback = document.getElementById("copyFeedback");
    var LINKEDIN = "https://www.linkedin.com/in/arnesh-karunagaran-656621333";
    function copyDone(ok){
      copyBtn.textContent = ok ? "Copied ✓" : "Copy profile address";
      copyFeedback.textContent = ok ? "LinkedIn address copied — paste it anywhere." :
        "Copy did not work here — tap the LinkedIn button instead.";
      buzz(ok ? 14 : 30);
      setTimeout(function(){
        copyBtn.textContent = "Copy profile address";
        copyFeedback.textContent = "";
      }, 3200);
    }
    if (copyBtn) copyBtn.addEventListener("click", function(){
      function fallback(){
        var ta = document.createElement("textarea");
        ta.value = LINKEDIN;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch(e) { ok = false; }
        document.body.removeChild(ta);
        copyDone(ok);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(LINKEDIN).then(function(){ copyDone(true); }, fallback);
      } else fallback();
    });
  })();

  /* ---- magnetic hover (Framer-style): buttons + nav lean toward
     the cursor. Desktop fine-pointer only, off for reduced motion;
     phones never run this, so touch scrolling stays smooth. ---- */
  (function(){
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var els = document.querySelectorAll(".cta, .mini-btn, .lang-btns button, nav a, .brand");
    Array.prototype.forEach.call(els, function(el){
      el.classList.add("magnetic");
      var raf = null;
      el.addEventListener("pointermove", function(e){
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function(){
          el.style.transform = "translate(" + (x * 10).toFixed(1) + "px," +
            (y * 7).toFixed(1) + "px)";
        });
      });
      el.addEventListener("pointerleave", function(){
        if (raf) cancelAnimationFrame(raf);
        el.style.transform = "";
      });
    });
  })();
