/**
 * 本地判定上下文（仅开发环境兜底用）
 *
 * 后端 query_recommend_appeal_context 未上线时，前端用它保证界面可联调。
 * 上线后该文件不再参与真实流程，appContext.mock 为 true 时界面会标注「演示数据」。
 *
 * 构造的场景：目标职位与原推荐同公司、不同城市、不同职位，原流程已终止 12 天。
 * 因此规则 2、规则 3 可申诉，规则 4 待顾问勾选，规则 1 不匹配。
 */
import type { AppealContext, AppealPosition, AppealRecommendation } from './types';

const pad = (value: number) => String(value).padStart(2, '0');

function format(value: Date, withTime = true): string {
  const day = `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  if (!withTime) return day;
  return `${day} ${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}`;
}

function daysAgo(days: number, hour = 17, minute = 15): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

export interface MockBase {
  positionId?: string;
  positionName?: string;
  brandId?: string;
  brandName?: string;
  cityId?: string;
  cityName?: string;
  companyId?: string;
  companyName?: string;
  counselor?: string;
  counselorId?: string;
  applicantId?: string;
  applicantName?: string;
  candidateId?: string;
  candidateName?: string;
  candidatePhone?: string;
}

export function buildMockAppealContext(base: MockBase = {}): AppealContext {
  const targetCity = base.cityName || '西安';
  const sourceCity = targetCity === '杭州' ? '上海' : '杭州';
  const companyName = base.companyName || '示例集团';
  const targetEqId = base.counselorId || 'EQ-MOCK-1';

  const target: AppealPosition = {
    positionId: base.positionId || 'P-MOCK-TARGET',
    positionName: base.positionName || '店铺经理',
    brandId: base.brandId || 'B-MOCK-1',
    brandName: base.brandName || 'LEIS',
    cityId: base.cityId || `CT-${targetCity}`,
    cityName: targetCity,
    companyId: base.companyId || `CO-${companyName}`,
    companyName,
    hrId: null,
    hrName: null,
    workPlace: `${targetCity}SKP`,
    eqIds: [targetEqId, 'EQ-MOCK-2'],
    line: null,
  };

  const source: AppealRecommendation = {
    recommendId: 'R-MOCK-SOURCE',
    positionId: 'P-MOCK-SOURCE',
    positionName: '店铺销售',
    brandId: target.brandId,
    brandName: target.brandName,
    cityId: `CT-${sourceCity}`,
    cityName: sourceCity,
    companyId: target.companyId,
    companyName: target.companyName,
    advisorId: 'ADV-MOCK-ORIGIN',
    advisorName: '原推荐顾问',
    eqId: targetEqId,
    eqName: base.counselor || 'Harry Yin',
    hrId: null,
    hrName: null,
    workPlace: `${sourceCity}大厦`,
    status: 'terminated',
    terminatedAt: format(daysAgo(12)),
    flowNode: '面试未过',
    endReason: '面试未通过',
    submittedAt: format(daysAgo(25, 10, 30)),
    line: null,
  };

  return {
    serverNow: format(new Date()),
    calendar: { cutoff: '18:00', holidays: [] },
    activeDuplicate: false,
    targetEqId,
    targetEqName: base.counselor || 'Harry Yin',
    candidate: {
      id: base.candidateId || 'C-MOCK-1',
      name: base.candidateName || '示例候选人',
      phone: base.candidatePhone || '189****0000',
    },
    applicant: {
      id: base.applicantId || 'ADV-MOCK-APPLICANT',
      name: base.applicantName || '当前顾问',
    },
    target,
    source,
    chain: [source],
    mock: true,
  };
}
