(() => {
  "use strict";

  const DATA_BASE = (window.location.pathname === "/ai" || window.location.pathname.startsWith("/ai/")) ? "/ai/data/" : "./data/";

  const QUICK_MODEL_IDS = [
    "anthropic/claude-sonnet-5.5",
    "anthropic/claude-fable-5.2",
    "openai/gpt-5.6-terra",
    "openai/gpt-5.6-luna",
    "google/gemini-3.8-flash",
    "deepseek/deepseek-v4.1-flash-1214",
    "x-ai/grok-4.7",
  ];

  const USAGE_PRESETS = {
    light: { daysPerMonth: 12, turnsPerDay: 15, inputTokens: 2500, cachedTokens: 12000, outputTokens: 800 },
    daily: { daysPerMonth: 22, turnsPerDay: 40, inputTokens: 4000, cachedTokens: 28000, outputTokens: 1200 },
    heavy: { daysPerMonth: 24, turnsPerDay: 110, inputTokens: 6000, cachedTokens: 65000, outputTokens: 2200 },
  };

  const I18N = {
    ko: {
      title: "AI 코딩 구독 vs API 손익분기 계산기",
      subtitle: "프롬프트 캐시 할인 포함 실측 단가 비교 · OpenRouter 실시간 스냅샷",
      inputsHeading: "1. 모델 & 사용 패턴",
      shareBtn: "링크 복사",
      copied: "복사됨!",
      modelLabel: "직접 API 모델 선택",
      modelSearchPlaceholder: "모델 검색 (예: sonnet, gpt-5.6, gemini, deepseek)",
      presetLabel: "사용량 프리셋",
      presetLight: "가벼움 (주말/취미)",
      presetDaily: "일상 개발 (풀타임)",
      presetHeavy: "에이전트 헤비 (루프)",
      daysLabel: "월 작업일",
      daysUnit: "일",
      turnsLabel: "하루 에이전트 턴",
      inputTokLabel: "턴당 신규 입력 토큰",
      cachedTokLabel: "턴당 캐시 읽기 토큰",
      outputTokLabel: "턴당 출력 토큰",
      cacheWriteLabel: "신규 입력에 캐시 쓰기 단가 적용",
      fxHint: "KRW 환율은 사용자 수정 가능 추정치이며 실시간 환율이 아닙니다.",
      resultsHeading: "2. 월 예상 비용 & 판정",
      exportBtn: "CSV 내보내기",
      kpiMonthly: "예상 월 API 비용",
      kpiTurn: "턴당 단가",
      kpiCacheSave: "캐시 절감액",
      plansHeading: "구독 요금제별 손익분기 비교",
      thPlan: "요금제",
      thMonthly: "월 요금",
      thDiff: "API 대비",
      thBreakeven: "손익분기 (턴/일)",
      thStatus: "판정",
      altHeading: "3. 동일 사용량 기준 더 저렴한 대안 TOP 6",
      altHint: "최소 128k 컨텍스트 유료 모델 기준",
      thModel: "모델",
      thCtx: "컨텍스트",
      thEstMonthly: "월 예상",
      thSavings: "현재 대비",
      changelogHeading: "4. 일일 가격 변동 트래커",
      explorerHeading: "5. 전체 모델 가격 탐색기",
      explorerSub: "행을 클릭하면 위 계산기에 즉시 반영됩니다.",
      tableSearchPlaceholder: "프로바이더 또는 모델 필터",
      sortMonthlyAsc: "월 예상 낮은순",
      sortMonthlyDesc: "월 예상 높은순",
      sortPromptAsc: "입력 단가 낮은순",
      sortOutputAsc: "출력 단가 낮은순",
      sortCtxDesc: "컨텍스트 큰순",
      thIn1m: "입력 /1M",
      thOut1m: "출력 /1M",
      thCacheRead: "캐시 읽기 /1M",
      footerNote: "데이터 출처: OpenRouter 공개 API (무인증) 및 각 공식 구독 요금제 페이지. 실제 과금은 도구별 시스템 프롬프트·도구 호출 오버헤드에 따라 달라질 수 있습니다.",
      apiWins: "API 유리",
      subWins: "구독 유리",
      tie: "비슷함",
      pick: "적용",
      baselineMsg: (date, cnt) => `${date} 첫 기준 스냅샷 저장 완료 (${cnt}개 모델). 다음 날부터 실제 가격 인하·인상·신규 모델이 자동 기록됩니다.`,
      noChangesMsg: (date, prev) => `${date} (${prev} 대비): 가격 변동 및 신규/제거 모델 없음`,
      verdictApi: (plan, diff) => `직접 API가 ${plan}보다 월 ${diff} 저렴합니다. 다만 정액 구독은 자동완성 무제한·별도 API 크레딧 혜택이 있을 수 있습니다.`,
      verdictSub: (plan, diff) => `${plan} 구독이 직접 API보다 월 ${diff} 저렴합니다. 단, 5시간/주간 사용량 제한에 걸리는지 함께 확인하세요.`,
      noCachePricing: "캐시 단가 미제공 → 일반 입력 단가로 계산",
      snapshotsLabel: (n) => `스냅샷 ${n}일 누적`,
      modelsShown: (shown, total) => `${total}개 중 ${shown}개 표시`,
      totalTurns: (n) => `월 ${n.toLocaleString()}턴`,
      cacheSaveSub: (pct) => `미사용 대비 ${pct.toFixed(1)}% 절감`,
      labelIn: "신규 입력",
      labelCw: "캐시 쓰기",
      labelCr: "캐시 읽기",
      labelOut: "출력",
      metaCtx: "컨텍스트",
      metaIn: "입력",
      metaOut: "출력",
      metaCr: "캐시읽기",
      metaCw: "캐시쓰기",
      langToggle: "EN",
    },
    en: {
      title: "AI Coding Subscription vs API Breakeven",
      subtitle: "Prompt-cache-aware coding agent cost calculator · Live OpenRouter snapshot",
      inputsHeading: "1. Model & Usage",
      shareBtn: "Copy Link",
      copied: "Copied!",
      modelLabel: "Direct API Model",
      modelSearchPlaceholder: "Search models (e.g. sonnet, gpt-5.6, gemini, deepseek)",
      presetLabel: "Usage Presets",
      presetLight: "Light (Weekend)",
      presetDaily: "Daily Dev (Full-time)",
      presetHeavy: "Agent Heavy (Loops)",
      daysLabel: "Working days / mo",
      daysUnit: "d",
      turnsLabel: "Agent turns / day",
      inputTokLabel: "Uncached input tokens / turn",
      cachedTokLabel: "Cached read tokens / turn",
      outputTokLabel: "Output tokens / turn",
      cacheWriteLabel: "Bill uncached input at cache-write rate",
      fxHint: "KRW exchange rate is an editable estimate, not a live FX feed.",
      resultsHeading: "2. Monthly Cost & Verdict",
      exportBtn: "Export CSV",
      kpiMonthly: "Est. Monthly API Cost",
      kpiTurn: "Cost / Turn",
      kpiCacheSave: "Cache Savings",
      plansHeading: "Breakeven vs Coding Subscriptions",
      thPlan: "Plan",
      thMonthly: "Monthly",
      thDiff: "vs API",
      thBreakeven: "Breakeven (turns/day)",
      thStatus: "Verdict",
      altHeading: "3. Top 6 Cheaper Alternatives (same usage)",
      altHint: "Paid models with ≥128k context",
      thModel: "Model",
      thCtx: "Context",
      thEstMonthly: "Est. / mo",
      thSavings: "vs Current",
      changelogHeading: "4. Daily Price Diff Tracker",
      explorerHeading: "5. All Models Explorer",
      explorerSub: "Click any row to load it into the calculator above.",
      tableSearchPlaceholder: "Filter provider or model",
      sortMonthlyAsc: "Est. / mo (low → high)",
      sortMonthlyDesc: "Est. / mo (high → low)",
      sortPromptAsc: "Input /1M (low → high)",
      sortOutputAsc: "Output /1M (low → high)",
      sortCtxDesc: "Context (high → low)",
      thIn1m: "Input /1M",
      thOut1m: "Output /1M",
      thCacheRead: "Cache Read /1M",
      footerNote: "Sources: OpenRouter public API (no auth) and official vendor pricing pages. Real spend varies with tool-call and system-prompt overhead.",
      apiWins: "API wins",
      subWins: "Sub wins",
      tie: "About even",
      pick: "Use",
      baselineMsg: (date, cnt) => `Baseline snapshot saved on ${date} (${cnt} models). Price drops, hikes, and new models will appear here on subsequent daily runs.`,
      noChangesMsg: (date, prev) => `${date} (vs ${prev}): No price changes or model additions/removals.`,
      verdictApi: (plan, diff) => `Direct API saves ${diff}/mo vs ${plan}. Check whether subscriptions include unlimited completions or API credits.`,
      verdictSub: (plan, diff) => `${plan} saves ${diff}/mo vs direct API at this usage. Watch rolling 5h/weekly rate caps.`,
      noCachePricing: "No cache rate reported → billed at standard input rate",
      snapshotsLabel: (n) => `${n} day(s) tracked`,
      modelsShown: (shown, total) => `Showing ${shown} of ${total}`,
      totalTurns: (n) => `${n.toLocaleString()} turns/mo`,
      cacheSaveSub: (pct) => `${pct.toFixed(1)}% saved vs uncached`,
      labelIn: "Fresh input",
      labelCw: "Cache write",
      labelCr: "Cache read",
      labelOut: "Output",
      metaCtx: "Context",
      metaIn: "In",
      metaOut: "Out",
      metaCr: "Cache read",
      metaCw: "Cache write",
      langToggle: "KO",
    },
  };

  const state = {
    lang: "ko",
    theme: "dark",
    currency: "USD",
    fxRate: 1400,
    models: [],
    plans: [],
    plansMeta: null,
    changelog: null,
    snapshotDate: "",
    selectedId: "anthropic/claude-sonnet-5.5",
    daysPerMonth: 22,
    turnsPerDay: 40,
    inputTokens: 4000,
    cachedTokens: 28000,
    outputTokens: 1200,
    useCacheWrite: true,
    modelSearch: "",
    tableSearch: "",
    providerFilter: "ALL",
    sort: "monthly_asc",
  };

  const $ = (id) => document.getElementById(id);

  function fmtMoney(usd, decimals = 2) {
    if (state.currency === "KRW") {
      const krw = usd * state.fxRate;
      if (decimals >= 4) return `₩${Math.round(krw).toLocaleString()}`;
      return `₩${Math.round(krw).toLocaleString()}`;
    }
    return `$${usd.toFixed(decimals)}`;
  }

  function fmtRate(rate) {
    if (rate === null || rate === undefined) return "—";
    if (rate === 0) return "$0";
    if (rate < 0.1) return `$${rate.toFixed(4)}`;
    return `$${rate.toFixed(rate < 1 ? 3 : 2)}`;
  }

  function fmtCtx(ctx) {
    if (!ctx) return "—";
    if (ctx >= 1_000_000) return `${(ctx / 1_000_000).toFixed(ctx % 1_000_000 === 0 ? 0 : 2)}M`;
    if (ctx >= 1000) return `${Math.round(ctx / 1000)}k`;
    return String(ctx);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch]));
  }

  function calcModelCost(model, overrides = {}) {
    const days = overrides.daysPerMonth ?? state.daysPerMonth;
    const turns = overrides.turnsPerDay ?? state.turnsPerDay;
    const inTok = overrides.inputTokens ?? state.inputTokens;
    const crTok = overrides.cachedTokens ?? state.cachedTokens;
    const outTok = overrides.outputTokens ?? state.outputTokens;
    const useCW = overrides.useCacheWrite ?? state.useCacheWrite;

    const totalTurns = days * turns;
    const pIn = model.prompt_per_1m || 0;
    const pOut = model.completion_per_1m || 0;
    const hasCacheRead = model.cache_read_per_1m !== null && model.cache_read_per_1m !== undefined;
    const hasCacheWrite = model.cache_write_per_1m !== null && model.cache_write_per_1m !== undefined;

    const effectiveInRate = useCW && hasCacheWrite ? model.cache_write_per_1m : pIn;
    const effectiveCacheReadRate = hasCacheRead ? model.cache_read_per_1m : pIn;

    const freshInputCost = (totalTurns * inTok / 1_000_000) * (useCW && hasCacheWrite ? 0 : pIn);
    const cacheWriteCost = (totalTurns * inTok / 1_000_000) * (useCW && hasCacheWrite ? effectiveInRate : 0);
    const cacheReadCost = (totalTurns * crTok / 1_000_000) * effectiveCacheReadRate;
    const outputCost = (totalTurns * outTok / 1_000_000) * pOut;

    const monthly = freshInputCost + cacheWriteCost + cacheReadCost + outputCost;
    const uncachedBaseline = (totalTurns * (inTok + crTok) / 1_000_000) * pIn + outputCost;
    const cacheSaving = Math.max(0, uncachedBaseline - monthly);
    const cacheSavingPct = uncachedBaseline > 0 ? (cacheSaving / uncachedBaseline) * 100 : 0;
    const costPerTurn = totalTurns > 0 ? monthly / totalTurns : 0;

    return {
      totalTurns,
      monthly,
      costPerTurn,
      freshInputCost,
      cacheWriteCost,
      cacheReadCost,
      outputCost,
      cacheSaving,
      cacheSavingPct,
      hasCacheRead,
      hasCacheWrite,
    };
  }

  function loadStateFromUrl() {
    const q = new URLSearchParams(window.location.search);
    if (q.get("m")) state.selectedId = q.get("m");
    for (const [k, field, min, max] of [
      ["d", "daysPerMonth", 1, 31],
      ["t", "turnsPerDay", 1, 250],
      ["in", "inputTokens", 500, 60000],
      ["cr", "cachedTokens", 0, 200000],
      ["out", "outputTokens", 100, 16000],
      ["fx", "fxRate", 500, 5000],
    ]) {
      const raw = q.get(k);
      if (raw === null || raw === "") continue;
      const v = Number(raw);
      if (Number.isFinite(v) && v >= min && v <= max) state[field] = v;
    }
    if (q.get("cw") === "0") state.useCacheWrite = false;
    if (q.get("cur") === "KRW") state.currency = "KRW";
    if (q.get("lang") === "en" || q.get("lang") === "ko") state.lang = q.get("lang");
  }

  function syncUrl() {
    const q = new URLSearchParams();
    q.set("m", state.selectedId);
    q.set("d", String(state.daysPerMonth));
    q.set("t", String(state.turnsPerDay));
    q.set("in", String(state.inputTokens));
    q.set("cr", String(state.cachedTokens));
    q.set("out", String(state.outputTokens));
    q.set("cw", state.useCacheWrite ? "1" : "0");
    q.set("cur", state.currency);
    if (state.currency === "KRW") q.set("fx", String(state.fxRate));
    q.set("lang", state.lang);
    const next = `${window.location.pathname}?${q.toString()}`;
    window.history.replaceState(null, "", next);
  }

  function applyI18n() {
    const dict = I18N[state.lang];
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (typeof dict[key] === "string") el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (typeof dict[key] === "string") el.placeholder = dict[key];
    });
    $("langToggle").textContent = dict.langToggle;
    if (state.plansMeta) {
      $("plansNote").textContent = `${state.lang === "ko" ? state.plansMeta.note_ko : state.plansMeta.note_en} (${state.plansMeta.verified_date})`;
    }
  }

  function renderModelSelect() {
    const q = state.modelSearch.trim().toLowerCase();
    const filtered = state.models.filter((m) =>
      !q || m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)
    );
    const sel = $("modelSelect");
    const keep = state.selectedId;
    sel.innerHTML = filtered.map((m) =>
      `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)} — ${fmtRate(m.prompt_per_1m)}/${fmtRate(m.completion_per_1m)}</option>`
    ).join("");
    if (filtered.some((m) => m.id === keep)) {
      sel.value = keep;
    } else if (filtered.length > 0 && q) {
      sel.value = filtered[0].id;
    }
  }

  function renderQuickModels() {
    const wrap = $("quickModels");
    const avail = QUICK_MODEL_IDS.filter((id) => state.models.some((m) => m.id === id));
    wrap.innerHTML = avail.map((id) => {
      const short = id.split("/")[1];
      const active = id === state.selectedId ? "active" : "";
      return `<button type="button" class="chip ${active}" data-model="${escapeHtml(id)}">${escapeHtml(short)}</button>`;
    }).join("");
    wrap.querySelectorAll("[data-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedId = btn.getAttribute("data-model");
        state.modelSearch = "";
        $("modelSearch").value = "";
        renderModelSelect();
        renderAll();
      });
    });
  }

  function renderProviderFilter() {
    const providers = Array.from(new Set(state.models.map((m) => m.provider))).sort();
    const sel = $("providerFilter");
    sel.innerHTML = `<option value="ALL">All (${state.models.length})</option>` +
      providers.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("");
  }

  function renderChangelog() {
    const box = $("changelogBox");
    const dict = I18N[state.lang];
    const cl = state.changelog;
    if (!cl || !Array.isArray(cl.entries) || cl.entries.length === 0) {
      box.innerHTML = `<div class="changelog-item muted">—</div>`;
      return;
    }
    $("snapshotCountBadge").textContent = dict.snapshotsLabel(cl.total_snapshots || cl.entries.length);
    box.innerHTML = cl.entries.slice(0, 8).map((entry) => {
      if (entry.baseline) {
        return `<div class="changelog-item"><strong>${escapeHtml(entry.date)}</strong><p class="hint" style="margin:4px 0 0">${escapeHtml(dict.baselineMsg(entry.date, entry.model_count || state.models.length))}</p></div>`;
      }
      if (!entry.added_count && !entry.removed_count && !entry.price_change_count) {
        return `<div class="changelog-item">${escapeHtml(dict.noChangesMsg(entry.date, entry.compared_to || ""))}</div>`;
      }
      const items = [];
      (entry.price_changes || []).slice(0, 6).forEach((pc) => {
        const parts = Object.entries(pc.changes || {}).map(([k, v]) => `${k.replace("_per_1m", "")}: ${fmtRate(v.old)}→${fmtRate(v.new)}`);
        items.push(`<li><span class="mono">${escapeHtml(pc.id)}</span> (${escapeHtml(parts.join(", "))})</li>`);
      });
      (entry.added || []).slice(0, 4).forEach((a) => {
        items.push(`<li>+ <span class="mono">${escapeHtml(a.id)}</span> (${fmtRate(a.prompt_per_1m)}/${fmtRate(a.completion_per_1m)})</li>`);
      });
      (entry.removed || []).slice(0, 3).forEach((r) => {
        items.push(`<li>− <span class="mono">${escapeHtml(r.id)}</span></li>`);
      });
      return `<div class="changelog-item"><strong>${escapeHtml(entry.date)}</strong> <span class="muted">vs ${escapeHtml(entry.compared_to || "")} · Δ${entry.price_change_count} +${entry.added_count} −${entry.removed_count}</span><ul>${items.join("")}</ul></div>`;
    }).join("");
  }

  function renderAll() {
    const dict = I18N[state.lang];
    const model = state.models.find((m) => m.id === state.selectedId) || state.models[0];
    if (!model) return;
    state.selectedId = model.id;

    // Sync control displays
    $("daysPerMonth").value = String(state.daysPerMonth);
    $("turnsPerDay").value = String(state.turnsPerDay);
    $("inputTokens").value = String(state.inputTokens);
    $("cachedTokens").value = String(state.cachedTokens);
    $("outputTokens").value = String(state.outputTokens);
    $("useCacheWrite").checked = state.useCacheWrite;
    $("fxRate").value = String(state.fxRate);
    $("daysVal").textContent = String(state.daysPerMonth);
    $("turnsVal").textContent = String(state.turnsPerDay);
    $("inputTokVal").textContent = state.inputTokens.toLocaleString();
    $("cachedTokVal").textContent = state.cachedTokens.toLocaleString();
    $("outputTokVal").textContent = state.outputTokens.toLocaleString();
    $("curUsd").classList.toggle("active", state.currency === "USD");
    $("curKrw").classList.toggle("active", state.currency === "KRW");
    $("fxRate").style.display = state.currency === "KRW" ? "inline-block" : "none";

    renderQuickModels();

    const meta = [
      `<span>${dict.metaCtx}: <strong class="mono">${fmtCtx(model.context_length)}</strong></span>`,
      `<span>${dict.metaIn}: <strong class="mono">${fmtRate(model.prompt_per_1m)}/1M</strong></span>`,
      `<span>${dict.metaOut}: <strong class="mono">${fmtRate(model.completion_per_1m)}/1M</strong></span>`,
      `<span>${dict.metaCr}: <strong class="mono">${fmtRate(model.cache_read_per_1m)}/1M</strong></span>`,
      `<span>${dict.metaCw}: <strong class="mono">${fmtRate(model.cache_write_per_1m)}/1M</strong></span>`,
    ];
    if (model.cache_read_per_1m === null || model.cache_read_per_1m === undefined) {
      meta.push(`<span class="text-warn">${escapeHtml(dict.noCachePricing)}</span>`);
    }
    $("selectedModelMeta").innerHTML = meta.join("");

    const c = calcModelCost(model);
    $("kpiMonthlyCost").textContent = fmtMoney(c.monthly, 2);
    $("kpiMonthlySub").textContent = state.currency === "USD"
      ? `≈ ₩${Math.round(c.monthly * state.fxRate).toLocaleString()}`
      : `≈ $${c.monthly.toFixed(2)}`;
    $("kpiTurnCost").textContent = fmtMoney(c.costPerTurn, 4);
    $("kpiTurnsTotal").textContent = dict.totalTurns(c.totalTurns);
    $("kpiCacheSaving").textContent = fmtMoney(c.cacheSaving, 2);
    $("kpiCachePct").textContent = dict.cacheSaveSub(c.cacheSavingPct);

    // Breakdown bar
    const parts = [
      { cls: "seg-in", label: dict.labelIn, val: c.freshInputCost },
      { cls: "seg-cw", label: dict.labelCw, val: c.cacheWriteCost },
      { cls: "seg-cr", label: dict.labelCr, val: c.cacheReadCost },
      { cls: "seg-out", label: dict.labelOut, val: c.outputCost },
    ].filter((p) => p.val > 0);
    const total = c.monthly || 1;
    $("breakdownBar").innerHTML = parts.map((p) =>
      `<div class="${p.cls}" style="width:${(p.val / total * 100).toFixed(2)}%" title="${escapeHtml(p.label)}: ${fmtMoney(p.val, 2)}"></div>`
    ).join("");
    $("breakdownLegend").innerHTML = parts.map((p) =>
      `<span><span class="legend-dot ${p.cls}"></span>${escapeHtml(p.label)}: <strong class="mono">${fmtMoney(p.val, 2)}</strong> (${(p.val / total * 100).toFixed(0)}%)</span>`
    ).join("");

    // Verdict box vs Claude Pro ($20) or closest plan
    const refPlan = state.plans.find((p) => p.id === "claude-pro") || state.plans[0];
    if (refPlan) {
      const diff = refPlan.monthly_usd - c.monthly;
      const box = $("verdictBox");
      if (diff >= 0) {
        box.className = "verdict-box win-api";
        box.textContent = dict.verdictApi(`${refPlan.vendor} ${refPlan.name} (${fmtMoney(refPlan.monthly_usd, 0)})`, fmtMoney(diff, 2));
      } else {
        box.className = "verdict-box win-sub";
        box.textContent = dict.verdictSub(`${refPlan.vendor} ${refPlan.name} (${fmtMoney(refPlan.monthly_usd, 0)})`, fmtMoney(Math.abs(diff), 2));
      }
    }

    // Plans comparison table
    $("plansBody").innerHTML = state.plans.map((p) => {
      const diff = c.monthly - p.monthly_usd;
      const beTurnsDay = c.costPerTurn > 0 && state.daysPerMonth > 0
        ? p.monthly_usd / (c.costPerTurn * state.daysPerMonth)
        : Infinity;
      let pillCls = "pill-warn", pillTxt = dict.tie;
      if (diff < -1) { pillCls = "pill-good"; pillTxt = dict.apiWins; }
      else if (diff > 1) { pillCls = "pill-bad"; pillTxt = dict.subWins; }
      const diffStr = `${diff >= 0 ? "+" : "−"}${fmtMoney(Math.abs(diff), 2)}`;
      const hl = state.lang === "ko" ? p.highlight_ko : p.highlight_en;
      return `<tr>
        <td><a class="plan-link" href="${escapeHtml(p.source_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.vendor)} ${escapeHtml(p.name)}</a><span class="plan-note">${escapeHtml(hl)}</span></td>
        <td class="num mono">${fmtMoney(p.monthly_usd, 0)}</td>
        <td class="num mono ${diff < -1 ? "text-good" : diff > 1 ? "text-bad" : ""}">${diffStr}</td>
        <td class="num mono">${Number.isFinite(beTurnsDay) ? beTurnsDay.toFixed(1) : "∞"}</td>
        <td><span class="pill ${pillCls}">${escapeHtml(pillTxt)}</span></td>
      </tr>`;
    }).join("");

    // Cheaper alternatives (>=128k ctx, non-free)
    const alts = state.models
      .filter((m) => m.id !== model.id && m.context_length >= 128000 && m.prompt_per_1m > 0 && m.completion_per_1m > 0 && !m.id.includes(":free"))
      .map((m) => ({ model: m, est: calcModelCost(m).monthly }))
      .filter((x) => x.est < c.monthly && x.est > 0)
      .sort((a, b) => a.est - b.est)
      .slice(0, 6);

    $("alternativesBody").innerHTML = alts.map((x) => {
      const pct = c.monthly > 0 ? ((c.monthly - x.est) / c.monthly) * 100 : 0;
      return `<tr class="clickable" data-pick="${escapeHtml(x.model.id)}">
        <td class="mono">${escapeHtml(x.model.id)}</td>
        <td class="num mono">${fmtCtx(x.model.context_length)}</td>
        <td class="num mono">${fmtMoney(x.est, 2)}</td>
        <td class="num mono text-good">−${pct.toFixed(0)}%</td>
        <td class="num"><button type="button" class="chip" data-pick="${escapeHtml(x.model.id)}">${escapeHtml(dict.pick)}</button></td>
      </tr>`;
    }).join("") || `<tr><td colspan="5" class="muted">—</td></tr>`;

    $("alternativesBody").querySelectorAll("[data-pick]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        state.selectedId = el.getAttribute("data-pick");
        $("modelSelect").value = state.selectedId;
        renderAll();
      });
    });

    renderExplorer();
    syncUrl();
  }

  function getExplorerRows() {
    const q = state.tableSearch.trim().toLowerCase();
    const prov = state.providerFilter;
    const rows = state.models
      .filter((m) => (prov === "ALL" || m.provider === prov))
      .filter((m) => !q || m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q))
      .map((m) => ({ m, est: calcModelCost(m).monthly }));

    switch (state.sort) {
      case "monthly_desc": rows.sort((a, b) => b.est - a.est); break;
      case "prompt_asc": rows.sort((a, b) => a.m.prompt_per_1m - b.m.prompt_per_1m); break;
      case "output_asc": rows.sort((a, b) => a.m.completion_per_1m - b.m.completion_per_1m); break;
      case "ctx_desc": rows.sort((a, b) => b.m.context_length - a.m.context_length); break;
      default: rows.sort((a, b) => a.est - b.est); break;
    }
    return rows;
  }

  function renderExplorer() {
    const dict = I18N[state.lang];
    const rows = getExplorerRows();
    const shown = rows.slice(0, 150);
    $("explorerBody").innerHTML = shown.map(({ m, est }) => {
      const selCls = m.id === state.selectedId ? "selected-row" : "";
      return `<tr class="clickable ${selCls}" data-row-model="${escapeHtml(m.id)}">
        <td class="mono">${escapeHtml(m.id)}</td>
        <td class="num mono">${fmtCtx(m.context_length)}</td>
        <td class="num mono">${fmtRate(m.prompt_per_1m)}</td>
        <td class="num mono">${fmtRate(m.completion_per_1m)}</td>
        <td class="num mono">${fmtRate(m.cache_read_per_1m)}</td>
        <td class="num mono"><strong>${fmtMoney(est, 2)}</strong></td>
      </tr>`;
    }).join("");
    $("explorerBody").querySelectorAll("[data-row-model]").forEach((tr) => {
      tr.addEventListener("click", () => {
        state.selectedId = tr.getAttribute("data-row-model");
        renderModelSelect();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    $("explorerCount").textContent = dict.modelsShown(shown.length, rows.length);
  }

  function exportCsv() {
    const rows = getExplorerRows();
    const header = [
      "model_id", "provider", "context_length",
      "prompt_per_1m_usd", "completion_per_1m_usd", "cache_read_per_1m_usd", "cache_write_per_1m_usd",
      "est_monthly_usd", "days_per_month", "turns_per_day", "input_tokens", "cached_tokens", "output_tokens",
    ];
    const lines = [header.join(",")];
    for (const { m, est } of rows) {
      lines.push([
        `"${m.id.replace(/"/g, '""')}"`,
        `"${m.provider}"`,
        m.context_length,
        m.prompt_per_1m,
        m.completion_per_1m,
        m.cache_read_per_1m ?? "",
        m.cache_write_per_1m ?? "",
        est.toFixed(4),
        state.daysPerMonth,
        state.turnsPerDay,
        state.inputTokens,
        state.cachedTokens,
        state.outputTokens,
      ].join(","));
    }
    const blob = new Blob([lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ai-coding-breakeven-${state.snapshotDate || "snapshot"}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function bindEvents() {
    $("modelSearch").addEventListener("input", (e) => {
      state.modelSearch = e.target.value;
      renderModelSelect();
      const firstVal = $("modelSelect").value;
      if (firstVal && firstVal !== state.selectedId) {
        state.selectedId = firstVal;
        renderAll();
      }
    });
    $("modelSelect").addEventListener("change", (e) => {
      state.selectedId = e.target.value;
      renderAll();
    });

    for (const [id, field] of [
      ["daysPerMonth", "daysPerMonth"],
      ["turnsPerDay", "turnsPerDay"],
      ["inputTokens", "inputTokens"],
      ["cachedTokens", "cachedTokens"],
      ["outputTokens", "outputTokens"],
    ]) {
      $(id).addEventListener("input", (e) => {
        state[field] = Number(e.target.value);
        document.querySelectorAll("#usagePresets .chip").forEach((c) => c.classList.remove("active"));
        renderAll();
      });
    }

    $("usagePresets").querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = USAGE_PRESETS[btn.getAttribute("data-preset")];
        if (!preset) return;
        Object.assign(state, preset);
        document.querySelectorAll("#usagePresets .chip").forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
        renderAll();
      });
    });

    $("useCacheWrite").addEventListener("change", (e) => {
      state.useCacheWrite = e.target.checked;
      renderAll();
    });
    $("curUsd").addEventListener("click", () => { state.currency = "USD"; renderAll(); });
    $("curKrw").addEventListener("click", () => { state.currency = "KRW"; renderAll(); });
    $("fxRate").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      if (Number.isFinite(v) && v >= 500 && v <= 5000) {
        state.fxRate = v;
        renderAll();
      }
    });

    $("tableSearch").addEventListener("input", (e) => {
      state.tableSearch = e.target.value;
      renderExplorer();
    });
    $("providerFilter").addEventListener("change", (e) => {
      state.providerFilter = e.target.value;
      renderExplorer();
    });
    $("sortSelect").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderExplorer();
    });

    $("exportCsvBtn").addEventListener("click", exportCsv);
    $("copyShareBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        const orig = I18N[state.lang].shareBtn;
        $("copyShareBtn").textContent = I18N[state.lang].copied;
        setTimeout(() => { $("copyShareBtn").textContent = orig; }, 1400);
      } catch {
        window.prompt("Share URL:", window.location.href);
      }
    });
    $("langToggle").addEventListener("click", () => {
      state.lang = state.lang === "ko" ? "en" : "ko";
      applyI18n();
      renderChangelog();
      renderAll();
    });
    $("themeToggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", state.theme);
      $("themeToggle").textContent = state.theme === "dark" ? "☀" : "☾";
    });
  }

  async function init() {
    loadStateFromUrl();
    applyI18n();
    const [modelsRes, plansRes, changelogRes] = await Promise.all([
      fetch(`${DATA_BASE}models-latest.json`),
      fetch(`${DATA_BASE}plans.json`),
      fetch(`${DATA_BASE}changelog.json`),
    ]);
    const modelsData = await modelsRes.json();
    const plansData = await plansRes.json();
    const changelogData = await changelogRes.json();

    state.models = modelsData.models || [];
    state.snapshotDate = modelsData.snapshot_date || "";
    state.plans = plansData.plans || [];
    state.plansMeta = plansData;
    state.changelog = changelogData;

    if (!state.models.some((m) => m.id === state.selectedId)) {
      const fallback = QUICK_MODEL_IDS.find((id) => state.models.some((m) => m.id === id));
      if (fallback) state.selectedId = fallback;
    }

    $("snapshotBadge").textContent = `${state.snapshotDate} · ${state.models.length} models`;
    applyI18n();
    renderProviderFilter();
    renderModelSelect();
    renderChangelog();
    bindEvents();
    renderAll();
  }

  init().catch((err) => {
    $("snapshotBadge").textContent = "Load Error";
    $("verdictBox").textContent = `Failed to load data: ${err.message}`;
  });
})();
