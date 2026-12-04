/**
 * 重复推荐申诉判定：输入 / 输出 / 提交载荷类型
 *
 * 数据来源约定（与后端 query_recommend_appeal_context 契约一致）：
 * - 后端只返回原始字段，不做判定
 * - 判定由 appealJudge.ts 的纯函数完成
 * - 关联字段优先用 ID 比对；城市、企顾在 ID 缺失或不可靠时按名称比对，名称同时用于展示
 */
export type AppealRuleId = 'R1' | 'R2' | 'R3' | 'R4';
export type AppealRuleStatus = 'eligible' | 'pending' | 'blocked';
export type AppealFlowStatus = 'active' | 'terminated';
export type AppealManualKind = 'hr' | 'line';
export type AppealHrChoice = 'different' | 'same';
export type AppealLineChoice = 'split' | 'same';
export type AppealVerdict = '匹配' | '不匹配' | '待确认' | '等待';

export interface AppealCandidate {
  id: string;
  name: string;
  phone: string;
}

export interface AppealApplicant {
  id: string;
  name: string;
}

/** 企业工作日历：休息日与调休上班日均为后端配置项，禁止前端硬编码 */
export interface AppealCalendar {
  /** 遗留截止时刻配置：优先期钟点已改用终止时间的时分秒，本字段不再参与判定 */
  cutoff?: string;
  holidays: string[];
  workdays?: string[];
}

export interface AppealPosition {
  /** 职位 ID，仅作兜底与追溯，同职位判定优先用 positionName 比对 */
  positionId: string;
  positionName: string;
  brandId: string;
  brandName: string;
  /** 城市 ID，后端取不到时为 null，判定回退用 cityName 比对 */
  cityId?: string | null;
  cityName: string;
  companyId: string;
  companyName: string;
  /** 客户 HR 归属，系统取不到时为 null，规则 4 改由顾问勾选确认 */
  hrId?: string | null;
  hrName?: string | null;
  /** 商场 / 工作地点，系统取不到时为 null（对比表「商场」列） */
  workPlace?: string | null;
  /** 该职位配置的企业顾问全集，仅作参考，不参与判定（规则 1 直接比对两次推荐的企顾姓名） */
  eqIds?: string[];
  /** 奥莱线 / 精品线，取不到时为 null */
  line?: string | null;
  /** 保密职位标记（推荐职位表格行 secret == '是'），仅展示层遮罩，判定仍用真实值 */
  secret?: string;
  /** 保密品牌展示文案，如「品牌保密」 */
  secretBrand?: string;
  /** 保密公司展示文案 */
  secretCompany?: string;
}

export interface AppealRecommendation {
  recommendId: string;
  /** 职位 ID，仅作兜底与追溯，同职位判定优先用 positionName 比对 */
  positionId: string;
  positionName: string;
  brandId: string;
  brandName: string;
  /** 城市 ID，后端取不到时为 null，判定回退用 cityName 比对 */
  cityId?: string | null;
  cityName: string;
  /** 公司主体 ID，仅作追溯，同公司判定用 companyName 比对 */
  companyId: string;
  companyName: string;
  /** 商场 / 工作地点，系统取不到时为 null（对比表「商场」列） */
  workPlace?: string | null;
  advisorId: string;
  advisorName: string;
  eqId: string;
  eqName: string;
  hrId?: string | null;
  hrName?: string | null;
  /** 流程状态码，不能用中文节点文本代替 */
  status: AppealFlowStatus;
  /** 真实流程终止时间，不能复用推荐时间 */
  terminatedAt?: string | null;
  flowNode?: string | null;
  endReason?: string | null;
  submittedAt: string;
  line?: string | null;
}

/** 规则 4 的顾问勾选：系统取不到的字段只能人工确认，需留痕 */
export interface AppealManualState {
  hr: AppealHrChoice | null;
  line: AppealLineChoice | null;
}

