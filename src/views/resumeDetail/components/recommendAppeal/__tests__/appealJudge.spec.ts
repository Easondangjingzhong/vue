/**
 * 重复推荐申诉判定引擎自检用例
 *
 * 对齐原型 index.html 中 runRuleTests() 的 10 条规则用例，另补降级 / 拦截 / 企顾姓名比对用例。
 * 不依赖任何测试框架：由 runAppealJudgeTests() 返回结果，可被任意 runner 调用。
 *
 * 固定基准时间：2026-03-20 10:00（周五），便于断言工作日与自然日边界。
 */
import { buildAppealPayload, evaluateAppeal, maskSecretText } from '../appealJudge';
import type {
  AppealContext,
  AppealManualState,
  AppealPosition,
  AppealRecommendation,
  AppealRuleId,
} from '../types';

export interface AppealCaseResult {
  name: string;
  pass: boolean;
  detail: string;
}

const NOW = '2026-03-20 10:00:00';

const TARGET: AppealPosition = {
  positionId: 'P-TARGET',
  positionName: '店铺销售',
  brandId: 'B-2',
  brandName: '品牌二',
  cityId: 'CT-HZ',
  cityName: '杭州',
  companyId: 'CO-1',
  companyName: 'A公司',
  hrId: null,
  hrName: null,
  line: null,
};

const SOURCE: AppealRecommendation = {
  recommendId: 'R-SOURCE',
  positionId: 'P-SOURCE',
  positionName: '店铺经理',
  brandId: 'B-1',
  brandName: '品牌一',
  cityId: 'CT-SH',
  cityName: '上海',
  companyId: 'CO-1',
  companyName: 'A公司',
  advisorId: 'ADV-Y',
  advisorName: 'Y顾问',
  eqId: 'EQ-1',
  eqName: '企顾1',
  hrId: null,
  hrName: null,
  status: 'terminated',
  terminatedAt: '2026-03-01 12:00:00',
  flowNode: '面试',
  endReason: '面试未通过',
  submittedAt: '2026-02-20 10:00:00',
  line: null,
};

interface ContextOverrides {
  target?: Partial<AppealPosition>;
  source?: Partial<AppealRecommendation>;
  chain?: AppealRecommendation[];
  serverNow?: string;
  targetEqId?: string;
  targetEqName?: string;
  activeDuplicate?: boolean;
  missingFields?: string[];
}

function makeContext(overrides: ContextOverrides = {}): AppealContext {
  const target: AppealPosition = { ...TARGET, ...(overrides.target || {}) };
  const source: AppealRecommendation = { ...SOURCE, ...(overrides.source || {}) };
  return {
    serverNow: overrides.serverNow || NOW,
    calendar: { cutoff: '18:00', holidays: [] },
    activeDuplicate: Boolean(overrides.activeDuplicate),
    targetEqId: overrides.targetEqId || 'EQ-2',
    targetEqName: overrides.targetEqName || '企顾2',
    candidate: { id: 'C-1', name: '张三', phone: '189****0000' },
    applicant: { id: 'ADV-X', name: 'X顾问' },
    target,
    source,
    chain: overrides.chain || [source],
    missingFields: overrides.missingFields,
  };
}

const NONE: AppealManualState = { hr: null, line: null };
const HR_DIFF: AppealManualState = { hr: 'different', line: null };
const LINE_SPLIT: AppealManualState = { hr: 'different', line: 'split' };

function pick(context: AppealContext, ruleId: AppealRuleId, manual: AppealManualState = NONE) {
  const evaluation = evaluateAppeal(context, manual);
  const rule = evaluation.rules.find((item) => item.id === ruleId);
  return { evaluation, rule };
}

interface AppealCase {
  name: string;
  run: () => string | null;
}

