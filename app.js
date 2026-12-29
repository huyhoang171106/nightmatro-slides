(function () {
  const STAGE_W = 1920;
  const STAGE_H = 1080;

  const viewport = document.getElementById("viewport");
  const stage = document.getElementById("stage");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const counterEl = document.getElementById("ctrl-count");
  const notesDrawer = document.getElementById("notes-drawer");
  const notesTitle = document.getElementById("notes-title");
  const notesBody = document.getElementById("notes-body");
  const overviewModal = document.getElementById("overview-modal");
  const overviewGrid = document.getElementById("overview-grid");

  let index = 0;

  function fitStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
    const tx = Math.round((vw - STAGE_W * scale) / 2);
    const ty = Math.round((vh - STAGE_H * scale) / 2);
    stage.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  }

  function updateNotes() {
    const s = slides[index];
    const title = s.dataset.title || `Slide ${index + 1}`;
    const time = s.dataset.time || "";
    const cue = s.dataset.cue || "";
    const notesTpl = s.querySelector("template.speaker-notes");
    notesTitle.textContent = `${String(index + 1).padStart(2, "0")}/${String(slides.length).padStart(2, "0")} · ${title}${time ? " · " + time : ""}`;
    notesBody.innerHTML = (cue ? `<div class="nd-cue">▸ ${cue}</div>` : "") + (notesTpl ? notesTpl.innerHTML : "<p>Không có ghi chú.</p>");
  }

  function updateOverview() {
    Array.from(overviewGrid.querySelectorAll(".ov-item")).forEach((btn, i) => {
      btn.classList.toggle("current", i === index);
    });
  }

  function go(next, pushHash = true) {
    const clamped = Math.max(0, Math.min(slides.length - 1, next));
    slides.forEach((s, i) => {
      const on = i === clamped;
      s.classList.toggle("active", on);
      s.classList.toggle("visible", on);
    });
    index = clamped;
    if (counterEl) {
      counterEl.textContent = `${String(index + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    }
    if (pushHash) {
      try { history.replaceState(null, "", `#${index + 1}`); } catch (_) {}
    }
    updateNotes();
    updateOverview();
  }

  // Build overview cards
  slides.forEach((s, i) => {
    const btn = document.createElement("button");
    btn.className = "ov-item";
    btn.type = "button";
    btn.innerHTML = `<div class="ov-n">${String(i + 1).padStart(2, "0")} ${s.dataset.time ? "· " + s.dataset.time : ""}</div><div class="ov-t">${s.dataset.title || "Slide"}</div>`;
    btn.addEventListener("click", () => {
      go(i);
      overviewModal.classList.remove("open");
    });
    overviewGrid.appendChild(btn);
  });

  // Slide interactive demos
  const btnAnswer = document.getElementById("btn-reveal-eyes");
  const slide03 = document.querySelector(".s3");
  function toggleEyes() {
    if (!slide03 || !btnAnswer) return;
    const on = slide03.classList.toggle("revealed");
    btnAnswer.textContent = on ? "ẨN ĐÁP ÁN [A]" : "HIỆN ĐÁP ÁN [A]";
  }
  if (btnAnswer) btnAnswer.addEventListener("click", toggleEyes);

  const btnFuse = document.getElementById("btn-delay-fuse");
  const slide04 = document.querySelector(".s4");
  const timerVal = document.getElementById("timer-val");
  const timerStatus = document.getElementById("timer-status-text");
  function toggleFuse() {
    if (!slide04 || !btnFuse || !timerVal) return;
    const on = slide04.classList.toggle("fused");
    timerVal.textContent = on ? "00:30" : "00:10";
    if (timerStatus) {
      timerStatus.textContent = on
        ? "ĐÃ KÍCH HOẠT DELAY FUSE · +20 GIÂY CHO CẢ ĐỘI"
        : "NGUY HIỂM · HẾT GIỜ LÀ QUÁI ĐUỔI XUYÊN TƯỜNG";
    }
    btnFuse.textContent = on ? "ĐẶT LẠI 10S [D]" : "DÙNG DELAY FUSE +20S [D]";
  }
  if (btnFuse) btnFuse.addEventListener("click", toggleFuse);

  const btnMod = document.getElementById("btn-toggle-mod");
  const slide05 = document.querySelector(".s5");
  const xpBig = document.getElementById("xp-big");
  const xpSub = document.getElementById("xp-sub");
  function toggleMod() {
    if (!slide05 || !btnMod || !xpBig) return;
    const on = slide05.classList.toggle("mod-on");
    xpBig.textContent = on ? "105 XP" : "70 XP";
    if (xpSub) {
      xpSub.innerHTML = on
        ? "Ga nghỉ 3 · 70 × 1.5 (trần)<br/>+35 XP · Cân nhắc đánh đổi bóng tối!"
        : "Ga nghỉ 3 · Mức thưởng gốc<br/>(WeakLight ×1.2 + Blackout ×1.3)";
    }
    btnMod.textContent = on ? "TẮT BIẾN THỂ [X]" : "BẬT BIẾN THỂ [X]";
  }
  if (btnMod) btnMod.addEventListener("click", toggleMod);

  // Controls
  document.getElementById("ctrl-prev").addEventListener("click", () => go(index - 1));
  document.getElementById("ctrl-next").addEventListener("click", () => go(index + 1));
  document.getElementById("ctrl-notes").addEventListener("click", () => notesDrawer.classList.toggle("open"));
  document.getElementById("notes-close").addEventListener("click", () => notesDrawer.classList.remove("open"));
  document.getElementById("ctrl-grid").addEventListener("click", () => overviewModal.classList.toggle("open"));
  document.getElementById("ov-close").addEventListener("click", () => overviewModal.classList.remove("open"));
  document.getElementById("ctrl-full").addEventListener("click", () => {
    if (!document.fullscreenElement) {
      viewport.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || k === " ") {
      e.preventDefault();
      go(index + 1);
    } else if (k === "ArrowLeft" || k === "PageUp") {
      e.preventDefault();
      go(index - 1);
    } else if (k === "Home") {
      go(0);
    } else if (k === "End") {
      go(slides.length - 1);
    } else if (k === "n" || k === "N") {
      notesDrawer.classList.toggle("open");
    } else if (k === "g" || k === "G") {
      overviewModal.classList.toggle("open");
    } else if (k === "f" || k === "F") {
      document.getElementById("ctrl-full").click();
    } else if (k === "Escape") {
      notesDrawer.classList.remove("open");
      overviewModal.classList.remove("open");
    } else if ((k === "a" || k === "A") && index === 2) {
      toggleEyes();
    } else if ((k === "d" || k === "D") && index === 3) {
      toggleFuse();
    } else if ((k === "x" || k === "X") && index === 4) {
      toggleMod();
    }
  });

  // Initial hash support (#1 .. #12)
  function fromHash() {
    const m = location.hash.match(/^#(\d+)$/);
    if (m) return parseInt(m[1], 10) - 1;
    return 0;
  }

  window.addEventListener("resize", fitStage);
  window.addEventListener("hashchange", () => go(fromHash(), false));

  // Query param ?state=revealed / fused / modon for easy screenshot QA
  const params = new URLSearchParams(location.search);
  if (params.get("revealed") === "1" && slide03) {
    slide03.classList.add("revealed");
    if (btnAnswer) btnAnswer.textContent = "ẨN ĐÁP ÁN [A]";
  }
  if (params.get("fused") === "1" && slide04) toggleFuse();
  if (params.get("modon") === "1" && slide05) toggleMod();

  fitStage();
  go(fromHash(), false);
})();
