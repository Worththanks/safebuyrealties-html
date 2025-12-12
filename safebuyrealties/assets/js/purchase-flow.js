/* ============================================================
   assets/js/purchase-flow.js
   PREMIUM SHARED CORE 2025 — SafeBuy Realties
   Handles: Progress Bar • Stepper • Persistent Step Position
   ============================================================ */
(() => {
  const TOTAL_STEPS = 7;

  // FIXED — uses its own separate key
  const STORAGE_KEY = "safebuy_current_step";

  let currentStep = 1;

  /* -----------------------------------------------------------
     STORAGE HELPERS
  ----------------------------------------------------------- */
  const saveStep = () => {
    try {
      localStorage.setItem(STORAGE_KEY, String(currentStep));
    } catch {
      console.warn("LocalStorage blocked (private mode).");
    }
  };

  const loadStep = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const step = parseInt(saved, 10);
      if (step >= 1 && step <= TOTAL_STEPS) currentStep = step;
    } catch {
      console.warn("Could not load saved step.");
    }
  };

  /* -----------------------------------------------------------
     UPDATE PROGRESS BAR + STEPPER STATE
  ----------------------------------------------------------- */
  const updateProgress = () => {
    const pct = Math.round((currentStep - 1) / (TOTAL_STEPS - 1) * 100);

    const bar = document.querySelector(".pf-fill");
    const pctText = document.querySelector(".pf-percent");
    if (bar) bar.style.width = pct + "%";
    if (pctText) pctText.textContent = pct + "%";

    document.querySelectorAll(".pf-step").forEach((el, i) => {
      const number = i + 1;
      el.classList.toggle("active", number === currentStep);
      el.classList.toggle("completed", number < currentStep);
    });
  };

  /* -----------------------------------------------------------
     BUILD STEPPER + PROGRESS BAR
  ----------------------------------------------------------- */
  const renderStepper = () => {
    const container = document.querySelector(".pf-container");
    if (!container || document.querySelector(".pf-stepper")) return;

    const labels = window.PurchaseFlowConfig?.labels || [
      "Confirm",
      "Buyer Info",
      "POA",
      "Services",
      "Summary",
      "Payment",
      "Dashboard"
    ];

    // Stepper
    const stepper = document.createElement("nav");
    stepper.className = "pf-stepper";

    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const step = document.createElement("div");
      step.className = "pf-step";
      step.dataset.step = i;

      step.innerHTML = `
        <div class="pf-circle">${i}</div>
        <div class="pf-label">${labels[i - 1]}</div>
      `;

      step.addEventListener("click", () => goToStep(i));
      stepper.appendChild(step);
    }

    // Progress bar
    const progress = document.createElement("div");
    progress.className = "pf-linear";
    progress.innerHTML = `
      <div class="pf-labels">
        <span>Progress</span>
        <span class="pf-percent">0%</span>
      </div>
      <div class="pf-track"><div class="pf-fill"></div></div>
    `;

    container.prepend(progress);
    container.prepend(stepper);
  };

  /* -----------------------------------------------------------
     PUBLIC API
  ----------------------------------------------------------- */
  const goToStep = n => {
    const step = Math.max(1, Math.min(TOTAL_STEPS, n));
    if (step !== currentStep) {
      currentStep = step;
      saveStep();
      updateProgress();
    }
  };

  const getCurrentStep = () => currentStep;

  /* -----------------------------------------------------------
     Initialize
  ----------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    loadStep();
    renderStepper();
    updateProgress();

    const bodyStep = parseInt(document.body.dataset.step, 10);
    if (bodyStep >= 1 && bodyStep <= TOTAL_STEPS) goToStep(bodyStep);
  });

  window.PurchaseFlow = { goToStep, getCurrentStep };
})();