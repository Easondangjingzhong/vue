<template>
  <div class="resume_header">
    <a-row :gutter="24">
      <a-col :span="24" class="resume_info">
        <h2 class="resume_h3">{{ resumeData.userName }}</h2>
        <a-tag class="resume_tag_checked" v-if=" resumeData.zaiZhi == '1'" color="green">在职</a-tag>
        <a-tag class="resume_tag_checked" v-if=" resumeData.zaiZhi == '2'" color="red">离职</a-tag>
        <a-tag class="resume_tag_checked" v-if="props.showResumeRightOutFlag && !resumeData.recruitId && resumeData.projectFlag == '待保'" color="red">过保</a-tag>
        <a-tag class="resume_tag_checked tagspanGreen" :title="limitRemarkDetail" v-if="props.showResumeRightOutFlag && !resumeData.recruitId && resumeData.projectFlag == '在保'" color="green">{{ resumeData.projectFlag }}</a-tag>
        <a-tag class="resume_tag_checked" v-if="props.showResumeRightOutFlag && !resumeData.recruitId && resumeData.projectFlag == '不保'" color="red">过保</a-tag>
        <a-tag class="resume_tag_checked" v-if="props.showResumeRightOutFlag && !resumeData.recruitId && resumeData.projectFlag == '过保'" color="red">{{ resumeData.projectFlag }}</a-tag>
        <!-- <a-tag class="resume_tag_checked_top" v-if="props.showResumeRightOutFlag && !resumeData.recruitId" color="orange">公共</a-tag> -->
        <a-tag class="resume_tag_checked_top" v-if="props.showResumeRightOutFlag && !resumeData.recruitId && resumeData.twoYearFlag == '两年'" color="green">两年</a-tag>
        <a-tag :title="checkedTime" style="cursor: pointer;" color="#d8d8d8" class="resume_tag_checked tagspanWhite" v-if="props.showResumeRightOutFlag &&(resumeData.checkFlag == '待核' || resumeData.checkFlag == '过期')"
        >待核</a-tag>
        <a-tag style="cursor: pointer;" color="#d8d8d8" class="resume_tag_checked" v-if="props.showResumeRightOutFlag && showResumeAdd && resumeData.recruitId && resumeData.checkFlag == '待激活'"
          >激活</a-tag
        >
        <a-tag :title="newTime" style="cursor: pointer;" color="green" class="resume_tag_checked tagspanGreen" v-if="showResumeAdd && resumeData.recruitId && resumeData.checkFlag == '已激活'"
          >最新</a-tag
        >
        <a-tag
          color="green"
          class="resume_tag_checked tagspanGreen"
          :title="newTime"
          v-if="resumeData.recruitId && resumeData.checkFlag && resumeData.checkFlag != '待核' && resumeData.checkFlag != '待激活' && resumeData.checkFlag != '已激活' && resumeData.checkFlag != '过期'"
          >最新</a-tag
        >
        <a-tag
          color="orange"
          class="resume_tag_checked tagspanOrange"
          :title="newTime"
          v-if="resumeData.recruitId && resumeData.checkFlag && resumeData.checkFlag == '过期'"
          >过期</a-tag
        >
        <a-tag
          color="#d8d8d8"
          class="resume_tag_checked_top tagspanWhite"
          :title="repeatTime"
          v-if="props.showResumeRightOutFlag && resumeData.checkFlag == '待核' && resumeData.fristFlag"
          >首增</a-tag
        >
        <a-tag
          color="green"
          class="resume_tag_checked_top tagspanGreen"
          :title="repeatTime"
          v-if="props.showResumeRightOutFlag && resumeData.checkFlag != '待核' && resumeData.fristFlag"
          >首增</a-tag>
           <a-tag
          color="#d8d8d8"
          class="resume_tag_checked_top"
          :title="repeatTime"
          v-if="props.resumeData.teamId == '160401' && resumeData.checkFlag == '待核' && resumeData.fristFlag"
          >首增</a-tag
        >
        <a-tag
          color="green"
          class="resume_tag_checked_top"
          v-if="props.resumeData.teamId == '160401' && resumeData.checkFlag != '待核' && resumeData.fristFlag"
          >首增</a-tag>
        <!-- <a-tag class="resume_tag_checked_top" v-if="props.showResumeRightOutFlag && resumeData.recruitId && resumeData.onlyFlag" color="green">{{ resumeData.onlyFlag }}</a-tag>
        <a-tag :title="commonFlagTime" class="resume_tag_checked_top tagspanGreen" v-if="props.showResumeRightOutFlag && resumeData.recruitId && resumeData.commonFlag" color="green">{{ resumeData.commonFlag }}</a-tag>
        <a-tag class="resume_tag_checked_top" v-if="props.showResumeRightOutFlag && resumeData.recruitId && resumeData.gognGongFlag" color="orange">{{ resumeData.gognGongFlag }}</a-tag> -->
        <!-- <a-tag
          color="#4bb632"
          class="resume_tag_checked_top"
          :title="personBaohuTime"
          v-if="personBaohuFlag"
          >保护</a-tag
        > -->
         <a-tag
          color="orange"
          class="resume_tag_checked_top"
          v-if="props.showResumeRightOutFlag && resumeData.limitFlag == '限制' && resumeData.phoneNum != '13588871708'"
          :title="resumeData.offerTime ? `${formatToDateMinute(resumeData.offerTime)}  OFFER推荐禁止 ${zaibaoPerson}` : limitRemarkDetail"
          >限制</a-tag
        >
        <a-tag
          color="orange"
          class="resume_tag_checked_top tagspanOrange"
          v-if="props.showResumeRightOutFlag &&resumeData.limitFlag == '限制禁推'"
          :title="limitRemarkDetail"
          >限制</a-tag
        >
        <a-tag
          color="orange"
          class="resume_tag_checked_top tagspanOrange"
          v-if="props.showResumeRightOutFlag &&resumeData.limitFlag == '限制分单'"
          :title="limitRemarkDetail"
          >限制</a-tag
        >
        <a-tag
          color="orange"
          class="resume_tag_checked_top tagspanOrange"
          v-if="resumeData.limitFlag == 'OFFER' && resumeData.resumeStatus != '保证期中'"
          :title="offerTime"
          >OFFER</a-tag
        > 
        <a-tag
          color="orange"
          class="resume_tag_checked_top tagspanOrange"
          v-if="resumeData.limitFlag == 'OFFER' && resumeData.resumeStatus == '保证期中'"
          :title="entryTime"
          >保证期</a-tag
        > 
        <a-tag
          color="orange"
          class="resume_tag_checked_top tagspanOrange"
          v-if="resumeData.resumeStatus == '外包保护期中'"
          :title="entryTime"
          >保证期</a-tag
        > 
        <a-tag style="cursor: pointer;" :title="limitRemarkDetail" color="orange" class="resume_tag_checked tagspanOrange" v-if="props.showResumeRightOutFlag && showResumeAdd && resumeData.recruitId && resumeData.limitFlag == '激活'&& resumeData.resumeStatus != '外包保护期中'"
          >激活</a-tag
        >
         <a-tag
            class="resume_tag_checked_top tagspanOrange"
            v-if="resumeData.isBlack == '1'"
            :title="loginVueUser.loginType == 'A' ? (resumeData.blackRemark ? resumeData.blackRemark : '此候选人已经存在公司黑名单中，禁止推荐') : '此候选人已经存在公司黑名单中，禁止推荐'"
            color="red"
            >黑名单</a-tag
          >
        <a-modal v-model:open="openResumeCopy" title="复制简历" @ok="handleResumeCopy">
      <p>是否将简历复制到自己名下</p>
    </a-modal>
    <a-modal v-model:open="openResumeChecked" title="简历核对" @ok="handleResumeChecked">
      <span v-if="props.showResumeRightOutFlag">
      <p>请确认此简历匹配以下4条要求，方可继续点击已核按钮：</p>
      <p>1. 候选人简历属于零售行业或属于目前公司在做的职位的寻找方向；</p>
      <p>2. 新增的候选人简历的内容（个人信息、工作经历、教育经历、语言能力等）完整准确真实，完整度需达到90%以上；</p>
      <p>3. 与新增的候选人进行过有效电话沟通且填写匹配的有效沟通记录；</p>
      <p>4. 已按照公司“简历核对制度”要求仔细且正确的核对此候选人简历。</p>
      </span>
      <span v-if="!props.showResumeRightOutFlag">
         <p>请确认此简历匹配以下1条要求，方可继续点击已核按钮：</p>
         <p>1. 新增的候选人简历的内容（个人信息、工作经历、教育经历、语言能力等）完整准确真实，完整度需达到90%以上；</p>
       </span>
    </a-modal>
    <a-modal v-model:open="openResumeCheckedTwoYear" title="简历激活" @ok="handleResumeCheckedTwoYear">
      <p>此简历新增之日起已满2年，根据公司制度，可以申请重新激活保护，请确认此简历匹配以下3条制度要求，方可申请重新激活保护：</p>
      <p>1. 候选人简历属于零售行业或属于目前公司在做的职位的寻找方向；</p>
      <p>2. 候选人简历更新至最新状态，且内容(个人信息、工作经历、教育经历等)完整准确真实，完整度需达到90%以上；</p>
      <p>3. 与此候选人使用公司有效电话沟通及简历核对且填写匹配的有效沟通记录；</p>
      <p>4. 如不符合以上3条，继续申请重新激活“在保”，视为恶意违反公司KPI制度规定，面临警告和罚款的处理，请务必认真对待。</p>
    </a-modal>
     <a-modal v-model:open="openResumeCheckedTongbu" title="简历同步" @ok="handleResumeCheckedTongbu">
      <p>新增简历已核或激活简历后，若发现之前核对简历有问题，更改简历后，则可点击"同步"按钮，将正确简历同步至公共库</p>
    </a-modal>
      </a-col>
    </a-row>
    <a-row :gutter="24" class="resume_row_center">
      <a-tag color="#4bb632" :title="resumeProgressDetailTitle" class="resume_tag"
        >{{ resumeProgressDetailScore }}%</a-tag
      >
      <a-tag class="resume_tag_source" v-if="resumeData.talentSource" color="#00bcd4" title="来源">{{ resumeData.talentSource === '邮箱' ? (resumeData.emailResumeSource || resumeData.talentSource) : resumeData.talentSource }}</a-tag>
      <a-tag class="resume_tag_source" style="cursor: pointer;" v-if="resumeData.orginalPath" color="#00bcd4" title="原始简历" @click="handleResumeOrginalPath(resumeData.orginalPath)">原始简历</a-tag>
      <a-tag v-if="props.showResumeRightOutFlag" color="#ccc" class="resume_tag_phone"
        ><PhoneFilled :style="{ fontSize: '8px' }" :rotate="90" />
        <a-popover placement="topLeft" trigger="click" @openChange="handlePhoneOpenChange">
          <template #content>
            <div v-if="phoneVisibleStatus === 1">
              <div>{{ resumeData.phoneNum }}</div>
              <div v-if="resumeData.phoneNumOther">{{ resumeData.phoneNumOther }}</div>
            </div>
            <div v-else-if="phoneVisibleStatus === 2">查看手机上限</div>
            <div v-else>加载中...</div>
          </template>
          查看
        </a-popover>
      </a-tag>
      <a-tag v-if="props.showResumeRightOutFlag" color="#ccc" class="resume_tag_phone" style="cursor: pointer;" @click="handlePhoneNumToSystem(resumeData.phoneNum)"
        >呼叫</a-tag>
      <a-tag v-if="!props.showResumeRightOutFlag" color="#ccc" class="resume_tag_phone" style="cursor: pointer;"
        ><PhoneFilled :style="{ fontSize: '8px' }" :rotate="90" />
        <a-popover placement="topLeft" trigger="click" @openChange="handlePhoneOpenChange">
          <template #content>
            <span v-if="phoneVisibleStatus === 1">{{ resumeData.phoneNum }}</span>
            <span v-else-if="phoneVisibleStatus === 2">查看手机上限</span>
            <span v-else>加载中...</span>
          </template>
          查看
        </a-popover>
      </a-tag>
    </a-row>
    <a-row :gutter="24" class="resume_row">
      <a-col :span="16">
        标签:
        <a-tag class="tagspan" color="orange" v-if="industryLabelDetail">
          {{industryLabelDetail}}
        </a-tag>
        <a-tag class="tagspan" color="orange" v-if="positionsLabelDetail">
          {{positionsLabelDetail}}
        </a-tag>
        <!-- <a-tag class="tagspan" color="#a2c9fd" v-if="language">{{ language }}</a-tag> -->
        <a-tag class="tagspan" color="orange" v-if="personLabel">{{ personLabel }}</a-tag>
        <a-tag class="tagspan" color="orange" v-if="manageLabel">{{ manageLabel }}</a-tag>
        <PlusSquareFilled v-if="!tagFlag && showResumeAdd" @click="handleShowAddTag"/>
        <span v-if="tagFlag">
        <a-input v-if="!tagType" size="small" style="width: 80px;margin-right: 5px;" v-model:value="tagValue"/>
          <a-select v-if="tagType" size="small" style="width: 80px;margin-right: 5px;" v-model:value="tagValue" :options="optionsTag"></a-select>
          <a-tag color="blue" style="cursor: pointer;" @click="handleAddTag">添加</a-tag>
          <a-tag style="cursor: pointer;" @click="handleShowAddTag">取消</a-tag>
          <a-tag v-if="!tagType" style="cursor: pointer;" @click="handleChangeAddTag">选择</a-tag>
          <a-tag v-if="tagType" style="cursor: pointer;" @click="handleChangeAddTag">填写</a-tag>
      </span>
      </a-col>
      <a-col :span="8" style="text-align: right">
         <a-button
          v-if="uploadManageFlag && props.showResumeRightOutFlag && !resumeData.recruitId"
          style="margin-left: 4px;background-color: orange;color: #fff;"
           size="middle"
           @click="handleOpenResumeSnapshot"
          >快照</a-button>
         <a-button
          v-if="props.showResumeRightOutFlag && showResumeAdd && resumeData.recruitId && (resumeData.limitFlag == '激活' || (resumeData.fristFlag == '首增' && resumeData.projectFlag == '在保'))"
          style="margin-left: 4px;background-color: orange;color: #fff;"
           size="middle"
          @click="handleAddCheckedTongbu"
          >同步</a-button>
        <a-button
          v-if="uploadManageFlag"
          style="margin-left: 4px;background-color: orange;color: #fff;"
           size="middle"
          @click="handleOpenResumeUploadManage"
          >下载</a-button>
        <a-button
          v-if="showResumeAdd && resumeData.recruitId && (resumeData.checkFlag == '待核' || resumeData.checkFlag == '过期')"
          style="margin-left: 4px;background-color: orange;color: #fff;"
           size="middle"
          @click="handleAddChecked"
          >核对</a-button>
          <a-button
          v-if="showResumeAdd && resumeData.recruitId && resumeData.checkFlag == '待激活' && resumeData.resumeStatus != '外包保护期中'"
          style="margin-left: 4px;background-color: orange;color: #fff;"
           size="middle"
          @click="handleAddCheckedTwoYear"
          >激活</a-button>
       <a-button
          v-if="showResumeCopy && copyed != '1' && resumeData.phoneNum != '***********'"
          style="margin-left: 4px;"
           size="middle"
          @click="handleOpenResumeCopy"
          >复制</a-button>
        <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && (resumeData.recommendLimit == '推荐' || resumeData.zhuCeFlag == '注册顾问') && resumeData.isBlack != '1' && (resumeData.checkFlag == '最新'|| resumeData.checkFlag == '已激活') && resumeProgressDetailScore >= 90 && (resumeData.resumeStatus != '外包保护期中' || !limitFlagRecommend)"
          type="primary"
          danger
          size="middle"
          @click="handleRecommendCandidatePosition"
        >
          {{ resumeData.recommendLimit }}
        </a-button>
        <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && (resumeData.limitFlag == '限制禁推' || resumeData.limitFlag == 'OFFER') && (resumeData.recommendLimit == '推荐' || resumeData.zhuCeFlag == '注册顾问' || !props.showResumeRightOutFlag) && resumeData.isBlack != '1' && (resumeData.checkFlag == '最新'|| resumeData.checkFlag == '已激活') && resumeProgressDetailScore >= 90 && (resumeData.resumeStatus != '外包保护期中' || !limitFlagRecommend || (resumeData.limitFlag == 'OFFER' && limitFlagRecommend)) && !resumeData.notLimit"
          type="primary"
          danger
          size="middle"
          @click="handleRecommendCandidatePosition"
        >推荐</a-button>
         <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && (resumeData.recommendLimit == '推荐' || resumeData.zhuCeFlag == '注册顾问') && resumeData.isBlack == '1' && (resumeData.checkFlag == '最新'|| resumeData.checkFlag == '已激活') && resumeProgressDetailScore >= 90 && (resumeData.resumeStatus != '外包保护期中' || !limitFlagRecommend) && !resumeData.notLimit"
          size="middle"
          :disabled="true"
          title="此候选人已经存在公司黑名单中，禁止推荐"
        >推荐</a-button>
        <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && (resumeData.recommendLimit == '推荐' || resumeData.zhuCeFlag == '注册顾问') && (resumeData.checkFlag == '最新'|| resumeData.checkFlag == '已激活') && resumeProgressDetailScore < 90 && !resumeData.notLimit"
          type="primary"
          size="middle"
          :disabled="true"
          title="需要完整度90%后才能推荐"
        >
          {{ resumeData.recommendLimit }}
        </a-button>
        <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && resumeData.recommendLimit == '限制分单' && resumeData.isBlack != '1' && resumeData.checkFlag == '最新' && resumeProgressDetailScore >= 90 && !resumeData.notLimit"
          type="primary"
          danger
          title="在保推荐分单"
          size="middle"
          @click="handleRecommendCandidatePosition"
        >推荐</a-button>
         <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && (resumeData.recommendLimit == '限制禁推') && resumeData.notLimit == '1' && resumeData.isBlack != '1' && resumeData.checkFlag == '最新' && resumeProgressDetailScore >= 90 "
          type="primary"
          danger
          title="在保公司调查中"
          size="middle"
          @click="handleRecommendCandidatePosition"
        >推荐</a-button>
        <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && resumeData.recommendLimit == '限制分单' && resumeData.checkFlag == '最新' && resumeProgressDetailScore < 90"
          type="primary"
          :disabled="true"
          size="middle"
          title="需要完整度90%后才能推荐"
        >推荐</a-button>
        <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && resumeData.checkFlag == '待核'"
          size="middle"
          :disabled="true"
          title="需要核对后才能推荐"
        >
        推荐
        </a-button>
        <a-button
        style="margin-left: 4px;"
          v-if="!isNR38 && showResumeAdd && resumeData.recommendLimit == '限制推荐' && resumeData.checkFlag != '待核' && !resumeData.notLimit"
          size="middle"
          :disabled="limitFlagRecommend"
          title="OFFER推荐禁止"
        >
        推荐
        </a-button>
        <a-button
        style="margin-left: 4px;"
          v-if="((!isNR38 && showResumeAdd && resumeData.recommendLimit == '限制禁推' && resumeData.checkFlag != '待核') && props.showResumeRightOutFlag  && !resumeData.notLimit)"
          size="middle"
          :disabled="limitFlagRecommend"
          title="在保推荐禁止"
        >
        推荐
        </a-button>
      </a-col>
    </a-row>
    <RecommendCandidatePosition />
    <ResumeSnapshotDrawer />
    <a-modal :maskClosable="false" @cancel="handleCloseResumeUploadeManage" v-model:open="openResumeUploadeManage" style="width: 600px;" title="下载简历" :footer="null">
          <a-row :gutter="24" style="margin-top: 10px;">
            <a-col :span="24">
              <a-radio-group v-model:value="templatTypeeManage">
              <a-radio value="youtai">优态模板</a-radio>
              <a-radio value="wotui">我推模板</a-radio>
              </a-radio-group>
              <a-switch style="margin-bottom: 3px;" v-model:checked="systemUsereManage" checked-children="联系方式已展示" un-checked-children="联系方式已隐藏" />
              <a-button size="small" style="margin-left: 5px;" @click="handleTemplateTypeeManage" type="primary">下载</a-button>
            </a-col>
          </a-row>
        </a-modal>
    <a-drawer
        v-model:open="orginalPathHeaderShow"
        title="原始简历"
        :keyboard="false"
        :closable="false"
        :mask="false"
        :width="639"
        :bodyStyle="{ padding: '14px' }"
        :headerStyle="{ padding: '5px 18px 5px 12px' }"
        placement="right"
      >
        <template #extra>
          <CloseOutlined @click="handleOrginalPathClose" />
        </template>
        <div>
          <OrginalPath :orginalPathBlobPath="orginalPathBlobPath" />
        </div>
      </a-drawer>
  </div>
