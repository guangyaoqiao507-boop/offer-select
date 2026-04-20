(function () {
  const SUBJECTIVE_GROWTH_OPTIONS = [
    { v: "1", label: "很低：重复劳动为主，几乎学不到新技能" },
    { v: "2", label: "偏低：偶尔有新事，但不成体系、难写进履历" },
    { v: "3", label: "中等：能学到东西，但 scope 或可见度一般" },
    { v: "4", label: "偏高：有明确 ownership，能接触核心业务或关键链路" },
    { v: "5", label: "很高：能明显拉长履历与能力边界（资源、产出可见）" }
  ];

  const SUBJECTIVE_STABILITY_OPTIONS = [
    { v: "1", label: "心里没底：信息太少，稳不稳完全判断不了" },
    { v: "2", label: "偏担心：隐约顾虑裁员、换帅、业务收缩等" },
    { v: "3", label: "一般：没有特别踏实，也没有特别慌" },
    { v: "4", label: "相对稳：业务节奏与组织大致可预期" },
    { v: "5", label: "比较稳：合同/现金流/团队心里有数（仍非承诺）" }
  ];

  const SUBJECTIVE_GUT_OPTIONS = [
    { v: "1", label: "明显不想去：接这份会很强勉强" },
    { v: "2", label: "偏消极：除非没有更好选择" },
    { v: "3", label: "中立：还想再聊聊、再核对信息" },
    { v: "4", label: "偏向往：愿意积极推进" },
    { v: "5", label: "强烈倾向：若明天要回复 HR，更想选它" }
  ];

  function renderAnchoredSelect(currentValue, options) {
    const cur = String(currentValue || "3");
    return options
      .map((opt) => `<option value="${opt.v}" ${opt.v === cur ? "selected" : ""}>${opt.label}</option>`)
      .join("");
  }

  const elements = {
    offerCards: document.getElementById("offerCards"),
    addOfferBtn: document.getElementById("addOfferBtn"),
    loadOfferDemoBtn: document.getElementById("loadOfferDemoBtn"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    validationMessage: document.getElementById("validationMessage"),
    goToResultBtn: document.getElementById("goToResultBtn")
  };

  if (!elements.offerCards) {
    return;
  }

  let session = window.OfferHelperState.ensureMinimumOffers(
    window.OfferHelperState.normalizeSession(window.OfferHelperStorage.loadSessionRaw())
  );

  function persist() {
    window.OfferHelperStorage.saveSessionRaw(session);
    window.OfferHelperStorage.clearAnalysis();
  }

  function getValidationText() {
    const comparableCount = window.OfferHelperState.getComparableOffers(session.offers).length;
    if (comparableCount < window.OfferHelperState.MIN_ANALYSIS_OFFERS) {
      return `至少需要填写 ${window.OfferHelperState.MIN_ANALYSIS_OFFERS} 个 Offer 的公司名或岗位名，当前仅 ${comparableCount} 个。`;
    }
    return `当前可比较 Offer 数：${comparableCount} 个`;
  }

  function renderOfferCard(offer, index) {
    const completeness = window.OfferHelperState.getOfferCompleteness(offer);
    const title = window.OfferHelperState.getOfferLabel(offer, index);
    const escapeHtml = window.OfferHelperUI.escapeHtml;

    return `
      <article class="offer-card" data-offer-id="${offer.id}">
        <div class="offer-card__top">
          <div>
            <p class="offer-card__eyebrow">Offer ${index + 1}</p>
            <h2 class="offer-card__title">${escapeHtml(title)}</h2>
          </div>
          <div class="offer-card__meta">
            <span class="progress-badge">${completeness.percent}% 完整</span>
            <button type="button" class="icon-btn" data-action="delete" data-id="${offer.id}" ${session.offers.length <= window.OfferHelperState.MIN_ANALYSIS_OFFERS ? "disabled" : ""}>删除</button>
          </div>
        </div>

        <div class="offer-progress">
          <span style="width:${completeness.percent}%"></span>
        </div>

        <div class="offer-form-grid">
          <label class="field-group">
            <span>公司</span>
            <input type="text" data-id="${offer.id}" data-field="company" value="${escapeHtml(offer.company)}" placeholder="例如：星云科技">
          </label>
          <label class="field-group">
            <span>岗位</span>
            <input type="text" data-id="${offer.id}" data-field="role" value="${escapeHtml(offer.role)}" placeholder="例如：产品经理">
          </label>
          <label class="field-group">
            <span>城市</span>
            <input type="text" data-id="${offer.id}" data-field="city" value="${escapeHtml(offer.city)}" placeholder="例如：杭州">
          </label>
          <label class="field-group">
            <span>月薪（K）</span>
            <input type="number" min="0" step="1" data-id="${offer.id}" data-field="monthlySalary" value="${escapeHtml(offer.monthlySalary)}" placeholder="例如：28">
          </label>
          <label class="field-group">
            <span>年终 / 奖金月数</span>
            <input type="number" min="0" step="1" data-id="${offer.id}" data-field="bonusMonths" value="${escapeHtml(offer.bonusMonths)}" placeholder="例如：3">
          </label>
          <label class="field-group">
            <span>工作制</span>
            <select data-id="${offer.id}" data-field="schedule">
              <option value="unknown" ${offer.schedule === "unknown" ? "selected" : ""}>暂不清楚</option>
              <option value="flexible" ${offer.schedule === "flexible" ? "selected" : ""}>弹性制</option>
              <option value="five-day" ${offer.schedule === "five-day" ? "selected" : ""}>双休</option>
              <option value="995" ${offer.schedule === "995" ? "selected" : ""}>995</option>
              <option value="996" ${offer.schedule === "996" ? "selected" : ""}>996</option>
            </select>
          </label>
          <label class="field-group">
            <span>加班强度</span>
            <select data-id="${offer.id}" data-field="overtimeLevel">
              <option value="unknown" ${offer.overtimeLevel === "unknown" ? "selected" : ""}>暂不清楚</option>
              <option value="low" ${offer.overtimeLevel === "low" ? "selected" : ""}>低</option>
              <option value="medium" ${offer.overtimeLevel === "medium" ? "selected" : ""}>中</option>
              <option value="high" ${offer.overtimeLevel === "high" ? "selected" : ""}>高</option>
            </select>
          </label>
          <label class="field-group">
            <span>业务阶段</span>
            <select data-id="${offer.id}" data-field="businessStage">
              <option value="unknown" ${offer.businessStage === "unknown" ? "selected" : ""}>暂不清楚</option>
              <option value="early" ${offer.businessStage === "early" ? "selected" : ""}>早期</option>
              <option value="growth" ${offer.businessStage === "growth" ? "selected" : ""}>增长期</option>
              <option value="mature" ${offer.businessStage === "mature" ? "selected" : ""}>成熟期</option>
            </select>
          </label>
        </div>

        <div class="offer-card__subjective">
          <p class="offer-card__subjective-eyebrow">主观判断（与上方「业务阶段」不同：这里问的是你个人的感受）</p>
          <p class="offer-card__subjective-hint">以下基于你当前已知信息；拿不准可先选中间档，在底部备注里补充细节。</p>
          <div class="offer-form-grid offer-form-grid--subjective">
          <label class="field-group field-group--full">
            <span>成长空间（对你个人而言）</span>
            <select data-id="${offer.id}" data-field="growthScore">
              ${renderAnchoredSelect(offer.growthScore, SUBJECTIVE_GROWTH_OPTIONS)}
            </select>
          </label>
          <label class="field-group field-group--full">
            <span>稳定性（你心里踏实吗）</span>
            <select data-id="${offer.id}" data-field="stabilityScore">
              ${renderAnchoredSelect(offer.stabilityScore, SUBJECTIVE_STABILITY_OPTIONS)}
            </select>
          </label>
          <label class="field-group field-group--full">
            <span>整体意愿（若明天要回复 HR）</span>
            <select data-id="${offer.id}" data-field="gutFeeling">
              ${renderAnchoredSelect(offer.gutFeeling, SUBJECTIVE_GUT_OPTIONS)}
            </select>
          </label>
          </div>
        </div>

        <div class="offer-form-grid">
          <label class="field-group field-group--full">
            <span>补充备注</span>
            <textarea rows="3" data-id="${offer.id}" data-field="notes" placeholder="记录你已经知道的特点、担忧或亮点">${escapeHtml(offer.notes)}</textarea>
          </label>
        </div>
      </article>
    `;
  }

  function renderOffers() {
    elements.offerCards.innerHTML = session.offers.map(renderOfferCard).join("");
    elements.validationMessage.textContent = getValidationText();
  }

  function findOfferById(id) {
    return session.offers.find((offer) => offer.id === id);
  }

  function handleOfferInput(event) {
    const { id, field } = event.target.dataset;
    if (!id || !field) {
      return;
    }

    const offer = findOfferById(id);
    if (!offer) {
      return;
    }

    offer[field] = event.target.value.trim();
    persist();
    elements.validationMessage.textContent = getValidationText();
  }

  function handleOfferActions(event) {
    const action = event.target.dataset.action;
    const id = event.target.dataset.id;

    if (action !== "delete" || !id) {
      return;
    }

    if (session.offers.length <= window.OfferHelperState.MIN_ANALYSIS_OFFERS) {
      return;
    }

    session.offers = session.offers.filter((offer) => offer.id !== id);
    persist();
    renderOffers();
  }

  elements.offerCards.addEventListener("input", handleOfferInput);
  elements.offerCards.addEventListener("change", handleOfferInput);
  elements.offerCards.addEventListener("click", handleOfferActions);

  elements.addOfferBtn.addEventListener("click", () => {
    if (session.offers.length >= window.OfferHelperState.MAX_OFFERS) {
      elements.validationMessage.textContent = `最多支持 ${window.OfferHelperState.MAX_OFFERS} 个 Offer。`;
      return;
    }
    session.offers.push(window.OfferHelperState.createEmptyOffer());
    persist();
    renderOffers();
  });

  elements.loadOfferDemoBtn.addEventListener("click", () => {
    session = window.OfferHelperState.getDemoSession();
    persist();
    renderOffers();
  });

  elements.clearAllBtn.addEventListener("click", () => {
    session.offers = [
      window.OfferHelperState.createEmptyOffer(),
      window.OfferHelperState.createEmptyOffer()
    ];
    persist();
    renderOffers();
  });

  elements.goToResultBtn.addEventListener("click", () => {
    if (!window.OfferHelperState.hasMinimumComparableOffers(session)) {
      elements.validationMessage.textContent = getValidationText();
      return;
    }
    persist();
    window.OfferHelperUI.navigate("./result.html");
  });

  persist();
  renderOffers();
})();
