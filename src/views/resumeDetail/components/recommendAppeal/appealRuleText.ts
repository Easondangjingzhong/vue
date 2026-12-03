/**
 * 重复推荐申诉：制度原文与判定文案的【唯一来源】
 *
 * 原则（见《开发交接说明》）：
 * - 四条制度的 lead / items / tail / declare 逐字使用原稿，界面不再二次改写
 * - 同一状态词在规则卡、明细行、提交弹窗三处必须逐字一致，统一定义在本文件
 * - 条件 key 用英文常量，人话文案只在这里维护一次
 */
import type { AppealManualKind, AppealRuleId } from './types';

/** 判定条件 key：appealJudge 只产出 key，界面文案全部在这里查 */
export const COND = {
  TARGET_SAME_COMPANY: 'target-same-company',
  TARGET_SAME_POSITION: 'target-same-position',
  EQ_DIFF: 'eq-diff',
  LATEST_TERMINATED: 'latest-terminated',
  PRIORITY_PASSED: 'priority-passed',
  SOURCE_TERMINATED: 'source-terminated',
  OVER_TEN_DAYS: 'over-ten-days',
  POSITION_NAME_DIFF: 'position-name-diff',
  CITY_DIFF: 'city-diff',
  OTHER_ADVISOR: 'other-advisor',
  NO_ACTIVE_DUPLICATE: 'no-active-duplicate',
  R4_SCOPE: 'r4-scope',
} as const;

export type CondKey = (typeof COND)[keyof typeof COND];

export const RULE_META: Record<
  AppealRuleId,
  { id: AppealRuleId; number: number; title: string; plainName: string }
> = {
  R1: { id: 'R1', number: 1, title: '同职位企业顾问优先期已过', plainName: '同职位企顾优先期' },
  R2: { id: 'R2', number: 2, title: '跨城市推荐', plainName: '跨城市' },
  R3: { id: 'R3', number: 3, title: '流程终止超过 10 个自然日', plainName: '终止超 10 天' },
  R4: {
    id: 'R4',
    number: 4,
    title: '其他 HR 负责的品牌 / 业务线',
    plainName: '其他 HR 品牌/业务线',
  },
};

export const APPEAL_RULE_IDS: AppealRuleId[] = ['R1', 'R2', 'R3', 'R4'];

export interface RuleSourceItem {
  text: string;
}

export interface RuleSourceText {
  lead: string;
  items: RuleSourceItem[];
  tail: string | null;
  declare: string | { brand: string; line: string };
}

export const RULE_SOURCE_TEXT: Record<AppealRuleId, RuleSourceText> = {
  R1: {
    lead: '若A公司a职位有2位或以上的企业顾问共同对接（企顾1和企顾2），企顾1推荐流程终止后（企顾1推荐流程未终止前，a顾问无法推荐此候选人至企顾2），a顾问可以将此候选人推荐至企顾2，若a顾问超过1个工作日未将此候选人推荐至企顾2，则其他顾问可以推荐此候选人至企顾2；',
    items: [
      { text: 'A公司a职位有2位以上的企顾对接（企顾1和企顾2）；' },
      { text: '企顾1推荐流程终止；' },
      { text: '首次推荐顾问未在企顾1流程终止后1个工作日内重新推荐至企顾2；' },
    ],
    tail: '以上3点必须同时满足，方可选择此条理由申诉。',
    declare: '我的申诉同时满足以上3条内容，我选择此条申诉。',
  },
  R2: {
    lead: '若同一个HR负责单个品牌或多个品牌，或同一品牌多个HR负责，职位在不同的城市，a顾问推荐候选人至a城市a品牌a职位，则其他顾问可以推荐此候选人至其它城市任意品牌的任意职位；',
    items: [{ text: '申诉的职位在不同的城市；' }],
    tail: null,
    declare: '我的申诉满足以上第1条内容，我选择此条申诉。',
  },
  R3: {
    lead: '若a顾问推荐某候选人至A公司a职位，出现流程终止且流程终止时间大于10个自然日，则其他顾问可以推荐此候选人至A公司除a职位外的任何职位；',
    items: [
      { text: '若a顾问推荐某候选人至A公司a职位，流程终止；' },
      { text: '流程终止时间大于10个自然日；' },
      { text: '申诉职位不能是a职位（指职位名称相同职位）；' },
    ],
    tail: '以上3点必须同时满足，方可选择此条理由申诉。',
    declare: '我的申诉同时满足以上3条内容，我选择此条申诉。',
  },
  R4: {
    lead: '若A公司若存在多个品牌，并且由不同的HR负责，则其他顾问可推荐此候选人至A公司其他HR负责的品牌任何职位；（若同品牌分为奥莱线和精品线，由不同的HR负责，也适用此条规则）；',
    items: [
      { text: '若A公司若存在多个品牌，并且由不同的HR负责；' },
      { text: '若A公司同一个品牌分为奥莱线和精品线，并且由不同的HR负责；' },
    ],
    tail: '以上2点满足任意1点，可选择此条理由申诉。',
    declare: {
      brand: '我的申诉满足以上第1条内容，我选择此条申诉。',
      line: '我的申诉满足以上第2条内容，我选择此条申诉。',
    },
  },
};

