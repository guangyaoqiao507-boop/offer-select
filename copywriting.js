(function () {
  const DIMENSION_LABELS = {
    salary: "薪资回报",
    growth: "成长空间",
    stability: "稳定性",
    balance: "生活平衡",
    city: "城市匹配"
  };

  const PRIORITY_LABELS = {
    salary: "薪资回报",
    growth: "成长空间",
    stability: "稳定性",
    balance: "生活平衡",
    city: "城市匹配"
  };

  const TOLERANCE_LABELS = {
    low: "低强度优先",
    medium: "中等强度可接受",
    high: "高强度也能冲"
  };

  const RELOCATION_LABELS = {
    no: "更偏向留在熟悉城市",
    general: "异地可以讨论",
    yes: "愿意去新城市发展"
  };

  const STAGE_LABELS = {
    campus: "应届起步期",
    junior: "职业探索期",
    mid: "职业进阶期",
    switch: "转型试错期"
  };

  const FEAR_LABELS = {
    "no-future": "担心岗位没前景",
    "low-salary": "担心薪资不够满意",
    "high-pressure": "担心工作强度太高",
    unstable: "担心业务和公司不稳定",
    "wrong-city": "担心城市不适合长期发展"
  };

  const MBTI_CODES = [
    "INTJ", "INTP", "ENTJ", "ENTP",
    "INFJ", "INFP", "ENFJ", "ENFP",
    "ISTJ", "ISFJ", "ESTJ", "ESFJ",
    "ISTP", "ISFP", "ESTP", "ESFP"
  ];

  function getMbtiLabel(code) {
    if (!code || code === "unknown") {
      return "未填写";
    }
    return MBTI_CODES.includes(code) ? code : String(code);
  }

  function getDimensionLabel(key) {
    return DIMENSION_LABELS[key] || key;
  }

  function getPriorityLabel(key) {
    return PRIORITY_LABELS[key] || key;
  }

  function getPreferenceLabels(preferences) {
    const prefs = preferences || {};
    const mbtiRaw = prefs.mbti || "unknown";
    return {
      stage: STAGE_LABELS[prefs.stage] || prefs.stage || "",
      topPriority: PRIORITY_LABELS[prefs.topPriority] || prefs.topPriority || "",
      overtimeTolerance: TOLERANCE_LABELS[prefs.overtimeTolerance] || prefs.overtimeTolerance || "",
      relocation: RELOCATION_LABELS[prefs.relocation] || prefs.relocation || "",
      biggestFear: FEAR_LABELS[prefs.biggestFear] || prefs.biggestFear || "",
      mbti: mbtiRaw,
      mbtiLabel: getMbtiLabel(mbtiRaw)
    };
  }

  function buildPreferencePersona(preferences, weights) {
    const sortedWeights = Object.entries(weights)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 2);

    const primary = getDimensionLabel(sortedWeights[0][0]);
    const secondary = getDimensionLabel(sortedWeights[1][0]);
    const stageLabel = STAGE_LABELS[preferences.stage] || "当前阶段";
    const headline = `你目前更像一个${primary}优先型求职者`;
    const summary = `你现在处于${stageLabel}，当前会更优先考虑${primary}和${secondary}。后续评分会围绕这两个维度向你倾斜。`;
    const tags = [
      getPriorityLabel(preferences.topPriority),
      TOLERANCE_LABELS[preferences.overtimeTolerance],
      RELOCATION_LABELS[preferences.relocation],
      FEAR_LABELS[preferences.biggestFear]
    ];

    if (preferences.preferredCity && preferences.preferredCity.trim()) {
      tags.unshift(`理想城市：${preferences.preferredCity.trim()}`);
    }

    if (preferences.mbti && preferences.mbti !== "unknown") {
      tags.push(`MBTI：${preferences.mbti}`);
    }

    return {
      headline,
      summary,
      tags
    };
  }

  window.OfferHelperCopy = {
    DIMENSION_LABELS,
    getDimensionLabel,
    getPriorityLabel,
    getPreferenceLabels,
    getMbtiLabel,
    MBTI_CODES,
    buildPreferencePersona
  };
})();
