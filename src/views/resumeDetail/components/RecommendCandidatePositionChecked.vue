<template>
  <a-drawer
    :open="drawerVisible"
    title="推荐提示"
    :maskClosable="false"
    :keyboard="false"
    :closable="false"
    :width="drawerWidth"
    :bodyStyle="{ padding: '10px' }"
    :headerStyle="{ padding: '5px 18px 5px 12px' }"
    placement="right"
  >
    <template #extra>
      <CloseOutlined @click="handleColsePosition" />
    </template>
    <a-spin :spinning="spinning">
      <div class="content-container-detail">
        <div class="content-container">
          <!-- <a-divider :dashed="true" style="background-color: #0505050f; margin-top: 5px" /> -->
          <div class="resume_row_div">
            <a-row :gutter="24" class="resume_row">
              <a-col :span="24">
                <h4 class="resume_h4"> 推荐信息 </h4>
              </a-col>
            </a-row>
            <a-row :gutter="24" v-if="repeatRecommendFlag" class="resume_row">
              <a-col :span="24">
                <a-table
                  :columns="columns"
                  :data-source="dataSource"
                  :pagination="false"
                  size="small"
                >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'turnoverTime'">
                    <a-tag :title="record.turnoverTime">查看</a-tag>
                </template>
              </template>
              </a-table>
              </a-col>
            </a-row>
            <a-row :gutter="24" class="resume_row" style="margin-top: 10px" v-if="template">
              <a-col :span="24" class="resume_col">
                <h4 class="resume_h4"> 简历模板: </h4>
                <span style="padding-left: 5px">{{ template }}</span>
              </a-col>
            </a-row>
            <a-row :gutter="24" class="resume_row" style="margin-top: 10px" v-if="isVideoTemp">
              <a-col :span="24" class="resume_col" v-if="isVideoTemp == '1' || isVideoTemp == '3'">
                <h4 class="resume_h4" v-if="isVideoTemp == '1'"> 视频截图: </h4>
                <h4 class="resume_h4" v-if="isVideoTemp == '3'"> 生活照片: </h4>
                <span style="padding-left: 5px;" v-if="isVideoTemp == '1'">您推荐的职位要求顾问进行视频面试，且上传视频面试截图，请上传对应图片</span>
                <span style="padding-left: 5px;" v-if="isVideoTemp == '3'">您推荐的职位要求供候选人日常生活照片（必须为全身或半身）</span>
                <span style="padding-left: 5px;display: flex">
                  <a-upload 
                  v-model:file-list="videoFile" 
                  :max-count="1"
                  :before-upload="handleChangeFileUpload">
                  <a-tag class="excelPatha">照片上传</a-tag>
                    <!-- <a-button
                      size="small"
                      style="
                        background-color: #f0ad4e;
                        border-color: #eea236;
                        color: #fff;
                        margin-left: 12px;
                      "
                      ></a-button
                    > -->
                  </a-upload>
                </span>
              </a-col>
              <!-- <a-col :span="24" class="resume_col" v-if="isVideoTemp != '1'">
                <h4 class="resume_h4"> 视频截图: </h4>
                <span style="padding-left: 5px; display: flex">否</span>
              </a-col> -->
            </a-row>
             <a-row :gutter="24" class="resume_row" style="margin-top: 10px" v-if="isExcelTemp == '1'">
              <a-col :span="24" class="resume_col">
                <h4 class="resume_h4"> 表格上传: </h4>
                <span style="padding-left: 5px;">推荐候选人时需同时提交客户要求的Excel表格</span>
                <span style="padding-left: 5px;" v-if="excelPathTemp"><a-tag><a class="excelPatha" :href="excelPathTemp">Excel表格</a></a-tag></span>
                <span style="display: flex">
                  <a-upload 
                  v-model:file-list="excelFile" 
                  :max-count="1"
                  :before-upload="handleChangeExcelFileUpload">
                  <a-tag class="excelPatha">表格上传</a-tag>
                  </a-upload>
                </span>
              </a-col>
            </a-row>
            <a-row :gutter="24" class="resume_row" style="margin-top: 10px" v-if="description">
              <a-col :span="24" class="resume_col">
                <h4 class="resume_h4"> 推荐要求: </h4>
                <span style="padding-left: 5px; display: block"> {{ description }} </span>
              </a-col>
            </a-row>
            <a-row :gutter="24" class="resume_row" style="margin-top: 10px" v-if="false">
              <a-col :span="24" class="resume_col">
                <h4 class="resume_h4"> 推荐顾问: </h4>
                <a-radio-group
                  v-model:value="supportRecruitFlag"
                  style="margin-left: 5px;"
                  @change="handleSupportRecruitFlagChange"
                  :options="[{ value: '2', label: '本人推荐' }, { value: '1', label: '他人推荐 Jane Lyu' }]"
                />
              </a-col>
            </a-row>
          </div>
          <!-- <a-divider :dashed="true" style="background-color: #0505050f; margin-top: 5px" /> -->
          <div class="resume_row_div" v-if="repeatFlag == 1">
            <a-row :gutter="24" class="resume_row" v-if="repeatFlag == 1" style="margin-top: 10px">
              <a-col :span="24" class="resume_col">
                <h4 class="resume_h4">
                  推荐查重:
                  <a-tag color="green" class="resume_tag">通过</a-tag>
                  恭喜您查重通过，您可以继续推荐此候选人至当前品牌。
                </h4>
              </a-col>
            </a-row>
          </div>
          <!-- <a-row :gutter="24" class="resume_row" v-if="repeatFlag == 1">
          <a-col :span="24" class="resume_col_btn">
            <a-button
              type="primary"
              :loading="isloading"
              class="resume_btn"
              size="middle"
              @click="handleAddRecommend"
            >
              推荐
            </a-button>
          </a-col>
        </a-row> -->
          <div class="resume_row_div" v-if="repeatFlag == 22">
            <a-row :gutter="24" class="resume_row" style="margin-top: 10px">
              <a-col :span="24" class="resume_col">
                <h4 class="resume_h4">
                  推荐查重:
                  <a-tag color="red" class="resume_tag">限制</a-tag>
                </h4>
              </a-col>
              <a-col :span="24" class="resume_col">
                <span style="margin-left: 6%; margin-top: 5px" v-html="conflictRemark"></span>
              </a-col>
              <a-col style="margin-top: 5px" :span="24" class="resume_col">
                <h4 class="resume_h4">
                  Leader评估:
                  <a-select
                    v-model:value="leaderEvaluate"
                    :options="optionsLeaderEvaluate"
                    @change="handleLeaderEvaluate"
                    style="width: 440px"
                  ></a-select>
                </h4>
              </a-col>
            </a-row>
          </div>
          <!-- <a-row :gutter="24" class="resume_row" v-if="repeatFlag == 22">
          <a-col :span="24" class="resume_col_btn">
            <a-button
              v-if="!leaderEvaluateFlag"
              type="primary"
              class="resume_btn_evaluate"
              size="middle"
              @click="handleLeaderEvaluateFlag"
            >
              发起申诉
            </a-button>
            <a-button
              v-if="leaderEvaluateFlag"
              type="primary"
              :loading="isloading"
              class="resume_btn"
              size="middle"
              @click="handleRecommendConfirmAppeal"
            >
              发起申诉
            </a-button>
          </a-col>
        </a-row> -->
          <div class="resume_row_div" v-if="repeatFlag == 16">
            <a-row :gutter="24" class="resume_row" v-if="repeatFlag == 16" style="margin-top: 10px">
              <a-col :span="24" class="resume_col">
                <h4 class="resume_h4">
                  推荐查重:
                  <a-tag color="red" class="resume_tag">重复</a-tag>
                  您不能继续推荐此候选人，因为已经被其他小伙伴推荐过当前品牌哦，请查看下列推荐详情。
                </h4>
              </a-col>
              <a-col :span="12">
                <a-table
                  class="row_table"
                  :columns="columnsRecommendOut"
                  :data-source="dataSourceRecommendOut"
                  :locale="{ emptyText: '暂无推荐查重' }"
                  :pagination="false"
                  size="small"
                ></a-table>
              </a-col>
            </a-row>
          </div>
          <!-- 旧申诉理由区：已由 RecommendAppealReason 接管，代码保留回滚。
               块内含 HTML 注释，整体再注释会提前闭合，因此用 v-if="false" 停用 -->
          <div class="resume_row_div" v-if="false">
            <a-row :gutter="24" class="resume_row" v-if="repeatFlag == 2 || repeatFlag == 20" style="margin-top: 10px">
              <a-col :span="24" class="resume_col">
                <h4 class="resume_h4">
                  推荐查重:
                  <a-tag color="red" class="resume_tag">重复</a-tag>
                  您不能继续推荐此候选人，因为已经被其他小伙伴推荐过当前品牌哦，请查看下列推荐详情。
                </h4>
              </a-col>
              <a-col :span="24">
                <a-table
                  class="row_table"
                  :columns="columnsRecommend"
                  :data-source="dataSourceRecommend"
                  :locale="{ emptyText: '暂无推荐查重' }"
                  :pagination="false"
                  size="small"
                >
                  <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'recommendStatus'">
                      <span v-if="record.recommendStatus == 'HR拒绝'">HR简拒</span>
                      <span v-else-if="record.recommendStatus == 'HR通过'">HR简过</span>
                      <span
                        v-else-if="record.recommendStatus == '被动离职'"
                        title="保期未过-人才放弃"
                        >{{ record.recommendStatus }}</span
                      >
                      <span
                        v-else-if="record.recommendStatus == '企业放弃'"
                        title="保期未过-人才放弃"
                        >{{ record.recommendStatus }}</span
                      >
                      <span
                        v-else-if="record.recommendStatus == '个人放弃'"
                        title="未下OFFER-个人放弃"
                        >未下OFFER</span
                      >
                      <span
                        v-else-if="record.recommendStatus == '人才放弃'"
                        title="放弃入职-人才放弃"
                        >放弃入职</span
                      >
                      <span
                        v-else-if="record.recommendStatus == '企业放弃'"
                        title="放弃入职-企业放弃"
                        >企业放弃</span
                      >
                      <span v-else-if="record.recommendStatus == '面过企弃'">企业放弃</span>
                      <span
                        v-else-if="record.recommendStatus == '已OFFER背调问题'"
                        title="背调拒绝-已OFFER"
                        >背调拒绝</span
                      >
                      <span
                        v-else-if="record.recommendStatus == '背调问题'"
                        title="背调拒绝-未OFFER"
                        >背调拒绝</span
                      >
                      <span v-else-if="record.recommendStatus == '顾问通过'">企顾通过</span>
                      <span v-else-if="record.recommendStatus == '推荐顾问'">推荐人才</span>
                      <span v-else>{{ record.recommendStatus }}</span>
                    </template>
                    <!-- <template v-if="column.key === 'action'">
                    <a-button
                      type="primary"
                      :loading="isloading"
                      class="resume_btn"
                      size="small"
                      @click="handleRecommendConfirmAppeal"
                      v-if="record.action == 1"
                    >
                      发起申诉
                    </a-button>
                  </template> -->
                  </template>
                </a-table>
              </a-col>
            </a-row>
            <a-row :gutter="24" class="resume_row" style='overflow-y: auto;height: 295px;overflow-x: hidden;margin-top: 10px' v-if="repeatFlag == 2 || repeatFlag == 20">
              <a-col :span="24">
                <h4 class="resume_h4"> 申诉理由 </h4>
              </a-col>
              <a-radio-group
                v-model:value="recommendConfirmReason"
                @change="handleRecommendConfirmReason"
              >
                <a-col :span="24">
                  <div style='border: 1px solid #ccc;padding: 5px;border-radius: 5px;margin: 5px 0;'>
                  <div>{{ recommendConfirmReasonObjDetails[6] }}</div>
                  <div style="padding-left: 20px;">1）A公司a职位有2位以上的企顾对接 （企顾1和企顾2）；</div>
                  <div style="padding-left: 20px;">2）企顾1推荐流程终止；</div>
                  <div style="padding-left: 20px;">3）首次推荐顾问未在企顾1流程终止后1个工作日内重新推荐至企顾2；</div>
                  <div style="padding-left: 20px;">以上3点必须同时满足，方可选择此条理由申诉。</div>
                  <div style="font-weight: 700;"><a-radio :value="6">我的申诉同时满足以上3条内容，我选择此条申诉。</a-radio></div>
                  </div>
                </a-col>
                <a-col :span="24">
                  <div style='border: 1px solid #ccc;padding: 5px;border-radius: 5px;margin: 5px 0;'>
                  <div>{{ recommendConfirmReasonObjDetails[1] }}</div>
                  <div style="padding-left: 20px;">1）若同一个HR负责单个品牌或多个品牌；或同一品牌多个HR负责；</div>
                  <div style="padding-left: 20px;">2）申诉的职位在不同的城市；</div>
                  <div style="padding-left: 20px;">以上2点必须同时满足，方可选择此条理由申诉。</div>
                  <div style="font-weight: 700;"><a-radio :value="1">我的申诉同时满足以上2条内容，我选择此条申诉。</a-radio></div>
                  </div>
                </a-col>
                <a-col :span="24">
                  <div style='border: 1px solid #ccc;padding: 5px;border-radius: 5px;margin: 5px 0;'>
                  <div>{{ recommendConfirmReasonObjDetails[3] }}</div>
                  <div style="padding-left: 20px;">1）若a顾问推荐某候选人至A公司a职位，流程终止；</div>
                  <div style="padding-left: 20px;">2）流程终止时间大于10个自然日；</div>
                  <div style="padding-left: 20px;">3）申诉职位不能是a职位（指职位名称相同职位）；</div>
                  <div style="padding-left: 20px;">以上3点必须同时满足，方可选择此条理由申诉。</div>
                  <div style="font-weight: 700;"><a-radio :value="3">我的申诉同时满足以上3条内容，我选择此条申诉。</a-radio></div>
                  </div>
                </a-col>
                <a-col :span="24">
                  <div style='border: 1px solid #ccc;padding: 5px;border-radius: 5px;margin: 5px 0;'>
                  <div>{{ recommendConfirmReasonObjDetails[2] }}</div>
                  <div style="padding-left: 20px;">1）若A公司若存在多个品牌，并且由不同的HR负责；</div>
                  <div style="padding-left: 20px;">2）若A公司同一个品牌分为奥莱线和精品线，并且由不同的HR负责；</div>
                  <div style="padding-left: 20px;">以上2点满足任意1点，可选择此条理由申诉。</div>
                  <div style="font-weight: 700;"><a-radio :value="2">我的申诉满足以上第1条内容，我选择此条申诉。</a-radio></div>
                  <div style="font-weight: 700;"><a-radio :value="21">我的申诉满足以上第2条内容，我选择此条申诉。</a-radio></div>
                  </div>
                </a-col>
              </a-radio-group>
              <a-col v-if="recommendConfirmReasonFlag" :span="24">
                <a-textarea
                  :rows="7"
                  v-model:value="recommendConfirmReasonOther"
                  placeholder="请仔细填写申诉理由"
                ></a-textarea>
              </a-col>
              <a-col :span="24">
                注意:
                请仔细填写申诉理由，仅根据选择的申诉理由审核，若申诉理由不符或不匹配导致审核未通过，则此申诉将同步提醒原推荐顾问。
              </a-col>
              <a-col :span="24" style="padding-left: 39px">
                若候选人表示没有同意其他顾问推荐，请在系统首页发起工单“人才推荐”申请查询确认，不可直接发起申诉。
              </a-col>
            </a-row>
          </div>
          <!-- 重复推荐申诉：按四条制度自动判定（旧申诉理由区已停用，代码保留） -->
          <RecommendAppealReason
            v-if="repeatFlag == 2 || repeatFlag == 20"
            ref="appealReasonRef"
            v-model:open="appealVisible"
            :context="appealContext"
            :loading="appealContextLoading"
            :error="appealContextError"
            :repeat-flag="repeatFlag"
            @confirm="handleAppealConfirmed"
            @cancel="handleColsePosition"
          />
          <!-- 弹框关闭后留一个入口，避免顾问关掉判定面板就找不到申诉理由 -->
          <div
            v-if="(repeatFlag == 2 || repeatFlag == 20) && !appealVisible"
            class="resume_row_div"
          >
            <a-row :gutter="24" class="resume_row">
              <a-col :span="24" class="resume_col appeal-entry">
                <h4 class="resume_h4"> 申诉理由 </h4>
                <a-button type="primary" ghost @click="appealVisible = true"
                  >打开重复推荐申诉判定</a-button
                >
              </a-col>
            </a-row>
          </div>
          <!-- 申诉提交入口：简历预览未就绪时才在这里独立渲染，加载中先不露面，避免按钮与简历区脱节 -->
          <div
            v-if="
              (repeatFlag == 2 || repeatFlag == 20 || repeatFlag == 22) &&
              !resumeRecommendUploadFlag &&
              !previewLoading
            "
            class="resume_row_div"
          >
            <a-row :gutter="24" class="resume_row">
              <a-col :span="24" class="resume_col_btn">
                <a-button
                  type="primary"
                  ghost
                  size="large"
                  :loading="isloading"
                  @click="handleRecommendConfirmAppeal"
                >
                  简历准确无误，发起申诉
                </a-button>
              </a-col>
            </a-row>
          </div>
          <div
            v-else-if="(repeatFlag == 2 || repeatFlag == 20 || repeatFlag == 22) && previewLoading"
            class="resume_row_div"
          >
            <a-row :gutter="24" class="resume_row">
              <a-col :span="24" class="resume_col_btn appeal-loading-hint">
                <a-spin size="small" />
                <span>简历预览加载中，完成后在右侧底部提交申诉</span>
              </a-col>
            </a-row>
          </div>
        </div>
        <div class="content-container-pdf">
          <div class="resume_row_div fixed-warning">
            <div>
              <a-row :gutter="24" class="resume_row">
                <a-col :span="24"
                  >警告:
                  您推荐此候选人的同时，系统将自动生成Word及PDF简历发送至企业顾问，请仔细查下以下内容：</a-col
                >
              </a-row>
              <a-row :gutter="24" class="resume_row">
                <a-col :span="24" style="padding-left: 38px"
                  >1、请仔细检查简历内容，确保简历中人才信息、工作经历、业绩数据正确无误，无错别字等；</a-col
                >
              </a-row>
              <a-row :gutter="24" class="resume_row">
                <a-col :span="24" style="padding-left: 38px"
                  >2、若简历中有部分内容无需发送给客户，可在当前页面点击“开放”或“隐藏”按钮调整。</a-col
                >
              </a-row>
            </div>
          </div>
          <div class="resume_row_div" v-if="resumeRecommendUploadFlag">
            <ResumeRecommendUpload
              :repeatFlag="repeatFlag"
              @close="handleColsePosition"
              @handleAddRecommend="handleAddRecommend"
              @handleResumeRecommendRepeat="handleResumeRecommendRepeat"
              @handleRecommendConfirmAppeal="handleRecommendConfirmAppeal"
            />
          </div>
        </div>
      </div>
    </a-spin>
  </a-drawer>
  <!-- 查重/预检阶段推荐抽屉保持关闭，用全局 loading 给出反馈 -->
  <Teleport to="body">
    <div v-if="prechecking" class="recommend-prechecking">
      <a-spin size="large" />
    </div>
  </Teleport>
