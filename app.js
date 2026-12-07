const cases = {
  study: {
    question: "双非本科，工作两年后想跨专业申请香港数据科学硕士，还有机会吗？",
    intents: ["双非背景对申请的影响", "工作经历能否弥补专业差异", "需要补充的课程与项目", "毕业后的就业方向"],
    answers: [
      { quote: "我本科是商科，决定申请数据分析后，先补了统计、Python 和两个能讲清楚的项目。真正有用的不是证书数量，而是能不能解释自己为什么转、为此做过什么。", author: "林同学（界面示意）", year: "2021", origin: "跨专业申请计算机硕士，需要做哪些准备？", hint: "答主同为跨专业申请者；当年院校要求请以最新官网为准。" },
      { quote: "工作两年以后再读书，对我最大的影响不是申请，而是重新判断自己要去哪个行业。工作经历让我写申请材料时少了一些空话，也更清楚哪些课程值得选。", author: "周同学（界面示意）", year: "2023", origin: "工作后再去香港读研值得吗？", hint: "工作年限与提问者接近；生活成本信息可能需要更新。" },
      { quote: "数据方向的岗位差异很大。我们这一届有人做数据分析，也有人转产品和咨询。找工作时，实习和项目能否对应岗位，比项目名称本身更重要。", author: "陈同学（界面示意）", year: "2025", origin: "香港数据科学硕士毕业后都去了哪里？", hint: "近两届毕业经历，就业信息相对较新。" },
    ],
    gap: "2027 年具体录取与就业变化",
    gapText: "现有回答无法确认最新变化，建议邀请近期毕业、背景相似的答主接下一棒。",
  },
  minibus: {
    question: "第一次在香港坐红色小巴，不会说粤语，又不知道什么时候下车怎么办？",
    intents: ["小巴是否报站与怎样叫停", "如何向司机说明目的地", "不会粤语时怎样沟通", "坐过站后应该怎么办"],
    answers: [
      { quote: "第一次坐不用装熟练。我上车就把地图上的目的地给司机看，请他快到时提醒。车上有人听见了，后来也帮我看着站。", author: "阿南（界面示意）", year: "2020", origin: "香港红色小巴怎么乘坐？", hint: "沟通方法被近年评论再次确认；具体线路仍需查看最新路线。" },
      { quote: "不会粤语也可以生活，关键是把地名准备好。复杂路线我会提前截图，听不清时直接指给司机看，比临时组织语言更有效。", author: "小许（界面示意）", year: "2023", origin: "不会粤语，在香港生活方便吗？", hint: "回答覆盖语言焦虑与日常沟通，适用于第一次乘车场景。" },
      { quote: "我第一次坐过站后才知道，不用慌，下一处能下车时先下，再用地图找返回路线。后来我都会提前一两分钟开着定位看。", author: "北角住客（界面示意）", year: "2026", origin: "第一次去香港，有哪些攻略没写的小事？", hint: "近期亲历，覆盖坐过站后的处理方法。" },
    ],
    gap: "不同线路最新的叫停与付款方式",
    gapText: "部分线路规则可能不同，建议邀请经常搭乘该线路的本地用户补充。",
  },
  trade: {
    question: "第一次把内地文创产品卖到东南亚，应该先选平台，还是先找当地代理？",
    intents: ["如何验证当地真实需求", "平台与代理路径的取舍", "物流、支付与退货成本", "本地文化和合作风险"],
    answers: [
      { quote: "我们一开始急着铺平台，后来发现产品图和当地使用场景完全不匹配。先做小批量测试、跟真实买家聊，比先谈大代理更能发现问题。", author: "出海运营人（界面示意）", year: "2024", origin: "独立站出海踩过哪些坑？", hint: "覆盖市场验证；具体平台政策需要另行核对。" },
      { quote: "判断代理不能只看渠道数量。我踩过的坑是没有约定库存、价格和售后归属，最后双方都觉得对方没有完成责任。", author: "品牌主理人（界面示意）", year: "2022", origin: "如何判断海外代理是否可靠？", hint: "合同经验仍有参考价值，法律条款应咨询专业人士。" },
      { quote: "文创产品的文字、颜色和节日含义需要当地人参与判断。同一套包装直接复制过去，可能不是冒犯，而是消费者根本看不懂。", author: "曼谷从业者（界面示意）", year: "2025", origin: "中国品牌进入东南亚需要注意什么？", hint: "当地从业者近期经验，覆盖文化适配。" },
    ],
    gap: "目标国家与具体品类的最新平台数据",
    gapText: "问题尚未给出国家和品类，建议补充后邀请当地经营者继续回答。",
  },
};

const q = document.querySelector("#question");
const chips = [...document.querySelectorAll(".chip")];
const search = document.querySelector("#search");
const progress = document.querySelector("#progress");
const results = document.querySelector("#results");
const intents = document.querySelector("#intents");
const answerList = document.querySelector("#answer-list");
const count = document.querySelector("#answer-count");
const answerKind = document.querySelector("#answer-kind");
const gapTitle = document.querySelector("#gap-title");
const gapText = document.querySelector("#gap-text");
const toast = document.querySelector("#toast");
const dataBadge = document.querySelector("#data-badge");
const dataNote = document.querySelector("#data-note");
let selected = "study";
let realSnapshot = null;