/** 条件的人话描述（明细行标题） */
export const CONDITION_HUMAN: Record<string, string> = {
  [COND.TARGET_SAME_COMPANY]: '目标仍在原公司',
  [COND.TARGET_SAME_POSITION]: '目标为同一职位',
  [COND.EQ_DIFF]: '本次接收企顾与原推荐不同',
  [COND.LATEST_TERMINATED]: '最新推荐流程已经终止',
  [COND.PRIORITY_PASSED]: '已超过 1 个工作日优先窗口',
  [COND.SOURCE_TERMINATED]: '原推荐流程已经终止',
  [COND.OVER_TEN_DAYS]: '终止时间超过 10 个自然日',
  [COND.POSITION_NAME_DIFF]: '目标职位名称与原职位不同',
  [COND.CITY_DIFF]: '目标职位在不同城市',
  [COND.OTHER_ADVISOR]: '申请顾问是其他顾问',
  [COND.NO_ACTIVE_DUPLICATE]: '目标企顾无进行中重复推荐',
  [COND.R4_SCOPE]: '本次推荐与原推荐品牌或职位不同',
};

/** 条件成立时的说明 */
export const CONDITION_OK: Record<string, string> = {
  [COND.TARGET_SAME_COMPANY]: '目标仍在原公司',
  [COND.TARGET_SAME_POSITION]: '本次申诉就是同一个职位',
  [COND.EQ_DIFF]: '本次接收的企业顾问与原推荐的企顾不是同一人，存在企顾 2',
  [COND.LATEST_TERMINATED]: '企顾 1 的推荐流程已终止',
  [COND.PRIORITY_PASSED]: '首次顾问未在 1 个工作日内推荐至企顾 2，优先期已过',
  [COND.SOURCE_TERMINATED]: '原推荐流程已终止',
  [COND.OVER_TEN_DAYS]: '流程终止已超过 10 个自然日',
  [COND.POSITION_NAME_DIFF]: '本次申诉职位与原职位不同名',
  [COND.CITY_DIFF]: '本次申诉职位与原职位不在同一城市',
  [COND.OTHER_ADVISOR]: '本次由其他顾问发起',
  [COND.NO_ACTIVE_DUPLICATE]: '该职位下没有进行中的重复推荐',
  [COND.R4_SCOPE]: '本次推荐与原推荐品牌或职位不同',
};

