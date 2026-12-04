/**
 * 重复推荐申诉：四条制度的判定引擎（纯函数，不依赖 Vue / Pinia）
 *
 * 输入契约见 types.ts，后端只提供原始字段，本文件负责：
 * - 系统可核条件（同公司、同职位、同城市、企顾数量、流程终止、自然日、工作日优先期）
 * - 顾问勾选（规则 4 的 HR 归属与奥莱/精品线，系统取不到）
 * - 输出「可申诉 / 待确认 / 不可申诉」三态与逐项判定明细
 *
 * 注意：系统取不到的字段在数据缺失时必须进入 incomplete 降级态，
 * 不允许把「缺失」当成「条件不成立」，否则会误伤顾问。
 */
import {
  APPEAL_RULE_IDS,
  APPEAL_STATUS_LABEL,
  COND,
  CONDITION_FAIL,
  CONDITION_HUMAN,
  CONDITION_OK,
  R4_MANUAL_LABELS,
  RULE_META,
  RULE_SOURCE_TEXT,
  ruleDeclare,
} from './appealRuleText';
import type {
  AppealCondition,
  AppealContext,
  AppealEvaluation,
  AppealFact,
  AppealItemResult,
  AppealManualConfirm,
  AppealManualState,
  AppealPayload,
  AppealRuleId,
  AppealRuleResult,
  AppealRuleStatus,
  AppealSnapshot,
  AppealTailResult,
  AppealVerdict,
} from './types';

/* ------------------------------------------------------------------ 日期工具 */

const DATE_TIME_RE = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/;

