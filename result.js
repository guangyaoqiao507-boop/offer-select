(function () {
  const elements = {
    topChoiceTitle: document.getElementById("topChoiceTitle"),
    topChoiceSummary: document.getElementById("topChoiceSummary"),
    topChoiceScore: document.getElementById("topChoiceScore"),
    analysisTimestamp: document.getElementById("analysisTimestamp"),
    weightList: document.getElementById("weightList"),
    rankingList: document.getElementById("rankingList"),
    dimensionTableWrapper: document.getElementById("dimensionTableWrapper"),
    perspectiveTabs: document.getElementById("perspectiveTabs"),
    perspectiveEyebrow: document.getElementById("perspectiveEyebrow"),
    perspectivePoints: document.getElementById("perspectivePoints"),
    reasonSummaryText: document.getElementById("reasonSummaryText"),
    aiReasonStatus: document.getElementById("aiReasonStatus"),
    configureAiBtn: document.getElementById("configureAiBtn"),
    refreshAiReasonBtn: document.getElementById("refreshAiReasonBtn"),
    riskList: document.getElementById("riskList"),
    questionList: document.getElementById("questionList"),
    openQaBtn: document.getElementById("openQaBtn"),
    openQaFooterBtn: document.getElementById("openQaFooterBtn"),
    restartFlowBtn: document.getElementById("restartFlowBtn"),
    urgencyBanner: document.getElementById("urgencyBanner"),
    urgencyTag: document.getElementById("urgencyTag"),
    urgencyGap: document.getElementById("urgencyGap"),
    urgencyHeadline: document.getElementById("urgencyHeadline"),
    urgencyPunch: document.getElementById("urgencyPunch"),
    urgencyCopy: document.getElementById("urgencyCopy"),
    openShareCardBtn: document.getElementById("openShareCardBtn"),
    shareModal: document.getElementById("shareModal"),
    shareCanvas: document.getElementById("shareCanvas"),
    downloadShareCardBtn: document.getElementById("downloadShareCardBtn"),
    regenerateShareCardBtn: document.getElementById("regenerateShareCardBtn")
  };

  if (!elements.topChoiceTitle) {
    return;
  }

  const session = window.OfferHelperState.normalizeSession(window.OfferHelperStorage.loadSessionRaw());
  const previousAnalysis = window.OfferHelperStorage.loadAnalysis();
  const analysis = window.OfferHelperScoring.analyzeSession(session);

  if (!analysis) {
    window.OfferHelperUI.navigate("./offers.html");
    return;
  }

  analysis.signature = JSON.stringify({
    preferences: analysis.preferences,
    weights: analysis.weights,
    scoredOffers: analysis.scoredOffers.map((offer) => ({
      id: offer.id,
      totalScore: offer.totalScore,
      dimensionScores: offer.dimensionScores
    }))
  });

  if (
    previousAnalysis
    && previousAnalysis.signature === analysis.signature
  ) {
    if (previousAnalysis.aiRecommendation) {
      analysis.aiRecommendation = previousAnalysis.aiRecommendation;
    }
    if (previousAnalysis.aiPerspectives) {
      analysis.aiPerspectives = previousAnalysis.aiPerspectives;
    }
  }

  let urgencyModel = null;
  let activePerspective = "ai";
  let perspectiveViews = null;
  let aiPerspectivesState = analysis.aiPerspectives || {};
  const perspectiveLoading = {};
  const perspectiveAttempted = {};

  Object.keys(aiPerspectivesState).forEach((viewId) => {
    if (aiPerspectivesState[viewId] && aiPerspectivesState[viewId].failed) {
      perspectiveAttempted[viewId] = true;
    }
  });

  const PERSPECTIVE_LOADING_COPY = {
    parent: "正在让爸妈视角组织语言...",
    partner: "正在让对象视角组织语言...",
    senior: "正在让学长视角组织语言...",
    critic: "正在让杠精视角组织语言..."
  };

  const MOOD_TONE = {
    "支持": "positive",
    "担忧": "cautious",
    "反对": "negative",
    "纠结": "mixed",
    "中立": "neutral"
  };

  function renderUrgency() {
    urgencyModel = window.OfferHelperUrgency.buildUrgency(analysis);
    if (!urgencyModel) {
      elements.urgencyBanner.hidden = true;
      return;
    }
    elements.urgencyBanner.hidden = false;
    elements.urgencyBanner.dataset.tone = urgencyModel.tone;
    elements.urgencyTag.textContent = {
      go: "冲就是了",
      hold: "先去问清",
      rethink: "回去想想",
      single: "单 Offer 评估",
      neutral: "决策紧迫度"
    }[urgencyModel.level] || "决策紧迫度";
    elements.urgencyHeadline.textContent = urgencyModel.headline;
    elements.urgencyPunch.textContent = urgencyModel.punchline;
    elements.urgencyCopy.textContent = urgencyModel.copy;
    if (urgencyModel.level === "single") {
      elements.urgencyGap.textContent = "仅 1 份 Offer";
    } else if (urgencyModel.level === "rethink" && urgencyModel.gap === 0) {
      elements.urgencyGap.textContent = "平局";
    } else if (urgencyModel.gap > 0) {
      elements.urgencyGap.textContent = `领先 ${urgencyModel.gap} 分`;
    } else {
      elements.urgencyGap.textContent = "";
    }
  }

  function renderRankingList() {
    elements.rankingList.innerHTML = analysis.scoredOffers.map((offer, index) => `
      <article class="ranking-item ${index === 0 ? "ranking-item--top" : ""}">
        <div>
          <p class="ranking-item__index">TOP ${index + 1}</p>
          <h3>${window.OfferHelperUI.escapeHtml(offer.label)}</h3>
          <p class="ranking-item__meta">年包估算 ${offer.annualPackage || "--"} K</p>
        </div>
        <strong>${offer.totalScore}</strong>
      </article>
    `).join("");
  }

  function renderDimensionTable() {
    const headerCells = analysis.scoredOffers
      .map((offer) => `<th>${window.OfferHelperUI.escapeHtml(offer.label)}</th>`)
      .join("");

    const rowHtml = analysis.dimensionRows.map((row) => `
      <tr>
        <th>${window.OfferHelperUI.escapeHtml(row.label)}</th>
        ${row.values.map((value) => `<td>${value.score}</td>`).join("")}
      </tr>
    `).join("");

    elements.dimensionTableWrapper.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th>维度</th>
            ${headerCells}
          </tr>
        </thead>
        <tbody>${rowHtml}</tbody>
      </table>
    `;
  }

  function buildMergedAiPerspectives() {
    const merged = { ...aiPerspectivesState };
    Object.keys(perspectiveAttempted).forEach((viewId) => {
      if (perspectiveAttempted[viewId] && (!merged[viewId] || !merged[viewId].points)) {
        merged[viewId] = { failed: true };
      }
    });
    return merged;
  }

  function buildPerspectiveViews() {
    perspectiveViews = window.OfferHelperPerspectives.buildAllViews(
      analysis,
      analysis.aiRecommendation,
      buildMergedAiPerspectives()
    );
  }

  function renderPerspectiveTabs() {
    elements.perspectiveTabs.innerHTML = window.OfferHelperPerspectives.PERSPECTIVES.map((p) => {
      const entry = aiPerspectivesState[p.id];
      const isLlm = p.id === "ai"
        ? analysis.aiRecommendation && analysis.aiRecommendation.source === "ai"
        : entry && !entry.failed && Array.isArray(entry.points) && entry.points.length >= 2;
      const badge = isLlm ? "<span class=\"perspective-tab__dot\" title=\"已由大模型生成\"></span>" : "";
      return `
      <button type="button" class="perspective-tab ${p.id === activePerspective ? "is-active" : ""}"
              role="tab" data-id="${p.id}" aria-selected="${p.id === activePerspective}">
        <span class="perspective-tab__emoji">${p.emoji}</span>
        <span class="perspective-tab__label">${p.label}</span>
        <span class="perspective-tab__tone">${p.tone}</span>
        ${badge}
      </button>
    `;
    }).join("");

    elements.perspectiveTabs.querySelectorAll(".perspective-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activePerspective = btn.getAttribute("data-id");
        renderPerspectiveTabs();
        renderPerspectivePanel();
        loadPerspectiveIfNeeded(activePerspective);
      });
    });
  }

  function renderPerspectivePanel() {
    if (!perspectiveViews) {
      return;
    }
    const view = perspectiveViews[activePerspective];
    if (!view) {
      return;
    }
    const meta = window.OfferHelperPerspectives.PERSPECTIVES.find((p) => p.id === activePerspective);
    elements.perspectiveEyebrow.textContent = `${meta.emoji} ${meta.label} · ${meta.tone}`;

    const panel = elements.perspectivePoints.closest(".perspective-panel");
    if (panel) {
      panel.classList.remove("perspective-panel--loading");
    }

    const moodEl = document.getElementById("perspectiveMood");
    if (moodEl) {
      if (view.mood) {
        moodEl.hidden = false;
        moodEl.textContent = view.mood;
        moodEl.dataset.tone = MOOD_TONE[view.mood] || "neutral";
      } else {
        moodEl.hidden = true;
        moodEl.textContent = "";
        delete moodEl.dataset.tone;
      }
    }

    const fallbackEl = document.getElementById("perspectiveFallback");
    if (fallbackEl) {
      if (view.fallbackNote) {
        fallbackEl.hidden = false;
        fallbackEl.textContent = view.fallbackNote;
      } else {
        fallbackEl.hidden = true;
        fallbackEl.textContent = "";
      }
    }

    if (perspectiveLoading[activePerspective]) {
      if (panel) {
        panel.classList.add("perspective-panel--loading");
      }
      const loadingCopy = PERSPECTIVE_LOADING_COPY[activePerspective] || "正在组织语言...";
      elements.reasonSummaryText.textContent = loadingCopy;
      elements.perspectivePoints.innerHTML = `
        <p class="perspective-skeleton"></p>
        <p class="perspective-skeleton"></p>
        <p class="perspective-skeleton"></p>
      `;
      return;
    }

    elements.reasonSummaryText.textContent = view.summary;
    elements.perspectivePoints.innerHTML = (view.points || [])
      .map((point) => `<p>${window.OfferHelperUI.escapeHtml(point)}</p>`)
      .join("");
  }

  async function loadPerspectiveIfNeeded(viewId) {
    if (viewId === "ai") {
      return;
    }
    if (!window.OfferHelperAIPerspectives) {
      return;
    }
    if (perspectiveLoading[viewId]) {
      return;
    }
    const cached = aiPerspectivesState[viewId];
    if (cached && !cached.failed && Array.isArray(cached.points) && cached.points.length >= 2) {
      return;
    }
    if (!window.OfferHelperAI) {
      return;
    }
    const config = window.OfferHelperStorage.loadAiConfig();
    if (!window.OfferHelperAI.isConfigured(config)) {
      return;
    }

    perspectiveLoading[viewId] = true;
    if (activePerspective === viewId) {
      renderPerspectivePanel();
    }

    try {
      const result = await window.OfferHelperAIPerspectives.generatePerspective(viewId, analysis, config);
      aiPerspectivesState = { ...aiPerspectivesState, [viewId]: result };
      analysis.aiPerspectives = aiPerspectivesState;
      perspectiveAttempted[viewId] = true;
      persistAnalysis();
    } catch (error) {
      perspectiveAttempted[viewId] = true;
      aiPerspectivesState = { ...aiPerspectivesState, [viewId]: { failed: true, reason: error.message } };
      analysis.aiPerspectives = aiPerspectivesState;
      persistAnalysis();
    } finally {
      perspectiveLoading[viewId] = false;
      buildPerspectiveViews();
      renderPerspectiveTabs();
      if (activePerspective === viewId) {
        renderPerspectivePanel();
      }
    }
  }

  function setAiStatus(message, type) {
    if (!elements.aiReasonStatus) {
      return;
    }
    elements.aiReasonStatus.textContent = message;
    elements.aiReasonStatus.dataset.type = type || "info";
  }

  function persistAnalysis() {
    window.OfferHelperStorage.saveAnalysis(analysis);
  }

  async function generateAiReasoning(options) {
    try {
      if (!window.OfferHelperAI) {
        setAiStatus("未加载 AI 脚本，请刷新页面。", "warning");
        return;
      }
      const forceConfigure = options && options.forceConfigure;
      const configured = forceConfigure
        ? window.OfferHelperAI.promptForConfig()
        : window.OfferHelperStorage.loadAiConfig();

      if (forceConfigure && !configured) {
        setAiStatus("已取消 AI 配置，当前仍用规则版多视角文案。", "warning");
        return;
      }

      if (!window.OfferHelperAI.isConfigured(configured)) {
        setAiStatus("尚未配置 AI 接口。AI 视角暂用规则版；爸妈 / 对象 / 学长 / 杠精视角切换时若已配置才会调用大模型。", "warning");
        return;
      }

      setAiStatus("正在调用大模型生成 AI 视角...", "loading");
      if (elements.refreshAiReasonBtn) {
        elements.refreshAiReasonBtn.disabled = true;
      }
      if (elements.configureAiBtn) {
        elements.configureAiBtn.disabled = true;
      }

      const aiRecommendation = await window.OfferHelperAI.generateRecommendation(analysis, configured);
      analysis.aiRecommendation = aiRecommendation;
      buildPerspectiveViews();
      if (activePerspective === "ai") {
        renderPerspectivePanel();
      }
      renderPerspectiveTabs();
      setAiStatus("AI 视角已更新。切换其他视角时将按需调用大模型（已配置且未缓存时）。", "success");
      persistAnalysis();
    } catch (error) {
      setAiStatus(`AI 调用失败，已回退到规则版 AI 视角：${error.message}`, "warning");
    } finally {
      if (elements.refreshAiReasonBtn) {
        elements.refreshAiReasonBtn.disabled = false;
      }
      if (elements.configureAiBtn) {
        elements.configureAiBtn.disabled = false;
      }
    }
  }

  elements.topChoiceTitle.textContent = analysis.topOffer.label;
  elements.topChoiceSummary.textContent = analysis.topSummary;
  elements.topChoiceScore.textContent = analysis.topOffer.totalScore;
  elements.analysisTimestamp.textContent = window.OfferHelperUI.formatTime(analysis.createdAt);
  window.OfferHelperUI.renderWeightList(elements.weightList, analysis.weights, false);
  window.OfferHelperUI.renderInsightList(elements.riskList, analysis.risks);
  window.OfferHelperUI.renderInsightList(elements.questionList, analysis.questions);
  renderUrgency();
  renderRankingList();
  renderDimensionTable();
  buildPerspectiveViews();
  renderPerspectiveTabs();
  renderPerspectivePanel();

  if (analysis.aiRecommendation) {
    setAiStatus("已加载缓存的 AI 视角。其余视角切换时将按需请求大模型。", "success");
  } else if (window.OfferHelperAI && window.OfferHelperAI.isConfigured()) {
    setAiStatus("已检测到 AI 配置，准备生成 AI 视角...", "info");
    generateAiReasoning();
  } else {
    setAiStatus("AI 视角暂用规则版；配置后切换各视角可调用大模型生成。", "warning");
  }

  persistAnalysis();

  function goToQaPage() {
    window.OfferHelperUI.navigate("./qa.html");
  }

  if (elements.configureAiBtn) {
    elements.configureAiBtn.addEventListener("click", () => {
      generateAiReasoning({ forceConfigure: true });
    });
  }
  if (elements.refreshAiReasonBtn) {
    elements.refreshAiReasonBtn.addEventListener("click", () => {
      generateAiReasoning();
    });
  }
  elements.openQaBtn.addEventListener("click", goToQaPage);
  elements.openQaFooterBtn.addEventListener("click", goToQaPage);
  elements.restartFlowBtn.addEventListener("click", () => {
    window.OfferHelperStorage.clearAll();
    window.OfferHelperUI.navigate("../index.html");
  });

  let sharePreviewCanvas = null;

  function renderShareCanvas() {
    const card = window.OfferHelperShareCard.drawCard({
      analysis,
      urgency: urgencyModel,
      nickname: ""
    });
    sharePreviewCanvas = card;
    const targetCtx = elements.shareCanvas.getContext("2d");
    elements.shareCanvas.width = card.width;
    elements.shareCanvas.height = card.height;
    targetCtx.clearRect(0, 0, card.width, card.height);
    targetCtx.drawImage(card, 0, 0);
  }

  function openShareModal() {
    elements.shareModal.hidden = false;
    elements.shareModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    renderShareCanvas();
  }

  function closeShareModal() {
    elements.shareModal.hidden = true;
    elements.shareModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  elements.openShareCardBtn.addEventListener("click", openShareModal);
  elements.shareModal.addEventListener("click", (event) => {
    if (event.target.hasAttribute("data-modal-close")) {
      closeShareModal();
    }
  });
  elements.regenerateShareCardBtn.addEventListener("click", renderShareCanvas);
  elements.downloadShareCardBtn.addEventListener("click", async () => {
    if (!sharePreviewCanvas) {
      renderShareCanvas();
    }
    try {
      const safeLabel = (analysis.topOffer.label || "offer").replace(/[\\/:*?"<>|]/g, "_");
      await window.OfferHelperShareCard.downloadCanvas(sharePreviewCanvas, `offer-card-${safeLabel}.png`);
      elements.downloadShareCardBtn.textContent = "已下载，发朋友圈去吧";
      setTimeout(() => {
        elements.downloadShareCardBtn.textContent = "下载 PNG";
      }, 2400);
    } catch (error) {
      elements.downloadShareCardBtn.textContent = `下载失败：${error.message}`;
    }
  });
})();