</template>
<script setup lang="ts">
  import { Modal, message } from 'ant-design-vue';
  import { h } from 'vue';
  import { storeToRefs } from 'pinia';
  import type { SelectProps } from 'ant-design-vue';
  import OrginalPath from '/@/components/OrginalPath/index.vue';
  import { formatToDateMinute } from '/@/utils/dateUtil';
  import { PlusSquareFilled, PhoneFilled, CloseOutlined } from '@ant-design/icons-vue';
  import RecommendCandidatePosition from './RecommendCandidatePosition.vue';
  import ResumeSnapshotDrawer from './ResumeSnapshotDrawer.vue';
  import { useResumeDetailStore } from '/@/store/modules/resumeDetail';
  const resumeDetailStore = useResumeDetailStore();
  const { resumeDetail,resumeId,personWholeFlag,workWholeFlag,educationWholeFlag,languageWholeFlag,selfWholeFlag,copyed } =storeToRefs(resumeDetailStore);
  const props = defineProps({
    resumeData: {
      type: Object,
      required: true,
    },
    showResumeAdd: {
      type: Boolean,
      default: false,
    },
    showResumeRightOutFlag: {
      type: Boolean,
      default: false,
    },
  });
  const newTime = ref(`${formatToDateMinute(props.resumeData.newtestStartTime)} - ${formatToDateMinute(
          props.resumeData.newtestEndTime
        )} 最新数据周期`);
  watch(() => props.resumeData.newtestStartTime, () => {
    newTime.value = `${formatToDateMinute(props.resumeData.newtestStartTime)} - ${formatToDateMinute(
          props.resumeData.newtestEndTime
        )} 最新数据周期`
  })
  //`首增: ${formatToDateMinute(props.resumeData.shouZengStartTime)} - ${formatToDateMinute( props.resumeData.shouZengEndTime )}`
  const repeatTime = ref(`${formatToDateMinute(props.resumeData.registTime)}  首增日期`);
  const commonFlagTime = ref(
    props.resumeData.personBaohuStartTime
      ? `${formatToDateMinute(props.resumeData.personBaohuStartTime)} - ${formatToDateMinute(
          props.resumeData.personBaohuEndTime
        )}  私有保护周期`
      : '',
  );
  const checkedTime = ref(
    props.resumeData.registTime
      ? `${formatToDateMinute(props.resumeData.registTime)}  新增日期`
      : '',
  );
  const limitRemarkDetail = ref(
    props.resumeData.limitRemarkDetail
      ? props.resumeData.limitRemarkDetail  : (props.resumeData.resumeStatus == '保证期中'
       ? `${formatToDateMinute(props.resumeData.shiRuTime)} - ${formatToDateMinute(props.resumeData.guoBaoTime)}  保证期推荐禁止`
        : props.resumeData.resumeStatus == '保证期中'? "外包保护期中" :""),
  )
  const zaibaoPerson = ref(
    props.resumeData.zaibaoRecruitId && props.resumeData.fristFlag == '首增'
      ? `首增顾问: ${props.resumeData.zaibaoName} 首增时间${formatToDateMinute(props.resumeData.zaibaoStartTime)} - ${formatToDateMinute(props.resumeData.zaibaoEndTime)}`
      : props.resumeData.zaibaoRecruitId ? `激活顾问: ${props.resumeData.zaibaoName} 激活时间${formatToDateMinute(props.resumeData.zaibaoStartTime)} - ${formatToDateMinute(props.resumeData.zaibaoEndTime)}`
        : "",
  )
  const offerTime = ref(
    props.resumeData.offerTime
      ? `${formatToDateMinute(props.resumeData.offerTime)}  OFFER日期`
      : '',
  );
  const entryTime = ref(
    props.resumeData.limitFlag == 'OFFER' && (props.resumeData.resumeStatus == '保证期中' || props.resumeData.resumeStatus == '外包保护期中')
      ? `${formatToDateMinute(props.resumeData.shiRuTime)} - ${formatToDateMinute(props.resumeData.guoBaoTime)}  保证期周期`
      : '',
  );
  const resumeProgressDetailTitle = ref("");
  const resumeProgressDetailScore = ref(0);
  const resumeProgressDetail = () => {
    resumeProgressDetailTitle.value = "";
    resumeProgressDetailScore.value = 100;
    if (personWholeFlag.value) {
      resumeProgressDetailTitle.value += "个人信息缺失30分\n"
      resumeProgressDetailScore.value -= 30;
    } else {
      resumeProgressDetailTitle.value += "个人信息完整30分\n"
    }
    if (workWholeFlag.value) {
      resumeProgressDetailTitle.value += "工作经历缺失30分\n"
      resumeProgressDetailScore.value -= 30;
    } else {
      resumeProgressDetailTitle.value += "工作经历完整30分\n"
    }
    if (educationWholeFlag.value) {
      resumeProgressDetailTitle.value += "教育经历缺失20分\n"
      resumeProgressDetailScore.value -= 20;
    } else {
      resumeProgressDetailTitle.value += "教育经历完整20分\n"
    }
    if (languageWholeFlag.value) {
      resumeProgressDetailTitle.value += "语言能力缺失10分\n"
      resumeProgressDetailScore.value -= 10;
    } else {
      resumeProgressDetailTitle.value += "语言能力完整10分\n"
    }
    if (selfWholeFlag.value) {
      resumeProgressDetailTitle.value += "自我评价缺失10分"
      resumeProgressDetailScore.value -= 10;
    } else {
      resumeProgressDetailTitle.value += "自我评价完整10分"
    }
    setTimeout(() => {
      if (resumeProgressDetailScore.value != props.resumeData.resumeProgress) {
        resumeDetailStore.updateResumeProgressDetailScore(resumeProgressDetailScore.value);
      }
    },500)
  }
  resumeProgressDetail();
  watch(() => personWholeFlag.value, () => {
    resumeProgressDetail();
  })
  watch(() => workWholeFlag.value, () => {
    resumeProgressDetail();
  })
  watch(() => educationWholeFlag.value, () => {
    resumeProgressDetail();
  })
  watch(() => languageWholeFlag.value, () => {
    resumeProgressDetail();
  })
  watch(() => selfWholeFlag.value, () => {
    resumeProgressDetail();
  })
  const industryLabel = ref(''); //行业
  //const industryLabelTitle = ref(''); //行业
  const positionsLabel = ref(''); //职类
  //const positionsLabelTitle = ref(''); //职类
  const rankLabel = ref(''); //职级
  //const rankLabelTitle = ref(''); //职级
  const brandLabel = ref(''); //品类-类别
  //const brandLabelTitle = ref(''); //品类-类别
  const gradeLabel = ref(''); //品级
  //const gradeLabelTitle = ref(''); //品级
  const language = ref(''); //语言
  const manageLabel = ref(''); //管理
  //const languageTitle = ref(''); //语言
  //const pastLabel = ref(props.resumeData.pastLabel);
  const currentLabel = ref(props.resumeData.currentLabel);
  const resumeLabel = ref(props.resumeData.resumeLabel);
  //const pastArr = pastLabel.value?.split(',')[0]?.split('_') || ['','',''];
  const currentArr = currentLabel.value?.split('_') || ['','',''];
  const resumeArr = resumeLabel.value?.split('_') || ['','',''];

  //industryLabel.value = [...new Set([pastArr[0], currentArr[0], resumeArr[0]])].join('-');
  //industryLabelTitle.value = [[pastArr[0], currentArr[0], resumeArr[0]]].join('-');
  //brandLabel.value = [...new Set([pastArr[1], currentArr[1], resumeArr[1]])].join('-');
  //brandLabelTitle.value = [[pastArr[1], currentArr[1], resumeArr[1]]].join('-');
  //gradeLabel.value = [...new Set([pastArr[2], currentArr[2], resumeArr[2]])].join('-');
  //gradeLabelTitle.value = [[pastArr[2], currentArr[2], resumeArr[2]]].join('-');
  //positionsLabel.value = [...new Set([pastArr[3], currentArr[3], resumeArr[3]])].join('-');
  //positionsLabelTitle.value = [[pastArr[3], currentArr[3], resumeArr[3]]].join('-');
  //rankLabel.value = [...new Set([pastArr[4], currentArr[4], resumeArr[4]])].join('-');
  //rankLabelTitle.value = [[pastArr[4], currentArr[4], resumeArr[4]]].join('-');
  //language.value = [...new Set([resumeArr[5]])].join('-');
  //languageTitle.value = [[resumeArr[5]]].join('-');

  industryLabel.value = currentArr[0];
  brandLabel.value = currentArr[1];
  gradeLabel.value = currentArr[2];
  positionsLabel.value = currentArr[3];
  rankLabel.value = currentArr[4];
  manageLabel.value = currentArr.length > 6 ? `${currentArr[6]}${currentArr[7] && currentArr[7] != undefined ? currentArr[7]: ""}` : "";
  language.value = resumeArr[5];
  const industryLabelDetail = ref("");
  if (industryLabel.value) {
    industryLabelDetail.value = industryLabel.value;
  }
  if (brandLabel.value) {
    industryLabelDetail.value += `-${brandLabel.value}`;
  }
  if (gradeLabel.value) {
    industryLabelDetail.value += `-${gradeLabel.value}`;
  }
  const validateEnglishLanguageAbility = () => {
    if (!props.resumeData.resumeLanguageList || props.resumeData.resumeLanguageList.length == 0) {
      message.error("请先添加语言能力");
      return false;
    }
    let temp = true;
    props.resumeData.resumeLanguageList.forEach(item => {
      if (
        item.languageName == "英语" &&
        [item.bujia, item.duxieLiuli, item.tinshuoLiuli].some(
          (value) => value !== null && value !== undefined && `${value}`.trim() !== '',
        )
      ) {
        temp = false;
      }
    });
    if (temp) {
      message.error("语言能力中英语的英语不佳、读写流利、听说流利至少填写一项");
      return false;
    }
    return true;
  };
  const handleRecommendCandidatePosition = () => {
    if (!validateEnglishLanguageAbility()) {
      return;
    }
    if (
      props.resumeData?.workExpeList?.length > 0 && 
      props.resumeData.workExpeList[0].category == '店铺' &&
      props.resumeData.workExpeList[0].isNewtest == '1' &&
      (!props.resumeData.workExpeList[0].salaryStructure || !props.resumeData.workExpeList[0].personnelStructure || !props.resumeData.workExpeList[0].shopVolume)
    ) {
      message.warning('店铺最近工作需要填写薪资构架,团队构架及业绩体量');
      return;
    }
    resumeDetailStore.queryMappingIdByResumeId();
  };
  const positionsLabelDetail = ref("");
  if (positionsLabel.value) {
    positionsLabelDetail.value = positionsLabel.value;
  }
  if (rankLabel.value) {
    positionsLabelDetail.value += `-${rankLabel.value}`;
  }
  const openResumeCopy = ref(false);
  const showResumeCopy = ref(false);
  const loginVueUser: {loginName: "", loginId: "", loginTocken: "",loginType: ""} = JSON.parse(localStorage.getItem("loginVueUser"));
  const uploadManageFlag = ref(false);
  if (loginVueUser.loginId == '434' || loginVueUser.loginId == '444'  || loginVueUser.loginId == '142') {
    uploadManageFlag.value = true;
  }
  const handleOpenResumeSnapshot = () => {
    resumeDetailStore.openResumeSnapshotDrawer();
  };
  // 如果简历的创建人不是当前登录人，则显示复制简历按钮
    // 注意：此处需要和后端协商好，获取简历创建人id的api
    // 假设resumeDetail.recruitId 就是简历创建人id
    // 假设 resumeDetail.recruitId 和 loginVueUser.loginId 相等时，表示是创建人，可以显示复制简历按钮
    // 假设 resumeDetail.recruitId 和 loginVueUser.loginId 不等时，表示不是创建人，不可以显示复制简历按钮
    // 以下代码是假设简历创建人id是 resumeDetail.recruitId，loginVueUser.loginId是假设的登录人id
    if (props.resumeData.recruitId?.toString() != loginVueUser.loginId) {
      showResumeCopy.value = true;
    }
  const handleOpenResumeCopy = () => {
    openResumeCopy.value = true;
  };
  const resumeCopyFlag = ref(true);
  const handleResumeCopy = () => {
    if(!resumeCopyFlag.value) {
      return;
    }
    resumeCopyFlag.value = false;
    const isTwoYear = (!props.resumeData.recruitId && props.resumeData.twoYearFlag == '两年' ? "1" : "2")
    // 复制简历
    resumeDetailStore.resumeCopyToSelf(isTwoYear).then(res => {
      if (res.code === 1) {
        message.success('已复制到我的简历');
        openResumeCopy.value = false;
        resumeDetailStore.queryMappingIdByResumeId(res.info);
        resumeDetailStore.queryResumeDetail();
        resumeDetailStore.queryResumeReport();
      }else if (res.code === 2) {
        message.warning('已复制无需再次复制');
        openResumeCopy.value = false;
      } else {
        message.error('复制简历失败');
      }
    });
  }
  const optionsTag = ref<SelectProps['options']>([
    {
      value: '求职',
      label: '求职',
    },
    {
      value: '不看',
      label: '不看',
    },
    {
      value: '暂缓',
      label: '暂缓',
    },
  ]);
  const tagType = ref(false);
  const handleChangeAddTag = () => {
    tagType.value = !tagType.value;
  }
  const personLabel = ref('');
  personLabel.value = props.resumeData.personLabel;
  const tagFlag = ref(false);

  const tagValue = ref('');
  const handleShowAddTag = () => {
    tagFlag.value = !tagFlag.value;
    tagType.value = false;
    tagValue.value = '';
  }
  const handleAddTag = () => {
    if (!tagValue.value) {
      message.error('请填写标签名称');
      return;
    }
    let tempTag = "";
    if (personLabel.value) {
      tempTag = `${personLabel.value}-${tagValue.value}`;
    }
    resumeDetailStore.addTag(tempTag).then((res) => {
      if (res.code === 1) {
        tagFlag.value = false;
        tagType.value = false;
        message.success('添加标签成功');
        if (personLabel.value) {
          personLabel.value = `${personLabel.value}-${tagValue.value}`;
        } else {
          personLabel.value = tagValue.value;
        }
        tagValue.value = '';
      } else {
        message.error('添加标签失败');
      }
    })
  }
  const openResumeChecked = ref(false);
  const validateWorkExperienceStandardPosition = () => {
    const invalidWorkExperienceList =
      props.resumeData?.workExpeList?.filter((item) => {
        const positionsId = item?.positionsId;
        return (
          positionsId === '' ||
          positionsId === null ||
          positionsId === undefined ||
          positionsId === 'null' ||
          positionsId === 'undefined'
        );
      }) || [];
    if (invalidWorkExperienceList.length === 0) {
      return true;
    }
    const workExperienceLines = invalidWorkExperienceList.map((item, index) => {
      const prefix = String.fromCharCode(9312 + index);
      const companyName = item?.companyName || '未填写公司';
      const positionName = item?.positionName || '未填写岗位';
      return `${prefix} 工作经历 ：【${companyName} - ${positionName}】`;
    });
    const content = [
      '以下工作经历未绑定系统标准职位，请选择对应标准化职位：',
      ...workExperienceLines,
    ].join('\n');
    const longestLineLength = workExperienceLines.reduce(
      (max, line) => Math.max(max, line.length),
      '以下工作经历未绑定系统标准职位，请选择对应标准化职位：'.length,
    );
    const modalWidth = Math.min(Math.max(longestLineLength * 14, 620), 980);
    Modal.warning({
      title: '校验不通过',
      width: modalWidth,
      content: h(
        'div',
        {
          style: 'white-space: pre-line; line-height: 1.8;',
        },
        content,
      ),
    });
    return false;
  };
  const handleAddChecked = () => {
    if (resumeProgressDetailScore.value < 90) {
      message.error('简历完整度需要大于90');
      return;
    }
    if (!validateEnglishLanguageAbility()) {
      return;
    }
    if (!validateWorkExperienceStandardPosition()) {
      return;
    }
    openResumeChecked.value = true;
  }
  const handleResumeChecked = () => {
    resumeDetailStore.addResumeChecked(resumeProgressDetailScore.value).then((res) => {
      if (res.code === 1) {
        resumeDetailStore.queryResumeDetail().then(() =>{
          openResumeChecked.value = false;
          message.success('添加已核成功');
        })
        
      } else {
        message.error(res.info);
      }
    })
  }
  const openResumeCheckedTwoYear = ref(false);
  const handleAddCheckedTwoYear = () => {
    if (resumeProgressDetailScore.value < 90) {
      message.error('简历完整度需要大于90');
      return;
    }
    if (!validateEnglishLanguageAbility()) {
      return;
    }
    if (!validateWorkExperienceStandardPosition()) {
      return;
    }
    openResumeCheckedTwoYear.value = true;
  }
  
  const handleResumeCheckedTwoYear = () => {
    resumeDetailStore.addResumeCheckedTwoYear(resumeProgressDetailScore.value).then((res) => {
      openResumeCheckedTwoYear.value = false;
      if (res.code === 1) {
        resumeDetailStore.queryResumeDetail().then(() =>{
          message.success('添加激活成功');
        })
      } else {
        message.error(res.info);
      }
    })
  }
  const openResumeCheckedTongbu = ref(false);
  const handleAddCheckedTongbu = () => {
    if (resumeProgressDetailScore.value < 90) {
      message.error('简历完整度需要大于90');
      return;
    }
    if (!validateEnglishLanguageAbility()) {
      return;
    }
    if (!validateWorkExperienceStandardPosition()) {
      return;
    }
    openResumeCheckedTongbu.value = true;
  }
  const handleResumeCheckedTongbu = () => {
    resumeDetailStore.addResumeCheckedTongbu(resumeProgressDetailScore.value).then((res) => {
      openResumeCheckedTongbu.value = false;
      if (res.code === 1) {
        resumeDetailStore.queryResumeDetail().then(() =>{
          message.success('同步成功');
        })
      } else {
        message.error(res.info);
      }
    })
  }
  const handlePhoneNumToSystem = (phone) => {
   // 跳转到��号器��打电话
    window.open("http://work.wotui.com:8889/WTSM/employee-group/query-phone-resume-call.html?phoneNum=" + phone+"&userName="+props.resumeData.userName+"&workPlace="+resumeDetail.value.resume.currentCity+"&positionName="+resumeDetail.value.resume.positionName,"_blank ");
  }
  const openResumeUploadeManage = ref(false);
  const systemUsereManage = ref(false);
  const templatTypeeManage = ref('');

  const phoneVisibleStatus = ref(0);
  const handlePhoneOpenChange = async (open: boolean) => {
    if (open) {
      phoneVisibleStatus.value = 0;
      try {
        const res = await resumeDetailStore.queryResumeSeePhone();
        if (res.code == 1) {
          phoneVisibleStatus.value = 1;
        } else if (res.code == 2) {
          phoneVisibleStatus.value = 2;
        } else {
          phoneVisibleStatus.value = 1;
        }
      } catch (error) {
        phoneVisibleStatus.value = 1;
      }
    }
  };

  const handleOpenResumeUploadManage = () => {
    openResumeUploadeManage.value = true;
  }
  const handleCloseResumeUploadeManage = () => {
    openResumeUploadeManage.value = false;
    systemUsereManage.value = false;
    templatTypeeManage.value = '';
  }
  const screenWidth = Math.round(window.screen.width * window.devicePixelRatio);
  const handleTemplateTypeeManage = () => {
    if (!templatTypeeManage.value) {
      message.error('请选择模板');
      return;
    }
    const systemUserTemp = systemUsereManage.value ? "1" : "2";
    location.href = `http://localhost:8080/WTSM/DownloadResumeServlet?resumeId=${resumeId.value}&resumeType=C&systemUser=${systemUserTemp}&template=${templatTypeeManage.value}&resumeName=1&realEnName=&screenWidth=${screenWidth}`
    handleCloseResumeUploadeManage();
  }
  //根据登录人的ID判断是否是NR38不能推荐
  const isNR38 = ref(true);
  const queryNrPositionId = () => {
    resumeDetailStore.queryNrPositionId().then(res => {
      if(res.code === 1){
        const resd = res.info[0];
        if (!resd || (resd.currentPositionId != 38 && resd.currentPositionId != 'NR/寻访员')) {
          isNR38.value = false;
        }
      }
    })
  }
  queryNrPositionId();
  const limitFlagRecommend = ref(true);
  const queryLimitFlagRecommend = () =>{
    if ((props.resumeData.limitFlag == 'OFFER' && props.resumeData.resumeStatus != '保证期中') ||
    (props.resumeData.limitFlag == 'OFFER' && props.resumeData.resumeStatus == '保证期中') ||
    props.resumeData.resumeStatus == '外包保护期中'
  ) {
    let limitType = '1';
    if (props.resumeData.resumeStatus == '外包保护期中') {
        limitType = '2';
    }
      resumeDetailStore.queryLimitFlagRecommend(limitType).then(res => {
      if(res.code === 1){
        limitFlagRecommend.value = false;
      } else {
        limitFlagRecommend.value = true;
      }
    })
    }
  }
  queryLimitFlagRecommend();
  //原始简历预览开始
    const orginalPathBlobPath = ref('');
    const orginalPathHeaderShow = ref(false);
    const handleResumeOrginalPath = (path) => {
      orginalPathBlobPath.value = path;
      orginalPathHeaderShow.value = true;
    };
    const handleOrginalPathClose = () => {
      orginalPathHeaderShow.value = false;
    };
