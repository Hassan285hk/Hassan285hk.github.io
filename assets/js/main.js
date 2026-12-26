/* ============================================================
   MAIN — start-up order. Content first, then behaviour.
   data.js → icons.js → covers.js → render.js → motion.js → reveal.js → ui.js
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  // Content
  hydrateIcons();
  renderStats();
  renderRoles();
  renderServices();
  renderSkills();
  renderDesignProjects();
  renderTimeline();
  renderCertificates();
  initGitHub();
  document.getElementById("year").textContent = new Date().getFullYear();

  // Behaviour
  initTheme();
  initNavbar();
  initTabs();
  initPreview();
  initPalette();
  initContactForm();
  initResume();
  document.getElementById("copyEmailBtn").addEventListener("click", copyEmail);

  // Motion
  initStages();
  initRoles();
  initMeshCanvas();
  initPointerEffects();
  observeReveals();
  initSleep();
  initLoader();
});
