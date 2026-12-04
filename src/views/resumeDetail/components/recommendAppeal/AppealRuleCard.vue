<template>
  <article
    class="saas-reason"
    :class="[`is-${cardStatus}`, { 'is-selected': selected }]"
    @click="handleCardClick"
  >
    <p class="saas-rule-lead">
      <span class="saas-rule-no">规则 {{ rule.number }}</span>
      <span class="saas-rule-lead-text">{{ lead }}</span>
      <span class="saas-rule-tag" :class="tag.cls">{{ tag.label }}</span>
    </p>

    <ol class="saas-checks">
      <li v-for="(item, index) in rule.items" :key="index" :class="stateOf(item.verdict)">
        <span class="saas-check-index">{{ index + 1 }}</span>
        <div class="saas-check-copy">
          <strong>{{ item.text }}</strong>
          <span v-if="item.caseTag || item.facts.length" class="saas-item-case">
            <b v-if="item.caseTag">{{ maskText(item.caseTag) }}：</b>
            <span class="saas-facts">
              <span v-for="(fact, factIndex) in item.facts" :key="factIndex" class="saas-fact">
                <i v-if="fact.key">{{ fact.key }}：</i><b>{{ maskText(fact.value) }}</b>
              </span>
            </span>
          </span>
          <span v-for="(kind, choiceIndex) in item.choices" :key="kind" class="saas-choice">
            <i><AppealIcon name="shield" small />{{ manualOptions[kind].note }}：</i>
            <label
              v-for="option in manualOptions[kind].options"
              :key="option.value"
              class="saas-choice-opt"
              :class="{ 'is-checked': manual[kind] === option.value }"
            >
              <input
                type="radio"
                :name="`appeal-r4-${rule.id}-${kind}`"
                :value="option.value"
                :checked="manual[kind] === option.value"
                :disabled="disabled"
                @change="handleManual(kind, option.value)"
              />
              <span>{{ option.label }}</span>
            </label>
            <span v-if="choiceIndex === 0" class="saas-choice-risk">
              <AppealIcon name="shield" small />{{ choiceRisk }}
            </span>
          </span>
          <em v-if="item.reason">{{ maskText(item.reason) }}。</em>
        </div>
        <span class="saas-check-actions">
          <span class="saas-check-result">{{ item.verdict }}</span>
          <template v-if="index === actionRowIndex">
            <span v-if="meter" class="saas-meter">
              <span class="saas-meter-rail">
                <i class="saas-meter-fill" :style="{ width: `${meter.pct}%` }"></i>
              </span>
              <span class="saas-meter-label">{{ meter.label }}</span>
            </span>
            <label v-if="rule.available && !disabled" class="saas-pick">
              <input
                class="saas-reason-radio"
                type="radio"
                name="saas-appeal-reason"
                :checked="selected"
                @change="handlePick"
              />
              <span>用这条</span>
            </label>
          </template>
        </span>
      </li>

      <li v-if="rule.tail" class="saas-check-final" :class="stateOf(rule.tail.verdict)">
        <span class="saas-check-index">{{ rule.items.length + 1 }}</span>
        <div class="saas-check-copy">
          <strong>{{ rule.tail.text }}</strong>
          <em>{{ rule.tail.tally }}。</em>
        </div>
        <span class="saas-check-actions">
          <span class="saas-check-result">{{ rule.tail.verdict }}</span>
          <span v-if="meter" class="saas-meter">
            <span class="saas-meter-rail">
              <i class="saas-meter-fill" :style="{ width: `${meter.pct}%` }"></i>
            </span>
            <span class="saas-meter-label">{{ meter.label }}</span>
          </span>
          <label v-if="rule.available && !disabled" class="saas-pick">
            <input
              class="saas-reason-radio"
              type="radio"
              name="saas-appeal-reason"
              :checked="selected"
              @change="handlePick"
            />
            <span>用这条</span>
          </label>
        </span>
      </li>
    </ol>

    <p v-if="rule.blockReasons && rule.blockReasons.length" class="saas-rule-block-reason">
      <AppealIcon name="x" small />
      <span>本次不可申诉：{{ maskText(rule.blockReasons.join('；')) }}。</span>
    </p>

    <p v-if="selected" class="saas-rule-declare">
      <AppealIcon name="check" small />
      <span>{{ declare }}</span>
    </p>
  </article>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import type { PropType } from 'vue';
  import AppealIcon from './AppealIcon.vue';
  import {
    R4_CHOICE_RISK,
    R4_MANUAL_OPTIONS,
    RULE_SOURCE_TEXT,
    ruleDeclare,
  } from './appealRuleText';
  import { parseDateTime, maskSecretText } from './appealJudge';
  import type {
    AppealContext,
    AppealManualKind,
    AppealManualState,
    AppealRuleResult,
    AppealVerdict,
  } from './types';

  const props = defineProps({
    rule: {
      type: Object as PropType<AppealRuleResult>,
      required: true,
    },
    selected: {
      type: Boolean,
      default: false,
    },
    manual: {
      type: Object as PropType<AppealManualState>,
      required: true,
    },
    r4Satisfied: {
      type: String as PropType<'brand' | 'line' | 'wait' | 'off'>,
      default: 'off',
    },
    context: {
      type: Object as PropType<AppealContext | null>,
      default: null,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['select', 'update:hr', 'update:line']);

  const manualOptions = R4_MANUAL_OPTIONS;
  const choiceRisk = R4_CHOICE_RISK;

  /* 保密职位：仅渲染时遮罩品牌/公司名，判定结果与快照仍用接口真实值 */
  const maskText = (text: string) => maskSecretText(props.context, text);

  const lead = computed(() => RULE_SOURCE_TEXT[props.rule.id].lead);

  const declare = computed(() => ruleDeclare(props.rule.id, props.r4Satisfied));

  /** R4 待勾选时用 manual 态，左侧竖条与其余状态一致 */
  const cardStatus = computed(() => {
    if (props.rule.id === 'R4' && props.rule.status === 'pending') return 'manual';
    return props.rule.status;
  });

  const tag = computed(() => {
    if (props.rule.available) return { label: '可申诉', cls: 'ok' };
    if (props.rule.status === 'pending') {
      return { label: props.rule.id === 'R4' ? '待确认' : '等待开放', cls: 'warn' };
    }
    return { label: '不可申诉', cls: 'off' };
  });

  const stateOf = (verdict: AppealVerdict) => {
    if (verdict === '匹配') return 'met';
    if (verdict === '不匹配') return 'unmet';
    return 'wait';
  };

  /** 有尾部结论行时，操作列（进度条 / 用这条）挂在尾部行，否则挂在最后一条明细 */
  const actionRowIndex = computed(() => (props.rule.tail ? -1 : props.rule.items.length - 1));

  /** 等待中的规则给出「已过 / 共需」天数进度，与原型 saas-meter 一致 */
  const meter = computed(() => {
    if (!props.rule.pending || !props.rule.unlockAt || !props.context) return null;
    const now = parseDateTime(props.context.serverNow);
    const end = parseDateTime(props.rule.unlockAt);
    let startValue: string | null | undefined = null;
    if (props.rule.id === 'R3') {
      startValue = props.context.source.terminatedAt;
    } else if (props.rule.id === 'R1') {
      const chain = props.context.chain?.length ? props.context.chain : [props.context.source];
      const latest = [...chain].sort(
        (a, b) =>
          (parseDateTime(a.submittedAt)?.getTime() || 0) -
          (parseDateTime(b.submittedAt)?.getTime() || 0),
      )[chain.length - 1];
      startValue = latest?.terminatedAt;
    }
    const start = parseDateTime(startValue);
    if (!now || !start || !end || end.getTime() <= start.getTime()) return null;
    const pct = Math.max(
      4,
      Math.min(
        100,
        Math.round(((now.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100),
      ),
    );
    const days = Math.max(0, Math.round((now.getTime() - start.getTime()) / 86400000));
    const total = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000));
    return { pct, label: `${days}/${total} 天` };
  });

  const handlePick = () => {
    if (props.disabled || !props.rule.available) return;
    emit('select', props.rule.id);
  };

  const handleManual = (kind: AppealManualKind, value: string) => {
    if (props.disabled) return;
    emit(kind === 'hr' ? 'update:hr' : 'update:line', value);
  };

  /** 与原型一致：整卡可点选，但点勾选项时不触发 */
  const handleCardClick = (event: MouseEvent) => {
    if (props.disabled || !props.rule.available || props.selected) return;
    const target = event.target as HTMLElement | null;
    if (target && target.closest('.saas-choice, .saas-pick')) return;
    emit('select', props.rule.id);
  };
</script>