</script>
<style lang="less" scoped>
  .resume_header {
    margin: 0 0px;
    padding: 5px 20px 15px;
    border-radius: 5px;
    border: 1px solid #ccc;
    box-shadow: 0 0 2px #cccc;
    position: sticky;
    background-color: #fff;
    z-index: 1;
    top: -10px;
  }
  .resume_h3 {
    margin: 10px 0 5px;
    font-size: 26px;
  }
  .resume_row {
    margin: 5px 0;
  }
  .resume_row_center {
    margin: 5px 0 10px;
  }
  .resume_info {
    display: flex;
    align-items: center;
  }
  .resume_tag_checked {
    margin-left: 5px;
    margin-top: 10px;
    margin-inline-end: 0;
    border-radius: 8px;
  }
  .resume_tag_checked_top {
    margin-top: 10px;
    margin-left: 5px;
    margin-inline-end: 0;
    border-radius: 8px;
  }
  .resume_tag {
    margin-left: 15px;
    margin-inline-end: 0;
    border-radius: 8px;
  }
  .resume_tag_source {
    margin-left: 5px;
    margin-inline-end: 0;
    border-radius: 8px;
  }
  .resume_tag_phone {
    color: #000;
    margin-left: 5px;
    margin-inline-end: 0;
    border-radius: 8px;
  }
  .tagspan {
    margin-inline-end: 4px;
    border-radius: 8px;
  }
  .tagspanOrange {
    background: linear-gradient(45deg, #fff7e6 88%, #f90202 0px);
    border-top-right-radius: 4px;
  }
  .tagspanGreen {
    background: linear-gradient(45deg, #f6ffed 88%, #f90202 0px);
    border-top-right-radius: 4px;
  }
  .tagspanWhite {
    background: linear-gradient(45deg, transparent 88%, #f90202 0);
    border-top-right-radius: 4px;
  }
  :deep(.resume_tag_phone > .anticon + span, .resume_tag_phone > span + .anticon) {
    margin-inline-start: 0px !important;
  }
 
</style>
