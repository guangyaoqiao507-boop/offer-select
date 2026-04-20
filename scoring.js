(function () {
  const DIMENSIONS = ["salary", "growth", "stability", "balance", "city"];
  const stageBias = {
    campus: { growth: 8, stability: 2, salary: 2 },
    junior: { growth: 6, salary: 4 },
    mid: { salary: 6, stability: 5, city: 2 },
    switch: { stability: 6, growth: 4, city: 3 }
  };
  const fearBias = {
    "no-future": { growth: 12 },
    "low-salary": { salary: 12 },
    "high-pressure": { balance: 12 },
    unstable: { stability: 12 },
    "wrong-city": { city: 12 }
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function toNumber(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function calculateWeights(preferences) {
    const rawWeights = {
      salary: 20,
      growth: 20,
      stability: 20,
      balance: 20,
      city: 20
    };

    rawWeights[preferences.topPriority] += 18;

    Object.entries(stageBias[preferences.stage] || {}).forEach(([key, value]) => {
      rawWeights[key] += value;
    });

    Object.entries(fearBias[preferences.biggestFear] || {}).forEach(([key, value]) => {
      rawWeights[key] += value;
    });

    if (preferences.overtimeTolerance === "low") {
      rawWeights.balance += 14;
      rawWeights.growth -= 2;
    }
    if (preferences.overtimeTolerance === "high") {
      rawWeights.growth += 6;
      rawWeights.salary += 4;
      rawWeights.balance -= 8;
    }

    if (preferences.relocation === "no") {
      rawWeights.city += 10;
    }
    if (preferences.relocation === "yes") {
      rawWeights.growth += 4;
      rawWeights.city -= 6;
    }

    const total = Object.values(rawWeights).reduce((sum, value) => sum + value, 0);
    const normalized = {};

    DIMENSIONS.forEach((key) => {
      normalized[key] = Math.round((rawWeights[key] / total) * 100);
    });

    const diff = 100 - Object.values(normalized).reduce((sum, value) => sum + value, 0);
    normalized[preferences.topPriority] += diff;

    return normalized;
  }

  function calculateAnnualPackage(offer) {
    const monthlySalary = toNumber(offer.monthlySalary);
    const bonusMonths = toNumber(offer.bonusMonths);
    return monthlySalary * (12 + bonusMonths);
  }

  function getSalaryScore(offer, offers) {
    const annuals = offers.map(calculateAnnualPackage);
    const current = calculateAnnualPackage(offer);
    const min = Math.min(...annuals);
    const max = Math.max(...annuals);

    if (max === min) {
      return current > 0 ? 80 : 50;
    }

    return Math.round(45 + ((current - min) / (max - min)) * 55);
  }

  function getGrowthScore(offer) {
    const stageBonus = {
      early: 14,
      growth: 10,
      mature: 2,
      unknown: 6
    };
    const score = toNumber(offer.growthScore) * 16 + (stageBonus[offer.businessStage] || 0);
    return clamp(Math.round(score), 0, 100);
  }

  function getStabilityScore(offer) {
    const stageBonus = {
      early: -2,
      growth: 6,
      mature: 14,
      unknown: 5
    };
    const score = toNumber(offer.stabilityScore) * 16 + 8 + (stageBonus[offer.businessStage] || 0);
    return clamp(Math.round(score), 0, 100);
  }

  function getBalanceScore(offer) {
    const scheduleScore = {
      flexible: 94,
      "five-day": 82,
      "995": 42,
      "996": 18,
      unknown: 60
    };
    const overtimeScore = {
      low: 92,
      medium: 68,
      high: 28,
      unknown: 60
    };

    const score = ((scheduleScore[offer.schedule] || 60) + (overtimeScore[offer.overtimeLevel] || 60)) / 2;
    return Math.round(score);
  }

  function getCityScore(offer, preferences) {
    const preferredCity = (preferences.preferredCity || "").trim();
    const city = (offer.city || "").trim();

    if (!city && !preferredCity) {
      return preferences.relocation === "yes" ? 72 : 60;
    }
    if (!preferredCity) {
      return 74;
    }
    if (city === preferredCity) {
      return 96;
    }
    if (preferences.relocation === "yes") {
      return 72;
    }
    if (preferences.relocation === "general") {
      return 58;
    }
    return 34;
  }

  function getGutAdjustment(offer) {
    return (toNumber(offer.gutFeeling) - 3) * 2.5;
  }

  function scoreOffers(offers, weights, preferences) {
    return offers.map((offer, index) => {
      const dimensionScores = {
        salary: getSalaryScore(offer, offers),
        growth: getGrowthScore(offer),
        stability: getStabilityScore(offer),
        balance: getBalanceScore(offer),
        city: getCityScore(offer, preferences)
      };

      const weightedBreakdown = DIMENSIONS.map((key) => ({
        key,
        score: dimensionScores[key],
        weight: weights[key],
        weightedScore: Number(((dimensionScores[key] * weights[key]) / 100).toFixed(1))
      }));

      const weightedTotal = weightedBreakdown.reduce((sum, item) => sum + item.weightedScore, 0);
      const totalScore = clamp(Math.round(weightedTotal + getGutAdjustment(offer)), 0, 100);

      return {
        ...offer,
        label: window.OfferHelperState.getOfferLabel(offer, index),
        annualPackage: calculateAnnualPackage(offer),
        dimensionScores,
        weightedBreakdown,
        totalScore
      };
    });
  }

  function buildTopSummary(topOffer, secondOffer, weights) {
    if (!topOffer) {
      return "请先填写至少 2 个 Offer 后再生成结果。";
    }

    const focusDimension = Object.entries(weights).sort((left, right) => right[1] - left[1])[0][0];
    const topDimensionScore = topOffer.dimensionScores[focusDimension];
    const secondDimensionScore = secondOffer ? secondOffer.dimensionScores[focusDimension] : 0;
    const focusLabel = window.OfferHelperCopy.getDimensionLabel(focusDimension);

    if (topDimensionScore > secondDimensionScore) {
      return `${topOffer.label} 在你最看重的${focusLabel}上更占优，同时整体表现也更平衡，所以目前更值得优先考虑。`;
    }

    return `${topOffer.label} 不一定在单一维度上最极致，但它在你当前的高权重维度里更均衡，因此成为更稳妥的首选。`;
  }

  function buildReasons(topOffer, secondOffer, weights) {
    const focusItems = [...topOffer.weightedBreakdown]
      .sort((left, right) => right.weightedScore - left.weightedScore)
      .slice(0, 3);

    const reasons = focusItems.map((item) => {
      const label = window.OfferHelperCopy.getDimensionLabel(item.key);
      return `${label}是你当前决策里的高权重维度，而${topOffer.label}在这一项拿到了 ${item.score} 分。`;
    });

    if (secondOffer) {
      reasons.push(`${topOffer.label} 综合匹配度比${secondOffer.label}高 ${topOffer.totalScore - secondOffer.totalScore} 分，说明它在你的核心偏好上整体更贴近。`);
    }

    if ((topOffer.notes || "").trim()) {
      reasons.push(`备注信息也支持这个判断：${topOffer.notes.trim()}`);
    }

    return reasons;
  }

  function buildRiskItems(topOffer, preferences) {
    const riskItems = [];

    if (topOffer.dimensionScores.balance < 55) {
      riskItems.push("工作节奏可能偏紧，入职前最好问清楚团队的加班周期和高峰节奏。");
    }
    if (topOffer.dimensionScores.stability < 55) {
      riskItems.push("稳定性分数不高，建议进一步确认业务负责人、预算周期和组织变动情况。");
    }
    if (topOffer.dimensionScores.city < 60 && preferences.relocation === "no") {
      riskItems.push("城市匹配度偏低，如果你对长期定居要求明确，这个 Offer 可能带来后续摩擦。");
    }
    if (topOffer.dimensionScores.salary < 65 && preferences.topPriority === "salary") {
      riskItems.push("虽然它整体更适合你，但纯薪资回报不一定是最强项，是否接受这笔机会成本要想清楚。");
    }

    if (riskItems.length === 0) {
      riskItems.push("目前没有特别突出的硬伤，最大的风险更可能来自信息不完整而不是显性问题。");
    }

    return riskItems;
  }

  function buildQuestionItems(topOffer) {
    const questionItems = [];

    if (topOffer.dimensionScores.balance < 75) {
      questionItems.push("最近半年团队最忙的阶段是什么样？高峰期一周大概会忙到什么程度？");
    }
    if (topOffer.dimensionScores.stability < 75) {
      questionItems.push("这个岗位所在业务今年的核心目标和预算优先级分别是什么？");
    }
    if (topOffer.dimensionScores.growth !== undefined && topOffer.dimensionScores.growth < 80) {
      questionItems.push("入职 3 到 6 个月后，这个岗位最希望我承担哪些更高阶的事情？");
    }
    if (topOffer.dimensionScores.salary < 80) {
      questionItems.push("薪资、奖金、调薪节奏和晋升后的涨幅区间分别是怎样的？");
    }
    questionItems.push("我未来直接汇报给谁？团队里做得最好的人通常具备哪些特点？");

    return Array.from(new Set(questionItems)).slice(0, 5);
  }

  function buildDimensionRows(scoredOffers) {
    return DIMENSIONS.map((dimensionKey) => ({
      key: dimensionKey,
      label: window.OfferHelperCopy.getDimensionLabel(dimensionKey),
      values: scoredOffers.map((offer) => ({
        offerId: offer.id,
        label: offer.label,
        score: offer.dimensionScores[dimensionKey]
      }))
    }));
  }

  function analyzeSession(session) {
    const comparableOffers = window.OfferHelperState.getComparableOffers(session.offers);
    if (comparableOffers.length < window.OfferHelperState.MIN_ANALYSIS_OFFERS) {
      return null;
    }

    const preferences = session.preferences;
    const weights = calculateWeights(preferences);
    const scoredOffers = scoreOffers(comparableOffers, weights, preferences).sort((left, right) => right.totalScore - left.totalScore);
    const topOffer = scoredOffers[0];
    const secondOffer = scoredOffers[1] || null;

    return {
      createdAt: new Date().toISOString(),
      preferences,
      weights,
      scoredOffers,
      topOffer,
      secondOffer,
      topSummary: buildTopSummary(topOffer, secondOffer, weights),
      reasons: buildReasons(topOffer, secondOffer, weights),
      risks: buildRiskItems(topOffer, preferences),
      questions: buildQuestionItems(topOffer),
      dimensionRows: buildDimensionRows(scoredOffers)
    };
  }

  window.OfferHelperScoring = {
    calculateWeights,
    analyzeSession
  };
})();
