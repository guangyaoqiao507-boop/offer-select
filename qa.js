(function () {
  const elements = {
    qaContextText: document.getElementById("qaContextText"),
    qaChipList: document.getElementById("qaChipList"),
    qaAnswerTitle: document.getElementById("qaAnswerTitle"),
    qaAnswerPanel: document.getElementById("qaAnswerPanel"),
    copyQaAnswerBtn: document.getElementById("copyQaAnswerBtn")
  };

  if (!elements.qaChipList) {
    return;
  }

  const analysis = window.OfferHelperStorage.loadAnalysis();

  if (!analysis || !analysis.topOffer) {
    window.OfferHelperUI.navigate("./result.html");
    return;
  }

  const presets = window.OfferHelperQaRules.getQuestionPresets(analysis);
  let activeQuestionId = presets[0].id;

  function renderContext() {
    const secondLabel = analysis.secondOffer ? `，第二选择是 ${analysis.secondOffer.label}` : "";
    elements.qaContextText.textContent = `当前第一推荐是 ${analysis.topOffer.label}${secondLabel}。这里会把结果页里的结论拆成更可追问的判断建议。`;
  }

  function renderAnswer() {
    const answer = window.OfferHelperQaRules.buildAnswer(activeQuestionId, analysis);
    elements.qaAnswerTitle.textContent = answer.title;
    elements.qaAnswerPanel.innerHTML = answer.paragraphs
      .map((paragraph) => `<p>${window.OfferHelperUI.escapeHtml(paragraph)}</p>`)
      .join("");
  }

  function renderChips() {
    elements.qaChipList.innerHTML = presets.map((preset) => `
      <button type="button" class="chip ${preset.id === activeQuestionId ? "is-active" : ""}" data-question-id="${preset.id}">
        ${window.OfferHelperUI.escapeHtml(preset.label)}
      </button>
    `).join("");
  }

  elements.qaChipList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-question-id]");
    if (!button) {
      return;
    }
    activeQuestionId = button.dataset.questionId;
    renderChips();
    renderAnswer();
  });

  elements.copyQaAnswerBtn.addEventListener("click", async () => {
    const answer = window.OfferHelperQaRules.buildAnswer(activeQuestionId, analysis);
    const text = [answer.title, ...answer.paragraphs].join("\n\n");
    const copied = await window.OfferHelperUI.copyText(text);
    elements.copyQaAnswerBtn.textContent = copied ? "已复制" : "当前浏览器不支持复制";
    window.setTimeout(() => {
      elements.copyQaAnswerBtn.textContent = "复制当前回答";
    }, 1600);
  });

  renderContext();
  renderChips();
  renderAnswer();
})();
