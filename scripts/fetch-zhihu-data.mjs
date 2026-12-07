import fs from "node:fs/promises";
import path from "node:path";

const API_URL = "https://developer.zhihu.com/api/v1/content/zhihu_search";
const accessSecret = process.env.ZHIHU_ACCESS_SECRET;
const maxCallsPerRun = 3;
const maxCallsPerDay = 30;
const countPerQuery = 6;

const scenarios = [
  {
    id: "study",
    query: "跨专业 申请 香港 硕士 数据科学 工作后",
  },
  {
    id: "minibus",
    query: "香港 红色小巴 不会粤语 下车",
  },
  {
    id: "trade",
    query: "文创产品 出海 东南亚 平台 代理",
  },
];

if (!accessSecret) {
  throw new Error("缺少 ZHIHU_ACCESS_SECRET。请在 GitHub Actions Secret 中配置。 ");
}

if (scenarios.length > maxCallsPerRun) {
  throw new Error(`安全限制：本次计划调用 ${scenarios.length} 次，超过每次 ${maxCallsPerRun} 次的硬上限。`);
}

const usageFile = path.resolve("data", "api-usage.json");
const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
let usage = { date: today, calls: 0 };
try {
  const savedUsage = JSON.parse(await fs.readFile(usageFile, "utf8"));
  if (savedUsage.date === today) usage = savedUsage;
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

if (usage.calls + scenarios.length > maxCallsPerDay) {
  throw new Error(`每日调用上限为 ${maxCallsPerDay} 次；今天已使用 ${usage.calls} 次，拒绝本次更新。`);
}

const results = {};
let callsUsed = 0;

for (const scenario of scenarios) {
  if (callsUsed >= maxCallsPerRun) {
    throw new Error(`已达到每次 ${maxCallsPerRun} 次的调用上限。`);
  }

  const url = new URL(API_URL);
  url.searchParams.set("Query", scenario.query);
  url.searchParams.set("Count", String(countPerQuery));
  url.searchParams.set("SortBy", "VoteUpCount:desc");

  callsUsed += 1;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessSecret}`,
      "X-Request-Timestamp": String(Math.floor(Date.now() / 1000)),
      "Content-Type": "application/json",
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body || body.Code !== 0) {
    throw new Error(
      `场景 ${scenario.id} 请求失败（HTTP ${response.status}，Code ${body?.Code ?? "unknown"}）：${body?.Message ?? "无法解析响应"}`,
    );
  }

  results[scenario.id] = {
    query: scenario.query,
    searchHashId: body.Data?.SearchHashId ?? "",
    items: (body.Data?.Items ?? []).map((item) => ({
      title: item.Title ?? "",
      contentType: item.ContentType ?? "",
      contentId: item.ContentID ?? "",
      contentText: item.ContentText ?? "",
      url: item.Url ?? "",
      commentCount: item.CommentCount ?? 0,
      voteUpCount: item.VoteUpCount ?? 0,
      authorName: item.AuthorName ?? "",
      authorAvatar: item.AuthorAvatar ?? "",
      authorBadgeText: item.AuthorBadgeText ?? "",
      editTime: item.EditTime ?? 0,
      createTime: item.CreateTime ?? 0,
      authorityLevel: item.AuthorityLevel ?? "",
    })),
  };
}

const payload = {
  meta: {
    source: "知乎数据开放平台",
    generatedAt: new Date().toISOString(),
    callsUsed,
    maxCallsPerRun,
    maxCallsPerDay,
    note: "固定场景的真实搜索结果快照。网页访问不会调用知乎 API。",
  },
  scenarios: results,
};

const output = path.resolve("data", "zhihu-results.json");
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
usage.calls += callsUsed;
await fs.writeFile(usageFile, `${JSON.stringify(usage, null, 2)}\n`, "utf8");
console.log(`已写入 ${output}；本次调用 ${callsUsed}/${maxCallsPerRun} 次，今日累计 ${usage.calls}/${maxCallsPerDay} 次。`);
