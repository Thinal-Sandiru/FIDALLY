(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Navigation: mobile drawer, scroll glass, progress bar, active spy ── */
  const nav = $("#siteNav");
  const menuBtn = $("#menu");
  const linksEl = $("#links");
  const progressBar = $("#scrollProgress");

  const setMenuOpen = (open) => {
    if (!menuBtn || !linksEl) return;
    linksEl.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      setMenuOpen(!linksEl.classList.contains("open"));
    });
  }
  $$("#links a").forEach((a) =>
    a.addEventListener("click", () => setMenuOpen(false)),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenuOpen(false);
  });

  const navLinks = $$("#links a[href^='#']:not(.nav-cta)");
  const spySections = navLinks
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 24);
    if (progressBar) {
      const max =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      progressBar.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }

    let activeId = "";
    for (const sec of spySections) {
      if (sec.getBoundingClientRect().top <= 130) activeId = sec.id;
    }
    navLinks.forEach((a) =>
      a.classList.toggle("active", a.getAttribute("href") === `#${activeId}`),
    );
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── Scroll Reveal + Staggered Ripple Cascade ── */
  $$(".rv .stats, .rv .feat.bento, .rv .guarantees").forEach((grid) => {
    [...grid.children].forEach((child, idx) => {
      child.style.setProperty("--stagger", `${idx * 70}ms`);
    });
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  $$(".rv").forEach((el) => revealObserver.observe(el));

  /* ── ZENTRA Aperture Iris Reveal on Scroll into #team ── */
  const teamSec = $("#team");
  const replayApertureBtn = $("#replayAperture");
  const splashEl = $("#splash");
  let apertureDoneTimer = null;
  let teamRevealed = false;
  let splashReady =
    !splashEl ||
    splashEl.classList.contains("is-done") ||
    splashEl.classList.contains("is-gone");

  const triggerTeamAperture = () => {
    if (!teamSec) return;
    clearTimeout(apertureDoneTimer);
    teamRevealed = true;
    if (reducedMotion) {
      teamSec.classList.add("aperture-open", "aperture-done");
      return;
    }
    teamSec.classList.remove("aperture-open", "aperture-done");
    void teamSec.offsetWidth;
    teamSec.classList.add("aperture-open");
    apertureDoneTimer = setTimeout(() => {
      teamSec.classList.add("aperture-done");
    }, 1080);
  };

  const resetTeamAperture = () => {
    if (!teamSec || reducedMotion || !teamRevealed) return;
    clearTimeout(apertureDoneTimer);
    teamRevealed = false;
    teamSec.classList.remove("aperture-open", "aperture-done");
  };

  const checkTeamAperture = () => {
    if (!teamSec) return;
    if (reducedMotion) {
      teamSec.classList.add("aperture-open", "aperture-done");
      return;
    }
    const rect = teamSec.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const visH = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));

    if (visH === 0) {
      resetTeamAperture();
      return;
    }

    if (!splashReady || teamRevealed) return;

    const needed = Math.min(rect.height * 0.48, vh * 0.52);
    if (visH >= needed) {
      triggerTeamAperture();
    }
  };

  if (teamSec) {
    /* Pre-decode all 5 team portraits + aperture icon ahead of scroll so all cards reveal instantly at 60fps */
    $$("#team .member-photo img, #team .aperture-blade").forEach((img) => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    });
    window.addEventListener("scroll", checkTeamAperture, { passive: true });
    window.addEventListener("resize", checkTeamAperture, { passive: true });
    window.addEventListener(
      "fidally:splash-done",
      () => {
        splashReady = true;
        checkTeamAperture();
      },
      { once: true },
    );
    setTimeout(() => {
      if (!splashReady) {
        splashReady = true;
        checkTeamAperture();
      }
    }, 4500);
    checkTeamAperture();
  }

  replayApertureBtn?.addEventListener("click", () => {
    splashReady = true;
    triggerTeamAperture();
  });

  /* ── Stat Count-Up ── */
  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        statObserver.unobserve(entry.target);
        const el = entry.target;
        const target = Number(el.dataset.n || 0);
        const pre = el.dataset.pre || "";
        const suf = el.dataset.suf || "";
        if (reducedMotion) {
          el.textContent = `${pre}${target}${suf}`;
          return;
        }
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min((now - t0) / 1300, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.max(1, Math.round(target * eased));
          el.textContent = `${pre}${p < 1 ? val : target}${suf}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.55 },
  );
  $$(".stat strong").forEach((el) => statObserver.observe(el));

  /* ── Original Hero Canvas: Flowing Acoustic Silk Ribbons ── */
  (() => {
    const canvas = $("#net");
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const heroSec = $("#hero");
    if (heroSec) {
      heroSec.addEventListener(
        "pointermove",
        (e) => {
          const rect = canvas.getBoundingClientRect();
          pointer.tx = (e.clientX - rect.left) / (rect.width || 1);
          pointer.ty = (e.clientY - rect.top) / (rect.height || 1);
        },
        { passive: true },
      );
      heroSec.addEventListener("pointerleave", () => {
        pointer.tx = 0.5;
        pointer.ty = 0.5;
      });
    }

    const ribbons = [
      { yFrac: 0.34, amp: 34, freq: 0.0042, speed: 0.55, color: "rgba(56, 189, 248, 0.24)", lw: 1.8 },
      { yFrac: 0.48, amp: 44, freq: 0.0031, speed: -0.42, color: "rgba(37, 99, 235, 0.3)", lw: 2.2 },
      { yFrac: 0.56, amp: 28, freq: 0.0056, speed: 0.72, color: "rgba(125, 211, 252, 0.16)", lw: 1.3 },
      { yFrac: 0.68, amp: 38, freq: 0.0038, speed: -0.6, color: "rgba(99, 102, 241, 0.2)", lw: 1.5 },
      { yFrac: 0.78, amp: 22, freq: 0.0064, speed: 0.48, color: "rgba(34, 211, 238, 0.14)", lw: 1.1 },
    ];

    const startTime = performance.now();
    const draw = (now) => {
      const t = (now - startTime) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx.clearRect(0, 0, w, h);

      for (const rb of ribbons) {
        const baseY = h * rb.yFrac + (pointer.y - 0.5) * 34;
        ctx.beginPath();
        ctx.strokeStyle = rb.color;
        ctx.lineWidth = rb.lw;

        for (let x = 0; x <= w; x += 14) {
          const nx = x / (w || 1);
          const distCursor = Math.exp(-Math.pow((nx - pointer.x) * 3.2, 2));
          const env = Math.sin(nx * Math.PI);
          const wave =
            Math.sin(x * rb.freq + t * rb.speed) * rb.amp * (0.65 + distCursor * 0.65) +
            Math.cos(x * rb.freq * 1.7 - t * rb.speed * 0.8) * (rb.amp * 0.34);
          const y = baseY + wave * (0.45 + 0.55 * env);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  })();

  /* ── Hero Interactive Device: 3D tilt, mode sync & interactive speech ── */
  const heroStage = $("#heroStage");
  const heroDevice = $("#heroDevice");
  const heroHud = $("#heroHud");
  const heroSpeech = $("#heroSpeech");
  const chipModeText = $("#chipModeText");

  const pulseChip = (selector) => {
    const chip = $(selector);
    if (!chip) return;
    chip.classList.add("pulse-hi");
    setTimeout(() => chip.classList.remove("pulse-hi"), 1200);
  };

  if (heroStage && heroDevice && !reducedMotion) {
    heroStage.addEventListener("pointermove", (e) => {
      const rect = heroStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroDevice.style.transform = `rotateY(${nx * 14}deg) rotateX(${-ny * 10}deg)`;
    });
    heroStage.addEventListener("pointerleave", () => {
      heroDevice.style.transform = "";
    });
  }

  const GREETINGS = [
    "Hi! Ready to hear about your day?",
    "Want me to log a diary note or set a reminder?",
    "I'm here whenever you need a calm check-in.",
  ];
  let greetIdx = 0;
  let greetTimer = null;

  const greetBtn = $("#heroGreetBtn");
  if (greetBtn && heroDevice) {
    greetBtn.addEventListener("click", () => {
      clearTimeout(greetTimer);
      heroDevice.classList.remove("is-greeting");
      void heroDevice.offsetWidth;
      heroDevice.classList.add("is-greeting");
      if ($("#telVoice")) $("#telVoice").textContent = "Listening";
      if (heroSpeech) {
        heroSpeech.textContent = GREETINGS[greetIdx++ % GREETINGS.length];
        heroSpeech.classList.add("show");
      }
      if (heroHud) {
        const prev = heroHud.textContent;
        heroHud.textContent = "HELLO · LISTENING TO YOU";
        greetTimer = setTimeout(() => {
          heroDevice.classList.remove("is-greeting");
          heroSpeech?.classList.remove("show");
          heroHud.textContent = prev;
          if ($("#telVoice")) $("#telVoice").textContent = "Ready";
        }, 2800);
      }
    });
  }

  /* ── Modes + Guided Breathing + Wellness Soundscapes (Web Audio API) ── */
  const MODES = {
    Study: {
      title: "Study Mode",
      badge: "FOCUS PROFILE",
      desc: "Minimizes distractions with only priority reminders, a calm voice cadence, and a gentle focus atmosphere.",
      specs: [
        ["Display", "Crisp low-glare status"],
        ["Voice Tone", "Clear & concise"],
        ["Notifications", "Priority reminders only"],
        ["Wellness Cue", "25-min gentle break nudges"],
      ],
      suggestedIdx: 1,
      suggestedLabel: "Suggested wellness audio: Focus Flow",
      lcdTop: "STUDY MODE",
      lcdSub: "FOCUS · LOCAL SYNC",
      chip: "Study Mode active",
    },
    Sleep: {
      title: "Sleep Mode",
      badge: "NIGHT PROFILE",
      desc: "Dims the front display, softens FIDALLY's voice, quiets alerts overnight, and prepares soothing bedtime soundscapes.",
      specs: [
        ["Display", "Ultra-dim warm glow"],
        ["Voice Tone", "Soft & unhurried"],
        ["Notifications", "Muted until wake-up"],
        ["Wellness Cue", "Wind-down breathing ready"],
      ],
      suggestedIdx: 4,
      suggestedLabel: "Suggested wellness audio: Night Drift",
      lcdTop: "SLEEP MODE",
      lcdSub: "DIMMED · QUIET HOURS",
      chip: "Sleep Mode active",
    },
  };

  let currentMode = "Study";

  const setMode = (key) => {
    const cfg = MODES[key];
    if (!cfg) return;
    currentMode = key;

    if ($("#mt")) $("#mt").textContent = cfg.title;
    if ($("#modeBadge")) $("#modeBadge").textContent = cfg.badge;
    if ($("#md")) $("#md").textContent = cfg.desc;
    if ($("#modeSuggestLabel")) $("#modeSuggestLabel").textContent = cfg.suggestedLabel;

    const specsEl = $("#modeSpecs");
    if (specsEl) {
      specsEl.innerHTML = cfg.specs
        .map(
          ([k, v]) =>
            `<div class="mode-spec"><dt>${k}</dt><dd>${v}</dd></div>`,
        )
        .join("");
    }

    $$(".tab[data-m]").forEach((btn) => {
      const on = btn.dataset.m === key;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-selected", String(on));
    });
    $$(".hq-btn[data-hero-mode]").forEach((btn) =>
      btn.classList.toggle("on", btn.dataset.heroMode === key),
    );

    if (heroDevice) heroDevice.classList.toggle("sleep-mode", key === "Sleep");
    if (heroHud) heroHud.textContent = `${cfg.lcdTop} · ${cfg.lcdSub}`;
    if ($("#telMode")) $("#telMode").textContent = cfg.title;
    if (chipModeText) {
      chipModeText.textContent = cfg.chip;
      pulseChip("#chipMode");
    }
  };

  $$(".tab[data-m]").forEach((btn) =>
    btn.addEventListener("click", () => setMode(btn.dataset.m)),
  );
  $$(".hq-btn[data-hero-mode]").forEach((btn) =>
    btn.addEventListener("click", () => setMode(btn.dataset.heroMode)),
  );
  setMode("Study");

  // 4-4-4 Calm Breathing Wellness Guide
  const breatheOrb = $("#breatheOrb");
  const breathePhase = $("#breathePhase");
  const breatheHint = $("#breatheHint");
  const breatheToggle = $("#breatheToggle");
  let breatheTimer = null;
  let breatheStep = 0;

  const BREATHE_STEPS = [
    { cls: "inhale", title: "Breathe in… (4s)", hint: "Slowly fill your lungs" },
    { cls: "hold", title: "Hold gently… (4s)", hint: "Relax your shoulders" },
    { cls: "exhale", title: "Breathe out… (4s)", hint: "Release the tension" },
  ];

  const stopBreathing = () => {
    clearInterval(breatheTimer);
    breatheTimer = null;
    if (breatheOrb) breatheOrb.className = "breathe-orb";
    if (breathePhase) breathePhase.textContent = "4-4-4 Calm Breathing";
    if (breatheHint)
      breatheHint.textContent =
        "Guided wellness pause whenever you feel overwhelmed";
    if (breatheToggle) breatheToggle.textContent = "Start reset";
  };

  const runBreatheStep = () => {
    const s = BREATHE_STEPS[breatheStep % BREATHE_STEPS.length];
    if (breatheOrb) breatheOrb.className = `breathe-orb ${s.cls}`;
    if (breathePhase) breathePhase.textContent = s.title;
    if (breatheHint) breatheHint.textContent = s.hint;
    breatheStep++;
  };

  if (breatheToggle) {
    breatheToggle.addEventListener("click", () => {
      if (breatheTimer) {
        stopBreathing();
      } else {
        breatheStep = 0;
        breatheToggle.textContent = "Stop";
        runBreatheStep();
        breatheTimer = setInterval(runBreatheStep, 4000);
      }
    });
  }

  /* ── Procedural Web Audio Ambient Soundscape Engine (Zero 404s!) ── */
  const TRACKS = [
    { name: "Calm Morning", mood: "Happy", notes: [261.63, 329.63, 392.0, 493.88], wave: "sine", noise: 0.015, tempo: 2400 },
    { name: "Focus Flow", mood: "Focus", notes: [220.0, 261.63, 329.63, 392.0], wave: "triangle", noise: 0.02, tempo: 1800 },
    { name: "Deep Study", mood: "Focus", notes: [196.0, 246.94, 293.66, 369.99], wave: "sine", noise: 0.025, tempo: 2100 },
    { name: "Rainy Window", mood: "Calm", notes: [174.61, 220.0, 261.63, 329.63], wave: "sine", noise: 0.085, tempo: 2900 },
    { name: "Night Drift", mood: "Sleep", notes: [146.83, 185.0, 220.0, 277.18], wave: "sine", noise: 0.03, tempo: 3400 },
    { name: "Soft Piano", mood: "Calm", notes: [261.63, 293.66, 329.63, 392.0, 440.0], wave: "triangle", noise: 0.01, tempo: 1950 },
    { name: "Ocean Breath", mood: "Calm", notes: [164.81, 207.65, 246.94, 329.63], wave: "sine", noise: 0.095, tempo: 3200 },
    { name: "Lo-fi Evening", mood: "Focus", notes: [196.0, 233.08, 293.66, 349.23], wave: "triangle", noise: 0.045, tempo: 1700 },
    { name: "Sunny Walk", mood: "Happy", notes: [293.66, 369.99, 440.0, 554.37], wave: "triangle", noise: 0.012, tempo: 1850 },
    { name: "Starlight", mood: "Sleep", notes: [130.81, 164.81, 196.0, 246.94], wave: "sine", noise: 0.028, tempo: 3600 },
  ];

  const synth = {
    ctx: null,
    master: null,
    nodes: [],
    noteTimer: null,
    volume: 0.55,
    ensure() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume * 0.28;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return true;
    },
    setVolume(v) {
      this.volume = v;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(v * 0.28, this.ctx.currentTime, 0.08);
      }
    },
    stop() {
      clearInterval(this.noteTimer);
      this.noteTimer = null;
      this.nodes.forEach((n) => {
        try {
          if (n.stop) n.stop();
          if (n.disconnect) n.disconnect();
        } catch {
          // Node may already be stopped
        }
      });
      this.nodes = [];
    },
    start(track) {
      if (!this.ensure()) return;
      this.stop();
      const now = this.ctx.currentTime;

      // Warm sustained harmonic pad
      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = "lowpass";
      padFilter.frequency.value = 620;
      padFilter.connect(this.master);
      this.nodes.push(padFilter);

      track.notes.slice(0, 3).forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = track.wave;
        osc.frequency.value = freq * 0.5;
        osc.detune.value = (idx - 1) * 4;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14 / (idx + 1), now + 1.1);
        osc.connect(gain);
        gain.connect(padFilter);
        osc.start(now);
        this.nodes.push(osc, gain);
      });

      // Soft filtered ambient texture (rain / ocean breath)
      if (track.noise > 0) {
        const len = this.ctx.sampleRate * 2;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99 * b0 + white * 0.055;
          b1 = 0.96 * b1 + b0 * 0.25;
          data[i] = b1;
        }
        const noiseSrc = this.ctx.createBufferSource();
        noiseSrc.buffer = buf;
        noiseSrc.loop = true;

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = track.noise > 0.06 ? 780 : 420;

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(track.noise, now + 1.2);

        noiseSrc.connect(lp);
        lp.connect(nGain);
        nGain.connect(this.master);
        noiseSrc.start(now);
        this.nodes.push(noiseSrc, lp, nGain);
      }

      // Gentle melodic chime / arpeggio pulses
      let step = 0;
      const playChime = () => {
        if (!this.ctx || this.ctx.state !== "running") return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        const note = track.notes[step % track.notes.length];
        step++;
        osc.type = "sine";
        osc.frequency.value = note * (step % 3 === 0 ? 2 : 1);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.11, t + 0.14);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        osc.connect(env);
        env.connect(this.master);
        osc.start(t);
        osc.stop(t + 2.5);
      };
      playChime();
      this.noteTimer = setInterval(playChime, track.tempo);
    },
  };

  let curTrack = -1;
  let playing = false;
  let activeMood = "All";
  let elapsedSec = 0;
  let elapsedTimer = null;

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const updatePlayerUI = () => {
    const eq = $("#eq");
    const pp = $("#pp");
    const status = $("#audioStatus");
    if (eq) eq.classList.toggle("on", playing);
    if (pp) pp.classList.toggle("is-playing", playing);
    if (status) status.textContent = playing ? "Playing Live Audio" : "Web Audio Ready";
    $$("#tracks button").forEach((b) =>
      b.classList.toggle("on", Number(b.dataset.idx) === curTrack),
    );
  };

  const startClock = () => {
    clearInterval(elapsedTimer);
    elapsedTimer = setInterval(() => {
      if (!playing) return;
      elapsedSec++;
      if ($("#nowTime")) $("#nowTime").textContent = formatTime(elapsedSec);
    }, 1000);
  };

  const playTrack = (idx) => {
    const track = TRACKS[idx];
    if (!track) return;
    curTrack = idx;
    playing = true;
    elapsedSec = 0;
    if ($("#np")) $("#np").textContent = track.name;
    if ($("#ns")) $("#ns").textContent = `Track ${idx + 1} of 10 · ${track.mood}`;
    if ($("#nowTime")) $("#nowTime").textContent = "0:00";
    synth.start(track);
    startClock();
    updatePlayerUI();
  };

  const togglePlay = () => {
    if (curTrack < 0) return playTrack(0);
    playing = !playing;
    if (playing) {
      synth.start(TRACKS[curTrack]);
      startClock();
    } else {
      synth.stop();
      clearInterval(elapsedTimer);
    }
    updatePlayerUI();
  };

  const renderTracks = () => {
    const list = $("#tracks");
    if (!list) return;
    list.innerHTML = "";
    TRACKS.forEach((tr, idx) => {
      if (activeMood !== "All" && tr.mood !== activeMood) return;
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.idx = String(idx);
      btn.innerHTML = `<span>${idx + 1}. ${tr.name}</span><span class="track-mood">${tr.mood}</span>`;
      btn.addEventListener("click", () => playTrack(idx));
      li.appendChild(btn);
      list.appendChild(li);
    });
    updatePlayerUI();
  };

  $$("#moodFilters .mf").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeMood = btn.dataset.mood;
      $$("#moodFilters .mf").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
      renderTracks();
    });
  });

  if ($("#pp")) $("#pp").addEventListener("click", togglePlay);
  if ($("#prevTrack")) {
    $("#prevTrack").addEventListener("click", () =>
      playTrack(curTrack <= 0 ? TRACKS.length - 1 : curTrack - 1),
    );
  }
  if ($("#nextTrack")) {
    $("#nextTrack").addEventListener("click", () =>
      playTrack(curTrack < 0 ? 0 : (curTrack + 1) % TRACKS.length),
    );
  }
  if ($("#playSuggested")) {
    $("#playSuggested").addEventListener("click", () => {
      playTrack(MODES[currentMode].suggestedIdx);
    });
  }

  const volSlider = $("#volSlider");
  const volVal = $("#volVal");
  if (volSlider) {
    volSlider.addEventListener("input", () => {
      const pct = Number(volSlider.value);
      if (volVal) volVal.textContent = `${pct}%`;
      synth.setVolume(pct / 100);
    });
  }
  renderTracks();

  /* ── Interactive Conversation-to-Action Demo ── */
  const chatEl = $("#chat");
  const outEl = $("#out");
  const chatForm = $("#chatForm");
  const chatInput = $("#chatInput");

  let demoRun = 0;
  let savedItems = [];
  let outFilter = "all";
  let itemIdSeq = 1;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const nowLabel = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const escapeHtml = (str) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const renderSaved = () => {
    if (!outEl) return;
    const diaryCnt = savedItems.filter((i) => i.type === "diary").length;
    const remCnt = savedItems.filter((i) => i.type === "reminder").length;
    if ($("#cntAll")) $("#cntAll").textContent = String(savedItems.length);
    if ($("#cntDiary")) $("#cntDiary").textContent = String(diaryCnt);
    if ($("#cntRem")) $("#cntRem").textContent = String(remCnt);

    const visible =
      outFilter === "all"
        ? savedItems
        : savedItems.filter((i) => i.type === outFilter);

    if (!visible.length) {
      outEl.innerHTML =
        '<div class="empty">Waiting for your confirmation… Approve a suggestion from FIDALLY to see it appear here.</div>';
      return;
    }

    outEl.innerHTML = "";
    visible.forEach((item) => {
      const card = document.createElement("div");
      card.className = "card";
      const isRem = item.type === "reminder";
      card.innerHTML = `
        <div class="card-top">
          <span class="card-kind ${isRem ? "is-reminder" : ""}">${isRem ? "Reminder" : "Diary"}</span>
          <span class="ok">Approved ✓</span>
        </div>
        <p class="card-text">${escapeHtml(item.text)}</p>
        <div class="card-foot">
          <span class="card-time">${item.time}</span>
          <div class="card-tools">
            <button type="button" class="card-tool edit">Edit</button>
            <button type="button" class="card-tool del">Delete</button>
          </div>
        </div>
      `;

      const editBtn = card.querySelector(".edit");
      const delBtn = card.querySelector(".del");
      const textEl = card.querySelector(".card-text");

      editBtn.addEventListener("click", () => {
        if (card.querySelector(".card-edit-input")) return;
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "card-edit-input";
        inp.value = item.text;
        textEl.replaceWith(inp);
        inp.focus();
        const commit = () => {
          const next = inp.value.trim();
          if (next) item.text = next;
          renderSaved();
        };
        inp.addEventListener("blur", commit);
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") renderSaved();
        });
      });

      delBtn.addEventListener("click", () => {
        savedItems = savedItems.filter((x) => x.id !== item.id);
        renderSaved();
      });

      outEl.appendChild(card);
    });
  };

  $$("#outFilter .fp").forEach((btn) => {
    btn.addEventListener("click", () => {
      outFilter = btn.dataset.filter;
      $$("#outFilter .fp").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
      renderSaved();
    });
  });

  const appendMessage = (cls, text) => {
    if (!chatEl) return null;
    const d = document.createElement("div");
    d.className = `msg ${cls}`;
    d.textContent = text;
    chatEl.appendChild(d);
    chatEl.scrollTop = chatEl.scrollHeight;
    return d;
  };

  const commitActions = (actions) => {
    actions.forEach((act) => {
      savedItems.unshift({
        id: itemIdSeq++,
        type: act.type,
        text: act.text,
        time: nowLabel(),
      });
      pulseChip(act.type === "reminder" ? "#chipReminder" : "#chipDiary");
    });
    renderSaved();
  };

  const parseUserPrompt = (text) => {
    const low = text.toLowerCase();

    if (low.includes("sleep mode") || low.includes("ready to rest")) {
      return {
        reply:
          "Switching to Sleep Mode now—dimming the display and softening notifications. Want me to save a quick evening check-in to your diary?",
        mode: "Sleep",
        actions: [
          { type: "diary", text: "Wound down for the night and enabled Sleep Mode." },
        ],
      };
    }

    if (low.includes("study mode") || low.includes("focus mode")) {
      return {
        reply:
          "Study Mode is on. Only priority reminders will come through. Would you like me to log this study session?",
        mode: "Study",
        actions: [
          { type: "diary", text: "Started a focused study session in Study Mode." },
        ],
      };
    }

    const actions = [];
    if (
      low.includes("remind") ||
      low.includes("tomorrow") ||
      low.includes("friday") ||
      low.includes("appointment") ||
      low.includes("submit") ||
      /\b\d{1,2}\s*(am|pm)\b/i.test(text)
    ) {
      const cleaned = text
        .replace(/.*remind me (to |about )?/i, "")
        .replace(/\.$/, "")
        .trim();
      actions.push({
        type: "reminder",
        text: cleaned.charAt(0).toUpperCase() + cleaned.slice(1),
      });
    }

    if (
      !actions.length ||
      low.includes("today") ||
      low.includes("study") ||
      low.includes("walk") ||
      low.includes("felt") ||
      low.includes("day")
    ) {
      actions.push({
        type: "diary",
        text: text.length > 130 ? `${text.slice(0, 127)}…` : text,
      });
    }

    const summary =
      actions.length === 2
        ? "Got it. Shall I add that reminder and save today's summary in your diary?"
        : actions[0].type === "reminder"
          ? "Got it. Shall I save this reminder to your schedule?"
          : "Thanks for sharing that. Shall I save this reflection in your diary?";

    return { reply: summary, actions };
  };

  const handleInteractivePrompt = async (text) => {
    demoRun++; // Cancel any auto-replay in progress
    appendMessage("u", text);
    await sleep(420);

    const { reply, mode, actions } = parseUserPrompt(text);
    if (mode) setMode(mode);

    const msgEl = appendMessage("a", reply);
    if (!msgEl || !actions.length) return;

    const card = document.createElement("div");
    card.className = "consent-card";
    card.innerHTML = `
      <div class="consent-preview">
        ${actions
          .map(
            (a) =>
              `<div class="consent-row"><strong>${a.type}</strong>${escapeHtml(a.text)}</div>`,
          )
          .join("")}
      </div>
      <div class="consent-actions">
        <button type="button" class="consent-btn approve">Approve &amp; Save</button>
        <button type="button" class="consent-btn decline">Decline</button>
      </div>
    `;

    const actionsWrap = card.querySelector(".consent-actions");
    card.querySelector(".approve").addEventListener("click", () => {
      commitActions(actions);
      actionsWrap.innerHTML =
        '<span class="consent-done">Saved with your approval ✓</span>';
    });
    card.querySelector(".decline").addEventListener("click", () => {
      actionsWrap.innerHTML =
        '<span class="consent-done declined">Not saved — kept private</span>';
    });

    msgEl.appendChild(card);
    chatEl.scrollTop = chatEl.scrollHeight;
  };

  async function runGuidedDemo() {
    const id = ++demoRun;
    if (!chatEl) return;
    chatEl.innerHTML = "";
    savedItems = [];
    renderSaved();

    const say = async (cls, txt, wait) => {
      if (id !== demoRun) return false;
      appendMessage(cls, txt);
      await sleep(wait);
      return id === demoRun;
    };

    if (
      !(await say(
        "u",
        "I had a long study session today, and please remind me about my dentist on Friday at 4.",
        1100,
      ))
    )
      return;
    if (
      !(await say(
        "a",
        "Got it. Shall I add the reminder and save today's summary in your diary?",
        1100,
      ))
    )
      return;
    if (!(await say("u", "Yes, please.", 700))) return;
    if (id !== demoRun) return;

    commitActions([
      { type: "reminder", text: "Friday, 4:00 PM · Dentist appointment" },
    ]);
    await sleep(550);
    if (id !== demoRun) return;
    commitActions([
      {
        type: "diary",
        text: "A long, focused study session today. Dentist booked for Friday.",
      },
    ]);
  }

  if (chatEl) {
    const demoObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          demoObserver.disconnect();
          runGuidedDemo();
        }
      },
      { threshold: 0.35 },
    );
    demoObserver.observe(chatEl);
  }

  if ($("#replay")) $("#replay").addEventListener("click", runGuidedDemo);
  if ($("#clearChat")) {
    $("#clearChat").addEventListener("click", () => {
      demoRun++;
      if (chatEl) chatEl.innerHTML = "";
      savedItems = [];
      renderSaved();
    });
  }

  $$(".prompt-chip").forEach((chip) => {
    chip.addEventListener("click", () =>
      handleInteractivePrompt(chip.dataset.prompt),
    );
  });

  if (chatForm && chatInput) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      chatInput.value = "";
      handleInteractivePrompt(val);
    });
  }

  /* ── Hardware Architecture Hotspots ── */
  const HW_DATA = {
    mic: {
      badge: "01 · AUDIO INPUT",
      title: "Far-Field Microphone Array",
      desc: "Captures natural voice conversations clearly from across your desk or bedside without needing to unlock a phone or touch a screen.",
      meta: ["Hands-free capture", "Clear room-range pickup"],
    },
    pi: {
      badge: "02 · COMPUTE CORE",
      title: "Raspberry Pi 5 Core",
      desc: "Runs FIDALLY's Python companion engine, orchestrates voice workflows, manages Study and Sleep modes, and coordinates local storage.",
      meta: ["Python runtime", "Dedicated local compute"],
    },
    speaker: {
      badge: "03 · AUDIO OUTPUT",
      title: "Hi-Fi Speaker & Amplifier",
      desc: "Delivers warm, natural spoken replies alongside gentle reminder chimes and 10 offline wellness ambient soundscapes.",
      meta: ["Clear conversational voice", "Offline ambient playback"],
    },
    display: {
      badge: "04 · STATUS INTERFACE",
      title: "Front Status Display",
      desc: "Shows FIDALLY's active mode, upcoming reminders, and live listening feedback at a glance—automatically dimming in Sleep Mode.",
      meta: ["Glanceable reminders", "Auto-dim Sleep Mode"],
    },
    storage: {
      badge: "05 · LOCAL PRIVACY",
      title: "Encrypted microSD Storage",
      desc: "Stores the operating system alongside your encrypted local diary records, separating user data strictly from developer settings.",
      meta: ["Local-first default", "2–3 mo auto-delete ready"],
    },
    wifi: {
      badge: "06 · MOBILE SYNC",
      title: "Built-in Wi-Fi Connectivity",
      desc: "Pairs securely with the Flutter companion app so only your explicitly approved diary entries and reminders sync across devices.",
      meta: ["Consent-gated sync", "Paired device ID"],
    },
  };

  const selectHardware = (key) => {
    const item = HW_DATA[key];
    if (!item) return;
    if ($("#hwBadge")) $("#hwBadge").textContent = item.badge;
    if ($("#hwTitle")) $("#hwTitle").textContent = item.title;
    if ($("#hwDesc")) $("#hwDesc").textContent = item.desc;
    if ($("#hwMeta")) {
      $("#hwMeta").innerHTML = item.meta.map((m) => `<span>${m}</span>`).join("");
    }
    $$(".hw-pin").forEach((p) => p.classList.toggle("on", p.dataset.hw === key));
    $$(".hw-item").forEach((b) => {
      const on = b.dataset.hw === key;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", String(on));
    });
  };

  $$(".hw-pin, .hw-item").forEach((el) => {
    el.addEventListener("click", () => selectHardware(el.dataset.hw));
  });

  /* ── Interactive Mobile App Showcase & Lightbox ── */
  const APP_SCREENS = [
    {
      title: "Home Dashboard",
      short: "Home",
      src: "./images/Prototypes/Home.png",
      alt: "FIDALLY app Home screen showing Talk to FIDALLY, today's reminders, and latest diary entry",
      desc: "Start a voice chat, review due reminders, and check companion connection status from one calm dashboard.",
    },
    {
      title: "Digital Diary",
      short: "Diary",
      src: "./images/Prototypes/Diary.png",
      alt: "FIDALLY app Diary screen listing saved entries with timestamps and edit controls",
      desc: "Every saved summary is dated, mood-tagged, and completely editable or deletable whenever you choose.",
    },
    {
      title: "Smart Reminders",
      short: "Reminders",
      src: "./images/Prototypes/Reminders.png",
      alt: "FIDALLY app Reminders screen showing upcoming tasks and companion-created alerts",
      desc: "View voice-created reminders on a clear schedule timeline with one-tap rescheduling and completion.",
    },
    {
      title: "Wellness",
      short: "Wellness",
      src: "./images/Prototypes/Wellness.png",
      alt: "FIDALLY app Wellness screen showing daily check-in streak, companion quote card with Ask Fidally button, 8-mood check-in selector, and Weekly Mood Flow graph",
      desc: "Keep your daily check-in streak going, ask FIDALLY for a new quote, log how you feel across 8 moods, and follow your Weekly Mood Flow trend.",
    },
  ];

  let activeScreen = 0;
  const appImg = $("#appPreviewImg");
  const appCaption = $("#appCaption");
  const lightbox = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbTitle = $("#lbTitle");
  const lbStep = $("#lbStep");
  const lbDesc = $("#lbDesc");

  const setAppScreen = (idx) => {
    activeScreen = (idx + APP_SCREENS.length) % APP_SCREENS.length;
    const sc = APP_SCREENS[activeScreen];

    $$("#appTabs .app-tab").forEach((t, i) => {
      const on = i === activeScreen;
      t.classList.toggle("on", on);
      t.setAttribute("aria-selected", String(on));
    });

    if (appCaption) {
      appCaption.textContent = `0${activeScreen + 1} / 0${APP_SCREENS.length} · ${sc.short}`;
    }

    if (sc.src && appImg) {
      appImg.classList.add("fading");
      setTimeout(() => {
        appImg.src = sc.src;
        appImg.alt = sc.alt;
        appImg.classList.remove("fading");
      }, 120);
    }

    if (lightbox && !lightbox.hidden) updateLightbox();
  };

  const updateLightbox = () => {
    const sc = APP_SCREENS[activeScreen];
    if (lbStep) lbStep.textContent = `0${activeScreen + 1} / 0${APP_SCREENS.length}`;
    if (lbTitle) lbTitle.textContent = sc.title;
    if (lbDesc) lbDesc.textContent = sc.desc;
    if (lbImg) {
      lbImg.src = sc.src;
      lbImg.alt = sc.alt;
    }
  };

  const openLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = false;
    document.body.classList.add("modal-open");
    updateLightbox();
    $("#lbClose")?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove("modal-open");
  };

  $$("#appTabs .app-tab").forEach((t) =>
    t.addEventListener("click", () => setAppScreen(Number(t.dataset.screen))),
  );
  $("#appPrev")?.addEventListener("click", () => setAppScreen(activeScreen - 1));
  $("#appNext")?.addEventListener("click", () => setAppScreen(activeScreen + 1));
  $("#appZoom")?.addEventListener("click", openLightbox);
  $("#lbClose")?.addEventListener("click", closeLightbox);
  $("#lbBackdrop")?.addEventListener("click", closeLightbox);
  $("#lbPrev")?.addEventListener("click", () => setAppScreen(activeScreen - 1));
  $("#lbNext")?.addEventListener("click", () => setAppScreen(activeScreen + 1));

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") setAppScreen(activeScreen - 1);
    if (e.key === "ArrowRight") setAppScreen(activeScreen + 1);
  });

  /* ── Privacy Controls + Live Posture Summary ── */
  const ret = $("#ret");
  const retv = $("#retv");
  const fill = $("#fill");
  const summaryText = $("#privacySummaryText");

  const updatePrivacySummary = () => {
    const state = {};
    $$(".tg button").forEach((b) => {
      state[b.dataset.key] = b.getAttribute("aria-pressed") === "true";
    });
    const months = ret ? Number(ret.value) : 2;
    const parts = [
      state.local ? "Local storage on" : "Local storage paused",
      state.share ? "App sync enabled" : "Device-only mode",
      state.consent ? "Approval required" : "Quick-save mode",
      `Auto-delete after ${months} months`,
    ];
    if (summaryText) summaryText.textContent = `Active posture: ${parts.join(" · ")}.`;
    if ($("#telStorage")) {
      $("#telStorage").textContent = state.local ? "Local Encrypted" : "Storage Paused";
    }
    if ($("#telSync")) {
      $("#telSync").textContent = state.share
        ? state.consent
          ? "Consent-Gated"
          : "Quick Sync"
        : "Device Only";
    }
    if ($("#telRet")) $("#telRet").textContent = `${months * 30} Days`;
  };

  if (ret) {
    const syncRet = () => {
      const v = Number(ret.value);
      if (retv) retv.textContent = `${v} months (${v * 30} days)`;
      if (fill) fill.style.width = v === 2 ? "50%" : "100%";
      updatePrivacySummary();
    };
    ret.addEventListener("input", syncRet);
    syncRet();
  }

  $$(".tg button").forEach((b) => {
    const row = b.closest(".tg");
    let stateEl = row?.querySelector(".tg-state");
    if (!stateEl && row) {
      stateEl = document.createElement("span");
      stateEl.className = "tg-state";
      const wrap = document.createElement("div");
      wrap.className = "tg-right";
      b.replaceWith(wrap);
      wrap.append(stateEl, b);
    }
    const syncState = () => {
      const on = b.getAttribute("aria-pressed") === "true";
      if (stateEl) {
        stateEl.textContent = on ? "ON" : "OFF";
        stateEl.classList.toggle("off", !on);
      }
      updatePrivacySummary();
    };
    syncState();
    b.addEventListener("click", () => {
      b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
      syncState();
    });
  });

  $("#resetPrivacy")?.addEventListener("click", () => {
    $$(".tg button").forEach((b) => {
      b.setAttribute("aria-pressed", "true");
      const st = b.closest(".tg-right")?.querySelector(".tg-state");
      if (st) {
        st.textContent = "ON";
        st.classList.remove("off");
      }
    });
    if (ret) {
      ret.value = "2";
      ret.dispatchEvent(new Event("input"));
    }
  });

  /* ── Interactive 6-Phase Roadmap ── */
  const ROADMAP = {
    1: {
      month: "MONTH 1",
      title: "Phase 1 · Design",
      desc: "Requirements analysis, user workflows, ethical boundaries, and connected system architecture for FIDALLY and its companion app.",
      tags: ["System Architecture", "Figma Wireframes", "Privacy Spec"],
    },
    2: {
      month: "MONTH 2",
      title: "Phase 2 · Hardware",
      desc: "Prototyping the Raspberry Pi 5 assembly with far-field microphone, speaker, amplifier, front status display, and local encrypted storage.",
      tags: ["Raspberry Pi 5", "Audio I/O", "Status Display"],
    },
    3: {
      month: "MONTH 3",
      title: "Phase 3 · AI & Voice",
      desc: "Building natural speech-to-text, conversational LLM responses, diary summarization, and confirmation-gated action extraction.",
      tags: ["Voice Pipeline", "Diary Summaries", "Consent Prompts"],
    },
    4: {
      month: "MONTH 4",
      title: "Phase 4 · Mobile App",
      desc: "Developing the cross-platform Flutter app covering Home, Diary, Reminders, Wellness, Study/Sleep modes, and privacy controls.",
      tags: ["Flutter UI", "Wellness Hub", "Local Settings"],
    },
    5: {
      month: "MONTH 5",
      title: "Phase 5 · Integration",
      desc: "Connecting the physical companion device and mobile app over paired Wi-Fi so approved diaries, reminders, and modes sync seamlessly.",
      tags: ["Device Pairing", "Approved Sync", "Mode Sync"],
    },
    6: {
      month: "MONTH 6",
      title: "Phase 6 · Test & Demo",
      desc: "End-to-end usability testing, privacy verification, performance refinements, documentation, and final prototype demonstration.",
      tags: ["Usability QA", "Privacy Audit", "Live Demo"],
    },
  };

  const selectRoadmap = (stepNum) => {
    const info = ROADMAP[stepNum];
    if (!info) return;
    $$("#roadmap .st").forEach((btn) => {
      const m = Number(btn.dataset.m);
      const isAct = m === stepNum;
      btn.classList.toggle("active", isAct);
      btn.classList.toggle("done", m < stepNum);
      btn.setAttribute("aria-selected", String(isAct));
    });
    if ($("#tlFill")) {
      $("#tlFill").style.width = `${((stepNum - 1) / 5) * 100}%`;
    }
    if ($("#rm-month")) $("#rm-month").textContent = info.month;
    if ($("#rm-title")) $("#rm-title").textContent = info.title;
    if ($("#rm-desc")) $("#rm-desc").textContent = info.desc;
    if ($("#rm-tags")) {
      $("#rm-tags").innerHTML = info.tags.map((t) => `<span>${t}</span>`).join("");
    }
  };

  $$("#roadmap .st").forEach((btn) => {
    btn.addEventListener("click", () => selectRoadmap(Number(btn.dataset.m)));
  });
  selectRoadmap(1);

  /* ── FAQ Accordion ── */
  $$("#faqList .faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = $(`#${btn.getAttribute("aria-controls")}`);
      const willOpen = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(willOpen));
      if (panel) panel.classList.toggle("open", willOpen);
    });
  });

  /* ── Waitlist Form (POST /api/waitlist) ── */
  const form = $("#form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const emailEl = $("#email");
      const msg = $("#msg");
      const btn = $("#submitBtn") || form.querySelector("button");
      const email = (emailEl?.value || "").trim();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.className = "err";
        msg.textContent = "Please enter a valid email address.";
        emailEl?.focus();
        return;
      }

      msg.className = "";
      msg.textContent = "Joining the waitlist…";
      btn.disabled = true;

      try {
        const res = await fetch("/api/waitlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        msg.textContent = data.message || "Thank you! You are on the list.";
        if (!res.ok) msg.className = "err";
        else form.reset();
      } catch {
        msg.className = "err";
        msg.textContent = "Could not reach the server. Please try again.";
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ── Contact Us Modal & One-Click Email Copy ── */
  const contactModal = $("#contactModal");
  const openContactBtn = $("#openContactBtn");
  const contactClose = $("#contactClose");
  const contactBackdrop = $("#contactBackdrop");
  const contactForm = $("#contactForm");
  const contactStatus = $("#contactStatus");
  const copyMailBtn = $("#copyMailBtn");
  const contactEmailAddr = "fidallycompanion@gmail.com";

  const openContact = () => {
    if (!contactModal) return;
    contactModal.hidden = false;
    document.body.classList.add("modal-open");
    if (contactStatus) {
      contactStatus.textContent = "";
      contactStatus.className = "contact-status";
    }
    $("#contactName")?.focus();
  };

  const closeContact = () => {
    if (!contactModal || contactModal.hidden) return;
    contactModal.hidden = true;
    document.body.classList.remove("modal-open");
    openContactBtn?.focus();
  };

  openContactBtn?.addEventListener("click", openContact);
  contactClose?.addEventListener("click", closeContact);
  contactBackdrop?.addEventListener("click", closeContact);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && contactModal && !contactModal.hidden) {
      closeContact();
    }
  });

  if (copyMailBtn) {
    let copyTimer = null;
    const copyLabel = copyMailBtn.querySelector(".copy-label");
    copyMailBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(contactEmailAddr);
        } else {
          const ta = document.createElement("textarea");
          ta.value = contactEmailAddr;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        copyMailBtn.classList.add("copied");
        if (copyLabel) copyLabel.textContent = "Copied";
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copyMailBtn.classList.remove("copied");
          if (copyLabel) copyLabel.textContent = "Copy";
        }, 2000);
      } catch {
        window.location.href = `mailto:${contactEmailAddr}`;
      }
    });
  }

  let selectedTopic = "General";
  $$("#contactTopics .topic-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      selectedTopic = pill.dataset.topic || "General";
      $$("#contactTopics .topic-pill").forEach((b) =>
        b.classList.toggle("on", b === pill),
      );
    });
  });

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = ($("#contactName")?.value || "").trim();
      const from = ($("#contactEmail")?.value || "").trim();
      const bodyText = ($("#contactMsg")?.value || "").trim();
      const submitBtn = $("#contactSubmitBtn");

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from) || !bodyText) {
        if (contactStatus) {
          contactStatus.className = "contact-status err";
          contactStatus.textContent = "Please fill in your name, a valid email, and a message.";
        }
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (contactStatus) {
        contactStatus.className = "contact-status";
        contactStatus.textContent = "Sending your message…";
      }

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email: from, topic: selectedTopic, message: bodyText }),
        });
        if (!res.ok) throw new Error("API unavailable");
        const data = await res.json();
        if (contactStatus) {
          contactStatus.className = "contact-status";
          contactStatus.textContent = data.message || "Message sent! Team Zentra will reply soon.";
        }
        contactForm.reset();
      } catch {
        const subject = encodeURIComponent(`[${selectedTopic}] FIDALLY Inquiry from ${name}`);
        const body = encodeURIComponent(`Topic: ${selectedTopic}\nName: ${name}\nEmail: ${from}\n\n${bodyText}`);
        window.location.href = `mailto:${contactEmailAddr}?subject=${subject}&body=${body}`;
        if (contactStatus) {
          contactStatus.className = "contact-status";
          contactStatus.textContent = "Opening your email app — or copy our email above.";
        }
        contactForm.reset();
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