function esc(value) {
  return String(value ?? "").replace(/[&<>\"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\"': "&quot;" })[char]);
}

function formatDate(timestamp) {
  if (!timestamp) return "时间未知";
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(timestamp * 1000));
}

function realCase(key) {
  const snapshot = realSnapshot?.scenarios?.[key];
  if (!snapshot?.items?.length) return null;
  const base = cases[key];
  return {
    ...base,
    real: true,
    answers: snapshot.items.slice(0, 6).map((item) => ({
      quote: item.contentText || item.title,
      author: item.authorName || "知乎用户",
      date: formatDate(item.editTime || item.createTime),
      origin: item.title || "知乎内容",
      hint: `${item.voteUpCount || 0} 赞同 · ${item.commentCount || 0} 评论 · 来源：知乎数据开放平台`,
      url: item.url,
    })),
  };
}

function render(data) {
  intents.innerHTML = data.intents.map((item) => `<div class="intent">${esc(item)}</div>`).join("");
  count.textContent = data.answers.length;
  answerKind.textContent = data.real ? "知乎真实内容摘要" : "可迁移的界面示意";
  answerList.innerHTML = data.answers.map((answer) => `
    <article class="answer-card" data-label="${data.real ? "知乎真实搜索摘要" : "界面示意内容"}">
      <blockquote>${data.real ? "" : "“"}${esc(answer.quote)}${data.real ? "" : "”"}</blockquote>
      <div class="answer-meta">答主：${esc(answer.author)}　·　${data.real ? `更新于 ${esc(answer.date)}` : `回答于 ${esc(answer.year)} 年`}<br>原内容：《${esc(answer.origin)}》</div>
      <div class="answer-hint">${data.real ? "搜索信息" : "推荐提示"}：${esc(answer.hint)}</div>
      ${data.real && answer.url
        ? `<a class="answer-link" href="${esc(answer.url)}" target="_blank" rel="noopener noreferrer">查看知乎原内容与完整语境 →</a>`
        : '<a class="answer-link" href="#" data-demo-link>示意数据暂无原文链接</a>'}
    </article>`).join("");
  gapTitle.textContent = data.gap;
  gapText.textContent = data.gapText;
  document.querySelectorAll("[data-demo-link]").forEach((link) => link.addEventListener("click", (event) => {
    event.preventDefault();
    showToast("当前尚未生成真实数据快照，请先在 GitHub Actions 手动更新。");
  }));
}

function run() {
  search.disabled = true;
  progress.classList.remove("hidden");
  results.style.opacity = ".35";
  const steps = [
    ["正在理解问题…", "识别地点、时间、个人背景和真正需求", "1 / 3", "28%"],
    ["正在读取真实搜索快照…", "从不同问题下召回知乎真实内容", "2 / 3", "65%"],
    ["正在检查出处与时效…", "保留作者、时间、赞同数和溯源链接", "3 / 3", "100%"],
  ];
  let index = 0;
  function next() {
    const step = steps[index];
    document.querySelector("#progress-title").textContent = step[0];
    document.querySelector("#progress-text").textContent = step[1];
    document.querySelector("#progress-count").textContent = step[2];
    document.querySelector("#progress-bar").style.width = step[3];
    index += 1;
    if (index < steps.length) setTimeout(next, 420);
    else setTimeout(() => {
      progress.classList.add("hidden");
      results.style.opacity = "1";
      render(realCase(selected) || cases[selected]);
      search.disabled = false;
    }, 420);
  }
  next();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3200);
}

chips.forEach((chip) => chip.addEventListener("click", () => {
  selected = chip.dataset.case;
  chips.forEach((item) => item.classList.toggle("active", item === chip));
  q.value = cases[selected].question;
  render(realCase(selected) || cases[selected]);
}));

search.addEventListener("click", run);
document.querySelector("#invite").addEventListener("click", () => showToast("已模拟生成精准邀请：将未覆盖部分推送给近期具有相关经历的答主。"));

async function loadSnapshot() {
  try {
    const response = await fetch(`data/zhihu-results.json?v=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (!payload?.scenarios) throw new Error("数据格式错误");
    realSnapshot = payload;
    const date = new Date(payload.meta?.generatedAt);
    dataBadge.textContent = "知乎真实数据快照";
    dataBadge.classList.add("live");
    dataNote.textContent = `真实搜索快照 · 更新于 ${date.toLocaleString("zh-CN")} · 网页访问不消耗 API 次数`;
    render(realCase(selected) || cases[selected]);
  } catch (error) {
    dataBadge.textContent = "示意数据 · 待生成快照";
    dataNote.textContent = "尚未生成知乎真实数据快照；当前内容明确标注为界面示意，不对应真实用户。";
    render(cases[selected]);
  }
}

q.readOnly = true;
loadSnapshot();