/** 条件不成立时的原因，用于明细行红色说明 */
export const CONDITION_FAIL: Record<string, string> = {
  [COND.TARGET_SAME_COMPANY]: '不能跨公司申诉',
  [COND.TARGET_SAME_POSITION]: '目标职位与原职位不同',
  [COND.EQ_DIFF]: '本次接收的就是原推荐的那位企业顾问，不存在企顾 2',
  [COND.LATEST_TERMINATED]: '企顾 1 的推荐流程仍在进行中',
  [COND.PRIORITY_PASSED]: '首次推荐顾问仍在 1 个工作日优先期内',
  [COND.SOURCE_TERMINATED]: '原推荐流程仍在进行中',
  [COND.OVER_TEN_DAYS]: '流程终止未超过 10 个自然日',
  [COND.POSITION_NAME_DIFF]: '本次申诉职位与原职位名称相同',
  [COND.CITY_DIFF]: '本次申诉职位与原推荐职位在同一城市',
  [COND.OTHER_ADVISOR]: '本次申诉顾问就是原推荐顾问',
  [COND.NO_ACTIVE_DUPLICATE]: '该职位下已有进行中的重复推荐',
  [COND.R4_SCOPE]: '本次推荐与原推荐的品牌和职位都相同',
};

/** 规则 4 顾问勾选的选项文案（系统取不到 HR 归属与奥莱/精品线，只能人工确认） */
export const R4_MANUAL_OPTIONS: Record<
  AppealManualKind,
  { label: string; note: string; options: Array<{ value: string; label: string }> }
> = {
  hr: {
    label: '当前对接HR与原推荐',
    note: '因系统无法支持 HR 查重，此条需申诉顾问自行沟通确认，并对勾选结果负责',
    options: [
      { value: 'different', label: '当前对接HR与原推荐不同' },
      { value: 'same', label: '当前对接HR与原推荐相同' },
    ],
  },
  line: {
    label: '同一个品牌的店铺业务线',
    note: '因系统无法支持店铺查重，此条需申诉顾问自行沟通确认，并对勾选结果负责',
    options: [
      { value: 'split', label: '原推荐与本次推荐为同一个品牌，但区分奥莱线和精品线' },
      { value: 'same', label: '原推荐与本次推荐为同一个品牌，未区分奥莱线和精品线' },
    ],
  },
};

/** 勾选留痕用的标准文案 */
export const R4_MANUAL_LABELS: Record<AppealManualKind, Record<string, string>> = {
  hr: { different: '当前对接HR与原推荐不同', same: '当前对接HR与原推荐相同' },
  line: {
    split: '原推荐与本次推荐为同一个品牌，但区分奥莱线和精品线',
    same: '原推荐与本次推荐为同一个品牌，未区分奥莱线和精品线',
  },
};

/** 规则 4 勾选的责任提示：同一张卡片只写一次，避免两组勾选重复刷屏 */
export const R4_CHOICE_RISK =
  '勾选结果会写入申诉记录（勾选人 · 勾选内容 · 勾选时间），供管理员复核追溯；如勾选与事实不符并因此产生冲突，由本次勾选顾问承担全部责任。';

/** 提交前必须勾选的责任口径，对所有申诉一致 */
export const APPEAL_LIABLE_TEXT =
  '我确认本次申诉所依据的系统同步数据与本人勾选内容真实有效；若事后复核与事实不符，本申诉无效，我不因此获得既得利益。';

export const APPEAL_STATUS_LABEL: Record<string, string> = {
  eligible: '可以申诉',
  pending: '等待自动开放',
  blocked: '这次不符合',
  incomplete: '判定数据未同步',
};

export const APPEAL_RULE_STATUS_LABEL: Record<string, string> = {
  eligible: '可申诉',
  pending: '待确认',
  blocked: '不可申诉',
};

export function ruleDeclare(
  ruleId: AppealRuleId,
  satisfied: 'brand' | 'line' | 'wait' | 'off',
): string {
  const declare = RULE_SOURCE_TEXT[ruleId].declare;
  if (typeof declare === 'string') return declare;
  return satisfied === 'line' ? declare.line : declare.brand;
}
