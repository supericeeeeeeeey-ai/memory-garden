(function () {
  "use strict";

  const C = window.GARDEN_CONFIG;
  if (!C) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DB_NAME = "shiguang-garden-db";
  const DB_STORE = "memories";
  const FALLBACK_KEY = "shiguang-garden-memories-v1";
  const FUTURE_KEY = "shiguang-garden-future-letters-v1";
  const READABLE_KEY = "shiguang-garden-readable-v1";
  const MOTIFS = ["flowers", "kitchen", "door", "sea", "portrait", "dinner"];
  const MOTIF_BY_CATEGORY = { 日常: "flowers", 味道: "kitchen", 牵挂: "door", 远行: "sea", 旧时光: "portrait", 团圆: "dinner", 其他: "flowers" };
  const PETAL_COLORS = ["#d59182", "#e2ac8a", "#dfc28a", "#b7c0a0", "#d8b1bd", "#f1dfc5"];
  const POSITIONS = [
    { x: 22, bottom: -2, scale: 1.04, z: 5 },
    { x: 82, bottom: -3, scale: 1.08, z: 7 },
    { x: 68, bottom: 8, scale: .82, z: 4 },
    { x: 36, bottom: 12, scale: .77, z: 3 },
    { x: 94, bottom: 17, scale: .64, z: 2 },
    { x: 52, bottom: 1, scale: .92, z: 6 },
    { x: 10, bottom: 18, scale: .70, z: 2 },
    { x: 76, bottom: 24, scale: .58, z: 1 },
    { x: 43, bottom: 25, scale: .55, z: 1 },
    { x: 61, bottom: 17, scale: .68, z: 2 }
  ];

  const state = {
    memories: [],
    futureLetters: [],
    filter: "all",
    pendingPhoto: "",
    newMemoryId: null,
    entered: false,
    activeModal: null,
    lastFocused: null,
    db: null,
    usingFallback: false,
    micActive: false,
    micStream: null,
    micContext: null,
    micTimer: null,
    soundOn: false,
    soundStarted: false,
    readable: false,
    revealObserver: null,
    toastTimer: null
  };

  const audio = { ctx: null, master: null, filter: null, musicBus: null, musicTimer: null, musicStep: 0, timer: null, enabled: false };
  const MUSIC_STEP = .62;
  const MUSIC_PHRASES = [
    { bass: 110, melody: [659.25, null, 523.25, 587.33, null, 440, 523.25, null] },
    { bass: 87.31, melody: [698.46, null, 523.25, 659.25, null, 440, 523.25, null] },
    { bass: 130.81, melody: [783.99, null, 659.25, 523.25, null, 392, 523.25, null] },
    { bass: 98, melody: [659.25, null, 587.33, 493.88, null, 392, 587.33, null] }
  ];

  document.addEventListener("DOMContentLoaded", init);

  async function init() {
    document.body.classList.add("has-js");
    applyConfig();
    buildAtmosphere();
    setCurrentYear();
    initReadability();
    bindEntry();
    bindNavigation();
    bindSound();
    bindModals();
    bindMemoryForm();
    bindFilters();
    bindLetter();
    bindWish();
    bindFuture();
    bindFooterActions();
    bindShortcuts();
    setupParallax();

    state.memories = C.sampleMemories.map(normalizeMemory);
    renderAll();
    state.futureLetters = loadFutureLetters();
    renderFutureLetters();
    setupRevealObserver();
    registerPWA();

    await loadMemories();
    renderAll();
    refreshRevealTargets();
    setupFutureTicker();
  }

  function applyConfig() {
    document.title = "拾光花园 · 给" + C.mother;
    setText("welcomeKicker", C.intro.kicker);
    setText("welcomeTitleLead", C.intro.titleLead);
    setText("welcomeTitleAccent", C.intro.titleAccent);
    $("#welcomeSubtitle").innerHTML = C.intro.subtitle;
    setText("enterButtonText", C.intro.button);
    setText("welcomeHint", C.intro.hint);
    setText("welcomeOccasion", C.occasion);
    setText("heroEyebrow", C.hero.eyebrow);
    setText("heroTitleLead", C.hero.titleLead);
    setText("heroTitleAccent", C.hero.titleAccent, true);
    setText("heroDescription", C.hero.description);
    setText("heroPrimary", C.hero.primaryButton);
    setText("heroSecondary", C.hero.secondaryButton);
    setText("gardenHint", '<span aria-hidden="true">✦</span> ' + C.hero.gardenHint, true);
    setText("envelopeTopline", C.letter.envelopeTop);
    setText("envelopeName", C.letter.envelopeName);
    setText("envelopeSeal", C.letter.seal);
    setText("envelopeHint", C.letter.openHint);
    setText("letterSalutation", C.letter.salutation);
    setText("letterClosing", C.letter.closing);
    setText("letterSignature", C.letter.signature);
    setText("letterDate", C.letter.date);
    setText("wishEyebrow", C.wish.eyebrow);
    setText("wishTitle", C.wish.title);
    setText("wishDescription", C.wish.description);
    setText("lightCandlesText", C.wish.lightButton);
    setText("blowCandlesText", C.wish.blowButton);
    setText("micBlowText", C.wish.micButton);
    setText("micHint", C.wish.micHint);
    setText("wishAfterTitle", C.wish.afterTitle);
    setText("wishAfterText", C.wish.afterText);
    setText("futureEyebrow", C.future.eyebrow);
    setText("futureTitle", C.future.title, true);
    setText("futureDescription", C.future.description);
    setText("footerLine", C.footer.line);
    setText("footerSignature", C.footer.signature);
    setText("envelopeTopline", C.letter.envelopeTop);

    const letterBody = $("#letterBody");
    letterBody.replaceChildren();
    C.letter.paragraphs.forEach((paragraph) => {
      const p = document.createElement("p");
      p.textContent = paragraph;
      letterBody.appendChild(p);
    });

    const wishLines = $("#wishLines");
    wishLines.replaceChildren();
    C.wish.wishes.forEach((line) => {
      const span = document.createElement("span");
      span.textContent = line;
      wishLines.appendChild(span);
    });
  }

  function setText(id, text, html) {
    const element = document.getElementById(id);
    if (!element) return;
    if (html) element.innerHTML = text;
    else element.textContent = text;
  }

  function buildAtmosphere() {
    scatterStars($("#welcomeStars"), 34, { top: 6, height: 62, maxOpacity: .82 });
    scatterStars($("#wishStars"), 74, { top: 2, height: 92, maxOpacity: .72 });

    const motes = $("#heroMotes");
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 18; i += 1) {
      const mote = document.createElement("i");
      mote.style.left = random(3, 96) + "%";
      mote.style.top = random(18, 74) + "%";
      mote.style.setProperty("--dur", random(8, 17).toFixed(1) + "s");
      mote.style.setProperty("--delay", (-random(0, 15)).toFixed(1) + "s");
      mote.style.setProperty("--dx", random(-35, 45).toFixed(0) + "px");
      fragment.appendChild(mote);
    }
    motes.appendChild(fragment);
  }

  function scatterStars(container, count, options) {
    if (!container) return;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("i");
      star.style.left = random(2, 98) + "%";
      star.style.top = random(options.top, options.top + options.height) + "%";
      star.style.setProperty("--delay", random(-8, 3).toFixed(1) + "s");
      star.style.setProperty("--dur", random(3.2, 8.5).toFixed(1) + "s");
      star.style.setProperty("--max-op", random(.28, options.maxOpacity).toFixed(2));
      if (Math.random() > .88) {
        star.style.width = "3px";
        star.style.height = "3px";
      }
      fragment.appendChild(star);
    }
    container.appendChild(fragment);
  }

  function setCurrentYear() {
    const year = new Date().getFullYear().toString();
    $$("[data-current-year]").forEach((el) => { el.textContent = year; });
  }

  function bindEntry() {
    const welcome = $("#welcome");
    const enter = $("#enterGarden");
    if (!welcome || !enter) return;
    enter.addEventListener("click", () => {
      if (state.entered) return;
      state.entered = true;
      startAmbient();
      document.body.classList.remove("is-locked");
      document.body.classList.add("is-entered");
      welcome.classList.add("is-leaving");
      setTimeout(() => { welcome.setAttribute("hidden", ""); }, 1250);
      setTimeout(() => {
        $$(".memory-flower").forEach((flower, index) => {
          setTimeout(() => flower.classList.add("is-new"), index * 85);
        });
      }, 850);
      setTimeout(() => {
        $$(".memory-flower").forEach((flower) => flower.classList.remove("is-new"));
      }, 4500);
    }, { once: true });
  }

  function bindNavigation() {
    const nav = $("#siteNav");
    const floatingAdd = $("#floatingAdd");
    const onScroll = () => {
      nav.classList.toggle("is-scrolled", window.scrollY > 26);
      if (floatingAdd) floatingAdd.classList.toggle("is-visible", window.scrollY > window.innerHeight * .7);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const id = link.getAttribute("href");
        const target = id && document.querySelector(id);
        if (!target) return;
        event.preventDefault();
        if (id === "#hero") {
          window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
          return;
        }
        const headerOffset = nav ? nav.getBoundingClientRect().height + 10 : 82;
        const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
  }

  function startAmbient() {
    if (state.soundStarted) {
      audio.enabled = true;
      if (audio.ctx && audio.ctx.state === "suspended") audio.ctx.resume();
      if (audio.master) audio.master.gain.setTargetAtTime(.85, audio.ctx.currentTime, .4);
      startMusicBox();
      updateSoundUI(true);
      return;
    }
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("AudioContext not available");
      const ctx = new AudioContextClass();
      const master = ctx.createGain();
      master.gain.value = .0001;
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1100;
      filter.Q.value = .4;
      filter.connect(master);

      const padNotes = [130.81, 196, 261.63];
      const padLevels = [.025, .018, .006];
      padNotes.forEach((frequency, index) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.value = padLevels[index];
        lfo.type = "sine";
        lfo.frequency.value = .045 + index * .022;
        lfoGain.gain.value = padLevels[index] * .35;
        lfo.connect(lfoGain).connect(gain.gain);
        oscillator.connect(gain).connect(filter);
        oscillator.start();
        lfo.start();
      });

      audio.ctx = ctx;
      audio.master = master;
      audio.filter = filter;
      const musicFilter = ctx.createBiquadFilter();
      musicFilter.type = "lowpass";
      musicFilter.frequency.value = 3200;
      musicFilter.Q.value = .3;
      musicFilter.connect(master);
      const musicBus = ctx.createGain();
      musicBus.gain.value = .9;
      musicBus.connect(musicFilter);
      audio.musicBus = musicBus;
      state.soundStarted = true;
      state.soundOn = true;
      audio.enabled = true;
      ctx.resume().then(() => {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(.85, ctx.currentTime, .8);
      }).catch(() => {
        audio.enabled = false;
        state.soundOn = false;
        updateSoundUI(false);
      });
      scheduleChime(1800);
      startMusicBox();
      updateSoundUI(true);
    } catch (error) {
      state.soundStarted = false;
      state.soundOn = false;
      updateSoundUI(false);
    }
  }

  function scheduleChime(delay) {
    clearTimeout(audio.timer);
    audio.timer = setTimeout(() => {
      if (audio.ctx && audio.enabled) playChime();
      scheduleChime(random(6500, 12500));
    }, delay);
  }

  function playChime(frequency) {
    if (!audio.ctx || !audio.master) return;
    const ctx = audio.ctx;
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const note = frequency || notes[Math.floor(Math.random() * notes.length)];
    const now = ctx.currentTime + .04;
    const gain = ctx.createGain();
    const pan = typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(.028, now + .08);
    gain.gain.exponentialRampToValueAtTime(.0001, now + 4.2);
    const oscillator = ctx.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = note;
    oscillator.connect(gain);
    if (pan) {
      pan.pan.value = random(-.65, .65);
      gain.connect(pan).connect(audio.master);
    } else {
      gain.connect(audio.master);
    }
    oscillator.start(now);
    oscillator.stop(now + 4.4);

    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtone.type = "sine";
    overtone.frequency.value = note * 2.01;
    overtoneGain.gain.setValueAtTime(.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(.006, now + .06);
    overtoneGain.gain.exponentialRampToValueAtTime(.0001, now + 2.4);
    overtone.connect(overtoneGain).connect(audio.master);
    overtone.start(now);
    overtone.stop(now + 2.6);
  }

  function bindSound() {
    const button = $("#soundToggle");
    if (!button) return;
    button.addEventListener("click", () => {
      if (!state.soundStarted) {
        startAmbient();
        return;
      }
      audio.enabled = !audio.enabled;
      state.soundOn = audio.enabled;
      if (audio.ctx && audio.ctx.state === "suspended") audio.ctx.resume();
      if (audio.enabled) startMusicBox();
      else stopMusicBox();
      if (audio.master) {
        audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
        audio.master.gain.setTargetAtTime(audio.enabled ? .85 : .0001, audio.ctx.currentTime, .3);
      }
      updateSoundUI(audio.enabled);
    });
  }

  function updateSoundUI(enabled) {
    const button = $("#soundToggle");
    if (!button) return;
    button.setAttribute("aria-pressed", String(enabled));
    button.setAttribute("aria-label", enabled ? "关闭音乐" : "打开音乐");
    const label = $(".sound-label", button);
    if (label) label.textContent = enabled ? "音乐" : "静音";
  }

  function startMusicBox() {
    if (!audio.ctx || !audio.musicBus || audio.musicTimer || !audio.enabled) return;
    audio.musicStep = 0;
    scheduleMusicPhrase();
  }

  function scheduleMusicPhrase() {
    if (!audio.ctx || !audio.musicBus || !audio.enabled) {
      audio.musicTimer = null;
      return;
    }
    const phrase = MUSIC_PHRASES[audio.musicStep % MUSIC_PHRASES.length];
    const now = audio.ctx.currentTime + .1;
    playMusicNote(phrase.bass, now, .015, 5.2, "sine");
    phrase.melody.forEach((frequency, index) => {
      if (!frequency) return;
      playMusicNote(frequency, now + index * MUSIC_STEP, .0105, 2.9, "triangle");
    });
    audio.musicStep += 1;
    audio.musicTimer = setTimeout(scheduleMusicPhrase, phrase.melody.length * MUSIC_STEP * 1000 - 60);
  }

  function playMusicNote(frequency, when, level, duration, wave) {
    if (!audio.ctx || !audio.musicBus) return;
    const ctx = audio.ctx;
    const gain = ctx.createGain();
    const oscillator = ctx.createOscillator();
    oscillator.type = wave || "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + .045);
    gain.gain.exponentialRampToValueAtTime(.0001, when + duration);
    oscillator.connect(gain).connect(audio.musicBus);
    oscillator.start(when);
    oscillator.stop(when + duration + .1);

    const upper = ctx.createOscillator();
    const upperGain = ctx.createGain();
    upper.type = "sine";
    upper.frequency.value = frequency * 2;
    upperGain.gain.setValueAtTime(.0001, when);
    upperGain.gain.exponentialRampToValueAtTime(level * .18, when + .035);
    upperGain.gain.exponentialRampToValueAtTime(.0001, when + duration * .48);
    upper.connect(upperGain).connect(audio.musicBus);
    upper.start(when);
    upper.stop(when + duration * .55);
  }

  function stopMusicBox() {
    clearTimeout(audio.musicTimer);
    audio.musicTimer = null;
  }

  function initReadability() {
    let enabled = false;
    try { enabled = window.localStorage.getItem(READABLE_KEY) === "1"; } catch (error) { /* local storage can be unavailable */ }
    applyReadable(enabled);
    const button = $("#readToggle");
    if (!button) return;
    button.addEventListener("click", () => {
      applyReadable(!state.readable, true);
    });
  }

  function applyReadable(enabled, announce) {
    state.readable = Boolean(enabled);
    document.body.classList.toggle("is-readable", state.readable);
    const button = $("#readToggle");
    if (button) {
      button.setAttribute("aria-pressed", String(state.readable));
      button.setAttribute("aria-label", state.readable ? "恢复标准字号" : "开启大字阅读");
    }
    try { window.localStorage.setItem(READABLE_KEY, state.readable ? "1" : "0"); } catch (error) { /* local storage can be unavailable */ }
    if (announce) showToast(state.readable ? "大字阅读已开启。" : "已恢复标准字号。");
  }

  function bindShortcuts() {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.activeModal) closeModal(state.activeModal);
    });
  }

  /* ---------------- memory data ---------------- */
  function normalizeMemory(memory, index) {
    const source = memory || {};
    const generatedId = "memory-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
    const cleanId = String(source.id || generatedId).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80) || generatedId;
    const motif = MOTIFS.includes(source.motif) ? source.motif : (MOTIF_BY_CATEGORY[source.category] || "flowers");
    return {
      id: cleanId,
      title: String(source.title || "一段没有名字的回忆").slice(0, 60),
      date: String(source.date || "").slice(0, 40),
      author: String(source.author || "家人").slice(0, 30),
      category: String(source.category || "日常").slice(0, 20),
      color: safeColor(source.color),
      motif: motif,
      story: String(source.story || "").slice(0, 1200),
      image: safeImage(source.image),
      createdAt: Number(source.createdAt) || (1000000000000 + (1000 - (index || 0) * 10))
    };
  }

  function safeColor(value) {
    return /^#[0-9a-f]{6}$/i.test(value || "") ? value : "#c58a7f";
  }

  function safeImage(value) {
    if (typeof value !== "string") return "";
    const image = value.trim();
    if (/^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(image)) return image;
    if (/^photos\/[a-z0-9][a-z0-9._-]*\.(?:png|jpe?g|webp|gif)$/i.test(image)) return image;
    return "";
  }

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return "memory-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function openDatabase() {
    return new Promise((resolve) => {
      if (!("indexedDB" in window)) return resolve(null);
      let request;
      try {
        request = window.indexedDB.open(DB_NAME, 1);
      } catch (error) {
        return resolve(null);
      }
      const timer = setTimeout(() => resolve(null), 2600);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(DB_STORE)) {
          database.createObjectStore(DB_STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = () => {
        clearTimeout(timer);
        resolve(request.result);
      };
      request.onerror = () => {
        clearTimeout(timer);
        resolve(null);
      };
    });
  }

  function databaseGetAll(database) {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(DB_STORE, "readonly");
      const request = transaction.objectStore(DB_STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  function databasePut(database, memory) {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(DB_STORE, "readwrite");
      transaction.objectStore(DB_STORE).put(memory);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  function databaseDelete(database, memoryId) {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(DB_STORE, "readwrite");
      transaction.objectStore(DB_STORE).delete(memoryId);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  function readFallback() {
    try {
      const value = JSON.parse(window.localStorage.getItem(FALLBACK_KEY) || "null");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  }

  function writeFallback(memories) {
    try {
      window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(memories));
      return true;
    } catch (error) {
      return false;
    }
  }

  async function loadMemories() {
    const database = await openDatabase();
    if (database) {
      try {
        const stored = await databaseGetAll(database);
        state.memories = composeMemories(stored);
        state.db = database;
        return;
      } catch (error) {
        /* fall through to local storage */
      }
    }

    state.usingFallback = true;
    const fallback = readFallback();
    state.memories = composeMemories(fallback);
  }

  function isSeedMemory(memory) {
    return String(memory && memory.id || "").startsWith("seed-");
  }

  function composeMemories(storedMemories) {
    const userMemories = (storedMemories || []).filter((memory) => !isSeedMemory(memory)).map(normalizeMemory);
    const seeds = C.sampleMemories.map((memory, index) => normalizeMemory(memory, index));
    return seeds.concat(userMemories);
  }

  async function persistMemory(memory) {
    if (state.db) {
      try {
        await databasePut(state.db, memory);
        return true;
      } catch (error) {
        state.usingFallback = true;
      }
    }
    return writeFallback(state.memories.filter((memory) => !isSeedMemory(memory)));
  }

  async function persistAllMemories() {
    if (state.db) {
      try {
        for (const memory of state.memories.filter((memory) => !isSeedMemory(memory))) await databasePut(state.db, memory);
        return true;
      } catch (error) {
        state.usingFallback = true;
      }
    }
    return writeFallback(state.memories.filter((memory) => !isSeedMemory(memory)));
  }

  async function removeMemoryRecord(memoryId) {
    if (state.db) {
      try {
        await databaseDelete(state.db, memoryId);
        return true;
      } catch (error) {
        state.usingFallback = true;
      }
    }
    return writeFallback(state.memories.filter((memory) => !isSeedMemory(memory) && memory.id !== memoryId));
  }

  function loadFutureLetters() {
    try {
      const letters = JSON.parse(window.localStorage.getItem(FUTURE_KEY) || "[]");
      if (!Array.isArray(letters)) return [];
      return letters.filter((letter) => letter && letter.id && letter.unlockAt && letter.body).map((letter) => ({
        id: String(letter.id),
        unlockAt: String(letter.unlockAt),
        body: String(letter.body).slice(0, 4000),
        signature: String(letter.signature || C.sender).slice(0, 50),
        createdAt: Number(letter.createdAt) || Date.now()
      }));
    } catch (error) {
      return [];
    }
  }

  function saveFutureLetters() {
    try {
      window.localStorage.setItem(FUTURE_KEY, JSON.stringify(state.futureLetters));
      return true;
    } catch (error) {
      return false;
    }
  }

  /* ---------------- rendering ---------------- */
  function renderAll() {
    state.memories.sort((a, b) => a.createdAt - b.createdAt);
    renderGarden();
    renderFilters();
    renderWall();
    updateMemoryCounts();
  }

  function renderGarden() {
    const field = $("#gardenField");
    if (!field) return;
    $$(".memory-flower", field).forEach((flower) => flower.remove());
    const fragment = document.createDocumentFragment();
    state.memories.forEach((memory, index) => {
      const cycle = Math.floor(index / POSITIONS.length);
      const base = POSITIONS[index % POSITIONS.length];
      const x = cycle === 0 ? base.x : 7 + ((index * 29 + 13) % 87);
      const bottom = cycle === 0 ? base.bottom : 2 + ((index * 7) % 23);
      const scale = cycle === 0 ? base.scale : Math.max(.5, base.scale - cycle * .06);
      const wrapper = document.createElement("div");
      wrapper.innerHTML = flowerMarkup(memory, { x, bottom, scale, z: base.z, index });
      fragment.appendChild(wrapper.firstElementChild);
    });
    const seedButton = $("#gardenAdd");
    field.insertBefore(fragment, seedButton || null);

    if (state.newMemoryId) {
      $$(".memory-flower", field).forEach((flower) => {
        if (flower.dataset.memoryId === state.newMemoryId) flower.classList.add("is-new");
      });
    }
  }

  function flowerMarkup(memory, position) {
    const color = safeColor(memory.color);
    const petals = Array.from({ length: 8 }, (_, index) => {
      return `<ellipse class="flower-petal" cx="0" cy="-25" rx="9" ry="24" transform="rotate(${index * 45})" opacity="${index % 2 ? .78 : .96}"/>`;
    }).join("");
    const innerPetals = Array.from({ length: 6 }, (_, index) => {
      return `<ellipse class="flower-petal-inner" cx="0" cy="-15" rx="4.6" ry="13" transform="rotate(${index * 60 + 30})"/>`;
    }).join("");
    const sway = (4.5 + (position.index % 5) * .35).toFixed(2);
    const delay = (position.index % 7 * .37).toFixed(2);
    return `
      <button class="memory-flower" type="button" data-memory-id="${escapeAttr(memory.id)}"
        aria-label="打开回忆：${escapeAttr(memory.title)}"
        style="--x:${position.x}%;--bottom:${position.bottom}%;--scale:${position.scale};--z:${position.z};--petal:${color};--sway:${sway}s;--sway-delay:-${delay}s">
        <svg class="flower-art" viewBox="0 0 120 270" aria-hidden="true">
          <path class="flower-stem" d="M60 266 C54 217 66 177 60 125"/>
          <path class="flower-leaf" d="M59 203 C37 194 25 177 24 157 C47 160 60 176 59 203Z"/>
          <path class="flower-leaf" d="M61 174 C83 166 93 149 92 131 C71 134 60 150 61 174Z"/>
          <path class="flower-leaf" d="M59 231 C42 225 34 214 34 201 C50 204 58 215 59 231Z" opacity=".74"/>
          <g class="flower-head" transform="translate(60 97)">
            ${petals}
            ${innerPetals}
            <circle class="flower-core" r="8.5"/>
            <circle class="flower-core-dot" r="2.2"/>
          </g>
          <circle cx="78" cy="138" r="6" fill="${color}" opacity=".65"/>
          <circle cx="78" cy="138" r="2" fill="#d9b265" opacity=".75"/>
          <path class="flower-spark" d="M27 75l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5Z"/>
          <path class="flower-spark" d="M96 104l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8Z"/>
        </svg>
        <span class="flower-label"><small>${escapeHTML(dateLabel(memory.date))}</small>${escapeHTML(memory.title)}</span>
      </button>`;
  }

  function renderFilters() {
    const filterRow = $("#filterRow");
    if (!filterRow) return;
    const categories = ["all", ...Array.from(new Set(state.memories.map((memory) => memory.category)))];
    if (!categories.includes(state.filter)) state.filter = "all";
    filterRow.innerHTML = categories.map((category) => {
      const active = category === state.filter ? " is-active" : "";
      const label = category === "all" ? "全部回忆" : category;
      return `<button type="button" class="${active.trim()}" data-filter="${escapeAttr(category)}">${escapeHTML(label)}</button>`;
    }).join("");
  }

  function renderWall() {
    const grid = $("#memoryGrid");
    if (!grid) return;
    const memories = state.memories
      .filter((memory) => state.filter === "all" || memory.category === state.filter)
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt);
    if (!memories.length) {
      grid.innerHTML = `<div class="memory-empty">这片花墙还在等第一段回忆。</div>`;
      return;
    }
    grid.innerHTML = memories.map(memoryCardMarkup).join("");
    refreshRevealTargets();
  }

  function memoryCardMarkup(memory) {
    const image = memory.image
      ? `<img src="${memory.image}" alt="${escapeAttr(memory.title)}" loading="lazy" decoding="async">`
      : (window.createMemoryArt ? window.createMemoryArt(memory) : "");
    return `
      <button class="memory-card" type="button" data-memory-id="${escapeAttr(memory.id)}" style="--flower-color:${safeColor(memory.color)}" aria-label="打开回忆：${escapeAttr(memory.title)}">
        <div class="memory-photo">
          ${image}
          <span class="memory-category">${escapeHTML(memory.category)}</span>
        </div>
        <div class="memory-caption">
          <h3>${escapeHTML(memory.title)}</h3>
          <p>${escapeHTML(memory.story)}</p>
          <div class="memory-card-meta">
            <span>${escapeHTML(dateLabel(memory.date))}</span>
            <span><i></i>${escapeHTML(memory.author)}</span>
          </div>
        </div>
      </button>`;
  }

  function updateMemoryCounts() {
    const count = state.memories.length;
    setText("heroMemoryCount", String(count));
    setText("wallMemoryCount", String(count));
  }

  function bindFilters() {
    const filterRow = $("#filterRow");
    if (!filterRow) return;
    filterRow.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      state.filter = button.dataset.filter;
      $$("[data-filter]", filterRow).forEach((item) => item.classList.toggle("is-active", item === button));
      renderWall();
    });
  }

  function openMemory(memoryId) {
    const memory = state.memories.find((item) => item.id === memoryId);
    if (!memory) return;
    const ordered = state.memories.slice().sort((a, b) => b.createdAt - a.createdAt);
    const number = ordered.findIndex((item) => item.id === memory.id) + 1;
    const media = $("#memoryModalMedia");
    media.innerHTML = memory.image
      ? `<img src="${memory.image}" alt="${escapeAttr(memory.title)}">`
      : (window.createMemoryArt ? window.createMemoryArt(memory) : "");
    setText("memoryModalKicker", "MEMORY NO. " + String(number).padStart(2, "0"));
    setText("memoryTitle", memory.title);
    const meta = $("#memoryModalMeta");
    meta.innerHTML = `<span>${escapeHTML(dateLabel(memory.date))}</span><i></i><span>${escapeHTML(memory.category)}</span><i></i><span>${escapeHTML(memory.author)}</span>`;
    setText("memoryModalStory", memory.story);
    setText("memoryModalAuthor", memory.author + " 种下的这朵花");
    const modal = $("#memoryModal");
    modal.dataset.memoryId = memory.id;
    const deleteButton = $("#deleteMemory");
    if (deleteButton) {
      deleteButton.hidden = isSeedMemory(memory);
      deleteButton.disabled = false;
    }
    openModal(modal);
  }

  async function deleteCurrentMemory() {
    const modal = $("#memoryModal");
    const memoryId = modal && modal.dataset.memoryId;
    const memory = state.memories.find((item) => item.id === memoryId);
    if (!memory || isSeedMemory(memory)) return;
    if (!window.confirm("确定要从花园里移除「" + memory.title + "」吗？这个操作无法撤销。")) return;

    const deleteButton = $("#deleteMemory");
    if (deleteButton) deleteButton.disabled = true;
    const removed = await removeMemoryRecord(memory.id);
    if (!removed) {
      if (deleteButton) deleteButton.disabled = false;
      showToast("浏览器暂时没有移除成功，请先导出备份。");
      return;
    }

    state.memories = state.memories.filter((item) => item.id !== memory.id);
    closeModal(modal);
    renderAll();
    refreshRevealTargets();
    showToast("这段回忆已从花园里移除。");
  }

  function dateLabel(value) {
    if (!value) return "某个值得记住的日子";
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return match ? `${match[1]}.${match[2]}.${match[3]}` : value;
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  function escapeAttr(value) {
    return escapeHTML(value).replace(/`/g, "&#096;");
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  /* ---------------- modals and memory form ---------------- */
  function bindModals() {
    document.addEventListener("click", (event) => {
      const closeTrigger = event.target.closest("[data-close-modal]");
      if (closeTrigger) {
        const modal = closeTrigger.closest(".modal");
        if (modal) closeModal(modal);
        return;
      }
      const addTrigger = event.target.closest("[data-open-add]");
      if (addTrigger) {
        event.preventDefault();
        openAddModal();
      }
    });

    $$(".prompt-chips button").forEach((button) => {
      button.addEventListener("click", () => openAddModal(button.dataset.prompt));
    });

    const deleteButton = $("#deleteMemory");
    if (deleteButton) deleteButton.addEventListener("click", deleteCurrentMemory);

    const garden = $("#gardenField");
    if (garden) {
      garden.addEventListener("click", (event) => {
        const flower = event.target.closest(".memory-flower");
        if (flower) openMemory(flower.dataset.memoryId);
      });
    }

    const wall = $("#memoryGrid");
    if (wall) {
      wall.addEventListener("click", (event) => {
        const card = event.target.closest(".memory-card");
        if (card) openMemory(card.dataset.memoryId);
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Tab" || !state.activeModal) return;
      const focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', state.activeModal)
        .filter((element) => !element.disabled && !element.hidden && element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function openModal(modal) {
    if (!modal) return;
    if (state.activeModal && state.activeModal !== modal) closeModal(state.activeModal, false);
    state.lastFocused = document.activeElement;
    state.activeModal = modal;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    const dialog = $(".modal-dialog", modal);
    if (dialog) dialog.scrollTop = 0;
    setTimeout(() => {
      const closeButton = $(".modal-close", modal);
      if (closeButton) closeButton.focus({ preventScroll: true });
    }, 80);
  }

  function closeModal(modal, restoreFocus) {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    state.activeModal = null;
    document.body.classList.remove("modal-open");
    if (restoreFocus !== false && state.lastFocused && document.contains(state.lastFocused)) {
      state.lastFocused.focus({ preventScroll: true });
    }
  }

  function openAddModal(prompt) {
    const form = $("#memoryForm");
    if (!form) return;
    resetMemoryForm();
    if (prompt) {
      form.elements.title.value = prompt;
      const categoryMap = { "一顿家常饭": "味道", "一个没说完的拥抱": "牵挂", "一句没说出口的谢谢": "牵挂", "今天最想记住的小事": "日常" };
      if (categoryMap[prompt]) form.elements.category.value = categoryMap[prompt];
    }
    openModal($("#addModal"));
    setTimeout(() => {
      if (prompt) form.elements.story.focus({ preventScroll: true });
      else form.elements.title.focus({ preventScroll: true });
    }, 220);
  }

  function resetMemoryForm() {
    const form = $("#memoryForm");
    if (!form) return;
    form.reset();
    form.elements.author.value = C.sender === "爱你的孩子" ? "孩子" : C.sender;
    form.elements.date.value = toISODate(new Date());
    state.pendingPhoto = "";
    const input = $("#photoInput");
    const preview = $("#photoPreview");
    const placeholder = $("#uploadPlaceholder");
    const change = $("#uploadChange");
    if (input) input.value = "";
    if (preview) {
      preview.hidden = true;
      preview.removeAttribute("src");
    }
    if (placeholder) placeholder.hidden = false;
    if (change) change.hidden = true;
  }

  function bindMemoryForm() {
    const form = $("#memoryForm");
    const photoInput = $("#photoInput");
    const uploadZone = $("#uploadZone");
    if (!form) return;
    if (photoInput) photoInput.addEventListener("change", () => {
      if (photoInput.files && photoInput.files[0]) handlePhoto(photoInput.files[0]);
    });
    if (uploadZone) {
      uploadZone.addEventListener("dragover", (event) => {
        event.preventDefault();
        uploadZone.style.borderColor = "rgba(70, 90, 71, .62)";
      });
      uploadZone.addEventListener("dragleave", () => {
        uploadZone.style.borderColor = "";
      });
      uploadZone.addEventListener("drop", (event) => {
        event.preventDefault();
        uploadZone.style.borderColor = "";
        const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
        if (file) handlePhoto(file);
      });
    }
    form.addEventListener("submit", saveMemoryFromForm);
  }

  async function handlePhoto(file) {
    if (!file.type || !file.type.startsWith("image/")) {
      showToast("请选择一张图片文件。");
      return;
    }
    if (file.size > 18 * 1024 * 1024) {
      showToast("这张照片有点大，请换一张小于 18MB 的。");
      return;
    }
    const placeholder = $("#uploadPlaceholder");
    if (placeholder) {
      const small = $("small", placeholder);
      if (small) small.textContent = "正在把照片放进花园…";
    }
    try {
      const data = await compressImage(file);
      state.pendingPhoto = data;
      const preview = $("#photoPreview");
      const change = $("#uploadChange");
      if (preview) {
        preview.src = data;
        preview.hidden = false;
      }
      if (placeholder) placeholder.hidden = true;
      if (change) change.hidden = false;
    } catch (error) {
      showToast("照片读取失败了，换一张试试吧。");
      if (placeholder) {
        placeholder.hidden = false;
        const small = $("small", placeholder);
        if (small) small.textContent = "点击选择照片 · 图片只保存在你的设备中";
      }
    }
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read error"));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("image error"));
        image.onload = () => {
          const maxSize = 1600;
          const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext("2d");
          context.fillStyle = "#f8f0e2";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", .84));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function saveMemoryFromForm(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = form.elements.title.value.trim();
    const story = form.elements.story.value.trim();
    if (!title) {
      showToast("先给这段回忆起一个名字吧。");
      form.elements.title.focus();
      return;
    }
    if (!story) {
      showToast("再写下一点故事，让它真正成为一段回忆。");
      form.elements.story.focus();
      return;
    }
    const button = $("#saveMemory");
    if (button) {
      button.disabled = true;
      button.classList.add("is-loading");
      button.dataset.original = button.innerHTML;
      button.innerHTML = "正在种下 <span>…</span>";
    }
    const category = form.elements.category.value;
    const memory = normalizeMemory({
      id: uid(),
      title: title,
      date: form.elements.date.value,
      author: form.elements.author.value.trim() || "家人",
      category: category,
      color: form.elements.color.value,
      motif: MOTIF_BY_CATEGORY[category] || "flowers",
      story: story,
      image: state.pendingPhoto,
      createdAt: Date.now()
    }, state.memories.length);

    state.memories.push(memory);
    state.filter = "all";
    state.newMemoryId = memory.id;
    renderAll();
    const saved = await persistMemory(memory);
    closeModal($("#addModal"));
    if (button) {
      button.disabled = false;
      button.classList.remove("is-loading");
      button.innerHTML = button.dataset.original || "把它种下";
    }
    if (saved) showToast("又一段时光，开花了。");
    else showToast("回忆已经加入花园，但浏览器没能保存，请先导出备份。");
    burstPetals(26, { soft: true });
    if (audio.ctx && audio.enabled) playChime(659.25);
    setTimeout(() => {
      state.newMemoryId = null;
      $$(".memory-flower.is-new").forEach((flower) => flower.classList.remove("is-new"));
    }, 4200);
  }

  function bindFooterActions() {
    const exportButton = $("#exportGarden");
    const importButton = $("#importGarden");
    const importFile = $("#importFile");
    if (exportButton) exportButton.addEventListener("click", exportGarden);
    if (importButton && importFile) {
      importButton.addEventListener("click", () => importFile.click());
      importFile.addEventListener("change", importGarden);
    }
  }

  function exportGarden() {
    const payload = {
      app: "拾光花园",
      version: 1,
      exportedAt: new Date().toISOString(),
      memories: state.memories.filter((memory) => !isSeedMemory(memory)),
      futureLetters: state.futureLetters
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "拾光花园-备份-" + toISODate(new Date()) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("花园备份已经开始下载。");
  }

  async function importGarden(event) {
    const input = event.currentTarget;
    const file = input.files && input.files[0];
    input.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const rawMemories = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.memories) ? parsed.memories : []);
      const rawLetters = parsed && Array.isArray(parsed.futureLetters) ? parsed.futureLetters : [];
      if (!rawMemories.length && !rawLetters.length) {
        showToast("这份备份里没有找到可以导入的内容。");
        return;
      }
      if (!window.confirm("导入后会与现在的花园合并，重复的回忆会自动跳过。继续吗？")) return;

      const existing = new Set(state.memories.map((memory) => memory.id));
      const incoming = rawMemories
        .map((memory, index) => normalizeMemory(memory, index))
        .filter((memory) => !isSeedMemory(memory) && !existing.has(memory.id));
      state.memories.push(...incoming);

      const existingLetters = new Set(state.futureLetters.map((letter) => letter.id));
      const incomingLetters = rawLetters.filter((letter) => letter && letter.id && !existingLetters.has(String(letter.id))).map((letter) => ({
        id: String(letter.id),
        unlockAt: String(letter.unlockAt || ""),
        body: String(letter.body || "").slice(0, 4000),
        signature: String(letter.signature || C.sender).slice(0, 50),
        createdAt: Number(letter.createdAt) || Date.now()
      })).filter((letter) => letter.unlockAt && letter.body);
      state.futureLetters.push(...incomingLetters);

      const saved = await persistAllMemories();
      saveFutureLetters();
      state.filter = "all";
      renderAll();
      renderFutureLetters();
      refreshRevealTargets();
      if (saved) showToast("带回了 " + incoming.length + " 段回忆、" + incomingLetters.length + " 封未来信。");
      else showToast("回忆已恢复，但本地空间不足，建议尽快导出新的备份。");
    } catch (error) {
      showToast("这个文件好像不是花园备份。");
    }
  }

  function toISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  /* ---------------- letter ---------------- */
  function bindLetter() {
    const envelope = $("#letterEnvelope");
    const stage = $("#letterStage");
    if (!envelope || !stage) return;
    envelope.addEventListener("click", () => {
      if (stage.classList.contains("is-open")) return;
      stage.classList.add("is-open");
      const paper = $("#letterPaper");
      if (paper) paper.setAttribute("aria-hidden", "false");
      burstPetals(22, { soft: true });
      if (audio.ctx && audio.enabled) playChime(783.99);
      setTimeout(() => {
        if (paper) {
          const nav = $("#siteNav");
          const offset = nav ? nav.getBoundingClientRect().height + 14 : 82;
          const top = paper.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
        }
      }, 420);
    });
  }

  /* ---------------- birthday candles ---------------- */
  function bindWish() {
    const section = $("#wish");
    const lightButton = $("#lightCandles");
    const blowButton = $("#blowCandles");
    const micButton = $("#micBlow");
    const relightButton = $("#relightCandles");
    if (!section || !lightButton || !blowButton || !micButton || !relightButton) return;

    lightButton.addEventListener("click", () => { lightCandles(); });
    blowButton.addEventListener("click", () => {
      stopMicrophone(true);
      blowOutCandles();
    });
    micButton.addEventListener("click", () => {
      if (state.micActive) stopMicrophone(true);
      else startMicrophone();
    });
    relightButton.addEventListener("click", () => {
      section.classList.remove("is-blown", "is-lit");
      lightButton.hidden = false;
      blowButton.hidden = true;
      micButton.hidden = true;
      $("#micHint").hidden = true;
      setText("micBlowText", C.wish.micButton);
      setTimeout(() => lightCandles(), 90);
    });
  }

  function lightCandles() {
    const section = $("#wish");
    const lightButton = $("#lightCandles");
    const blowButton = $("#blowCandles");
    const micButton = $("#micBlow");
    if (!section || section.classList.contains("is-lit")) return;
    section.classList.remove("is-blown");
    section.classList.add("is-lit");
    lightButton.hidden = true;
    blowButton.hidden = false;
    micButton.hidden = false;
    if (audio.ctx && audio.enabled) playChime(523.25);
  }

  function blowOutCandles() {
    const section = $("#wish");
    if (!section || !section.classList.contains("is-lit") || section.classList.contains("is-blown")) return;
    section.classList.remove("is-lit");
    section.classList.add("is-blown");
    $("#lightCandles").hidden = true;
    $("#blowCandles").hidden = true;
    $("#micBlow").hidden = true;
    $("#micHint").hidden = true;
    burstPetals(62);
    if (audio.ctx && audio.enabled) {
      playChime(659.25);
      setTimeout(() => playChime(880), 380);
      setTimeout(() => playChime(1046.5), 820);
    }
    setTimeout(() => {
      const reveal = $("#wishReveal");
      if (reveal) reveal.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }, 700);
  }

  async function startMicrophone() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("这个浏览器无法使用麦克风，请点「轻轻吹灭」。");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("AudioContext unavailable");
      const context = new AudioContextClass();
      await context.resume();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = .72;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      let blowFrames = 0;

      state.micActive = true;
      state.micStream = stream;
      state.micContext = context;
      setText("micBlowText", "正在听，轻轻吹…");
      $("#micHint").hidden = false;

      const listen = () => {
        if (!state.micActive) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let index = 0; index < data.length; index += 1) {
          const value = (data[index] - 128) / 128;
          sum += value * value;
        }
        const rms = Math.sqrt(sum / data.length);
        if (rms > .13) blowFrames += 1;
        else blowFrames = Math.max(0, blowFrames - 1);
        if (blowFrames > 8) {
          stopMicrophone(false);
          blowOutCandles();
          return;
        }
        state.micTimer = requestAnimationFrame(listen);
      };
      listen();

      state.micTimeout = setTimeout(() => {
        if (!state.micActive) return;
        stopMicrophone(false);
        showToast("没有听到风声，也可以点「轻轻吹灭」。");
      }, 13000);
    } catch (error) {
      stopMicrophone(true);
      showToast("麦克风没有打开。确认权限后，也可以直接点「轻轻吹灭」。");
    }
  }

  function stopMicrophone(resetLabel) {
    state.micActive = false;
    if (state.micTimer) cancelAnimationFrame(state.micTimer);
    if (state.micTimeout) clearTimeout(state.micTimeout);
    state.micTimer = null;
    state.micTimeout = null;
    if (state.micStream) {
      state.micStream.getTracks().forEach((track) => track.stop());
      state.micStream = null;
    }
    if (state.micContext) {
      state.micContext.close().catch(() => {});
      state.micContext = null;
    }
    if (resetLabel) {
      setText("micBlowText", C.wish.micButton);
      const hint = $("#micHint");
      if (hint) hint.hidden = true;
    }
  }

  /* ---------------- future letters ---------------- */
  function bindFuture() {
    const writeButton = $("#writeFuture");
    const form = $("#futureForm");
    const grid = $("#futureGrid");
    if (writeButton) writeButton.addEventListener("click", openFutureForm);
    if (form) form.addEventListener("submit", saveFutureLetter);
    if (grid) {
      grid.addEventListener("click", (event) => {
        if (event.target.closest("[data-write-future]")) {
          openFutureForm();
          return;
        }
        const card = event.target.closest("[data-capsule-id]");
        if (card) openFutureLetter(card.dataset.capsuleId);
      });
    }
  }

  function openFutureForm() {
    const form = $("#futureForm");
    if (!form) return;
    form.reset();
    const dateInput = $("#futureDate");
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    if (dateInput) {
      dateInput.min = toISODate(new Date(Date.now() + 86400000));
      dateInput.value = toISODate(nextYear);
    }
    openModal($("#futureModal"));
    setTimeout(() => {
      const body = form.elements.body;
      if (body) body.focus({ preventScroll: true });
    }, 220);
  }

  function saveFutureLetter(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const dateInput = form.elements.unlockAt;
    const body = form.elements.body.value.trim();
    if (!dateInput.value) {
      showToast("先选一个想打开它的日子吧。");
      dateInput.focus();
      return;
    }
    if (!body) {
      showToast("写下一点想对未来的妈妈说的话吧。");
      form.elements.body.focus();
      return;
    }
    const letter = {
      id: uid(),
      unlockAt: dateInput.value,
      body: body.slice(0, 4000),
      signature: form.elements.signature.value.trim() || C.sender,
      createdAt: Date.now()
    };
    state.futureLetters.push(letter);
    const saved = saveFutureLetters();
    renderFutureLetters();
    closeModal($("#futureModal"));
    showToast(saved ? "信已经寄往未来，时间会替你收好。" : "信已经放进花园，但浏览器没能保存。");
    burstPetals(16, { soft: true });
  }

  function renderFutureLetters() {
    const grid = $("#futureGrid");
    if (!grid) return;
    const letters = state.futureLetters
      .filter((letter) => parseLocalDate(letter.unlockAt))
      .slice()
      .sort((a, b) => a.unlockAt.localeCompare(b.unlockAt));
    if (!letters.length) {
      grid.innerHTML = `
        <div class="capsule-empty">
          <div class="empty-envelope" aria-hidden="true"></div>
          <div>
            <p class="capsule-kicker">A LETTER TO TOMORROW</p>
            <h3>${escapeHTML(C.future.emptyTitle)}</h3>
            <p>${escapeHTML(C.future.emptyText)}</p>
            <button class="text-link" type="button" data-write-future>${escapeHTML(C.future.button)} <span>＋</span></button>
          </div>
          <div class="capsule-empty-note" aria-hidden="true">
            <span>THE FUTURE IS PATIENT</span>
            <i>✦</i>
            <p>时间会把今天，<br>慢慢酿成明天。</p>
          </div>
        </div>`;
      return;
    }
    const today = startOfDay(new Date());
    grid.innerHTML = letters.map((letter) => {
      const unlockDate = parseLocalDate(letter.unlockAt);
      const due = unlockDate <= today;
      const days = Math.max(0, Math.ceil((unlockDate - today) / 86400000));
      const dateText = formatNumericDate(unlockDate);
      const note = due ? C.future.unlockedNote : "有些话，写给 " + unlockDate.getFullYear() + " 年的妈妈。";
      const content = `
        <p class="capsule-date">${dateText}</p>
        <p class="capsule-kicker">SEALED FOR MOM · ${due ? "已抵达" : days + " DAYS"}</p>
        <p class="capsule-body">${escapeHTML(note)}</p>
        <div class="capsule-status">
          <span>${due ? C.future.openLabel : C.future.lockedLabel}</span>
          <b>${due ? "打开" : days + " 天"}</b>
        </div>`;
      return due
        ? `<button class="capsule-card is-unlocked" type="button" data-capsule-id="${escapeAttr(letter.id)}" aria-label="打开写给未来的信">${content}</button>`
        : `<div class="capsule-card is-locked">${content}</div>`;
    }).join("");
  }

  function openFutureLetter(id) {
    const letter = state.futureLetters.find((item) => item.id === id);
    if (!letter) return;
    const unlockDate = parseLocalDate(letter.unlockAt);
    if (!unlockDate || unlockDate > startOfDay(new Date())) return;
    setText("futureReadTitle", "写给 " + unlockDate.getFullYear() + " 年的妈妈");
    setText("futureReadDate", "约定在 " + formatLongDate(unlockDate) + " 打开");
    setText("futureReadBody", letter.body);
    setText("futureReadSign", "—— " + letter.signature);
    openModal($("#futureReadModal"));
  }

  function setupFutureTicker() {
    setInterval(() => {
      if (state.futureLetters.length) renderFutureLetters();
    }, 60 * 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && state.futureLetters.length) renderFutureLetters();
    });
  }

  function parseLocalDate(value) {
    const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function startOfDay(date) {
    const copy = new Date(date);
    copy.setHours(0, 0, 0, 0);
    return copy;
  }

  function formatNumericDate(date) {
    return date.getFullYear() + "." + String(date.getMonth() + 1).padStart(2, "0") + "." + String(date.getDate()).padStart(2, "0");
  }

  function formatLongDate(date) {
    return date.getFullYear() + " 年 " + (date.getMonth() + 1) + " 月 " + date.getDate() + " 日";
  }

  /* ---------------- reveal and small effects ---------------- */
  function setupRevealObserver() {
    if (!("IntersectionObserver" in window) || reduceMotion) {
      $$(".reveal-target").forEach((element) => element.classList.add("is-visible"));
      return;
    }
    state.revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          state.revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: "0px 0px -40px 0px" });
    refreshRevealTargets();
  }

  function refreshRevealTargets() {
    const selectors = [".section-heading", ".daily-prompt", ".letter-stage", ".wish-copy", ".cake-scene", ".future-grid"];
    const targets = selectors.flatMap((selector) => $$(selector));
    if (!state.revealObserver) {
      if (reduceMotion) targets.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    targets.forEach((element) => {
      if (element.classList.contains("reveal-target")) return;
      element.classList.add("reveal-target");
      state.revealObserver.observe(element);
    });
  }

  function setupParallax() {
    const hero = $("#hero");
    if (!hero || reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = null;
    hero.addEventListener("pointermove", (event) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width * 2 - 1;
        const y = (event.clientY - rect.top) / rect.height * 2 - 1;
        hero.style.setProperty("--mx", x.toFixed(3));
        hero.style.setProperty("--my", y.toFixed(3));
        frame = null;
      });
    });
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--mx", "0");
      hero.style.setProperty("--my", "0");
    });
  }

  function burstPetals(count, options) {
    if (reduceMotion) return;
    const layer = $("#petalLayer");
    if (!layer) return;
    const soft = options && options.soft;
    for (let index = 0; index < count; index += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = random(2, 98) + "%";
      petal.style.setProperty("--fall-time", random(soft ? 5 : 4.2, soft ? 9 : 8).toFixed(2) + "s");
      petal.style.setProperty("--delay", random(0, soft ? 1.2 : .7).toFixed(2) + "s");
      petal.style.setProperty("--drift", random(-120, 120).toFixed(0) + "px");
      petal.style.setProperty("--spin", random(220, 780).toFixed(0) + "deg");
      petal.style.setProperty("--petal-color", PETAL_COLORS[Math.floor(random(0, PETAL_COLORS.length))]);
      petal.style.width = random(7, 13).toFixed(0) + "px";
      petal.style.height = random(11, 18).toFixed(0) + "px";
      petal.addEventListener("animationend", () => petal.remove(), { once: true });
      layer.appendChild(petal);
    }
    setTimeout(() => {
      $$(".petal", layer).forEach((petal) => petal.remove());
    }, 11000);
  }

  function showToast(message, duration) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove("is-visible"), duration || 3400);
  }

  function registerPWA() {
    if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
