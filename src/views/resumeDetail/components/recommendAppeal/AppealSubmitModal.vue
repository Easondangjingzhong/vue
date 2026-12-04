<template>
  <div v-if="open" class="dialog-layer">
    <div class="dialog" role="dialog" aria-modal="true" aria-label="确认开放申诉">
      <div class="dialog-head">
        <div>
          <h2>确认开放申诉</h2>
          <p>确认后系统只开放这一条理由，推荐仍由顾问自己提交。</p>
        </div>
        <button class="icon-button" type="button" aria-label="关闭" @click="handleCancel">
          <AppealIcon name="x" />
        </button>
      </div>

      <div v-if="payload && context && rule" class="dialog-body">
        <div class="appeal-hero">
          <div class="eyebrow">这次申诉用的理由</div>
          <strong>{{ rule.plainName }}（规则 {{ rule.number }}）</strong>
          <p>{{ rule.title }}｜{{ maskText(rule.scope) }}</p>
        </div>

        <div class="appeal-facts">
          <div v-for="fact in facts" :key="fact.label" class="appeal-fact">
            <span>{{ fact.label }}</span>
            <strong>{{ fact.value }}</strong>
          </div>
        </div>

        <div class="evidence-box">
          <h3>系统核对到的事实</h3>
          <ul>
            <li v-for="(item, index) in matchedItems" :key="index">{{ item }}</li>
          </ul>
        </div>

        <p class="appeal-declare">
          <AppealIcon name="check" small />
          <span>{{ payload.declare }}</span>
        </p>

        <div class="appeal-duty">
          <div v-if="payload.manualConfirms.length" class="appeal-manual">
            <h4><AppealIcon name="shield" small />系统无法核实 · 由顾问手动勾选</h4>
            <ul>
              <li v-for="item in payload.manualConfirms" :key="item.kind">
                {{ item.label }}（勾选人 {{ item.by }} · {{ item.at }}）
              </li>
            </ul>
            <p class="appeal-liability">
              勾选人、勾选内容与勾选时间已写入本条申诉记录，供管理员复核追溯；如勾选与事实不符并因此产生冲突，由本次勾选顾问承担全部责任。
            </p>
          </div>

          <label class="appeal-liable-check" :class="{ 'is-checked': liable }">
            <input v-model="liable" type="checkbox" />
            <span>{{ liableText }}</span>
          </label>
        </div>
      </div>

      <div class="dialog-footer">
        <span class="dialog-note">提交后系统只开放该条理由，推荐仍由你自行提交。</span>
        <button class="secondary-button" type="button" @click="handleCancel">返回检查</button>
        <button class="primary-button" type="button" :disabled="!liable" @click="handleConfirm">
          <AppealIcon name="check" small />确认开放
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import type { PropType } from 'vue';
  import AppealIcon from './AppealIcon.vue';
  import { APPEAL_LIABLE_TEXT } from './appealRuleText';
  import { maskSecretText } from './appealJudge';
  import type { AppealContext, AppealPayload, AppealRuleResult } from './types';

  const props = defineProps({
    open: {
      type: Boolean,
      default: false,
    },
    context: {
      type: Object as PropType<AppealContext | null>,
      default: null,
    },
    rule: {
      type: Object as PropType<AppealRuleResult | null>,
      default: null,
    },
    payload: {
      type: Object as PropType<AppealPayload | null>,
      default: null,
    },
  });

  const emit = defineEmits(['update:open', 'confirm']);

  const liable = ref(false);
  const liableText = APPEAL_LIABLE_TEXT;

  /* 保密职位：仅渲染时遮罩品牌/公司名，提交载荷仍用接口真实值 */
  const maskText = (text: string) => maskSecretText(props.context, text);

  /* 每次打开都要重新确认责任口径，不沿用上次勾选 */
  watch(
    () => props.open,
    (open) => {
      if (open) liable.value = false;
    },
  );

  const facts = computed(() => {
    const context = props.context;
    if (!context) return [];
    return [
      {
        label: '候选人',
        value: `${context.candidate.name} · ${context.candidate.id}`,
      },
      {
        label: '申请顾问',
        value: `${context.applicant.name} · ${context.applicant.id}`,
      },
      {
        label: '目标职位',
        value: maskText(`${context.target.positionName} · ${context.target.cityName}`),
      },
      {
        label: '接收企业顾问',
        value: `${context.targetEqName || context.targetEqId} · ${context.targetEqId}`,
      },
    ];
  });

  const matchedItems = computed(() => {
    if (!props.rule) return [];
    return props.rule.conditions
      .filter((item) => item.met)
      .map((item) => maskText(item.detail ? `${item.label}：${item.detail}` : item.label));
  });

  const handleCancel = () => {
    emit('update:open', false);
  };

  const handleConfirm = () => {
    if (!liable.value) return;
    emit('confirm');
  };
</script>
