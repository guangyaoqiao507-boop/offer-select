(function () {
  function getQuestionPresets(analysis) {
    const topOffer = analysis.topOffer;
    const secondOffer = analysis.secondOffer;

    return [
      {
        id: "why-top",
        label: `为什么更推荐 ${topOffer.label}？`,
        title: `为什么当前更推荐 ${topOffer.label}？`
      },
      {
        id: "tradeoff",
        label: "如果我更想要高薪怎么办？",
        title: "如果你开始更看重高薪，这个结论会不会变？"
      },
      {
        id: "risk",
        label: "它最大的风险是什么？",
        title: `${topOffer.label} 当前最值得警惕的风险`
      },
      {
        id: "ask-hr",
        label: "我下一步该问 HR 什么？",
        title: "你下一步最值得确认的问题"
      },
      {
        id: "compare",
        label: secondOffer ? `和 ${secondOffer.label} 差在哪？` : "我该怎么最终拍板？",
        title: secondOffer ? `${topOffer.label} 和 ${secondOffer.label} 的关键差异` : "你该怎么完成最终决策"
      }
    ];
  }

  function buildAnswer(id, analysis) {
    const topOffer = analysis.topOffer;
    const secondOffer = analysis.secondOffer;
    const focusDimensions = Object.entries(analysis.weights)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 2)
      .map(([key]) => window.OfferHelperCopy.getDimensionLabel(key));

    if (id === "why-top") {
      return {
        title: `为什么当前更推荐 ${topOffer.label}？`,
        paragraphs: [
          `因为你现在最看重的是${focusDimensions.join("和")}，而${topOffer.label}在这些高权重维度里的整体表现更稳。`,
          `它的综合匹配度是 ${topOffer.totalScore} 分，不一定每一项都绝对第一，但组合起来更贴近你当下真正想要的东西。`,
          analysis.topSummary
        ]
      };
    }

    if (id === "tradeoff") {
      const salaryLeader = [...analysis.scoredOffers].sort((left, right) => right.dimensionScores.salary - left.dimensionScores.salary)[0];
      const summary = salaryLeader.id === topOffer.id
        ? `${topOffer.label} 本身也是当前薪资回报更强的一档，所以结论大概率不会变。`
        : `${salaryLeader.label} 的薪资维度更强，但它在你更在意的其他维度上没有 ${topOffer.label} 平衡。`;

      return {
        title: "如果你开始更看重高薪，这个结论会不会变？",
        paragraphs: [
          "这个问题本质上是在问，你是否愿意用其他体验去交换更高的薪资数字。",
          summary,
          "如果你想做这个交换，建议把自己能接受的工作强度、城市迁移和成长机会成本写清楚，再看是否值得。"
        ]
      };
    }

    if (id === "risk") {
      return {
        title: `${topOffer.label} 当前最值得警惕的风险`,
        paragraphs: analysis.risks
      };
    }

    if (id === "ask-hr") {
      return {
        title: "你下一步最值得确认的问题",
        paragraphs: analysis.questions.map((item, index) => `${index + 1}. ${item}`)
      };
    }

    return {
      title: secondOffer ? `${topOffer.label} 和 ${secondOffer.label} 的关键差异` : "你该怎么完成最终决策",
      paragraphs: secondOffer
        ? [
            `${topOffer.label} 更像是“整体更适合现在的你”的选择，而${secondOffer.label}可能会在某个单点上更诱人。`,
            `${topOffer.label} 当前总分 ${topOffer.totalScore}，${secondOffer.label} 当前总分 ${secondOffer.totalScore}。真正的差异不只是分数，而是你愿不愿意接受第二名带来的代价。`,
            "如果你仍然纠结，就把你最在意的两个维度单独拿出来，再问自己：未来半年里，我更怕错过什么？"
          ]
        : [
            "你已经有了一个较明确的方向，接下来需要做的是补完信息，而不是继续无限纠结。",
            "最好的最后一步，是把风险提醒和追问清单逐条确认，再决定是否接受。"
          ]
    };
  }

  window.OfferHelperQaRules = {
    getQuestionPresets,
    buildAnswer
  };
})();
