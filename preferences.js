(function () {
  const elements = {
    form: document.getElementById("preferenceForm"),
    headline: document.getElementById("preferenceHeadline"),
    summary: document.getElementById("preferenceSummary"),
    tagList: document.getElementById("preferenceTagList"),
    weightList: document.getElementById("previewWeightList"),
    statusText: document.getElementById("preferenceStatusText"),
    nextBtn: document.getElementById("goToOffersBtn"),
    demoBtn: document.getElementById("loadPreferenceDemoBtn")
  };

  if (!elements.form) {
    return;
  }

  let session = window.OfferHelperState.normalizeSession(window.OfferHelperStorage.loadSessionRaw());

  function persist() {
    window.OfferHelperStorage.saveSessionRaw(session);
    window.OfferHelperStorage.clearAnalysis();
  }

  function fillForm() {
    Object.entries(session.preferences).forEach(([key, value]) => {
      if (!elements.form[key]) {
        return;
      }
      elements.form[key].value = value;
    });
  }

  function renderPreview() {
    const weights = window.OfferHelperScoring.calculateWeights(session.preferences);
    const persona = window.OfferHelperCopy.buildPreferencePersona(session.preferences, weights);

    elements.headline.textContent = persona.headline;
    elements.summary.textContent = persona.summary;
    elements.statusText.textContent = "偏好画像已同步";
    window.OfferHelperUI.renderTagList(elements.tagList, persona.tags);
    window.OfferHelperUI.renderWeightList(elements.weightList, weights, true);
  }

  function handleInput(event) {
    const field = event.target.name;
    if (!field) {
      return;
    }
    session.preferences[field] = event.target.value.trim();
    persist();
    renderPreview();
  }

  elements.form.addEventListener("input", handleInput);
  elements.form.addEventListener("change", handleInput);
  elements.nextBtn.addEventListener("click", () => {
    persist();
    window.OfferHelperUI.navigate("./offers.html");
  });
  elements.demoBtn.addEventListener("click", () => {
    session = window.OfferHelperState.getDemoSession();
    persist();
    fillForm();
    renderPreview();
  });

  fillForm();
  renderPreview();
})();