export interface AppealContext {
  /** 服务端当前时间，判定基准，禁止用浏览器本地时间 */
  serverNow: string;
  calendar: AppealCalendar;
  /** 目标职位 + 接收企顾下是否已有进行中推荐 */
  activeDuplicate: boolean;
  /** 接收企业顾问 ID */
  targetEqId: string;
  /** 接收企业顾问姓名，规则 1 用它与最新一单的 eqName 比对 */
  targetEqName?: string;
  candidate: AppealCandidate;
  applicant: AppealApplicant;
  target: AppealPosition;
  /** 本次冲突的原推荐 */
  source: AppealRecommendation;
  /** 同候选人 + 同公司 + 同职位的历史推荐，按 submittedAt 升序（规则 1 的企顾比对与优先期都按最新一单） */
  chain: AppealRecommendation[];
  /** 后端自检缺失字段，非空时前端进入降级态 */
  missingFields?: string[];
  /** 本地 mock 标记，仅开发环境兜底使用 */
  mock?: boolean;
}

export interface AppealCondition {
  key: string;
  label: string;
  met: boolean;
  waiting: boolean;
  detail: string;
  /** 状态相关的失败文案：前置条件未成立时覆盖 CONDITION_FAIL，避免错报「优先期内 / 未超 10 天」 */
  failText?: string;
}

export interface AppealFact {
  key: string;
  value: string;
}

export interface AppealItemResult {
  text: string;
  caseTag: string;
  verdict: AppealVerdict;
  reason: string;
  facts: AppealFact[];
  /** 需要顾问勾选的项：hr / line */
  choices: AppealManualKind[];
}

export interface AppealTailResult {
  text: string;
  tally: string;
  verdict: AppealVerdict;
}

export interface AppealRuleResult {
  id: AppealRuleId;
  number: number;
  title: string;
  plainName: string;
  scope: string;
  evidence: string;
  unlockAt: string | null;
  status: AppealRuleStatus;
  /** 系统条件与顾问勾选都满足，才允许选为申诉理由 */
  available: boolean;
  conditions: AppealCondition[];
  items: AppealItemResult[];
  tail: AppealTailResult | null;
  /** 未满足的规则级全局前提（同公司/同职位/其他顾问/无重复），blocked 时展示不可申诉原因 */
  blockReasons: string[];
}

export type AppealOverallStatus = 'eligible' | 'pending' | 'blocked' | 'incomplete';

export interface AppealEvaluation {
  status: AppealOverallStatus;
  statusLabel: string;
  eligible: AppealRuleId[];
  pending: AppealRuleId[];
  blocked: AppealRuleId[];
  globalNotice: string;
  missingFields: string[];
  rules: AppealRuleResult[];
  /** 规则 4 的勾选进度：brand / line 为已成立，wait 为待确认，off 为不成立 */
  r4Satisfied: 'brand' | 'line' | 'wait' | 'off';
  r3Days: number;
}

export interface AppealManualConfirm {
  kind: AppealManualKind;
  value: string;
  label: string;
  by: string;
  at: string;
}

/** 原推荐冻结片段：提交时固化原推荐关键值，避免原单后续变更导致记录/复核漂移 */
export interface AppealSourceSnapshot {
  recommendId: string;
  positionId: string;
  positionName: string;
  brandId: string;
  brandName: string;
  cityName: string;
  companyName: string;
  /** 商场 / 工作地点 */
  workPlace: string;
  /** 奥莱线 / 精品线 */
  line: string;
  eqId: string;
  eqName: string;
  advisorName: string;
  /** 原推荐提交时间 */
  submittedAt: string;
  /** 原流程状态：进行中 / 已终止 */
  status: AppealFlowStatus;
  /** 真实终止时间，进行中为 null */
  terminatedAt: string | null;
}

/** 判定快照：提交时冻结，事后复核以此为准 */
export interface AppealSnapshot {
  judgedAt: string;
  ruleId: AppealRuleId;
  ruleLabel: string;
  overallStatus: AppealOverallStatus;
  matchedConditions: string[];
  manualConfirms: AppealManualConfirm[];
  rules: Array<{
    id: AppealRuleId;
    status: AppealRuleStatus;
    available: boolean;
    unlockAt: string | null;
    conditions: AppealCondition[];
  }>;
  /** 原推荐关键值冻结片段：记录对比/复核以提交时为准，不再实时联查 */
  source: AppealSourceSnapshot;
}

export interface AppealPayload {
  ruleId: AppealRuleId;
  ruleLabel: string;
  /** 所选规则的制度原文 */
  ruleText: string;
  /** 声明原文，单独存 appealDeclare */
  declare: string;
  /** 申诉原因：规则原文 + 声明语，写回旧字段 appealRemark */
  remark: string;
  appealType: string;
  manualConfirms: AppealManualConfirm[];
  snapshot: AppealSnapshot;
}