export function parseDateTime(value?: string | null): Date | null {
  if (!value) return null;
  const matched = String(value).match(DATE_TIME_RE);
  if (!matched) {
    const fallback = new Date(String(value));
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  const date = new Date(
    Number(matched[1]),
    Number(matched[2]) - 1,
    Number(matched[3]),
    Number(matched[4] || 0),
    Number(matched[5] || 0),
    Number(matched[6] || 0),
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function formatDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDateTime(date: Date | string | null): string {
  const target = date instanceof Date ? date : parseDateTime(date);
  if (!target) return '—';
  return `${formatDate(target)} ${pad(target.getHours())}:${pad(target.getMinutes())}`;
}

function dateKey(date: Date): string {
  return formatDate(date);
}

/** 自然日差：按日历日期算，不受时分秒影响 */
export function calendarDayDiff(later: Date, earlier: Date): number {
  const laterDay = Date.UTC(later.getFullYear(), later.getMonth(), later.getDate());
  const earlierDay = Date.UTC(earlier.getFullYear(), earlier.getMonth(), earlier.getDate());
  return Math.round((laterDay - earlierDay) / 86400000);
}

function isWorkday(date: Date, calendar: AppealContext['calendar']): boolean {
  const week = date.getDay();
  if (calendar.workdays && calendar.workdays.includes(dateKey(date))) return true;
  if (week === 0 || week === 6) return false;
  return !calendar.holidays.includes(dateKey(date));
}

/** 1 个工作日优先期：终止日之后的下一个工作日，钟点沿用终止时间的时分秒 */
export function nextWorkdayCutoff(value: string, calendar: AppealContext['calendar']): Date | null {
  const start = parseDateTime(value);
  if (!start) return null;
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let guard = 0;
  do {
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
  } while (!isWorkday(cursor, calendar) && guard < 30);
  cursor.setHours(start.getHours(), start.getMinutes(), start.getSeconds(), 0);
  return cursor;
}

/** 10 个自然日：第 11 天零时开放 */
export function naturalDayUnlock(value: string): Date | null {
  const start = parseDateTime(value);
  if (!start) return null;
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  cursor.setDate(cursor.getDate() + 11);
  return cursor;
}

export function normalizePositionName(value?: string | null): string {
  return String(value || '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

/* ---------------------------------------------------------------- 保密展示 */

/**
 * 保密职位仅遮罩展示文本：判定与提交快照仍用接口真实值。
 * secret 标记来自推荐职位表格行，由 fetchAppealContext 挂到 target 上；
 * 原推荐与本次同品牌/同公司时是同名字符串，一并被替换，异品牌不受影响。
 */
export function maskSecretText(context: AppealContext | null | undefined, text: string): string {
  const target = context?.target;
  if (!text || !target || target.secret !== '是') return text;
  let result = text;
  /* 公司名可能包含品牌名，先替换公司名避免被拆碎 */
  if (target.companyName)
    result = result.split(target.companyName).join(target.secretCompany || '品牌保密');
  if (target.brandName)
    result = result.split(target.brandName).join(target.secretBrand || '品牌保密');
  return result;
}

/* ---------------------------------------------------------------- 小工具 */

function condition(
  key: string,
  met: boolean,
  detail = '',
  waiting = false,
  failText?: string,
): AppealCondition {
  return { key, label: CONDITION_HUMAN[key] || key, met, waiting, detail, failText };
}

function conditionReason(item: AppealCondition): string {
  const text = item.met ? CONDITION_OK[item.key] : item.failText || CONDITION_FAIL[item.key];
  return String(text || item.label).replace(/[。；;]+$/, '');
}

function fact(key: string, value?: string | null): AppealFact {
  return {
    key,
    value: value === undefined || value === null || value === '' ? '—' : String(value),
  };
}

/** 取制度的第 index 个点位原文 */
function itemText(ruleId: AppealRuleId, index: number): string {
  return RULE_SOURCE_TEXT[ruleId].items[index]?.text || '';
}

/* ---------------------------------------------------------------- 完整性 */

function collectMissingFields(context: AppealContext): string[] {
  const missing: string[] = [];
  const push = (field: string, value: unknown) => {
    if (value === undefined || value === null || value === '') missing.push(field);
  };
  push('serverNow', context.serverNow);
  push('candidate.id', context.candidate?.id);
  push('applicant.id', context.applicant?.id);
  push('targetEqId', context.targetEqId);
  /* 职位优先按名称比对、ID 兜底：两者同时为空才算缺失 */
  if (!context.target?.positionId && !context.target?.positionName)
    missing.push('target.positionId');
  push('target.brandId', context.target?.brandId);
  /* 城市可能只回名称：ID 与名称同时为空才算缺失，缺失时用 cityName 判定 */
  if (!context.target?.cityId && !context.target?.cityName) missing.push('target.cityId');
  push('target.companyName', context.target?.companyName);
  push('source.recommendId', context.source?.recommendId);
  push('source.submittedAt', context.source?.submittedAt);
  push('source.companyName', context.source?.companyName);
  if (!context.source?.positionId && !context.source?.positionName)
    missing.push('source.positionId');
  if (!context.source?.cityId && !context.source?.cityName) missing.push('source.cityName');
  push('source.status', context.source?.status);
  if (context.source?.status === 'terminated') {
    push('source.terminatedAt', context.source?.terminatedAt);
  }
  const backendMissing = context.missingFields || [];
  return Array.from(new Set([...missing, ...backendMissing]));
}

function incompleteEvaluation(context: AppealContext, missing: string[]): AppealEvaluation {
  const rules: AppealRuleResult[] = APPEAL_RULE_IDS.map((id) => ({
    ...RULE_META[id],
    scope: '',
    evidence: '',
    unlockAt: null,
    status: 'blocked' as AppealRuleStatus,
    available: false,
    conditions: [],
    items: [],
    tail: null,
    blockReasons: [],
  }));
  return {
    status: 'incomplete',
    statusLabel: APPEAL_STATUS_LABEL.incomplete,
    eligible: [],
    pending: [],
    blocked: [...APPEAL_RULE_IDS],
    globalNotice: `判定所需字段缺失：${missing.join('、')}。字段补齐前不能发起申诉，避免误判。`,
    missingFields: missing,
    rules,
    r4Satisfied: 'off',
    r3Days: 0,
  };
}

/* ---------------------------------------------------------------- 判定主体 */

export function evaluateAppeal(
  context: AppealContext,
  manual: AppealManualState,
): AppealEvaluation {
  const missing = collectMissingFields(context);
  if (missing.length) return incompleteEvaluation(context, missing);

  const now = parseDateTime(context.serverNow) as Date;
  const calendar = context.calendar;
  const { target, source, applicant } = context;

  /* 同公司按公司名称比对（两端回传的公司主体 ID 可能不一致，不能作为判定依据） */
  const sameCompany =
    normalizePositionName(target.companyName) === normalizePositionName(source.companyName);
  const duplicateActive = Boolean(context.activeDuplicate);
  const globalBlocked = duplicateActive;
  const globalNotice = duplicateActive
    ? '这位候选人在同一个职位、同一位企业顾问名下已经有一单在进行中，不能再重复开放。'
    : '';

  /* 规则 1 的企顾比对与优先期计时都按「同公司 + 同职位」的最新一单 */
  const chain = [...(context.chain?.length ? context.chain : [source])].sort((a, b) => {
    const left = parseDateTime(a.submittedAt)?.getTime() || 0;
    const right = parseDateTime(b.submittedAt)?.getTime() || 0;
    return left - right;
  });
  const latest = chain[chain.length - 1] || source;
  /* 企顾是否同一人：与最新一单比，优先比姓名（企顾 ID 可能不可靠），姓名缺失时退回 ID 比对 */
  const eqDiff =
    context.targetEqName && latest.eqName
      ? normalizePositionName(context.targetEqName) !== normalizePositionName(latest.eqName)
      : context.targetEqId !== latest.eqId;
  const latestTerminated = latest.status === 'terminated' && Boolean(latest.terminatedAt);
  const priorityDeadline = latestTerminated
    ? nextWorkdayCutoff(latest.terminatedAt as string, calendar)
    : null;
  const priorityPassed = Boolean(
    latestTerminated && priorityDeadline && now.getTime() > priorityDeadline.getTime(),
  );

  const otherAdvisorOfLatest = applicant.id !== latest.advisorId;
  const otherAdvisorOfSource = applicant.id !== source.advisorId;
  /* 同职位优先按名称比对（制度口径「职位名称相同」，两端职位 ID 可能不一致），名称缺失时退回 ID */
  const samePosition =
    target.positionName && source.positionName
      ? normalizePositionName(target.positionName) === normalizePositionName(source.positionName)
      : target.positionId === source.positionId;
  /* 规则 1 的职位前提看 chain 最新一单：企顾 1 流程终止的那个职位才是本规则的「a 职位」；
     source 只是查重选中的冲突原推荐，其职位可能与申诉职位不同，不能用作规则 1 的职位锚点 */
  const samePositionLatest =
    target.positionName && latest.positionName
      ? normalizePositionName(target.positionName) === normalizePositionName(latest.positionName)
      : target.positionId === latest.positionId;

  /* ---- 规则 1：同职位企业顾问优先期已过 ---- */
  const r1Conditions: AppealCondition[] = [
    condition(
      COND.TARGET_SAME_COMPANY,
      sameCompany,
      sameCompany ? target.companyName : '不能跨公司',
    ),
    condition(
      COND.TARGET_SAME_POSITION,
      samePositionLatest,
      samePositionLatest ? latest.positionName : '目标职位与原职位不同',
    ),
    condition(
      COND.EQ_DIFF,
      eqDiff,
      `${latest.eqName || latest.eqId} → ${context.targetEqName || context.targetEqId}`,
    ),
    condition(
      COND.LATEST_TERMINATED,
      latestTerminated,
      latestTerminated
        ? `${latest.recommendId} · ${formatDateTime(latest.terminatedAt)}`
        : '最新流程仍在进行中',
    ),
    condition(
      COND.OTHER_ADVISOR,
      otherAdvisorOfLatest,
      otherAdvisorOfLatest ? applicant.name : `最新推荐人为 ${latest.advisorName || '—'}`,
    ),
    condition(
      COND.PRIORITY_PASSED,
      priorityPassed,
      latestTerminated
        ? priorityPassed
          ? `已于 ${formatDateTime(priorityDeadline)} 到期`
          : `保留至 ${formatDateTime(priorityDeadline)}`
        : '尚未形成终止时间',
      !priorityPassed && latestTerminated,
      latestTerminated ? undefined : '企顾 1 的推荐流程尚未终止，1 个工作日优先期尚未起算',
    ),
    condition(COND.NO_ACTIVE_DUPLICATE, !globalBlocked, globalNotice || '未发现重复推荐'),
  ];
  const r1Static =
    sameCompany &&
    samePositionLatest &&
    eqDiff &&
    latestTerminated &&
    otherAdvisorOfLatest &&
    !globalBlocked;
  const r1Status: AppealRuleStatus = r1Static
    ? priorityPassed
      ? 'eligible'
      : 'pending'
    : 'blocked';
  const r1Items: AppealItemResult[] = [
    buildItem(
      r1Conditions,
      COND.EQ_DIFF,
      0,
      'R1',
      [fact('', eqNames(latest.eqName, context.targetEqName))],
      /* 第 1 点预设「同一个 a 职位」：职位前提不成立时本点不匹配，
         避免点位全匹配与规则级「目标职位与原职位不同」矛盾；公司前提仍留规则级 */
      { caseTag: r1CaseTag(eqDiff), extraKeys: [COND.TARGET_SAME_POSITION] },
    ),
    buildItem(r1Conditions, COND.LATEST_TERMINATED, 1, 'R1', [
      fact(
        '',
        latestTerminated ? latest.endReason || latest.flowNode : latest.flowNode || '未回传节点',
      ),
    ]),
    buildItem(
      r1Conditions,
      COND.PRIORITY_PASSED,
      2,
      'R1',
      r1PriorityFacts(latest, latestTerminated, priorityPassed, priorityDeadline),
      {
        caseTag: r1PriorityCaseTag(latestTerminated, priorityPassed),
      },
    ),
  ];

  /* ---- 规则 2：跨城市推荐 ---- */
  /* 城市 ID 可能为空：两边都有 ID 时比 ID，否则退化为城市名称比对（去空格、忽略大小写） */
  const cityDiff =
    target.cityId && source.cityId
      ? target.cityId !== source.cityId
      : normalizePositionName(target.cityName) !== normalizePositionName(source.cityName);
  const r2Conditions: AppealCondition[] = [
    condition(COND.CITY_DIFF, cityDiff, `${source.cityName} → ${target.cityName}`),
    condition(
      COND.TARGET_SAME_COMPANY,
      sameCompany,
      sameCompany ? target.companyName : '不能跨公司',
    ),
    condition(
      COND.OTHER_ADVISOR,
      otherAdvisorOfSource,
      otherAdvisorOfSource ? applicant.name : `与原推荐顾问相同（${source.advisorName || '—'}）`,
    ),
    condition(COND.NO_ACTIVE_DUPLICATE, !globalBlocked, globalNotice || '未发现重复推荐'),
  ];
  const r2Eligible = sameCompany && cityDiff && otherAdvisorOfSource && !globalBlocked;
  const r2Items: AppealItemResult[] = [
    buildItem(
      r2Conditions,
      COND.CITY_DIFF,
      0,
      'R2',
      [fact('原推荐城市', source.cityName), fact('当前推荐城市', target.cityName)],
      { caseTag: cityDiff ? '原推荐城市不同' : '原推荐城市相同' },
    ),
  ];

  /* ---- 规则 3：流程终止超过 10 个自然日 ---- */
  const sourceTerminated = source.status === 'terminated' && Boolean(source.terminatedAt);
  const terminatedAt = parseDateTime(source.terminatedAt);
  const r3Days = sourceTerminated && terminatedAt ? calendarDayDiff(now, terminatedAt) : 0;
  const overTenDays = r3Days > 10;
  const positionNameDiff =
    normalizePositionName(target.positionName) !== normalizePositionName(source.positionName);
  const r3Conditions: AppealCondition[] = [
    condition(
      COND.SOURCE_TERMINATED,
      sourceTerminated,
      sourceTerminated ? formatDateTime(source.terminatedAt) : '原流程仍在进行中',
    ),
    condition(
      COND.OVER_TEN_DAYS,
      overTenDays,
      sourceTerminated
        ? `当前日期差 ${r3Days} 天，需大于 10 天${
            overTenDays
              ? ''
              : `；${formatDateTime(naturalDayUnlock(source.terminatedAt as string))} 解锁`
          }`
        : '无法计算自然日',
      !overTenDays && sourceTerminated,
      sourceTerminated ? undefined : '原推荐流程尚未终止，10 个自然日尚未起算',
    ),
    condition(
      COND.POSITION_NAME_DIFF,
      positionNameDiff,
      positionNameDiff ? `${source.positionName} → ${target.positionName}` : '职位名称相同',
    ),
    condition(
      COND.TARGET_SAME_COMPANY,
      sameCompany,
      sameCompany ? target.companyName : '不能跨公司',
    ),
    condition(
      COND.OTHER_ADVISOR,
      otherAdvisorOfSource,
      otherAdvisorOfSource ? applicant.name : `与原推荐顾问相同（${source.advisorName || '—'}）`,
    ),
    condition(COND.NO_ACTIVE_DUPLICATE, !globalBlocked, globalNotice || '未发现重复推荐'),
  ];
  const r3Static =
    sameCompany && sourceTerminated && positionNameDiff && otherAdvisorOfSource && !globalBlocked;
  const r3Status: AppealRuleStatus = r3Static ? (overTenDays ? 'eligible' : 'pending') : 'blocked';
  const r3Items: AppealItemResult[] = [
    buildItem(
      r3Conditions,
      COND.SOURCE_TERMINATED,
      0,
      'R3',
      [
        fact(
          '',
          sourceTerminated ? source.endReason || source.flowNode : source.flowNode || '未回传节点',
        ),
      ],
      { caseTag: sourceTerminated ? '原推荐职位流程终止' : '原推荐职位流程未终止' },
    ),
    buildItem(
      r3Conditions,
      COND.OVER_TEN_DAYS,
      1,
      'R3',
      [
        fact(
          sourceTerminated ? '终止日期' : '',
          sourceTerminated ? formatDateTime(source.terminatedAt) : source.flowNode || '未回传节点',
        ),
      ],
      {
        caseTag: !sourceTerminated
          ? '原推荐职位流程未终止'
          : overTenDays
          ? '原推荐流程终止时间＞10个自然日'
          : '原推荐流程终止时间＜10个自然日',
      },
    ),
    buildItem(
      r3Conditions,
      COND.POSITION_NAME_DIFF,
      2,
      'R3',
      [fact('原推荐职位', source.positionName), fact('现推荐职位', target.positionName)],
      {
        caseTag: positionNameDiff ? '申诉职位与原推荐职位不同' : '申诉职位与原推荐职位相同',
      },
    ),
  ];

  /* ---- 规则 4：其他 HR 负责的品牌 / 业务线 ---- */
  const brandDiff = target.brandId !== source.brandId;
  const r4Conditions: AppealCondition[] = [
    condition(
      COND.R4_SCOPE,
      brandDiff || !samePosition,
      brandDiff
        ? `品牌 ${source.brandName} → ${target.brandName}`
        : `职位 ${source.positionName} → ${target.positionName}`,
    ),
    condition(
      COND.TARGET_SAME_COMPANY,
      sameCompany,
      sameCompany ? target.companyName : '不能跨公司',
    ),
    condition(
      COND.OTHER_ADVISOR,
      otherAdvisorOfSource,
      otherAdvisorOfSource ? applicant.name : `与原推荐顾问相同（${source.advisorName || '—'}）`,
    ),
    condition(COND.NO_ACTIVE_DUPLICATE, !globalBlocked, globalNotice || '未发现重复推荐'),
  ];
  const r4Static =
    sameCompany && otherAdvisorOfSource && !globalBlocked && (brandDiff || !samePosition);
  const r4SatisfiedState = r4Satisfied(brandDiff, samePosition, manual);
  const r4Available = r4Static && (r4SatisfiedState === 'brand' || r4SatisfiedState === 'line');
  /* 勾选已给出否决结论（off）时不再显示「待确认」，与尾部「不匹配」保持一致 */
  const r4Status: AppealRuleStatus = r4Available
    ? 'eligible'
    : r4Static && r4SatisfiedState !== 'off'
    ? 'pending'
    : 'blocked';
  const r4Items: AppealItemResult[] = [
    r4BrandItem(context, r4Static, manual, brandDiff, samePosition),
    r4LineItem(context, r4Static, manual, brandDiff, samePosition),
  ];

  const rules: AppealRuleResult[] = [
    {
      ...RULE_META.R1,
      scope: `${target.companyName} · ${target.brandName} · ${target.cityName} · ${
        target.positionName
      } · 企业顾问${context.targetEqName || context.targetEqId}`,
      evidence: latestTerminated
        ? `最新流程 ${latest.recommendId} 于 ${formatDateTime(
            latest.terminatedAt,
          )} 终止；优先权截止 ${formatDateTime(priorityDeadline)}。`
        : `最新流程 ${latest.recommendId} 仍在进行中。`,
      unlockAt: priorityDeadline ? formatDateTime(priorityDeadline) : null,
      status: r1Status,
      available: r1Status === 'eligible',
      conditions: r1Conditions,
      items: r1Items,
      tail: buildTail('R1', r1Items),
      blockReasons: blockReasonsOf(r1Status, r1Conditions),
    },
    {
      ...RULE_META.R2,
      scope: `${target.companyName} · 其他城市 · 任意品牌与职位`,
      evidence: `原推荐在 ${source.cityName}，本次推荐在 ${target.cityName}；规则 2 只要求职位换到别的城市。`,
      unlockAt: null,
      status: r2Eligible ? 'eligible' : 'blocked',
      available: r2Eligible,
      conditions: r2Conditions,
      items: r2Items,
      tail: buildTail('R2', r2Items),
      blockReasons: blockReasonsOf(r2Eligible ? 'eligible' : 'blocked', r2Conditions),
    },
    {
      ...RULE_META.R3,
      scope: `${target.companyName} · 除「${source.positionName}」外的职位`,
      evidence: sourceTerminated
        ? `原流程 ${source.recommendId} 终止于 ${formatDateTime(
            source.terminatedAt,
          )}，按日期差已过 ${r3Days} 个自然日。`
        : `原流程 ${source.recommendId} 仍在进行中。`,
      unlockAt: sourceTerminated
        ? formatDateTime(naturalDayUnlock(source.terminatedAt as string))
        : null,
      status: r3Status,
      available: r3Status === 'eligible',
      conditions: r3Conditions,
      items: r3Items,
      tail: buildTail('R3', r3Items),
      blockReasons: blockReasonsOf(r3Status, r3Conditions),
    },
    {
      ...RULE_META.R4,
      scope: `${target.companyName} · ${target.brandName} · 其他 HR 的任意职位`,
      evidence:
        '系统的品牌与职位可自动比对；客户 HR 归属与奥莱 / 精品业务线取不到，需申诉顾问勾选确认。',
      unlockAt: null,
      status: r4Status,
      available: r4Available,
      conditions: r4Conditions,
      items: r4Items,
      tail: buildR4Tail(r4Static, r4SatisfiedState),
      blockReasons: blockReasonsOf(r4Status, r4Conditions),
    },
  ];

  const eligible = rules.filter((rule) => rule.status === 'eligible').map((rule) => rule.id);
  const pending = rules.filter((rule) => rule.status === 'pending').map((rule) => rule.id);
  const blocked = rules.filter((rule) => rule.status === 'blocked').map((rule) => rule.id);
  const status = eligible.length ? 'eligible' : pending.length ? 'pending' : 'blocked';

  return {
    status,
    statusLabel: APPEAL_STATUS_LABEL[status] || status,
    eligible,
    pending,
    blocked,
    globalNotice,
    missingFields: [],
    rules,
    r4Satisfied: r4Static ? r4SatisfiedState : 'off',
    r3Days,
  };
}

/* ---------------------------------------------------------------- 规则 4 勾选 */

export function r4Satisfied(
  brandDiff: boolean,
  samePosition: boolean,
  manual: AppealManualState,
): 'brand' | 'line' | 'wait' | 'off' {
  if (brandDiff) {
    if (manual.hr === 'different') return 'brand';
    return manual.hr === null ? 'wait' : 'off';
  }
  if (samePosition) return 'off';
  if (manual.line === 'same' || manual.hr === 'same') return 'off';
  if (manual.line === 'split' && manual.hr === 'different') return 'line';
  return 'wait';
}

function r4BrandItem(
  context: AppealContext,
  usable: boolean,
  manual: AppealManualState,
  brandDiff: boolean,
  samePosition: boolean,
): AppealItemResult {
  const { target, source } = context;
  const facts = [fact('原推荐品牌', source.brandName), fact('现推荐品牌', target.brandName)];
  const base = {
    text: itemText('R4', 0),
    facts,
    caseTag: brandDiff ? '与原推荐品牌不同' : '与原推荐品牌相同',
  };
  if (!brandDiff) {
    return {
      ...base,
      verdict: '不匹配',
      reason: samePosition
        ? `与原推荐品牌相同，且本次与原推荐是同一个职位（${source.brandName} · ${source.positionName}）`
        : `与原推荐品牌相同（同为 ${source.brandName}），本点要求与原推荐品牌不同`,
      choices: [],
    };
  }
  if (!usable) {
    return {
      ...base,
      verdict: '不匹配',
      reason: '规则 4 的其他前提本次不成立，无需勾选',
      choices: [],
    };
  }
  if (manual.hr === 'same') {
    return {
      ...base,
      verdict: '不匹配',
      reason: '你已勾选「当前对接HR与原推荐相同」，本点要求由不同的 HR 负责',
      choices: ['hr'],
    };
  }
  return {
    ...base,
    verdict: manual.hr === 'different' ? '匹配' : '待确认',
    reason: '',
    choices: ['hr'],
  };
}

function r4LineItem(
  context: AppealContext,
  usable: boolean,
  manual: AppealManualState,
  brandDiff: boolean,
  samePosition: boolean,
): AppealItemResult {
  const { target, source } = context;
  const facts = [
    fact('原推荐职位', `${source.brandName} · ${source.positionName}`),
    fact('现推荐职位', `${target.brandName} · ${target.positionName}`),
  ];
  const base = { text: itemText('R4', 1), facts };
  if (brandDiff) {
    return {
      ...base,
      caseTag: '与原推荐品牌不同，本点不适用',
      verdict: '不匹配',
      reason: `与原推荐品牌不同（${source.brandName} → ${target.brandName}），本点只看同一个品牌的奥莱线和精品线`,
      choices: [],
    };
  }
  if (samePosition) {
    return {
      ...base,
      caseTag: '同一个职位，本点不适用',
      verdict: '不匹配',
      reason: '本次与原推荐是同一个职位，店铺与当前对接HR都相同，不构成奥莱线和精品线的关系',
      choices: [],
    };
  }
  if (!usable) {
    return {
      ...base,
      caseTag: '',
      verdict: '不匹配',
      reason: '规则 4 的其他前提本次不成立，无需勾选',
      choices: [],
    };
  }
  if (manual.line === 'same') {
    return {
      ...base,
      caseTag: '原推荐与本次推荐为同一个品牌，未区分奥莱线和精品线',
      verdict: '不匹配',
      reason: '你已勾选「未区分奥莱线和精品线」，本点要求分属两条线',
      choices: ['line', 'hr'],
    };
  }
  if (manual.hr === 'same') {
    return {
      ...base,
      caseTag: manual.line === 'split' ? '原推荐与本次推荐为同一个品牌，但区分奥莱线和精品线' : '',
      verdict: '不匹配',
      reason: '你已勾选「当前对接HR与原推荐相同」，本点要求由不同的 HR 负责',
      choices: ['line', 'hr'],
    };
  }
  const answered = manual.line !== null && manual.hr !== null;
  return {
    ...base,
    caseTag: manual.line === 'split' ? '原推荐与本次推荐为同一个品牌，但区分奥莱线和精品线' : '',
    verdict: answered ? '匹配' : '待确认',
    reason: '',
    choices: ['line', 'hr'],
  };
}

function buildR4Tail(
  usable: boolean,
  satisfied: 'brand' | 'line' | 'wait' | 'off',
): AppealTailResult {
  const text = RULE_SOURCE_TEXT.R4.tail || '';
  if (!usable) return { text, tally: '以上不匹配', verdict: '不匹配' };
  if (satisfied === 'brand') return { text, tally: '满足第1点', verdict: '匹配' };
  if (satisfied === 'line') return { text, tally: '满足第2点', verdict: '匹配' };
  if (satisfied === 'wait') return { text, tally: '第1、2点待你勾选确认', verdict: '待确认' };
  return { text, tally: '以上不匹配', verdict: '不匹配' };
}

/* ---------------------------------------------------------------- 明细构建 */

/** 规则级全局前提：不挂在任何点位明细下，blocked 时单独展示不可申诉原因 */
const GLOBAL_PREMISE_KEYS: string[] = [
  COND.TARGET_SAME_COMPANY,
  COND.TARGET_SAME_POSITION,
  COND.OTHER_ADVISOR,
  COND.NO_ACTIVE_DUPLICATE,
];

function blockReasonsOf(status: AppealRuleStatus, conditions: AppealCondition[]): string[] {
  if (status !== 'blocked') return [];
  return conditions
    .filter((item) => GLOBAL_PREMISE_KEYS.includes(item.key) && !item.met)
    .map(conditionReason);
}

function eqNames(latestName?: string | null, targetName?: string | null): string {
  return Array.from(new Set([latestName || '', targetName || ''].filter(Boolean))).join('/');
}

function r1CaseTag(eqDiff: boolean): string {
  return eqDiff ? '企顾不同' : '企顾相同';
}

function r1PriorityFacts(
  latest: { endReason?: string | null; flowNode?: string | null; advisorId: string },
  latestTerminated: boolean,
  priorityPassed: boolean,
  priorityDeadline: Date | null,
): AppealFact[] {
  if (!latestTerminated) return [fact('', latest.flowNode || '未回传节点')];
  const facts = [fact('', latest.endReason || latest.flowNode || '未回传终止原因')];
  if (!priorityPassed && priorityDeadline)
    facts.push(fact('何时超1个工作日', formatDateTime(priorityDeadline)));
  return facts;
}

function r1PriorityCaseTag(latestTerminated: boolean, priorityPassed: boolean): string {
  if (!latestTerminated) return '原推荐流程未终止';
  return priorityPassed ? '原推荐流程终止超过1个工作日' : '原推荐流程终止未超1个工作日';
}

interface BuildItemOptions {
  caseTag?: string;
  extraKeys?: string[];
}

/** 系统条件项：结论由关联条件的与关系决定 */
function buildItem(
  conditions: AppealCondition[],
  primaryKey: string,
  index: number,
  ruleId: AppealRuleId,
  facts: AppealFact[],
  options: BuildItemOptions = {},
): AppealItemResult {
  const keys = [primaryKey, ...(options.extraKeys || [])];
  const related = keys
    .map((key) => conditions.find((item) => item.key === key))
    .filter((item): item is AppealCondition => Boolean(item));
  const met = related.length > 0 && related.every((item) => item.met);
  const waiting = !met && related.length > 0 && related.every((item) => item.met || item.waiting);
  const reason = met
    ? ''
    : related
        .filter((item) => !item.met)
        .map(conditionReason)
        .join('；');
  const verdict: AppealVerdict = met ? '匹配' : waiting ? '等待' : '不匹配';
  return {
    text: itemText(ruleId, index),
    caseTag: options.caseTag || '',
    verdict,
    reason,
    facts,
    choices: [],
  };
}

function buildTail(ruleId: AppealRuleId, items: AppealItemResult[]): AppealTailResult | null {
  const text = RULE_SOURCE_TEXT[ruleId].tail;
  if (!text) return null;
  const metCount = items.filter((item) => item.verdict === '匹配').length;
  const allMet = metCount === items.length;
  const waitingAll = !allMet && items.every((item) => item.verdict !== '不匹配');
  const verdict: AppealVerdict = allMet ? '匹配' : waitingAll ? '等待' : '不匹配';
  const tally = allMet
    ? `${items.length}点同时满足`
    : `${items.length}点未同时满足（${items
        .map(
          (item, index) =>
            `第${index + 1}点${
              item.verdict === '匹配' ? '匹配' : item.verdict === '等待' ? '等待' : '不匹配'
            }`,
        )
        .join('、')}）`;
  return { text, tally, verdict };
}

/* ---------------------------------------------------------------- 提交载荷 */

export interface BuildPayloadParams {
  context: AppealContext;
  evaluation: AppealEvaluation;
  ruleId: AppealRuleId;
  manual: AppealManualState;
  applicantName: string;
  appealType: string;
}

export function buildAppealPayload(params: BuildPayloadParams): AppealPayload | null {
  const { context, evaluation, ruleId, manual, applicantName, appealType } = params;
  const rule = evaluation.rules.find((item) => item.id === ruleId);
  if (!rule || !rule.available) return null;

  const manualConfirms: AppealManualConfirm[] = [];
  if (ruleId === 'R4') {
    (['line', 'hr'] as const).forEach((kind) => {
      const value = manual[kind];
      if (!value) return;
      manualConfirms.push({
        kind,
        value,
        label: R4_MANUAL_LABELS[kind][value] || value,
        by: applicantName,
        at: context.serverNow,
      });
    });
  }

  const snapshot: AppealSnapshot = {
    judgedAt: context.serverNow,
    ruleId,
    ruleLabel: `规则${rule.number} · ${rule.title}`,
    overallStatus: evaluation.status,
    matchedConditions: rule.conditions
      .filter((item) => item.met)
      .map((item) => (item.detail ? `${item.label}：${item.detail}` : item.label)),
    manualConfirms,
    rules: evaluation.rules.map((item) => ({
      id: item.id,
      status: item.status,
      available: item.available,
      unlockAt: item.unlockAt,
      conditions: item.conditions,
    })),
    /* 冻结原推荐关键值：事后复核以提交时为准，读取时不再实时联查 CONFLICT_ID */
    source: {
      recommendId: context.source.recommendId,
      positionId: context.source.positionId,
      positionName: context.source.positionName,
      brandId: context.source.brandId,
      brandName: context.source.brandName,
      cityName: context.source.cityName,
      companyName: context.source.companyName,
      workPlace: context.source.workPlace || '',
      line: context.source.line || '',
      eqId: context.source.eqId,
      eqName: context.source.eqName,
      advisorName: context.source.advisorName,
      submittedAt: context.source.submittedAt,
      status: context.source.status,
      terminatedAt: context.source.terminatedAt ?? null,
    },
  };

  const ruleText = RULE_SOURCE_TEXT[ruleId].lead;
  const declare = ruleDeclare(ruleId, evaluation.r4Satisfied);

  return {
    ruleId,
    ruleLabel: `规则${rule.number} · ${rule.title}`,
    ruleText,
    declare,
    /* 申诉原因：规则原文后面拼上声明语，比如规则 4 的「我的申诉满足以上第1条内容…」 */
    remark: `${ruleText}${declare}`,
    appealType,
    manualConfirms,
    snapshot,
  };
}
