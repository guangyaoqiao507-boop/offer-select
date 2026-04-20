(function () {
  const MIN_ANALYSIS_OFFERS = 2;
  const MAX_OFFERS = 4;

  function createId() {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }

  function getDefaultPreferences() {
    return {
      stage: "campus",
      topPriority: "growth",
      overtimeTolerance: "medium",
      relocation: "general",
      preferredCity: "",
      biggestFear: "no-future",
      mbti: "unknown"
    };
  }

  function createEmptyOffer() {
    return {
      id: createId(),
      company: "",
      role: "",
      city: "",
      monthlySalary: "",
      bonusMonths: "",
      schedule: "unknown",
      overtimeLevel: "unknown",
      businessStage: "unknown",
      growthScore: "3",
      stabilityScore: "3",
      gutFeeling: "3",
      notes: ""
    };
  }

  function normalizeOffer(offer) {
    return {
      ...createEmptyOffer(),
      ...(offer || {}),
      id: offer && offer.id ? String(offer.id) : createId()
    };
  }

  function getDefaultSession() {
    return {
      preferences: getDefaultPreferences(),
      offers: []
    };
  }

  function normalizeSession(rawSession) {
    const session = rawSession || {};
    return {
      preferences: {
        ...getDefaultPreferences(),
        ...(session.preferences || {})
      },
      offers: Array.isArray(session.offers) ? session.offers.map(normalizeOffer) : []
    };
  }

  function getDemoSession() {
    return normalizeSession({
      preferences: {
        stage: "junior",
        topPriority: "growth",
        overtimeTolerance: "medium",
        relocation: "general",
        preferredCity: "北京",
        biggestFear: "high-pressure",
        mbti: "ENTJ"
      },
      offers: [
        {
          id: createId(),
          company: "字节跳动",
          role: "AI 产品经理",
          city: "北京",
          monthlySalary: "26",
          bonusMonths: "3",
          schedule: "995",
          overtimeLevel: "high",
          businessStage: "growth",
          growthScore: "5",
          stabilityScore: "4",
          gutFeeling: "5",
          notes: "方向为大模型与 Agent，团队配置完整，直接对接业务一号位，成长上限高。"
        },
        {
          id: createId(),
          company: "美团",
          role: "产品经理（到餐事业群）",
          city: "北京",
          monthlySalary: "22",
          bonusMonths: "3.5",
          schedule: "995",
          overtimeLevel: "medium",
          businessStage: "mature",
          growthScore: "3",
          stabilityScore: "5",
          gutFeeling: "3",
          notes: "缺点：直播流量侧去年才开始做，听内部人讲预算被削弱了，未来发展不明朗，优点：直播流量侧产品经理，未来跳槽赛道相对宽一些"
        },
        {
          id: createId(),
          company: "拼多多",
          role: "产品经理（主站）",
          city: "上海",
          monthlySalary: "28",
          bonusMonths: "6",
          schedule: "996",
          overtimeLevel: "high",
          businessStage: "growth",
          growthScore: "4",
          stabilityScore: "4",
          gutFeeling: "3",
          notes: "优点：PDD业务发展迅猛，晋升还好。缺点：11116，可能有竞业"
        }
      ]
    });
  }

  function ensureMinimumOffers(session) {
    const nextSession = normalizeSession(session);
    while (nextSession.offers.length < MIN_ANALYSIS_OFFERS) {
      nextSession.offers.push(createEmptyOffer());
    }
    return nextSession;
  }

  function getOfferLabel(offer, index) {
    const company = offer.company && offer.company.trim();
    const role = offer.role && offer.role.trim();
    if (company && role) {
      return `${company} · ${role}`;
    }
    if (company) {
      return company;
    }
    if (role) {
      return role;
    }
    return `Offer ${index + 1}`;
  }

  function getOfferCompleteness(offer) {
    const fields = [
      "company",
      "role",
      "city",
      "monthlySalary",
      "bonusMonths",
      "schedule",
      "overtimeLevel",
      "businessStage",
      "growthScore",
      "stabilityScore",
      "gutFeeling"
    ];

    const filledCount = fields.reduce((count, field) => {
      const value = offer[field];
      if (typeof value === "string") {
        if (value.trim() && value !== "unknown") {
          return count + 1;
        }
        return count;
      }
      return value ? count + 1 : count;
    }, 0);

    return {
      filledCount,
      totalCount: fields.length,
      percent: Math.round((filledCount / fields.length) * 100)
    };
  }

  function getComparableOffers(offers) {
    return (offers || []).filter((offer) => {
      const company = offer.company && offer.company.trim();
      const role = offer.role && offer.role.trim();
      return Boolean(company || role);
    });
  }

  function hasMinimumComparableOffers(session) {
    return getComparableOffers(session.offers).length >= MIN_ANALYSIS_OFFERS;
  }

  window.OfferHelperState = {
    MIN_ANALYSIS_OFFERS,
    MAX_OFFERS,
    createId,
    getDefaultPreferences,
    createEmptyOffer,
    getDefaultSession,
    normalizeSession,
    getDemoSession,
    ensureMinimumOffers,
    getOfferLabel,
    getOfferCompleteness,
    getComparableOffers,
    hasMinimumComparableOffers
  };
})();
