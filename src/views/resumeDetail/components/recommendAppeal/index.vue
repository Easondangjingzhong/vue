<template>
  <Teleport to="body">
    <div v-if="visible" class="norem-appeal-layer">
      <div class="saas-modal" role="dialog" aria-modal="true" aria-label="重复推荐申诉系统">
        <header class="saas-modal-head">
          <div class="saas-modal-title">
            <strong>重复推荐申诉系统</strong>
          </div>
          <div class="saas-head-note">
            <span class="saas-live-dot"></span>
            <span>系统自动判定 · 复核不符即无效</span>
            <span v-if="isMock" class="saas-demo-tag">演示数据（判定接口未接入）</span>
            <button class="icon-button" type="button" aria-label="关闭" @click="handleCancel">
              <AppealIcon name="x" />
            </button>
          </div>
        </header>

        <div class="saas-modal-body">
          <div class="saas-left">
            <div v-if="error" class="global-notice">{{ error }}</div>
            <div v-if="loading && !evaluation" class="empty-state">正在加载判定数据…</div>

            <template v-else-if="evaluation && context">
              <section class="saas-case">
                <div class="saas-case-main">
                  <div class="saas-case-id">
                    <div class="saas-case-name">
                      {{ context.candidate.name }}
                      <span class="saas-case-en">{{ context.candidate.id }}</span>
                    </div>
                    <div class="saas-case-sub">
                      <template v-for="(text, index) in caseSub" :key="text">
                        <span v-if="index" class="saas-case-sep">·</span>
                        <span>{{ text }}</span>
                      </template>
                    </div>
                  </div>
                  <button
                    class="saas-case-toggle"
                    :class="{ 'is-open': caseOpen }"
                    type="button"
                    :aria-expanded="caseOpen"
                    @click="caseOpen = !caseOpen"
                  >
                    本次与原推荐对比
                    <span class="saas-case-diff" :class="{ 'is-same': !diffCols.length }">
                      {{ diffCols.length ? `差异 ${diffCols.length} 项` : '两单同行' }}
                    </span>
                    <AppealIcon name="chevron" small />
                  </button>
                </div>
                <div v-show="caseOpen" class="saas-case-detail">
                  <table class="saas-compare">
                    <thead>
                      <tr>
                        <th scope="col">推荐</th>
                        <th v-for="col in compareCols" :key="col" scope="col">{{ col }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="row in compareRows" :key="row.label">
                        <th scope="row">{{ row.label }}</th>
                        <td
                          v-for="(cell, index) in row.cells"
                          :key="index"
                          :class="{ num: index >= 6, 'is-diff': diffCols.includes(index) }"
                        >
                          {{ cell }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section class="saas-section saas-appeal-section">
                <div class="saas-appeal-heading">
                  <h3 class="saas-section-title">申诉理由</h3>
                  <span class="saas-auto-summary" :class="summaryClass">
                    <AppealIcon :name="summaryIcon" small />
                    <span>{{ summaryText }}</span>
                  </span>
                </div>
                <p class="saas-appeal-tip">
                  下面 4
                  条理由逐条列出制度原文与系统对本次申诉的判定结果；命中多条时，选一条作为本次申诉依据。
                </p>
                <div v-if="evaluation.globalNotice" class="global-notice">
                  {{ evaluation.globalNotice }}
                </div>
                <div class="saas-scope">
                  <div class="saas-scope-item is-auto">
                    <b>系统自动判定</b>
                    <p
                      >城市、品牌、职位、流程终止时间等 SaaS
                      可比字段，系统按制度直接给出结论，无需人工审核。</p
                    >
                  </div>
                  <div class="saas-scope-item is-manual">
                    <b>需你勾选确认</b>
                    <p
                      >是否同一个 HR、精品店还是奥莱店，SaaS
                      暂无该字段；需你核实后勾选，结果记在你名下。</p
                    >
                  </div>
                  <div class="saas-scope-item is-risk">
                    <b>事后复核</b>
                    <p
                      >系统数据可能存在误差，勾选也可能与事实不符；一经复核确认，本申诉无效，不视为申诉成立。</p
                    >
                  </div>
                </div>
                <div class="saas-reason-list">
                  <AppealRuleCard
                    v-for="rule in evaluation.rules"
                    :key="rule.id"
                    :rule="rule"
                    :selected="selectedRuleId === rule.id"
                    :manual="manual"
                    :r4-satisfied="evaluation.r4Satisfied"
                    :context="context"
                    @select="handleSelect"
                    @update:hr="handleManualHr"
                    @update:line="handleManualLine"
                  />
                </div>
              </section>
            </template>

            <div v-else-if="!loading" class="empty-state">暂无判定数据</div>
          </div>
        </div>

        <footer class="saas-modal-footer">
          <div class="saas-footer-status">{{ footerStatus }}</div>
          <div class="saas-footer-actions">
            <button class="saas-button secondary" type="button" @click="handleCancel">取消</button>
            <button
              class="saas-button primary"
              type="button"
              :disabled="!selectedRule || !evaluation || confirmed"
              @click="requestSubmit"
            >
              {{ footerActionText }}
            </button>
          </div>
        </footer>
      </div>

      <AppealSubmitModal
        v-model:open="confirmOpen"
        :context="context"
        :rule="selectedRule"
        :payload="payload"
        @confirm="handleConfirm"
      />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, reactive, ref, watch } from 'vue';
  import type { PropType } from 'vue';
  import { message } from 'ant-design-vue';
  import AppealIcon from './AppealIcon.vue';
  import AppealRuleCard from './AppealRuleCard.vue';
  import AppealSubmitModal from './AppealSubmitModal.vue';
  import {
    buildAppealPayload,
    evaluateAppeal,
    formatDateTime,
    maskSecretText,
  } from './appealJudge';
  import type {
    AppealContext,
    AppealHrChoice,
    AppealLineChoice,
    AppealManualState,
    AppealRuleId,
  } from './types';

  const props = defineProps({
    context: {
      type: Object as PropType<AppealContext | null>,
      default: null,
    },
    loading: {
      type: Boolean,
      default: false,
    },
    error: {
      type: String,
      default: '',
    },
    /** 2 = 重复推荐，20 = 重复申诉（重新推荐时被他人抢占） */
    repeatFlag: {
      type: Number,
      default: 0,
    },
    /** 弹框显隐，父级关闭后可再次打开 */
    open: {
      type: Boolean,
      default: true,
    },
  });

  const emit = defineEmits(['update:open', 'confirm', 'cancel']);

  const selectedRuleId = ref<AppealRuleId | ''>('');
  const manual = reactive<AppealManualState>({ hr: null, line: null });
  const confirmOpen = ref(false);
  const confirmed = ref(false);
  const caseOpen = ref(true);

  const innerOpen = ref(props.open);
  watch(
    () => props.open,
    (value) => {
      innerOpen.value = value;
    },
  );

  const visible = computed(() => innerOpen.value);

  const close = () => {
    innerOpen.value = false;
    confirmOpen.value = false;
    emit('update:open', false);
  };

  /**
   * 「取消」= 放弃本次申诉：不光关掉申诉页面，
   * 还要通知父级收起整个推荐抽屉（handleColsePosition），避免停在空的推荐页上
   */
  const handleCancel = () => {
    close();
    emit('cancel');
  };

  const isMock = computed(() => Boolean(props.context?.mock));

  const evaluation = computed(() => (props.context ? evaluateAppeal(props.context, manual) : null));

  const selectedRule = computed(() => {
    if (!selectedRuleId.value || !evaluation.value) return null;
    return (
      evaluation.value.rules.find((rule) => rule.id === selectedRuleId.value && rule.available) ||
      null
    );
  });

  const availableRules = computed(
    () => evaluation.value?.rules.filter((rule) => rule.available) || [],
  );

  const pendingRule = computed(
    () => evaluation.value?.rules.find((rule) => rule.status === 'pending') || null,
  );

  /* 等待开放（带解锁时间）的规则：摘要与底部必须点名具体规则号，
     避免把单条规则的等待时间误读成「四条都不能申诉」 */
  const timedPendingRules = computed(() =>
    (evaluation.value?.rules || []).filter((rule) => rule.status === 'pending' && rule.unlockAt),
  );

  const pendingUnlockSummary = computed(() => {
    const list = timedPendingRules.value;
    if (!list.length) return '';
    const numbers = list.map((rule) => rule.number).join('、');
    const earliest = list.map((rule) => rule.unlockAt || '').sort()[0];
    return list.length === 1
      ? `规则 ${numbers} 于 ${earliest} 自动开放`
      : `规则 ${numbers} 等待自动开放 · 最早 ${earliest}`;
  });

  const r4NeedsConfirm = computed(() =>
    Boolean(
      evaluation.value &&
        evaluation.value.r4Satisfied === 'wait' &&
        evaluation.value.rules.some((rule) => rule.id === 'R4' && rule.status === 'pending'),
    ),
  );

  const appealType = computed(() => (props.repeatFlag === 20 ? '重复申诉' : '重复推荐'));

  /* ------------------------------------------------ 本次 / 原推荐对比 */
  const compareCols = [
    '推荐顾问',
    '城市',
    '品牌',
    '职位',
    '商场',
    '企业顾问',
    '推荐日期',
    '流程状态',
  ];

  const nowCells = computed(() => {
    const context = props.context;
    if (!context) return [];
    return [
      context.applicant.name || '—',
      context.target.cityName || '—',
      context.target.brandName || '—',
      context.target.positionName || '—',
      context.target.workPlace || '—',
      context.targetEqName || context.targetEqId || '—',
      '—',
      '未提交',
    ];
  });

  const sourceCells = computed(() => {
    const source = props.context?.source;
    if (!source) return [];
    return [
      source.advisorName || '—',
      source.cityName || '—',
      source.brandName || '—',
      source.positionName || '—',
      source.workPlace || '—',
      source.eqName || source.eqId || '—',
      formatDateTime(source.submittedAt),
      source.status === 'active' ? '进行中' : '已终止',
    ];
  });

  /* 只比对前 6 个业务字段，推荐日期与流程状态本来就两行不同；
     差异按接口真实值算，保密遮罩只作用于下方展示行 */
  const diffCols = computed(() =>
    nowCells.value
      .slice(0, 6)
      .map((text, index) => (text === sourceCells.value[index] ? -1 : index))
      .filter((index) => index >= 0),
  );

  const compareRows = computed(() => [
    {
      label: '本次推荐（申诉方）',
      cells: nowCells.value.map((text) => maskSecretText(props.context, text)),
    },
    {
      label: '原推荐（冲突方）',
      cells: sourceCells.value.map((text) => maskSecretText(props.context, text)),
    },
  ]);

  const caseSub = computed(() => {
    const context = props.context;
    if (!context) return [];
    return [
      context.target.cityName,
      context.target.brandName,
      context.target.positionName,
      context.applicant.name ? `申请顾问 ${context.applicant.name}` : '',
    ]
      .filter(Boolean)
      .map((text) => maskSecretText(context, text));
  });

  /* ------------------------------------------------------ 结论与文案 */
  const summaryClass = computed(() => {
    if (!evaluation.value) return 'blocked';
    if (availableRules.value.length) return 'eligible';
    if (pendingRule.value || r4NeedsConfirm.value) return 'pending';
    return 'blocked';
  });

  const summaryIcon = computed(() => {
    if (summaryClass.value === 'eligible') return 'check';
    if (summaryClass.value === 'pending') return pendingRule.value ? 'clock' : 'shield';
    return 'shield';
  });

  const summaryText = computed(() => {
    const current = evaluation.value;
    if (!current) return '';
    if (current.status === 'incomplete') return '判定数据未同步 · 暂不能申诉';
    if (availableRules.value.length) {
      return `可以申诉 · ${availableRules.value.length} 条理由可用${
        r4NeedsConfirm.value ? ' · 规则 4 待确认' : ''
      }`;
    }
    if (pendingUnlockSummary.value) {
      return `${pendingUnlockSummary.value}${r4NeedsConfirm.value ? ' · 规则 4 待你确认' : ''}`;
    }
    if (r4NeedsConfirm.value) return '暂不可直接申诉 · 规则 4 待确认';
    return '四条制度理由本次均不匹配';
  });

  const footerStatus = computed(() => {
    if (confirmed.value) return '责任口径已确认，请点击底部「简历准确无误，发起申诉」完成提交';
    if (selectedRule.value) {
      return `已选：${selectedRule.value.plainName}（规则 ${selectedRule.value.number}）`;
    }
    if (evaluation.value?.status === 'incomplete') {
      return '判定数据未同步，暂时不能发起申诉';
    }
    if (pendingUnlockSummary.value) {
      return `${pendingUnlockSummary.value}${
        r4NeedsConfirm.value ? '；规则 4 需你先勾选确认结果' : ''
      }`;
    }
    if (r4NeedsConfirm.value) return '规则 4 需先在本条理由下勾选，再选择「用这条」';
    return '四条制度理由本次均不匹配';
  });

  const footerActionText = computed(() => {
    if (confirmed.value) return '已确认，待底部提交';
    if (selectedRule.value) return '确认并发起申诉';
    if (evaluation.value && !availableRules.value.length && !pendingRule.value) {
      return '无匹配的申诉理由，不可申诉';
    }
    return '确认并发起申诉';
  });

  const payload = computed(() => {
    if (!props.context || !evaluation.value || !selectedRule.value) return null;
    return buildAppealPayload({
      context: props.context,
      evaluation: evaluation.value,
      ruleId: selectedRule.value.id,
      manual,
      applicantName: props.context.applicant.name,
      appealType: appealType.value,
    });
  });

  const r4Available = () =>
    Boolean(evaluation.value?.rules.find((rule) => rule.id === 'R4')?.available);

  const handleSelect = (ruleId: AppealRuleId) => {
    selectedRuleId.value = ruleId;
  };

  const handleManualHr = (value: AppealHrChoice | null) => {
    manual.hr = value;
    if (selectedRuleId.value === 'R4' && !r4Available()) selectedRuleId.value = '';
  };

  const handleManualLine = (value: AppealLineChoice | null) => {
    manual.line = value;
    if (selectedRuleId.value === 'R4' && !r4Available()) selectedRuleId.value = '';
  };

  /**
   * 父抽屉的提交入口在调用接口前先问这里：
   * - blocked：条件没满足，直接拦下
   * - confirm：已打开确认弹窗，等用户在弹窗内确认责任口径
   * - ok：责任口径已确认，可以真正提交（由底部「简历准确无误，发起申诉」按钮触发）
   */
  const requestSubmit = (): 'ok' | 'confirm' | 'blocked' | 'empty' => {
    /* 确认弹窗已确认时，即使判定面板已关闭也允许提交 */
    if (confirmed.value) return 'ok';
    if (!innerOpen.value) {
      innerOpen.value = true;
      emit('update:open', true);
      message.warning(
        selectedRuleId.value
          ? '请先在申诉判定面板点「确认并发起申诉」并确认责任口径'
          : '请先在申诉判定面板选择一条可申诉理由',
      );
      return 'blocked';
    }
    if (!props.context || !evaluation.value) {
      message.warning('判定数据加载中，请稍候');
      return 'empty';
    }
    if (evaluation.value.status === 'incomplete') {
      message.warning('判定数据未同步，暂时不能发起申诉');
      return 'blocked';
    }
    if (!selectedRule.value) {
      message.warning('请选择一条可申诉理由');
      return 'blocked';
    }
    confirmOpen.value = true;
    return 'confirm';
  };

  const buildPayload = () => payload.value;

  /** 提交失败后解除「已确认」标记，下次点击重新走确认弹窗；不清空顾问已选理由 */
  const resetConfirm = () => {
    confirmed.value = false;
  };

  const reset = () => {
    selectedRuleId.value = '';
    manual.hr = null;
    manual.line = null;
    confirmOpen.value = false;
    confirmed.value = false;
  };

  /** 「确认开放」只记录责任口径，不提交；真正提交由底部「简历准确无误，发起申诉」按钮触发 */
  const handleConfirm = () => {
    confirmed.value = true;
    // 通知父级：申诉场景的简历预览在此刻按需加载
    emit('confirm');
    close();
    // 不再说「底部」：提交按钮可能先在预览加载中，随后才落到右侧预览区底部
    message.info('已确认责任口径，请点击「简历准确无误，发起申诉」完成提交');
  };

  /* 判定上下文切换（重新拉取 / 换人）时清空上一轮的勾选 */
  watch(
    () => props.context,
    () => {
      selectedRuleId.value = '';
      manual.hr = null;
      manual.line = null;
      confirmed.value = false;
      confirmOpen.value = false;
      caseOpen.value = true;
    },
  );

  function openDialog() {
    innerOpen.value = true;
    emit('update:open', true);
  }

  defineExpose({ requestSubmit, buildPayload, reset, resetConfirm, open: openDialog });
</script>

<style lang="less">
  @import './appealStyles.less';
</style>