const cases: AppealCase[] = [
  {
    name: '默认场景：跨城市 + 终止超 10 天 → 规则 2、3 可申诉，规则 4 待勾选',
    run: () => {
      const { evaluation } = pick(makeContext(), 'R2');
      if (evaluation.status !== 'eligible')
        return `整体状态应为 eligible，实际 ${evaluation.status}`;
      if (!evaluation.eligible.includes('R2')) return '规则 2 应可申诉';
      if (!evaluation.eligible.includes('R3')) return '规则 3 应可申诉';
      if (!evaluation.blocked.includes('R1')) return '规则 1 应不可申诉';
      if (evaluation.r4Satisfied !== 'wait')
        return `规则 4 应待勾选，实际 ${evaluation.r4Satisfied}`;
      return null;
    },
  },
  {
    name: '公司主体 ID 不同但公司名称相同 → 仍算同一家公司',
    run: () => {
      const context = makeContext({ source: { companyId: 'CO-99' } });
      const { rule } = pick(context, 'R2');
      if (!rule) return '缺少规则 2 结果';
      if (rule.status !== 'eligible') return `公司名称相同时规则 2 应可申诉，实际 ${rule.status}`;
      return null;
    },
  },
  {
    name: '公司名称不同 → 跨公司不可申诉（即使主体 ID 相同）',
    run: () => {
      const context = makeContext({ source: { companyName: 'B公司' } });
      const { rule } = pick(context, 'R2');
      if (!rule) return '缺少规则 2 结果';
      if (rule.status !== 'blocked') return `规则 2 应为 blocked，实际 ${rule.status}`;
      const company = rule.conditions.find((item) => item.key === 'target-same-company');
      if (!company || company.met) return '同公司条件应不成立';
      if (company.detail !== '不能跨公司')
        return `条件明细应提示不能跨公司，实际 ${company.detail}`;
      return null;
    },
  },
  {
    name: '原推荐城市与本次城市相同 → 规则 2 不可申诉',
    run: () => {
      const context = makeContext({ source: { cityId: TARGET.cityId, cityName: TARGET.cityName } });
      const { rule } = pick(context, 'R2');
      if (!rule) return '缺少规则 2 结果';
      if (rule.status !== 'blocked') return `规则 2 应为 blocked，实际 ${rule.status}`;
      if (rule.available) return '规则 2 不应可选';
      return null;
    },
  },
  {
    name: '城市 ID 全部为空 → 用城市名称判定，跨城市仍可申诉',
    run: () => {
      const context = makeContext({
        target: { cityId: null, cityName: '杭州' },
        source: { cityId: null, cityName: '上海' },
      });
      const { evaluation, rule } = pick(context, 'R2');
      if (evaluation.status === 'incomplete') return '城市 ID 为空不应被当作字段缺失';
      if (!rule || rule.status !== 'eligible')
        return `规则 2 应按城市名判为 eligible，实际 ${rule?.status}`;
      return null;
    },
  },
  {
    name: '城市 ID 全部为空且城市名相同 → 规则 2 不可申诉',
    run: () => {
      const context = makeContext({
        target: { cityId: null, cityName: '杭州' },
        source: { cityId: null, cityName: ' 杭州 ' },
      });
      const { rule } = pick(context, 'R2');
      if (!rule) return '缺少规则 2 结果';
      if (rule.status !== 'blocked') return `规则 2 应为 blocked，实际 ${rule.status}`;
      return null;
    },
  },
  {
    name: '终止 5 个自然日 → 规则 3 等待开放，并给出解锁时间',
    run: () => {
      const context = makeContext({ source: { terminatedAt: '2026-03-15 12:00:00' } });
      const { evaluation, rule } = pick(context, 'R3');
      if (!rule) return '缺少规则 3 结果';
      if (evaluation.r3Days !== 5) return `自然日差应为 5，实际 ${evaluation.r3Days}`;
      if (rule.status !== 'pending') return `规则 3 应为 pending，实际 ${rule.status}`;
      if (rule.unlockAt !== '2026-03-26 00:00')
        return `解锁时间应为 2026-03-26 00:00，实际 ${rule.unlockAt}`;
      return null;
    },
  },
  {
    name: '终止恰好 10 个自然日 → 规则 3 仍未解锁（边界）',
    run: () => {
      const context = makeContext({ source: { terminatedAt: '2026-03-10 09:00:00' } });
      const { evaluation, rule } = pick(context, 'R3');
      if (!rule) return '缺少规则 3 结果';
      if (evaluation.r3Days !== 10) return `自然日差应为 10，实际 ${evaluation.r3Days}`;
      if (rule.status !== 'pending') return `规则 3 应为 pending，实际 ${rule.status}`;
      return null;
    },
  },
  {
    name: '终止第 11 个自然日 → 规则 3 可申诉（边界）',
    run: () => {
      const context = makeContext({ source: { terminatedAt: '2026-03-09 09:00:00' } });
      const { evaluation, rule } = pick(context, 'R3');
      if (!rule) return '缺少规则 3 结果';
      if (evaluation.r3Days !== 11) return `自然日差应为 11，实际 ${evaluation.r3Days}`;
      if (rule.status !== 'eligible') return `规则 3 应为 eligible，实际 ${rule.status}`;
      return null;
    },
  },
  {
    name: '同职位最新一单终止未超 1 个工作日 → 规则 1 等待开放',
    run: () => {
      const context = makeContext({
        target: { positionId: SOURCE.positionId, positionName: SOURCE.positionName },
        source: { terminatedAt: '2026-03-19 10:00:00' },
      });
      const { rule } = pick(context, 'R1');
      if (!rule) return '缺少规则 1 结果';
      if (rule.status !== 'pending') return `规则 1 应为 pending，实际 ${rule.status}`;
      if (rule.unlockAt !== '2026-03-20 10:00')
        return `优先期截止应为 2026-03-20 10:00（沿用终止时分），实际 ${rule.unlockAt}`;
      return null;
    },
  },
  {
    name: '同职位最新一单终止超 1 个工作日 → 规则 1 可申诉',
    run: () => {
      const context = makeContext({
        serverNow: '2026-03-23 09:00:00',
        target: { positionId: SOURCE.positionId, positionName: SOURCE.positionName },
        source: { terminatedAt: '2026-03-19 10:00:00' },
      });
      const { rule } = pick(context, 'R1');
      if (!rule) return '缺少规则 1 结果';
      if (rule.status !== 'eligible') return `规则 1 应为 eligible，实际 ${rule.status}`;
      return null;
    },
  },
  {
    name: '规则 4 勾选「HR 不同」→ 满足第 1 点，可申诉且留痕',
    run: () => {
      const context = makeContext();
      const { evaluation, rule } = pick(context, 'R4', HR_DIFF);
      if (!rule) return '缺少规则 4 结果';
      if (evaluation.r4Satisfied !== 'brand')
        return `规则 4 应为 brand，实际 ${evaluation.r4Satisfied}`;
      if (rule.status !== 'eligible') return `规则 4 应为 eligible，实际 ${rule.status}`;
      const payload = buildAppealPayload({
        context,
        evaluation,
        ruleId: 'R4',
        manual: HR_DIFF,
        applicantName: 'X顾问',
        appealType: '重复推荐',
      });
      if (!payload) return '规则 4 应能生成提交载荷';
      if (payload.manualConfirms.length !== 1)
        return `勾选留痕条数应为 1，实际 ${payload.manualConfirms.length}`;
      if (payload.manualConfirms[0].kind !== 'hr') return '留痕项应为 hr';
      if (payload.snapshot.ruleId !== 'R4')
        return `快照规则应为 R4，实际 ${payload.snapshot.ruleId}`;
      if (!payload.declare.includes('第1条'))
        return `声明文案应满足第 1 点，实际 ${payload.declare}`;
      if (!payload.ruleText.includes('多个品牌'))
        return `申诉原因应为规则原文，实际 ${payload.ruleText}`;
      if (payload.remark !== `${payload.ruleText}${payload.declare}`)
        return '申诉原因应为规则原文 + 声明语';
      if (!payload.remark.endsWith('第1条内容，我选择此条申诉。'))
        return `规则 4 第 1 点的声明语应拼在申诉原因末尾，实际 ${payload.remark.slice(-30)}`;
      return null;
    },
  },
  {
    name: '规则 4 勾选「同品牌区分奥莱/精品线」→ 满足第 2 点，可申诉',
    run: () => {
      const context = makeContext({
        source: { brandId: TARGET.brandId, brandName: TARGET.brandName },
      });
      const { evaluation, rule } = pick(context, 'R4', LINE_SPLIT);
      if (!rule) return '缺少规则 4 结果';
      if (evaluation.r4Satisfied !== 'line')
        return `规则 4 应为 line，实际 ${evaluation.r4Satisfied}`;
      if (rule.status !== 'eligible') return `规则 4 应为 eligible，实际 ${rule.status}`;
      const payload = buildAppealPayload({
        context,
        evaluation,
        ruleId: 'R4',
        manual: LINE_SPLIT,
        applicantName: 'X顾问',
        appealType: '重复申诉',
      });
      if (!payload) return '规则 4 应能生成提交载荷';
      if (!payload.declare.includes('第2条'))
        return `声明文案应满足第 2 点，实际 ${payload.declare}`;
      if (!payload.remark.endsWith('第2条内容，我选择此条申诉。'))
        return `规则 4 第 2 点的声明语应拼在申诉原因末尾，实际 ${payload.remark.slice(-30)}`;
      if (payload.appealType !== '重复申诉') return `申诉类型应透传，实际 ${payload.appealType}`;
      return null;
    },
  },
  {
    name: '规则 4 勾选否决项（HR 相同）→ 状态应为不可申诉，与尾部不匹配一致',
    run: () => {
      const context = makeContext();
      const { evaluation, rule } = pick(context, 'R4', { hr: 'same', line: null });
      if (!rule) return '缺少规则 4 结果';
      if (evaluation.r4Satisfied !== 'off')
        return `勾选否决项后应为 off，实际 ${evaluation.r4Satisfied}`;
      if (rule.status !== 'blocked')
        return `已确认不满足时不应再显示待确认，实际 ${rule.status}`;
      if (rule.tail?.verdict !== '不匹配') return `尾部应为不匹配，实际 ${rule.tail?.verdict}`;
      if (rule.available) return '勾选否决项后不应可选';
      return null;
    },
  },
  {
    name: '原流程未终止 → 规则 1 第 3 点与规则 3 第 2 点不应错报优先期/自然日结论',
    run: () => {
      const context = makeContext({ source: { status: 'active', terminatedAt: null } });
      const r1 = pick(context, 'R1').rule;
      const r3 = pick(context, 'R3').rule;
      if (!r1 || !r3) return '缺少规则 1/3 结果';
      const r1Reason = r1.items[2].reason;
      if (!r1Reason.includes('尚未起算') || r1Reason.includes('优先期内'))
        return `规则 1 第 3 点应报优先期未起算，实际 ${r1Reason}`;
      const r3Reason = r3.items[1].reason;
      if (!r3Reason.includes('尚未起算') || r3Reason.includes('未超过 10'))
        return `规则 3 第 2 点应报自然日未起算，实际 ${r3Reason}`;
      return null;
    },
  },
  {
    name: '原流程终止时间缺失 → 判定数据未同步，禁止申诉',
    run: () => {
      const context = makeContext({ source: { terminatedAt: null } });
      const { evaluation } = pick(context, 'R3');
      if (evaluation.status !== 'incomplete')
        return `整体状态应为 incomplete，实际 ${evaluation.status}`;
      if (!evaluation.missingFields.includes('source.terminatedAt'))
        return '应把终止时间列为缺失字段';
      if (evaluation.rules.some((item) => item.available)) return '降级态下不应有可申诉规则';
      return null;
    },
  },
  {
    name: '职位企顾名单缺失 → 不影响判定（规则 1 按企顾姓名比对）',
    run: () => {
      const context = makeContext({
        target: { positionId: SOURCE.positionId, positionName: SOURCE.positionName },
      });
      const { evaluation, rule } = pick(context, 'R1');
      if (evaluation.status === 'incomplete')
        return `企顾名单不应作为缺失字段，实际缺失 ${evaluation.missingFields.join('、')}`;
      if (!rule || rule.status !== 'eligible')
        return `规则 1 应按企顾姓名判为 eligible，实际 ${rule?.status}`;
      return null;
    },
  },
  {
    name: '本次接收企顾与原推荐同一人 → 规则 1 不可申诉',
    run: () => {
      const context = makeContext({
        target: { positionId: SOURCE.positionId, positionName: SOURCE.positionName },
        targetEqName: ' 企顾1 ',
      });
      const { rule } = pick(context, 'R1');
      if (!rule) return '缺少规则 1 结果';
      if (rule.status !== 'blocked') return `规则 1 应为 blocked，实际 ${rule.status}`;
      if (rule.available) return '企顾相同时不应允许申诉';
      return null;
    },
  },
  {
    name: '申诉职位与原推荐不同 → 规则 1 第 1 点与尾部均不匹配，职位原因挂点位',
    run: () => {
      const context = makeContext();
      const { rule } = pick(context, 'R1');
      if (!rule) return '缺少规则 1 结果';
      if (rule.status !== 'blocked') return `职位不同时规则 1 应为 blocked，实际 ${rule.status}`;
      const first = rule.items[0];
      if (first.verdict !== '不匹配')
        return `职位前提不成立时第 1 点应不匹配，实际 ${first.verdict}（${first.reason}）`;
      if (!first.reason.includes('目标职位与原职位不同'))
        return `第 1 点原因应指向职位不同，实际 ${first.reason}`;
      if (!rule.tail || rule.tail.verdict !== '不匹配')
        return `第 1 点不匹配时尾部应不匹配，实际 ${rule.tail?.verdict}`;
      if (!rule.blockReasons.some((item) => item.includes('目标职位与原职位不同')))
        return `规则级应展示职位不同原因，实际 ${rule.blockReasons.join('；')}`;
      return null;
    },
  },
  {
    name: '跨公司但职位 ID 相同 → 规则 1 拦截原因应为不能跨公司，而非职位不同',
    run: () => {
      const context = makeContext({
        target: { positionId: SOURCE.positionId, positionName: SOURCE.positionName },
        source: { companyName: 'B公司' },
      });
      const { rule } = pick(context, 'R1');
      if (!rule) return '缺少规则 1 结果';
      if (rule.status !== 'blocked') return `跨公司时规则 1 应为 blocked，实际 ${rule.status}`;
      if (!rule.blockReasons.some((item) => item.includes('不能跨公司')))
        return `拦截原因应含不能跨公司，实际 ${rule.blockReasons.join('；')}`;
      if (rule.blockReasons.some((item) => item.includes('职位不同')))
        return `职位相同时不应报职位不同，实际 ${rule.blockReasons.join('；')}`;
      return null;
    },
  },
  {
    name: '职位 ID 全部为空且名称相同 → 按名称判同职位，规则 1 可申诉',
    run: () => {
      const context = makeContext({
        target: { positionId: '', positionName: '店铺经理' },
        source: { positionId: '', positionName: ' 店铺经理 ' },
      });
      const { evaluation, rule } = pick(context, 'R1');
      if (evaluation.status === 'incomplete')
        return `职位 ID 为空不应被当作字段缺失，实际缺失 ${evaluation.missingFields.join('、')}`;
      if (!rule || rule.status !== 'eligible')
        return `规则 1 应按职位名判为 eligible，实际 ${rule?.status}`;
      return null;
    },
  },
  {
    name: '职位 ID 不同但名称相同 → 判同职位，规则 1 可申诉而非规则级拦截',
    run: () => {
      const context = makeContext({
        target: { positionId: 'P-OTHER', positionName: SOURCE.positionName },
      });
      const { rule } = pick(context, 'R1');
      if (!rule) return '缺少规则 1 结果';
      if (rule.status !== 'eligible')
        return `名称相同应判同职位，规则 1 应 eligible，实际 ${rule.status}（${rule.blockReasons.join('；')}）`;
      if (rule.blockReasons.length) return `可申诉时不应有拦截原因，实际 ${rule.blockReasons.join('；')}`;
      return null;
    },
  },
  {
    name: '冲突原推荐职位不同但 chain 最新一单与申诉职位同名 → 规则 1 职位前提看最新一单，可申诉',
    run: () => {
      const newer: AppealRecommendation = {
        ...SOURCE,
        recommendId: 'R-NEWER',
        positionId: TARGET.positionId,
        positionName: TARGET.positionName,
        submittedAt: '2026-02-25 10:00:00',
        terminatedAt: '2026-03-01 12:00:00',
      };
      const context = makeContext({ chain: [SOURCE, newer] });
      const { rule } = pick(context, 'R1');
      if (!rule) return '缺少规则 1 结果';
      if (rule.status !== 'eligible')
        return `职位前提应看最新一单，规则 1 应 eligible，实际 ${rule.status}（${rule.blockReasons.join('；')}）`;
      if (rule.blockReasons.length) return `可申诉时不应有拦截原因，实际 ${rule.blockReasons.join('；')}`;
      return null;
    },
  },
  {
    name: 'chain 有更新一单 → 企顾比对与计时都看最新一单，而非原推荐',
    run: () => {
      const newer: AppealRecommendation = {
        ...SOURCE,
        recommendId: 'R-NEWER',
        eqId: 'EQ-2',
        eqName: '企顾2',
        submittedAt: '2026-03-18 10:00:00',
        terminatedAt: '2026-03-19 10:00:00',
      };
      const context = makeContext({
        target: { positionId: SOURCE.positionId, positionName: SOURCE.positionName },
        targetEqName: '企顾1',
        chain: [SOURCE, newer],
      });
      const { rule } = pick(context, 'R1');
      if (!rule) return '缺少规则 1 结果';
      const first = rule.items[0];
      if (first.verdict !== '匹配')
        return `接收企顾与最新一单不同人，第 1 点应匹配，实际 ${first.verdict}（${first.reason}）`;
      if (rule.status !== 'pending')
        return `最新一单终止未超 1 个工作日，规则 1 应为 pending，实际 ${rule.status}`;
      if (rule.unlockAt !== '2026-03-20 10:00')
        return `优先期应按最新一单截止 2026-03-20 10:00（沿用终止时分），实际 ${rule.unlockAt}`;
      return null;
    },
  },
  {
    name: '周五终止 → 优先期跨周末到周一同一时分（钟点不取 cutoff）',
    run: () => {
      const base = {
        target: { positionId: SOURCE.positionId, positionName: SOURCE.positionName },
        source: { terminatedAt: '2026-03-20 15:02:00' },
      };
      const before = pick(makeContext({ ...base, serverNow: '2026-03-23 15:01:00' }), 'R1');
      if (!before.rule) return '缺少规则 1 结果';
      if (before.rule.status !== 'pending')
        return `周一 15:01 未到截止，规则 1 应为 pending，实际 ${before.rule.status}`;
      if (before.rule.unlockAt !== '2026-03-23 15:02')
        return `截止应为周一 2026-03-23 15:02，实际 ${before.rule.unlockAt}`;
      const after = pick(makeContext({ ...base, serverNow: '2026-03-23 15:03:00' }), 'R1');
      if (!after.rule) return '缺少规则 1 结果';
      if (after.rule.status !== 'eligible')
        return `周一 15:03 已过截止，规则 1 应为 eligible，实际 ${after.rule.status}`;
      return null;
    },
  },
  {
    name: '目标企顾已有进行中推荐 → 全部规则拦截',
    run: () => {
      const context = makeContext({ activeDuplicate: true });
      const { evaluation } = pick(context, 'R2');
      if (evaluation.status !== 'blocked') return `整体状态应为 blocked，实际 ${evaluation.status}`;
      if (evaluation.eligible.length !== 0) return '不应有可申诉规则';
      return null;
    },
  },
  {
    name: '保密职位：展示文本遮罩品牌与公司，判定 facts 仍保留真实值',
    run: () => {
      const context = makeContext({
        target: { secret: '是', secretBrand: '品牌保密', secretCompany: '品牌保密' },
        source: { brandId: TARGET.brandId, brandName: TARGET.brandName },
      });
      const text = `与原推荐品牌相同（同为 ${TARGET.brandName}），公司 ${TARGET.companyName}`;
      const masked = maskSecretText(context, text);
      if (masked.includes(TARGET.brandName) || masked.includes(TARGET.companyName))
        return `保密品牌/公司未被遮罩：${masked}`;
      if (!masked.includes('品牌保密')) return `缺少保密文案：${masked}`;
      const { rule } = pick(context, 'R4');
      if (!rule) return '缺少规则 4 结果';
      if (rule.items[0].facts[0].value !== TARGET.brandName)
        return `判定 facts 应保留真实品牌名，实际 ${rule.items[0].facts[0].value}`;
      return null;
    },
  },
  {
    name: '保密职位：异品牌原推荐品牌不受遮罩影响',
    run: () => {
      const context = makeContext({ target: { secret: '是', secretBrand: '品牌保密' } });
      const masked = maskSecretText(context, `品牌 ${SOURCE.brandName} → ${TARGET.brandName}`);
      if (!masked.includes(SOURCE.brandName)) return '异品牌原推荐品牌不应被遮罩';
      if (masked.includes(TARGET.brandName)) return `保密目标品牌未被遮罩：${masked}`;
      return null;
    },
  },
  {
    name: '非保密职位：展示文本原样返回',
    run: () => {
      const context = makeContext();
      const text = `品牌 ${TARGET.brandName} · ${TARGET.companyName}`;
      if (maskSecretText(context, text) !== text) return '非保密职位展示不应变化';
      return null;
    },
  },
  {
    name: '保密职位：公司名包含品牌名时先替换公司名避免拆碎',
    run: () => {
      const context = makeContext({
        target: {
          secret: '是',
          secretBrand: '品牌保密',
          secretCompany: '公司保密',
          companyName: '品牌二集团有限公司',
        },
      });
      const masked = maskSecretText(context, '品牌二集团有限公司 · 品牌二');
      if (masked !== '公司保密 · 品牌保密') return `应先替换公司名，实际 ${masked}`;
      return null;
    },
  },
];

/** 执行全部自检用例 */
export function runAppealJudgeTests(): AppealCaseResult[] {
  return cases.map((item) => {
    let detail = '';
    try {
      detail = item.run() || '';
    } catch (error) {
      detail = error instanceof Error ? error.message : String(error);
    }
    return { name: item.name, pass: !detail, detail };
  });
}