</template>
<script setup lang="ts">
  import { storeToRefs } from 'pinia';
  import { ref, onMounted, onBeforeUnmount } from 'vue';
  import { message, Upload } from 'ant-design-vue';
  import { CloseOutlined,CheckCircleFilled } from '@ant-design/icons-vue';
  import { formatToDateMinute } from '/@/utils/dateUtil';
  import type { UploadProps } from 'ant-design-vue';
  import ResumeRecommendUpload from './ResumeRecommendUpload.vue';
  import RecommendAppealReason from './recommendAppeal/index.vue';
  import { buildMockAppealContext } from './recommendAppeal/mockAppealContext';
  import type { AppealContext, AppealPayload } from './recommendAppeal/types';
  import { useResumeDetailStore } from '/@/store/modules/resumeDetail';
  const drawerWidth = ref(window.innerWidth * 1);
const loginVueUser: { loginName: ''; loginId: ''; loginTocken: ''; loginType: '' } = JSON.parse(
  localStorage.getItem('loginVueUser') || '{}',
);
  const supportRecruitFlag = ref("2");
  const supportRecruitId = ref("");
  const supportRecruitOptions = ref([
    {
      label: 'Jane Lyu',
      value: '8220',
    },
  ]);
  const handleSupportRecruitFlagChange = () => {
    if (supportRecruitFlag.value === '1') {
      supportRecruitId.value = '8220';
    } else {
      supportRecruitId.value = '';
    }
  };
  // Optional: Add window resize listener if you need dynamic updates
  const handleResize = () => {
    drawerWidth.value = window.innerWidth * 1;
  };

  onMounted(() => {
    window.addEventListener('resize', handleResize);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize);
  });

  const emit = defineEmits(['doHandlePagination']);
  const doHandlePagination = () => {
    emit('doHandlePagination');
  };
  const resumeDetailStore = useResumeDetailStore();
  const {
    recommendFlag,
    mappingId,
    resumeRecommendUploadFlag,
    resumeRecommendShowFlag,
    recommendPerson,
    repeatRecommendFlag,
    resumeTypeEnglish,
  } = storeToRefs(resumeDetailStore);
  // watch(repeatRecommendFlag, () => {
  //   if (!repeatRecommendFlag.value) {
  //     drawerWidth.value = window.innerWidth * 0.5;
  //   } else {
  //     handleResize();
  //   }
  // });
  const props = defineProps({
    userName: {
      type: String,
      required: true,
    },
  });
  const isloading = ref(false);
  const isVideo = ref(false);
  const spinning = ref(true);
  // 推荐抽屉的开合由查重结果决定：查重前不打开，避免先闪出空白页面
  const drawerVisible = ref(false);
  const prechecking = ref(false);
  const videoFile = ref<UploadProps['fileList']>([]);
  const excelFile = ref<UploadProps['fileList']>([]);
  const handleChangeFileUpload = (file) => {
    let isSize = file.size / 1024 / 1024 - 10 < 0;
    if (!isSize) {
      message.error('上传截图不能超过10MB');
      return Upload.LIST_IGNORE;
    } else {
      videoFile.value = [...(videoFile.value || []), file];
    }
    return false;
  };
  const handleChangeExcelFileUpload = (file) => {
    let isSize = file.size / 1024 / 1024 - 10 < 0;
    if (!isSize) {
      message.error('上传截图不能超过10MB');
      return Upload.LIST_IGNORE;
    } else {
      excelFile.value = [...(excelFile.value || []), file];
    }
    return false;
  };
  const repeatFlag = ref(0); //查重结果 0 查重中 1查重通过 2查重重复
  // 重复推荐申诉判定：组件实例与上下文状态
  type AppealReasonExposed = {
    requestSubmit: () => 'ok' | 'confirm' | 'blocked' | 'empty';
    buildPayload: () => AppealPayload | null;
    reset: () => void;
    resetConfirm: () => void;
  };
  const appealReasonRef = ref<AppealReasonExposed | null>(null);
  // 全屏申诉弹框显隐：关闭后由抽屉内的「打开重复推荐申诉判定」重新唤起
  const appealVisible = ref(false);
  const appealContext = ref<AppealContext | null>(null);
  const appealContextLoading = ref(false);
  const appealContextError = ref('');
  const columns = ref([
    {
      title: '姓名',
      dataIndex: 'userName',
      key: 'userName',
      ellipsis: true,
      width: 50,
    },
    {
      title: '城市',
      dataIndex: 'city',
      key: 'city',
      ellipsis: true,
      width: 30,
    },
    {
      title: '品牌',
      dataIndex: 'brand',
      key: 'brand',
      ellipsis: true,
      width: 80,
    },
    {
      title: '职位',
      dataIndex: 'jobTitle',
      key: 'jobTitle',
      ellipsis: true,
      width: 80,
    },
    {
      title: '商场',
      dataIndex: 'workPlace',
      key: 'workPlace',
      ellipsis: true,
      width: 60,
    },
    {
      title: '企顾',
      dataIndex: 'counselor',
      key: 'counselor',
      ellipsis: true,
      width: 55,
    },
    {
      title: '更新时间',
      dataIndex: 'turnoverTime',
      key: 'turnoverTime',
      ellipsis: true,
      width: 50,
    },
    {
      title: '余职',
      dataIndex: 'offerNum',
      key: 'offerNum',
      ellipsis: true,
      width: 30,
    },
  ]);
  const dataSource = ref([
    {
      userName: '',
      city: '',
      brand: '',
      jobTitle: '',
      workPlace: '',
      counselor: '',
      turnoverTime: '',
      offerNum: '',
    },
  ]);
  const template = ref('');
  const description = ref('');
  const isVideoTemp = ref('');
  const isExcelTemp = ref('');
  const excelPathTemp = ref('');
  const columnsRecommend = ref([
    {
      title: '城市',
      dataIndex: 'city',
      key: 'city',
      ellipsis: true,
      width: 30,
    },
    {
      title: '品牌',
      dataIndex: 'brand',
      key: 'brand',
      ellipsis: true,
      width: 50,
    },
    {
      title: '职位',
      dataIndex: 'position',
      key: 'position',
      ellipsis: true,
      width: 50,
    },
    {
      title: '推顾',
      dataIndex: 'recommendCounselor',
      key: 'recommendCounselor',
      ellipsis: true,
      width: 50,
    },
    {
      title: '推荐日期',
      dataIndex: 'recommendTime',
      key: 'recommendTime',
      ellipsis: true,
      width: 60,
    },
    {
      title: '企顾',
      dataIndex: 'counselor',
      key: 'counselor',
      ellipsis: true,
      width: 50,
    },
    {
      title: '当前状态',
      dataIndex: 'recommendStatus',
      key: 'recommendStatus',
      ellipsis: true,
      width: 50,
    },
    {
      title: '终止日期',
      dataIndex: 'endTime',
      key: 'endTime',
      ellipsis: true,
      width: 50,
    },
    // {
    //   title: '操作',
    //   dataIndex: 'action',
    //   key: 'action',
    //   ellipsis: true,
    //   width: 50,
    // },
  ]);
  const dataSourceRecommend = ref([
    {
      city: '',
      brand: '',
      position: '',
      recommendCounselor: '',
      recommendTime: '',
      counselor: '',
      recommendStatus: '',
      endTime: '',
    },
  ]);
  const columnsRecommendOut = ref([
    {
      title: '城市',
      dataIndex: 'city',
      key: 'city',
      ellipsis: true,
      width: 30,
    },
    {
      title: '品牌',
      dataIndex: 'brand',
      key: 'brand',
      ellipsis: true,
      width: 50,
    },
    {
      title: '推荐日期',
      dataIndex: 'endTime',
      key: 'endTime',
      ellipsis: true,
      width: 50,
    },
  ]);
  const dataSourceRecommendOut = ref([
    {
      city: '',
      brand: '',
      endTime: '',
    },
  ]);
  const conflictId = ref('');
  const conflictRemark = ref('');
  const conflictRemarkShow = ref('');
  // 查重22（客户限制）返回的品牌信息：仅保存不展示，供后续提交/复核取用
  const limitBrandId = ref('');
  const limitBrandName = ref('');
  const templateType = ref('');
  const screenWidth = Math.round(window.screen.width * window.devicePixelRatio);
  const recommendPersonTemp20 = ref({});
  // 推荐请求序号：抽屉关闭或切换职位后，丢弃在途的简历预览回填
  const requestSeq = ref(0);
  const previewLoading = ref(false);
  // 关闭信号（含父级或其他地方置 false）时同步收起抽屉与预检 loading
  watch(recommendFlag, (value) => {
    if (!value) {
      drawerVisible.value = false;
      prechecking.value = false;
    }
  });
  watch(
    () => recommendPerson.value,
    () => {
      requestSeq.value += 1;
      previewLoading.value = false;
      // 查重结果出来前先不展示抽屉，只转圈
      drawerVisible.value = false;
      prechecking.value = true;
      dataSource.value = [
        {
          userName: props.userName,
          city: recommendPerson.value?.city,
          brand: recommendPerson.value?.brand,
          jobTitle: recommendPerson.value?.jobTitle,
          workPlace: recommendPerson.value?.workPlace,
          counselor: recommendPerson.value?.counselor,
          turnoverTime: recommendPerson.value?.turnoverTime,
          offerNum: recommendPerson.value?.offerNum,
        },
      ];
      resumeDetailStore.queryCandidatePositionRequest(recommendPerson.value?.id).then((res) => {
        if (!res || res.code != 1 || !res.info) {
          // 拿不到职位推荐要求就没有可展示或可提交的内容，直接收尾
          prechecking.value = false;
          message.error((res && res.info) || '职位推荐要求加载失败，请重试');
          handleColsePosition();
          return;
        }
        if (res.code == 1) {
          if (res.info) {
            recommendPersonTemp20.value = {
              id: res.info?.id,
              brand: res.info?.brand,
              bId: res.info?.bId,
              mId: res.info?.mId,
              city: res.info?.city,
              workPlace: res.info?.workPlace,
              jobTitle: res.info?.jobTitle,
              positionsId: res.info?.positionsId,
              counselor: res.info?.counselor,
              companyName: res.info?.companyName,
              recruitId: res.info?.recruitId,
              secret: res.info?.secret,
              secretBrand: res.info?.secretBrand,
              secretCompany: res.info?.secretCompany,
            };
            template.value = res.info.template == '0' ? '优态' : '我推';
            isExcelTemp.value = res.info.isExcel;
            excelPathTemp.value = res.info.excelPath;
            isVideoTemp.value = res.info.isVideo;
            isVideo.value = (res.info.isVideo == '1' || res.info.isVideo == '3') ? true : false;
            description.value = res.info.description;
            templateType.value = res.info.template;
            let resumeLanguage = res.info.resumeLanguage;
            if (resumeLanguage == 'C' && resumeTypeEnglish.value == '1') {
              // 语言不一致属于阻断，先收掉预检 loading 再弹提示
              prechecking.value = false;
              message.success({
    icon: () => null, // 隐藏默认图标
    content: () => h('div', [
        h('div', { 
            style: { 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '265px',
                padding: '8px'
            } 
        }, [
            h('div', { 
                style: { 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '10px',
                    marginBottom: '15px'
                } 
            }, [
                h('div', { 
                    style: { 
                        fontWeight: 'bold',
                        color: '#52c41a',
                        fontSize: '13px',
                    } 
                }, '当前简历是英文,职位推荐要求是中文'),
                h(CheckCircleFilled, { 
                    style: { 
                        color: '#52c41a',
                        fontSize: '16px' 
                    } 
                }),
            ]),
            h('a-button', {
                type: 'primary',
                danger: true,
                size: 'small',
                style: { 
                    cursor: 'pointer',
                    width: '50%',
                    borderRadius: '24px',
                    padding: '4px 8px',
                    color: '#ffffff',
                    marginBottom: '10px',
                    backgroundColor: '#ff4d4f'
                },
                onClick: () => {
                   spinning.value = false;
                    handleColsePosition();
                    message.destroy();
                }
            }, '关闭')
        ])
    ]),
    duration: 0
              });
              return;
            }
            if (resumeLanguage == 'E' && resumeTypeEnglish.value != '1') {
              prechecking.value = false;
              message.success({
    icon: () => null, // 隐藏默认图标
    content: () => h('div', [
        h('div', { 
            style: { 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '265px',
                padding: '8px'
            } 
        }, [
            h('div', { 
                style: { 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '10px',
                    marginBottom: '15px'
                } 
            }, [
                h('div', { 
                    style: { 
                        fontWeight: 'bold',
                        color: '#52c41a',
                        fontSize: '13px',
                    } 
                }, '当前简历是中文,职位推荐要求是英文'),
                h(CheckCircleFilled, { 
                    style: { 
                        color: '#52c41a',
                        fontSize: '16px' 
                    } 
                }),
            ]),
            h('a-button', {
                type: 'primary',
                danger: true,
                size: 'small',
                style: { 
                    cursor: 'pointer',
                    width: '50%',
                    borderRadius: '24px',
                    padding: '4px 8px',
                    color: '#ffffff',
                    marginBottom: '10px',
                    backgroundColor: '#ff4d4f'
                },
                onClick: () => {
                   spinning.value = false;
                    handleColsePosition();
                    message.destroy();
                }
            }, '关闭')
        ])
    ]),
    duration: 0
              });
                return;
            }
            // 先查重：只依赖职位行与 mappingId，不必等简历预览（PDF/Word）生成
            if (repeatRecommendFlag.value) {
              handleCheckCandidateRecommendRepeat();
            } else {
              // 重新推荐不做查重，直接展示抽屉并加载简历预览供提交使用
              prechecking.value = false;
              drawerVisible.value = true;
              loadResumePreview();
            }
          }
        }
      });
    },
  );
  /**
   * 拉取重复推荐申诉判定上下文（只读接口，判定在前端完成）。
   * 接口异常时：生产环境只报错，开发环境回退本地数据便于联调。
   */
  const fetchAppealContext = async () => {
    const person: any =
      repeatFlag.value == 20 ? recommendPersonTemp20.value : recommendPerson.value;
    appealVisible.value = true;
    appealContextLoading.value = true;
    appealContextError.value = '';
    try {
      const res = await resumeDetailStore.queryRecommendAppealContext({
        id: person?.id,
        bId: person?.bId,
        mId: person?.mId,
        city: person?.city,
        positionsId: person?.positionsId,
        counselor: person?.counselor,
        counselorId: person?.counselorId,
        recruitId: person?.recruitId,
        companyName: person?.companyName,
        conflictId: conflictId.value,
        // 推荐职位列表入口的行对象不带 cId，统一回退到 store 的 mappingId（query-cId-byResumeId 写入）
        cId: recommendPerson.value?.cId || resumeDetailStore.mappingId,
        rid: recommendPerson.value?.rid,
      });
      if (res && res.code == 1 && res.info) {
        const info = res.info as AppealContext;
        /* 保密标记来自推荐职位表格行：仅展示层遮罩，判定仍用接口真实值 */
        if (info.target) {
          info.target.secret = person?.secret;
          info.target.secretBrand = person?.secretBrand;
          info.target.secretCompany = person?.secretCompany;
        }
        appealContext.value = info;
        return;
      }
      if (!import.meta.env.DEV) {
        appealContextError.value = (res && res.info) || '判定数据加载失败，请关闭后重试';
        return;
      }
      appealContext.value = buildMockAppealContext({
        positionId: person?.positionsId,
        positionName: person?.jobTitle,
        brandId: person?.bId,
        brandName: person?.brand,
        cityId: person?.city,
        cityName: person?.city,
        companyId: person?.mId,
        companyName: person?.companyName,
        counselor: person?.counselor,
        counselorId: person?.counselorId,
        applicantId: loginVueUser?.loginId,
        applicantName: loginVueUser?.loginName,
        candidateId: recommendPerson.value?.cId,
        candidateName: props.userName,
      });
    } catch (e) {
      appealContextError.value = '判定数据加载失败，请关闭后重试';
    } finally {
      appealContextLoading.value = false;
    }
  };
  /**
   * 加载简历预览（PDF/Word）。查重通过或重新推荐时才需要，
   * 重复/限制场景不再白跑一次预览生成。
   */
  const loadResumePreview = () => {
    const seq = ++requestSeq.value;
    previewLoading.value = true;
    spinning.value = true;
    resumeDetailStore
      .queryResumeByResumeId(
        templateType.value,
        screenWidth,
        recommendPerson.value?.id,
        recommendPerson.value?.bId,
      )
      .then((res) => {
        if (seq !== requestSeq.value) {
          // 过期响应：清掉 store 里被顺手写入的预览标记，避免下次打开残留
          resumeDetailStore.$patch({
            resumeRecommendUploadFlag: false,
            resumeRecommendUploadData: {},
          });
          return;
        }
        if (!res || res.code != 1) {
          message.error(res?.info || '简历预览加载失败，请重试');
        }
      })
      .catch(() => {
        if (seq === requestSeq.value) {
          message.error('简历预览加载失败，请重试');
        }
      })
      .finally(() => {
        if (seq === requestSeq.value) {
          previewLoading.value = false;
          spinning.value = false;
        }
      });
  };
  /**
   * 申诉场景默认不加载简历预览，顾问点「确认开放」后再按需拉取，
   * 保证提交前仍能看到简历（开放/隐藏仍可在预览区调整）。
   */
  const handleAppealConfirmed = () => {
    if (resumeRecommendUploadFlag.value || previewLoading.value) return;
    loadResumePreview();
  };
  const handleCheckCandidateRecommendRepeat = () => {
    spinning.value = true;
    resumeDetailStore
      .checkCandidateRecommendRepeat({
        ...recommendPerson.value,
        recommendId: mappingId.value,
      })
      .then((data) => {
        if (!data) {
          // 接口异常时拦截器不 reject，这里兜底避免读属性抛错
          prechecking.value = false;
          message.error('推荐资格校验失败，请重试');
          return;
        }
        if (data.code == 1) {
          repeatFlag.value = 1;
          // 查重通过：直接展示推荐页，简历预览在抽屉内继续转圈加载
          prechecking.value = false;
          drawerVisible.value = true;
          loadResumePreview();
          return;
        }
        spinning.value = false;
        prechecking.value = false;
        // 2/16/17/20/22 都有可展示内容，直接打开抽屉对应区域
        if (
          data.code == 2 ||
          data.code == 16 ||
          data.code == 17 ||
          data.code == 20 ||
          data.code == 22
        ) {
          drawerVisible.value = true;
        }
        if (data.code == 2) {
          repeatFlag.value = 2;
          conflictId.value = data.info.conflictId;
          dataSourceRecommend.value = [
            {
              city: data.info.city,
              brand: data.info.brand,
              position: data.info.position,
              recommendCounselor: data.info.recommendCounselor,
              recommendTime: formatToDateMinute(data.info.recommendTime),
              counselor: data.info.counselor,
              recommendStatus: data.info.recommendStatus,
              endTime: data.info.endTime ? formatToDateMinute(data.info.endTime) : '',
            },
          ];
          fetchAppealContext();
        } else if (data.code == 17) {
          repeatFlag.value = 2;
          if (data.info && data.info.length > 0) {
            conflictId.value = data.info[0].ID;
            dataSourceRecommend.value = [
              {
                city: data.info[0].CITY,
                brand: data.info[0].BRAND,
                position: data.info[0].POSITIONS,
                recommendCounselor: data.info[0].COUNSELOR,
                recommendTime: formatToDateMinute(data.info[0].RECOMMEND_TIME),
                counselor: data.info[0].COUNSELOR,
                recommendStatus: data.info[0].RECOMMEND_STATUS,
                endTime: data.info[0].RECOMMEND_TIME
                  ? formatToDateMinute(data.info[0].RECOMMEND_TIME)
                  : '',
              },
            ];
            fetchAppealContext();
          }
        } else if (data.code == 16) {
          repeatFlag.value = 16;
          if (data.info && data.info.length > 0) {
            dataSourceRecommendOut.value = [
              {
                city: data.info[0].city,
                brand: data.info[0].brand,
                endTime: data.info[0].recommendTime
                  ? formatToDateMinute(data.info[0].recommendTime)
                  : '',
              },
            ];
            console.log(dataSourceRecommendOut.value);
          }
        } else if (data.code == 3) {
          message.error('您30天内有该候选人推荐过该候选人给同一HR，并且超时关闭，本次不能推荐');
          handleColsePosition();
        } else if (data.code == 15) {
          message.error('新发布的职位,15分钟内不能推荐');
          handleColsePosition();
        } else if (data.code == 4) {
          message.error('重启流程保护中，无法推荐');
          handleColsePosition();
        } else if (data.code == 22) {
          repeatFlag.value = 22;
          // 后端 info 已改为 {leaderName, brandId, brandName}，兼容旧字符串格式
          const limitInfo = typeof data.info === 'object' && data.info ? data.info : {};
          const leaderName = typeof data.info === 'object' ? limitInfo.leaderName : data.info;
          limitBrandId.value = limitInfo.brandId ?? '';
          limitBrandName.value = limitInfo.brandName ?? '';
          conflictRemarkShow.value = `此公司在职人员推荐受到限制，需上报直属Leader沟通评估，直属Leader同意后方可提交申诉，并注明：此次推荐本人可掌控投诉风险，且直属 Leader(${leaderName})已做评估审核，同意此次推荐;`;
          conflictRemark.value = `此公司在职人员推荐受到限制，需上报直属Leader沟通评估，直属Leader同意后方可提交申诉，<br/>
            并注明：此次推荐本人可掌控投诉风险，且直属 Leader(${leaderName})已做评估审核，同意此次推荐;`;
          conflictId.value = '';
          // 客户限制场景没有申诉判定面板，直接加载简历预览供顾问核对
          loadResumePreview();
        } else {
          message.error(data.info);
          handleColsePosition();
        }
      })
      .catch(() => {
        if (!previewLoading.value) {
          spinning.value = false;
        }
        message.error('查重失败，请重试');
      })
      .finally(() => {
        // 查重通过时 loading 交给简历预览收尾，这里不能提前关掉
        if (!previewLoading.value) {
          spinning.value = false;
        }
      });
  };
  const handleColsePosition = () => {
    // 作废在途的简历预览请求，避免关闭抽屉后仍回填 store
    requestSeq.value += 1;
    previewLoading.value = false;
    prechecking.value = false;
    drawerVisible.value = false;
    resumeDetailStore.$patch({
      recommendFlag: false,
      resumeRecommendUploadFlag: false,
      resumeRecommendShowFlag: false,
    });
    isloading.value = false;
    // 复位为初始态：下次打开抽屉时先显示 loading，避免短暂渲染空内容
    spinning.value = true;
    repeatFlag.value = 0;
    template.value = '';
    description.value = '';
    isVideoTemp.value = '';
    isExcelTemp.value = '';
    excelPathTemp.value = '';
    conflictId.value = '';
    limitBrandId.value = '';
    limitBrandName.value = '';
    isVideo.value = false;
    videoFile.value = [];
    excelFile.value = [];
    recommendConfirmReason.value = '';
    recommendConfirmReasonOther.value = '';
    recommendConfirmReasonFlag.value = false;
    appealReasonRef.value?.reset?.();
    appealVisible.value = false;
    appealContext.value = null;
    appealContextError.value = '';
    appealContextLoading.value = false;
  };

  const recommendConfirmReasonObjDetails = ref({
    '1': '2.若同一个HR负责单个品牌或多个品牌，或同一品牌多个HR负责，职位在不同的城市，a顾问推荐候选人至a城市a品牌a职位，则其他顾问可以推荐此候选人至其它城市任意品牌的任意职位；',
    '2': '4.若A公司若存在多个品牌，并且由不同的HR负责，则其他顾问可推荐此候选人至A公司其他HR负责的品牌任何职位；（若同品牌分为奥莱线和精品线，由不同的HR负责，也适用此条规则）；',
    '3': '3.若a顾问推荐某候选人至A公司a职位，出现流程终止且流程终止时间大于10个自然日，则其他顾问可以推荐此候选人至A公司除a职位外的任何职位；',
    '6': '1.若A公司a职位有2位或以上的企业顾问共同对接（企顾1和企顾2），企顾1推荐流程终止后（企顾1推荐流程未终止前，a顾问无法推荐此候选人至企顾2），a顾问可以将此候选人推荐至企顾2，若a顾问超过1个工作日未将此候选人推荐至企顾2，则其他顾问可以推荐此候选人至企顾2；',
  });
   const recommendConfirmReasonObjDetailsTemp = ref({
    '1': '若同一个HR负责单个品牌或多个品牌，或同一品牌多个HR负责，职位在不同的城市，a顾问推荐候选人至a城市a品牌a职位，则其他顾问可以推荐此候选人至其它城市任意品牌的任意职位；1）若同一个HR负责单个品牌或多个品牌；或同一品牌多个HR负责；2）申诉的职位在不同的城市；以上2点必须同时满足，方可选择此条理由申诉。我的申诉同时满足以上2条内容，我选择此条申诉。',
    '2': '若A公司若存在多个品牌，并且由不同的HR负责，则其他顾问可推荐此候选人至A公司其他HR负责的品牌任何职位；（若同品牌分为奥莱线和精品线，由不同的HR负责，也适用此条规则）；1）若A公司若存在多个品牌，并且由不同的HR负责；2）若A公司同一个品牌分为奥莱线和精品线，并且由不同的HR负责；以上2点满足任意1点，可选择此条理由申诉。我的申诉满足以上第1条内容，我选择此条申诉。',
    '21': '若A公司若存在多个品牌，并且由不同的HR负责，则其他顾问可推荐此候选人至A公司其他HR负责的品牌任何职位；（若同品牌分为奥莱线和精品线，由不同的HR负责，也适用此条规则）；1）若A公司若存在多个品牌，并且由不同的HR负责；2）若A公司同一个品牌分为奥莱线和精品线，并且由不同的HR负责；以上2点满足任意1点，可选择此条理由申诉。我的申诉满足以上第2条内容，我选择此条申诉。',
    '3': '若a顾问推荐某候选人至A公司a职位，出现流程终止且流程终止时间大于10个自然日，则其他顾问可以推荐此候选人至A公司除a职位外的任何职位；1）若a顾问推荐某候选人至A公司a职位，流程终止；2）流程终止时间大于10个自然日；3）申诉职位不能是a职位（指职位名称相同职位）；以上3点必须同时满足，方可选择此条理由申诉。我的申诉同时满足以上3条内容，我选择此条申诉。',
    '6': '若A公司a职位有2位或以上的企业顾问共同对接（企顾1和企顾2），企顾1推荐流程终止后（企顾1推荐流程未终止前，a顾问无法推荐此候选人至企顾2），a顾问可以将此候选人推荐至企顾2，若a顾问超过1个工作日未将此候选人推荐至企顾2，则其他顾问可以推荐此候选人至企顾2；1）A公司a职位有2位以上的企顾对接 （企顾1和企顾2）；2）企顾1推荐流程终止；3）首次推荐顾问未在企顾1流程终止后1个工作日内重新推荐至企顾2；以上3点必须同时满足，方可选择此条理由申诉。我的申诉同时满足以上3条内容，我选择此条申诉。',
  });
  // const recommendConfirmReasonObjDetailsTemp = ref({
  //   '1': '若同一个HR负责单个品牌或多个品牌，或同一品牌多个HR负责，职位在不同的城市，a顾问推荐候选人至a城市a品牌a职位，则其他顾问可以推荐此候选人至其它城市任意品牌的任意职位；',
  //   '2': '若A公司若存在多个品牌，并且由不同的HR负责，则其他顾问可推荐此候选人至A公司其他HR负责的品牌任何职位；（若同品牌分为奥莱线和精品线，由不同的HR负责，也适用此条规则）；',
  //   '3': '若a顾问推荐某候选人至A公司a职位，出现流程终止且流程终止时间大于10个自然日，则其他顾问可以推荐此候选人至A公司除a职位外的任何职位；',
  //   '6': '若A公司a职位有2位或以上的企业顾问共同对接（企顾1和企顾2），企顾1推荐流程终止后（企顾1推荐流程未终止前，a顾问无法推荐此候选人至企顾2），a顾问可以将此候选人推荐至企顾2，若a顾问超过1个工作日未将此候选人推荐至企顾2，则其他顾问可以推荐此候选人至企顾2；',
  //   '5': '其他；(填写理由时，请注意确认是否可以申诉，申诉失败将提醒原推荐顾问跟进)；',
  // });
  const recommendConfirmReason = ref('');
  const recommendConfirmReasonOther = ref('');
  const recommendConfirmReasonFlag = ref(false);
  const handleRecommendConfirmReason = (e) => {
    if (e.target.value == '5') {
      recommendConfirmReasonFlag.value = true;
    } else {
      recommendConfirmReasonFlag.value = false;
    }
    recommendConfirmReason.value = e.target.value;
  };
  const leaderEvaluateFlag = ref(false);
  const leaderEvaluate = ref('');
  const optionsLeaderEvaluate = ref([
    { label: '', value: '' },
    {
      label: '我已经与直属Leader沟通，且直属Leader评估后同意此次推荐',
      value: '我已经与直属Leader沟通，且直属Leader评估后同意此次推荐',
    },
  ]);
  const handleLeaderEvaluate = () => {
    leaderEvaluateFlag.value = true;
  };
  const handleLeaderEvaluateFlag = () => {
    message.warning('请先选择Leader评估');
  };
  const handleRecommendConfirmAppeal = () => {
    // 重复推荐 / 重复申诉：理由选择与责任口径由新判定组件接管，旧单选不再校验
    const useNewAppeal = repeatFlag.value == 2 || repeatFlag.value == 20;
    let appealPayload: AppealPayload | null = null;
    // 申诉功能
    if (
      !useNewAppeal &&
      repeatFlag.value != 22 &&
      (!recommendConfirmReason.value ||
        (recommendConfirmReason.value == '5' && !recommendConfirmReasonOther.value))
    ) {
      // 提示请填写申诉理由
      message.warning('请填写申诉理由');
      return;
    }
    if (isVideo.value && videoFile?.value?.length == 0) {
      if (isVideoTemp.value == '1') {
        message.warning('请上传视频面试截图');
      } else {
        message.warning('请上传生活照片');
      }
      return;
    }
    if (isVideo.value && !/\.(jpg|png|jpeg)$/.test(videoFile?.value[0]?.name.toLowerCase())) {
      if (isVideoTemp.value == '1') {
        message.warning('请上传图片格式的视频面试截图');
      } else {
        message.warning('请上传图片格式的生活照片');
      }
      videoFile.value = [];
      return;
    }
   if (isExcelTemp.value == '1' && excelFile?.value?.length == 0) {
      message.warning('请上传表格');
      return;
    }
    if ((isExcelTemp.value == '1') && !/\.(xls|xlsx)$/.test(excelFile?.value[0]?.name.toLowerCase())) {
      message.warning('请上传表格格式的表格');
      excelFile.value = [];
      return;
    }
    // 新判定组件卡关：未选可申诉理由或未确认责任口径时，不进入提交
    if (useNewAppeal) {
      if (!appealReasonRef.value) {
        message.warning('申诉判定组件未就绪，请稍后重试');
        return;
      }
      const state = appealReasonRef.value.requestSubmit();
      if (state !== 'ok') return;
      appealPayload = appealReasonRef.value.buildPayload();
      if (!appealPayload) {
        message.warning('申诉信息不完整，请重新选择申诉理由');
        return;
      }
    }
    let appealRemark = '';
    let appealType = '重复推荐';
    if (useNewAppeal && appealPayload) {
      // 申诉原因 = 所选规则的制度原文 + 声明语（如「我的申诉满足以上第1条内容…」）
      appealRemark = appealPayload.remark;
      appealType = appealPayload.appealType;
    } else if (repeatFlag.value != 22) {
      appealRemark =
        recommendConfirmReason.value == '5'
          ? recommendConfirmReasonOther.value
          : recommendConfirmReasonObjDetailsTemp.value[recommendConfirmReason.value];
    } else {
      appealRemark = conflictRemarkShow.value;
      appealType = '客户限制';
    }
    let tt = 'youtai';
    if (templateType.value != '0') {
        tt = 'wotui';
    }
    let formData = {
      template: tt,
      supportRecruitId: supportRecruitId.value,
      supportRealNameEn: supportRecruitOptions.value.find(item => item.value == supportRecruitId.value)?.label,
      id: recommendPerson.value?.id,
      brand: recommendPerson.value?.brand,
      bId: recommendPerson.value?.bId,
      mId: recommendPerson.value?.mId,
      city: recommendPerson.value?.city,
      workPlace: recommendPerson.value?.workPlace,
      jobTitle: recommendPerson.value?.jobTitle,
      positionsId: recommendPerson.value?.positionsId,
      counselor: recommendPerson.value?.counselor,
      recommendId: '',
      companyName: recommendPerson.value?.companyName,
      conflictId: conflictId.value,
      appealType: appealType,
      // 查重22（客户限制）返回的限制品牌：仅22场景有值，其余场景为空串
      limitBrandId: limitBrandId.value,
      limitBrandName: limitBrandName.value,
      recruitId: recommendPerson.value?.recruitId,
      appealRemark: appealRemark,
      // 新判定组件产出：旧后端未接收时会静默丢弃，不影响原有字段
      appealRuleId: appealPayload ? appealPayload.ruleId : '',
      appealDeclare: appealPayload ? appealPayload.declare : '',
      manualConfirms: appealPayload ? JSON.stringify(appealPayload.manualConfirms) : '',
      appealSnapshot: appealPayload ? JSON.stringify(appealPayload.snapshot) : '',
      file: isVideo.value ? videoFile.value[0] : '',
      file2: (isExcelTemp.value == '1') ? excelFile.value[0] : '',
    };
    if (repeatFlag.value == 20) {
        formData = {
          ...formData,
          id: recommendPersonTemp20.value?.id,
      brand: recommendPersonTemp20.value?.brand,
      bId: recommendPersonTemp20.value?.bId,
      mId: recommendPersonTemp20.value?.mId,
      city: recommendPersonTemp20.value?.city,
      workPlace: recommendPersonTemp20.value?.workPlace,
      jobTitle: recommendPersonTemp20.value?.jobTitle,
      positionsId: recommendPersonTemp20.value?.positionsId,
      counselor: recommendPersonTemp20.value?.counselor,
      companyName: recommendPersonTemp20.value?.companyName,
      recruitId: recommendPersonTemp20.value?.recruitId,
        }
    }
    isloading.value = true;
    spinning.value = true;
    resumeDetailStore.addCandidateRecommendAppeal(formData).then((res) => {
      if (res.code == 1) {
        recommendConfirmReason.value = '';
        recommendConfirmReasonOther.value = '';
        recommendConfirmReasonFlag.value = false;
        supportRecruitId.value = '';
        supportRecruitFlag.value = '2';
        appealReasonRef.value?.reset?.();
        appealVisible.value = false;
 message.success({
    icon: () => null, // 隐藏默认图标
    content: () => h('div', [
        h('div', { 
            style: { 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '200px',
                padding: '8px'
            } 
        }, [
            h('div', { 
                style: { 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '10px',
                    marginBottom: '15px'
                } 
            }, [
                h('div', { 
                    style: { 
                        fontWeight: 'bold',
                        color: '#52c41a',
                        fontSize: '13px',
                    } 
                }, '申诉成功等待审核'),
                h(CheckCircleFilled, { 
                    style: { 
                        color: '#52c41a',
                        fontSize: '16px' 
                    } 
                }),
            ]),
            h('a-button', {
                type: 'primary',
                danger: true,
                size: 'small',
                style: { 
                    cursor: 'pointer',
                    width: '50%',
                    borderRadius: '24px',
                    padding: '4px 8px',
                    color: '#ffffff',
                    marginBottom: '10px',
                    backgroundColor: '#ff4d4f'
                },
                onClick: () => {
                   spinning.value = false;
                    handleColsePosition();
                    message.destroy();
                }
            }, '关闭')
        ])
    ]),
    duration: 0
});
       
        //resumeDetailStore.addCandidateRecommendPdfAppeal(tt, res.info) .then(res => {});
        doHandlePagination();
        //message.success('申诉成功等待审核');
        leaderEvaluateFlag.value = false;
      } else if (res.code == 2) {
        message.error('此候选人已在申诉中未审核');
        appealReasonRef.value?.resetConfirm?.();
      } else {
        message.error(res.info);
        appealReasonRef.value?.resetConfirm?.();
      }
      isloading.value = false;
      spinning.value = false;
    });
  };
  const handleAddRecommend = () => {
    //console.log(videoFile.value[0]);
    if (isVideo.value && videoFile?.value?.length == 0) {
      if (isVideoTemp.value == '1') {
        message.warning('请上传视频面试截图');
      } else {
        message.warning('请上传生活照片');
      }
      return;
    }
    if (isVideo.value && !/\.(jpg|png|jpeg)$/.test(videoFile?.value[0]?.name.toLowerCase())) {
      if (isVideoTemp.value == '1') {
        message.warning('请上传图片格式的视频面试截图');
      } else {
        message.warning('请上传图片格式的生活照片');
      }
      videoFile.value = [];
      return;
    }
   if (isExcelTemp.value == '1' && excelFile?.value.length == 0) {
      message.warning('请上传表格');
      return;
    }
    if ((isExcelTemp.value == '1') && !/\.(xls|xlsx)$/.test(excelFile?.value[0]?.name.toLowerCase())) {
      message.warning('请上传表格格式的表格');
      excelFile.value = [];
      return;
    }
    let tt = 'youtai';
    if (templateType.value != '0') {
        tt = 'wotui';
    }
    let formData = {
      supportRecruitId: supportRecruitId.value,
      supportRealNameEn: supportRecruitOptions.value.find(item => item.value == supportRecruitId.value)?.label,
      template: tt,
      id: recommendPerson.value?.id,
      brand: recommendPerson.value?.brand,
      bId: recommendPerson.value?.bId,
      mId: recommendPerson.value?.mId,
      city: recommendPerson.value?.city,
      workPlace: recommendPerson.value?.workPlace,
      jobTitle: recommendPerson.value?.jobTitle,
      positionsId: recommendPerson.value?.positionsId,
      counselor: recommendPerson.value?.counselor,
      recommendId: mappingId.value,
      companyName: recommendPerson.value?.companyName,
      recruitId: recommendPerson.value?.recruitId,
      file: isVideo.value ? videoFile.value[0] : '',
      file2: (isExcelTemp.value == '1') ? excelFile.value[0] : '',
    };
    isloading.value = true;
    spinning.value = true;
    resumeDetailStore.addCandidateRecommend(formData).then((res) => {
      if (res.code == 1) {
        // message.success('推荐成功');
        doHandlePagination();
        supportRecruitId.value = '';
        supportRecruitFlag.value = '2';
         message.success({
    icon: () => null, // 隐藏默认图标
    content: () => h('div', [
        h('div', { 
            style: { 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '200px',
                padding: '8px'
            } 
        }, [
            h('div', { 
                style: { 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '10px',
                    marginBottom: '15px'
                } 
            }, [
                h('div', { 
                    style: { 
                        fontWeight: 'bold',
                        color: '#52c41a',
                        fontSize: '13px',
                    } 
                }, '推荐成功'),
                h(CheckCircleFilled, { 
                    style: { 
                        color: '#52c41a',
                        fontSize: '16px' 
                    } 
                }),
            ]),
            h('a-button', {
                type: 'primary',
                danger: true,
                size: 'small',
                style: { 
                    cursor: 'pointer',
                    width: '50%',
                    borderRadius: '24px',
                    padding: '4px 8px',
                    color: '#ffffff',
                    marginBottom: '10px',
                    backgroundColor: '#ff4d4f'
                },
                onClick: () => {
                  spinning.value = false;
                    resumeDetailStore.queryResumeRecord(1);
                    handleColsePosition();
                    message.destroy();
                }
            }, '关闭')
        ])
    ]),
    duration: 0
        });
        //resumeDetailStore.addCandidateRecommendPdf(tt, res.info).then(res => {});
        isloading.value = false;
      } else if (res.code == 2) {
        message.error(
          '该人选在60天内，被推荐过公司制度规定范围内的同一类型的HR或品牌，本次不能推荐',
        );
        handleColsePosition();
        isloading.value = false;
        spinning.value = false;
      } else if (res.code == 3) {
        message.error('您30天内有该候选人推荐过该候选人给同一HR，并且超时关闭，本次不能推荐');
        handleColsePosition();
        isloading.value = false;
        spinning.value = false;
      } else if (res.code == 15) {
        message.error('新发布的职位,15分钟内不能推荐');
        handleColsePosition();
        isloading.value = false;
        spinning.value = false;
      } else if (res.code == 4) {
        message.error('重启流程保护中，无法推荐');
        handleColsePosition();
        isloading.value = false;
        spinning.value = false;
      } else {
        message.error(res.info);
        handleColsePosition();
        isloading.value = false;
        spinning.value = false;
      }
    });
  };
  
  const handleResumeRecommendRepeat = () => {
    if (videoFile?.value?.length && !/\.(jpg|png|jpeg)$/.test(videoFile?.value[0]?.name.toLowerCase())) {
      if (isVideoTemp.value == '1') {
        message.warning('请上传图片格式的视频面试截图');
      } else {
        message.warning('请上传图片格式的生活照片');
      }
      videoFile.value = [];
      return;
    }
     if (excelFile?.value?.length && !/\.(xls|xlsx)$/.test(excelFile?.value[0]?.name.toLowerCase())) {
      message.warning('请上传表格格式的表格');
      excelFile.value = [];
      return;
    }
    let tt = 'youtai';
    if (templateType.value != '0') {
      tt = 'wotui';
    }
    let formData = {
      cId: recommendPerson.value?.cId,
      rid: recommendPerson.value?.rid,
      pid: recommendPerson.value?.id,
      isHide: '1',
      template: tt,
      file: isVideo.value ? videoFile.value[0] : '',
      file2: (isExcelTemp.value == '1') ? excelFile.value[0] : '',
    };
    isloading.value = true;
    spinning.value = true;
    resumeDetailStore.addCandidateRecommendRepeat(formData).then((res) => {
      if (res.code == 1) {
        message.success({
    icon: () => null, // 隐藏默认图标
    content: () => h('div', [
        h('div', { 
            style: { 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '200px',
                padding: '8px'
            } 
        }, [
            h('div', { 
                style: { 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '10px',
                    marginBottom: '15px'
                } 
            }, [
                h('div', { 
                    style: { 
                        fontWeight: 'bold',
                        color: '#52c41a',
                        fontSize: '13px',
                    } 
                }, '推荐成功'),
                h(CheckCircleFilled, { 
                    style: { 
                        color: '#52c41a',
                        fontSize: '16px' 
                    } 
                }),
            ]),
            h('a-button', {
                type: 'primary',
                danger: true,
                size: 'small',
                style: { 
                    cursor: 'pointer',
                    width: '50%',
                    borderRadius: '24px',
                    padding: '4px 8px',
                    color: '#ffffff',
                    marginBottom: '10px',
                    backgroundColor: '#ff4d4f'
                },
                onClick: () => {
                   spinning.value = false;
                    //repeatRecommendFlag.value = true;
                    handleColsePosition();
                    message.destroy();
                }
            }, '关闭')
        ])
    ]),
    duration: 0
        });
        isloading.value = false;
      }else if (res.code == 2){
        message.error("已经被其他顾问推荐");
        isloading.value = false;
        spinning.value = false;

         repeatFlag.value = 20;
          conflictId.value = res.info.conflictId;
          dataSourceRecommend.value = [
            {
              city: res.info.city,
              brand: res.info.brand,
              position: res.info.position,
              recommendCounselor: res.info.recommendCounselor,
              recommendTime: formatToDateMinute(res.info.recommendTime),
              counselor: res.info?.counselor || '',
              recommendStatus: res.info?.recommendStatus || '',
              endTime: res.info.endTime ? formatToDateMinute(res.info.endTime) : '',
            },
          ];
          fetchAppealContext();
      } else {
        message.error(res.info);
        isloading.value = false;
        spinning.value = false;
      }
    });
  };
  message.config({
    top: '40%'
  })
</script>
<style lang="less" scoped>
  /* 查重/预检期间的全局 loading：此时推荐抽屉尚未打开 */
  .recommend-prechecking {
    position: fixed;
    inset: 0;
    z-index: 1300;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    background: rgba(255, 255, 255, 0.65);
    color: #333;
    font-size: 14px;
  }
  /* 简历预览生成中的占位提示：此时提交按钮跟随预览区，不在左栏独立出现 */
  .appeal-loading-hint {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    color: #999;
    font-size: 14px;
  }
  :deep(.ant-drawer .ant-drawer-content-wrapper) {
    width: 1250px !important;
  }
  .resume_row_div {
    margin-bottom: 10px;
    border: 1px solid #ccc;
    padding: 4px;
    border-radius: 5px;
  }
  .fixed-warning {
    color: #d46b08;
    margin-bottom: 5px;
  }
  .content-container {
    width: 44%;
    margin-right: 1%;
  }
  .content-container-pdf {
    width: 55%;
  }
  .resume_btn_evaluate {
    color: #fff;
    background-color: #ccc;
    border-color: #ccc;
  }
  .resume_btn {
    color: #fff;
    background-color: #f0ad4e;
    border-color: #eea236;
  }
  .resume_btn:hover {
    color: #fff;
    background-color: #f0ad4e;
    border-color: #eea236;
  }
  .resume_h4 {
    margin: 0;
    font-size: 14px;
    white-space: nowrap;
  }
  .resume_row {
    line-height: 1.5;
  }
  .resume_col_btn {
    display: flex;
    justify-content: center;
    margin-top: 10px;
  }
  .resume_col {
    display: flex;
  }
  /* 标题与重开入口按钮同排：垂直居中对齐，中间留出间距 */
  .appeal-entry {
    align-items: center;
    gap: 12px;
  }
  .resume_tag {
    margin: 0px;
  }
  :deep(.row_table) th,
  :deep(.row_table) td {
    padding: 3px !important;
  }
  :deep(.ant-radio-wrapper .ant-radio) {
    align-self: flex-start;
    margin-top: 4px;
  }
  :deep(.ant-radio-group) {
    line-height: 2;
  }
  :deep(.ant-upload-wrapper) {
    display: flex;
  }
  :deep(.ant-upload-wrapper .ant-upload-list .ant-upload-list-item) {
    height: 5px;
  }
  .content-container-detail {
    display: flex;
    justify-content: space-between;
  }
  .full-width {
    width: 100% !important;
  }
 .excelPatha {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    color: rgba(0, 0, 0, 0.88);
    font-size: 0.0625rem;
    line-height: 0.10417rem;
    list-style: none;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';
    display: inline-block;
    height: auto;
    margin-inline-end: 0.04167rem;
    padding-inline: 0.03646rem;
    white-space: nowrap;
    background: rgba(0, 0, 0, 0.02);
    border: 0.00521rem solid #d9d9d9;
    border-radius: 0.02083rem;
    opacity: 1;
    transition: all 0.2s;
    text-align: start;
    border-color: #b7eb8f;
    cursor: pointer;
 }
</style>
