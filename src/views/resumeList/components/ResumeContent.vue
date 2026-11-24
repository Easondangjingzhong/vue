<template>
  <div class="resume-content-search">
    <a-form ref="formRef" :model="formState" @finish="onFinish">
      <SearchContent :expand="expand" :formState="formState" ref="searchContentChild" />
      <a-row :gutter="24">
        <a-col :span="6">
           <a-form-item :label-col="{ span: 5 }" name="userName" label="姓名">
              <a-input v-model:value="formState.userName"/>
           </a-form-item>     
         </a-col>
         <a-col :span="6">
           <a-form-item name="phoneNum" label="手机">
              <a-input v-model:value="formState.phoneNum"/>
           </a-form-item>     
         </a-col>
         <a-col :span="6">
           <a-form-item name="email" label="邮箱">
              <a-input v-model:value="formState.email"/>
           </a-form-item>     
         </a-col>
         <a-col :span="6">
           <a-form-item name="majorName" label="专业">
              <a-input v-model:value="formState.majorName"/>
           </a-form-item>     
         </a-col>
      </a-row>
      <a-row>
        <a-col :span="12" class="row_col_space_brand_detail">
          <a-form-item :label-col="{ span: 4 }" name="brandRuleOut" label="品牌" class="row_col_space_left_brand">
            <a-select
              optionFilterProp="label"
              v-model:value="formState.brandRuleOut"
              :options="optionsNCp"
              :showArrow="false"
            ></a-select>
          </a-form-item>
          <a-form-item name="brandNp" class="row_col_space_centent_brand">
            <a-select
              optionFilterProp="label"
              v-model:value="formState.brandNp"
              :options="optionsNp"
              :showArrow="false"
            ></a-select>
          </a-form-item>
          <a-form-item name="brandId" class="row_col_space_right_brand">
            <a-select
              :max-tag-text-length="3"
              :max-tag-count="8"
              mode="multiple"
              optionFilterProp="label"
              v-model:value="formState.brandId"
              show-search
              :options="optionsBrand"
            ></a-select>
          </a-form-item>
        </a-col>
        <a-col :span="6" style="padding: 0 5px;">
          <a-form-item :label-col="{ span: 4 }" name="isRepeat" label="标签">
          <a-select
            v-model:value="formState.isRepeat"
            :allowClear="true"
            :showArrow="false"
          >
          <a-select-option value="1">首增</a-select-option>
          <a-select-option value="2">激活保护中</a-select-option>
          <a-select-option value="3">全部激活</a-select-option>
        </a-select>
        </a-form-item>
        </a-col>
       <a-col :span="6">
          <a-form-item :label-col="{ span: 5 }" name="jobStatus" label="职状">
          <a-select
            v-model:value="formState.jobStatus"
            :allowClear="true"
            :showArrow="false"
          >
          <a-select-option value="1">在职</a-select-option>
          <a-select-option value="2">离职</a-select-option>
        </a-select>
        </a-form-item>
        </a-col>
      </a-row>
      <a-row>
        <a-col :span="18" class="row_col_space_brand">
          <a-form-item :label-col="{ span: 4 }" label="关键字" class="row_col_space_left_keyWords">
            <a-select
              optionFilterProp="label"
              v-model:value="keyWordsAndFullText"
              :options="optionsKeyWords"
              @change="handleOptionsKeyWords"
              :showArrow="false"
            ></a-select>
          </a-form-item>
          <a-form-item
            v-if="keyWordsAndFullText != '1'"
            name="keyWords"
            class="row_col_space_right_brand"
          >
            <a-input
              v-model:value="formState.keyWords"
              placeholder="可搜索姓名,手机,公司,邮箱,专业,用逗号隔开"
            />
          </a-form-item>
          <a-form-item
            v-if="keyWordsAndFullText == '1'"
            name="fullText"
            class="row_col_space_right_brand"
          >
            <a-input v-model:value="formState.fullText" placeholder="可搜索简历全文关键词" />
          </a-form-item>
        </a-col>
        <a-col :span="5.4" style="margin-left: 10px">
          <a-button style="margin: 0 0 0 8px" type="primary" html-type="submit">搜索</a-button>
          <a-button style="margin: 0 8px" @click="clearFromState">清空</a-button>
          <a-button title="设置一键搜索" style="margin: 0 8px 0 0" @click="handleAddSearchResume"
            >设置</a-button
          >
          <a @click="handleExpand">
            <template v-if="expand < 4">
              <DoubleRightOutlined :rotate="90" />
              更多
            </template>
            <template v-else="expand == 4">
              <DoubleLeftOutlined :rotate="90" />
              最简
            </template>
          </a>
        </a-col>
      </a-row>
    </a-form>
  </div>
  <div class="resume-content">
    <a-row style="margin-bottom: 4px; justify-content: space-between">
      <div>
        <a-button @click="handleToAddResumeDetails" style="background-color: #eee" size="small"
          >新增人才</a-button
        >
        <a-switch
          v-if="!channelResumeFlag && formState.leftType != '4'"
          style="margin-bottom: 3px; margin-left: 4px"
          @click="handleChangeTwoYearFlag"
          v-model:checked="isTwoYearFlag"
          checked-children="全部"
          un-checked-children="两年"
        />
        <a-switch
          v-if="!channelResumeFlag && formState.leftType == '4'"
          style="margin-bottom: 3px; margin-left: 4px"
          @click="handleChangeCommonOtherFlag"
          :title="isCommonOtherFlag ? '全部：可查看所在大团队开放的全部简历' : '排除：排除顾问本人简历，查看所在大团队其他开放简历'"
          v-model:checked="isCommonOtherFlag"
          checked-children="全部"
          un-checked-children="排除"
        />
      </div>
      <div v-if="channelResumeFlag && loginVueUser.loginType == 'A'">
        <a-radio-group
          v-model:value="isKafangFlag"
          button-style="solid"
          size="small"
          @change="handleChangeKafangFlag"
        >
          <a-radio-button :value="true">已开放</a-radio-button>
          <a-radio-button :value="false">全部简历</a-radio-button>
        </a-radio-group>
      </div>
      <div v-if="!channelResumeFlag">
        <a-cascader
          v-model:value="selectedRecruitIdValue"
          :options="optionsRecruitId"
          @change="handleSelectedRecruitIdValue"
          size="small"
          style="width: 100px"
        />
        <a-range-picker
          style="width: 165px;margin-left: 10px;"
          :presets="rangePresetsResume"
          @change="onRangeChangeResume"
          v-model:value="dateRange"
          size="small"
        />
      </div>

      <!-- <PicCenterOutlined v-if="searchWorkExp == '1'" style="cursor: pointer;font-size: 14px;margin-left: 5px;color: #03A9F4;"/>
      <PicRightOutlined v-if="searchWorkExp == '1'" @click="handleChangeWorkExp" style="cursor: pointer;font-size: 14px;margin-left: 5px;"/>
      <PicCenterOutlined v-if="searchWorkExp == '2'" @click="handleChangeWorkExp" style="cursor: pointer;font-size: 14px;margin-left: 5px;"/>
      <PicRightOutlined v-if="searchWorkExp == '2'" style="cursor: pointer;font-size: 14px;margin-left: 5px;color: #03A9F4;"/> -->
    </a-row>
    <a-table
      size="small"
      :dataSource="resumeList"
      :pagination="false"
      rowKey="key"
      :loading="tableLoading"
      :columns="columnsResumeRseult"
      :expandedRowKeys="expandedRowKeysArr"
      @expand="onExpand"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'userName'">
          <a
            :class="resumeDetailsArr.includes(record.key) ? 'resumeDetails' : ''"
            @click="handleToResumeDetailsCurrent(record.key, record.addConsultantId)"
          >
            {{ record.userName }}
          </a>
        </template>
        <template v-if="column.key === 'registTimeStr'">
          <span :title="record.registTimeStr">{{ record.registTimeDetails }}</span>
        </template>
        <template v-if="column.key === 'lastUpdateTimeStr'">
          <a-tag v-if='!record.callLastTime' color="red">7日未联</a-tag>
          <a-tag v-if='record.callLastTime && calculateDateDiff(record.callLastTime) > 7' color="red">7日未联</a-tag>
          <a-tag v-if='record.callLastTime && calculateDateDiff(record.callLastTime) <= 7' color="green">7日已联</a-tag>
          <a-tag v-if='record.notConnectFlag == 1' color="red" :title="record.notConnectTime">未接</a-tag>
        </template>
        <template v-if="column.key === 'projectFlag'">
           <a-tag
            class="tagspan"
            v-if="record.zaiZhi == '2'"
            color="red"
            >离职</a-tag
          >
          <a-tag
            class="tagspan"
            v-if="record.zaiZhi == '1'"
            color="green"
            >在职</a-tag
          >
          <a-tag
            class="tagspan"
            v-if="showResumeRightOutFlag && !channelResumeFlag && !record.recruitId && record.projectFlag == '待保'"
            color="red"
            >过保</a-tag
          >
          <a-tag
            class="tagspan tagspanGreen"
            :title="record.limitRemarkDetail"
            v-if="showResumeRightOutFlag && !record.recruitId && record.projectFlag == '在保'"
            color="green"
            >{{ record.projectFlag }}</a-tag
          >
          <a-tag
            class="tagspan"
            v-if="showResumeRightOutFlag && !record.recruitId && record.projectFlag == '不保'"
            color="red"
            >过保</a-tag
          >
          <a-tag
            class="tagspan"
            v-if="showResumeRightOutFlag && !record.recruitId && record.projectFlag == '过保'"
            color="red"
            >{{ record.projectFlag }}</a-tag
          >
          <!-- <a-tag class="tagspan" v-if="showResumeRightOutFlag && !record.recruitId" color="orange">公共</a-tag> -->
          <a-tag
            class="tagspan"
            v-if="showResumeRightOutFlag && !record.recruitId && record.twoYearFlag == '两年'"
            color="green"
            >两年</a-tag
          >
          <a-tag
            class="tagspan tagspanWhite"
            :title="record.checkedTime"
            v-if="record.recruitId && record.checkFlag == '待核'"
            color="#d8d8d8"
            >{{ record.checkFlag }}</a-tag
          >
          <a-tag
            class="tagspan"
            v-if="showResumeRightOutFlag && record.recruitId && record.checkFlag == '待激活' && record.resumeStatus != '外包保护期中'"
            color="#d8d8d8"
            >激活</a-tag
          >
          <!-- <a-tag class="tagspan" v-if="record.recruitId && record.checkFlag == '已激活'" color="green">激活</a-tag> -->
          <a-tag
            class="tagspan tagspanGreen"
            :title="record.newTime"
            v-if="
              record.recruitId &&
              record.checkFlag &&
              record.checkFlag != '待核' &&
              record.checkFlag != '待激活' &&
              record.checkFlag != '已激活' &&
              record.checkFlag != '过期'
            "
            color="green"
            >{{ record.checkFlag }}</a-tag
          >
          <a-tag
            class="tagspan tagspanOrange"
            :title="record.newTime"
            v-if="
              record.recruitId &&
              record.checkFlag &&
              record.checkFlag == '过期'
            "
            color="orange"
            >{{ record.checkFlag }}</a-tag
          >
          <a-tag
            class="tagspan tagspanWhite"
            :title="record.checkedTime"
            v-if="showResumeRightOutFlag && record.checkFlag == '待核' && record.fristFlag"
            color="#d8d8d8"
            >{{ record.fristFlag }}</a-tag
          >
          <a-tag
            class="tagspan tagspanGreen"
            :title="record.checkedTime"
            v-if="showResumeRightOutFlag && record.checkFlag != '待核' && record.fristFlag"
            color="green"
            >{{ record.fristFlag }}</a-tag
          >
          <a-tag
            class="tagspan"
            v-if="record.teamId == '160401' && record.checkFlag == '待核' && record.fristFlag == '首增'"
            color="#d8d8d8"
            >{{ record.fristFlag }}</a-tag
          >
          <a-tag
            class="tagspan"
            v-if="record.teamId == '160401' && record.checkFlag != '待核' && record.fristFlag == '首增'"
            color="green"
            >{{ record.fristFlag }}</a-tag
          >
          <!-- <a-tag class="tagspan" v-if="showResumeRightOutFlag && record.recruitId && record.onlyFlag" color="green">{{
            record.onlyFlag
          }}</a-tag> -->
          <!-- <a-tag
            class="tagspan tagspanGreen"
            :title="record.commonFlagTime"
            v-if="showResumeRightOutFlag && record.recruitId && record.commonFlag"
            color="green"
            >{{ record.commonFlag }}</a-tag
          > -->
          <!-- <a-tag class="tagspan" v-if="showResumeRightOutFlag && record.recruitId && record.gognGongFlag" color="orange">{{
            record.gognGongFlag
          }}</a-tag> -->

          <!-- <a-tag class="tagspan" v-if="record.recruitId && record.limitFlag == '保护'" color="green">{{ record.limitFlag }}</a-tag> -->
         
          <a-tag
            class="tagspan tagspanOrange"
            :title="record.limitRemarkDetail"
            v-if="showResumeRightOutFlag && (record.limitFlag == '限制禁推' || record.limitFlag == '限制分单') && record.resumeStatus != '外包保护期中'"
            color="orange"
            >限制</a-tag
          >
          <a-tag
            class="tagspan tagspanOrange"
            :title="record.limitRemarkDetail ? record.limitRemarkDetail : 'OFFER推荐禁止'"
            v-if="showResumeRightOutFlag && record.limitFlag == '限制' && record.resumeStatus != '外包保护期中' && record.phone != '13588871708'"
            color="orange"
            >限制</a-tag
          >
          <a-tag
            class="tagspan tagspanOrange"
            :title="record.limitRemarkDetail"
            v-if="showResumeRightOutFlag && record.limitFlag == '激活' && record.resumeStatus != '外包保护期中'"
            color="orange"
            >激活</a-tag
          >
          <a-tag
            class="tagspan tagspanOrange"
            :title="record.offerTime"
            v-if="record.limitFlag == 'OFFER' && record.resumeStatus != '保证期中'"
            color="orange"
            >OFFER</a-tag
          >
          <a-tag
            class="tagspan tagspanOrange"
            :title="record.entryTime"
            v-if="record.limitFlag == 'OFFER' && record.resumeStatus == '保证期中'"
            color="orange"
            >保证期</a-tag
          >
          <a-tag
            class="tagspan tagspanOrange"
            title="外包保护期中"
            v-if="record.resumeStatus == '外包保护期中'"
            color="orange"
            >保证期</a-tag>
          <a-tag
            class="tagspan tagspanOrange"
            v-if="record.isBlack == '1'"
            color="red"
            :title="loginVueUser.loginType == 'A' ? (record.blackRemark ? record.blackRemark : '此候选人已经存在公司黑名单中，禁止推荐') : '此候选人已经存在公司黑名单中，禁止推荐'"
            >黑名单</a-tag>
        </template>
        <template v-if="column.key === 'action' && (loginVueUser.loginType == 'A' || loginVueUser.loginId == '475' || loginVueUser.loginId == '8659')">
          <a-dropdown>
            <span class="ant-dropdown-link" style="cursor: pointer;" @click.prevent>
              <MenuUnfoldOutlined style="font-size: 15px;"/>
            </span>
            <template #overlay>
              <a-menu>
                 <a-menu-item v-if="record.projectFlag == '在保'">
                 <a href="javascript:;" @click="canelLimit(record)">解除指定</a>
                </a-menu-item>
                <a-menu-item v-if="record.projectFlag == '在保'">
                 <a href="javascript:;" @click="canelXianzhi(record)">取消限制</a>
                </a-menu-item>
                <a-menu-item v-if="loginVueUser.loginType == 'A'">
                 <a href="javascript:;" @click="addNewBlack(record)">黑名单</a>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </template>
      </template>
      <template #expandedRowRender="{ record }">
        <p style="margin: 0; margin-bottom: 4px; margin-left: 15.3%" v-for="item in record.works">
          <span v-if="item.endYear == '-1'" style="margin-right: 5.1%">
            {{ item.startYear }}.<span v-if="item.startMonth < 10">0{{ +item.startMonth }}</span
            ><span v-if="item.startMonth > 9">{{ item.startMonth }}</span> - 至今
          </span>
          <span v-if="item.endYear != '-1'" style="margin-right: 3.2%">
            {{ item.startYear }}.<span v-if="item.startMonth < 10">0{{ +item.startMonth }}</span
            ><span v-if="item.startMonth > 9">{{ item.startMonth }}</span> -
            {{ item.endYear }}.<span v-if="item.endMonth < 10">0{{ +item.endMonth }}</span
            ><span v-if="item.endMonth > 9">{{ item.endMonth }}</span>
          </span>
          {{ item.companyName }}<span v-if="item.cityName">-{{ item.cityName }}</span>
          <span v-if="item.marketName">-{{ item.marketName }}</span>
          <span v-if="item.brandName">-{{ item.brandName }}</span>
          <span v-if="item.positionName">-{{ item.positionName }}</span>
        </p>
      </template>
      <template #expandColumnTitle>
        <PlusSquareOutlined
          style="font-size: 14px"
          v-if="!expandedRowKeysFlag"
          @click="handleExpandedRowKeys"
        />
        <MinusSquareOutlined
          style="font-size: 14px"
          v-if="expandedRowKeysFlag"
          @click="handleExpandedRowKeys"
        />
      </template>
    </a-table>
    <a-row style="justify-content: end; margin-top: 10px">
      <a-pagination
        v-model:current="pagination.current"
        :pageSize="pagination.pageSize"
        @change="handleResumeListData"
        :total="pagination.total"
        :showSizeChanger="false"
        :showQuickJumper="true"
        :hideOnSinglePage="true"
        size="small"
        :show-total="(total) => `共 ${total} 条`"
      >
        <template #itemRender="{ type, originalElement }">
          <a v-if="type === 'prev'">上一页</a>
          <a v-else-if="type === 'next'">下一页</a>
          <component :is="originalElement" v-else></component>
        </template>
      </a-pagination>
    </a-row>
  </div>
  <template>
    <a-modal
      v-model:open="openSearchResume"
      title="一键搜索"
      :confirm-loading="confirmLoading"
      @ok="handleSearchResume"
      @cancel="clearSearchResume"
      :footer="null"
      :width="1200"
    >
      <a-form ref="formOpenSearchResumeRef" :model="openFormState" @finish="handleSearchResume">
        <a-divider style="background-color: #ccc" />
        <SearchContent :expand="expandSearchResume" :formState="openFormState" />
        <a-divider style="background-color: #ccc; margin-top: 0" />
        <a-row>
          <a-col :span="12">
            <a-form-item
              style="width: 98%"
              :label-col="{ offset: 0.2 }"
              :wrapper-col="{ span: 22 }"
              label="搜索名称"
            >
              <a-input
                v-model:value="searchName"
                placeholder="请输入此快捷搜索名称，最多支持6个汉字"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-button style="margin: 0 0 0 12px" type="primary" html-type="submit">保存</a-button>
            <a-button style="margin: 0 8px" @click="clearSearchResume">清空</a-button>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </template>
  <template>
    <a-modal
      v-model:open="openNewBlack"
      :title="newBlackItem.isBlcak == '1' ? '添加黑名单' : '取消黑名单'"
      @ok="saveAddNewBlack"
      @cancel="clearAddNewBlack"
      :footer="null"
      :width="400"
    >
      <a-row>
          <a-col :span="24" style="margin-bottom: 5px;padding-left: 10px;">
            <span>候选人: </span> {{newBlackItem.name}}
            <span>手机号: </span> {{newBlackItem.phone}}
          </a-col>
        </a-row>
        <a-row>
          <a-col :span="24">
           <a-textarea :rows="3" style="white-space: pre-wrap;" v-model:value="blackRemark"></a-textarea>

          </a-col>
        </a-row>
         <a-row>
          <a-col :span="24" style="text-align: right;margin-top: 5px;">
            <a-button size="small" style="margin: 0 0 0 12px" type="primary" @click="saveAddNewBlack">保存</a-button>
            <a-button size="small" style="margin: 0 8px" @click="clearAddNewBlack">取消</a-button>
          </a-col>
        </a-row>
    </a-modal>
    </template>
  <template>
    <a-modal
      v-model:open="openCanelLimit"
      title="解除指定"
      @ok="saveCanelLimit"
      @cancel="clearCanelLimit"
      :width="450"
    >
      <a-form :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
        <a-row>
          <a-col :span="24" style="margin-bottom: 10px; padding-left: 44px;">
            <span style="padding-right: 4px;">候选人: </span> {{ canelLimitItem.record?.userName }}
            <span style="margin-left: 10px;">手机号: </span> {{ canelLimitItem.phone }}
          </a-col>
        </a-row>
        <a-form-item label="顾问" required>
          <a-select
            v-model:value="canelLimitItem.recruitId"
            :options="recruitIdOptions"
            placeholder="请选择顾问"
            :showSearch="true"
            optionFilterProp="label"
          />
        </a-form-item>
        <a-form-item label="备注" required>
          <a-textarea
            v-model:value="canelLimitItem.notLimitRemark"
            placeholder="请输入备注"
            :rows="3"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </template>
</template>
<script lang="ts" setup>
  import { ref } from 'vue';
  import {
    DoubleRightOutlined,
    DoubleLeftOutlined,
    PlusSquareOutlined,
    MinusSquareOutlined,
    MenuUnfoldOutlined,
    QuestionCircleOutlined,
  } from '@ant-design/icons-vue';
  import type { FormInstance } from 'ant-design-vue';
  import { storeToRefs } from 'pinia';
  import dayjs, { Dayjs } from 'dayjs';
  import { formatToDateMinute } from '/@/utils/dateUtil';
  import { message, Modal, Input, Tooltip } from 'ant-design-vue';
  import { createVNode } from 'vue';
  import { SearchResumeList } from '/@/api/resumeList/model';
  import SearchContent from './resumeContent/SearchContent.vue';
  import { useResumeListStoreWithOut } from '/@/store/modules/resumeList';
  import type { SelectProps } from 'ant-design-vue';
  import { handleToResumeDetails, handleToAddResumeDetails } from '/@/router/index';
  type RangeValue = [Dayjs, Dayjs];
  const resumeListStore = useResumeListStoreWithOut();
  const {
    expandedRowKeys,
    isCommonOtherStatus,
    isTwoYearFlagStatus,
    searchWorkExp,
    resumeList,
    brandList,
    pagination,
    formState,
    serchResumeListNum,
    serchResumeUpdate,
    serchResumeUpdateData,
    tableLoading,
    teamPersonChangeArr,
    channelResumeFlag,
  } = storeToRefs(resumeListStore);
  const showResumeRightOutFlag= ref(false);
  const optionsNp = ref([
    { value: '1', label: '当前' },
    { value: '2', label: '所有' },
    { value: '3', label: '过往' },
  ]);
  const optionsNCp = ref([
    { value: '1', label: '包含' },
    { value: '2', label: '排除' },
  ]);
  const optionsKeyWords = ref([
    { value: '关键字', label: '关键字' },
    { value: '1', label: '全文' },
  ]);
  const keyWordsAndFullText = ref('关键字');
  const handleOptionsKeyWords = (values) => {
    if (values === '关键字') {
      if (formState.value.fullText) {
        formState.value.keyWords = formState.value.fullText;
        formState.value.fullText = '';
      }
    } else {
      if (formState.value.keyWords) {
        formState.value.fullText = formState.value.keyWords;
        formState.value.keyWords = '';
      }
    }
  }
  // 展开/收起状态
  const expand = ref(1);
  const expandArr = [4, 4, 4, 4, 0];
  const handleExpand = () => {
    expand.value = expandArr[expand.value];
  };
  const formRef = ref<FormInstance>();
  const loginVueUser: { loginName: '', loginId: '', loginTocken: '', loginOutFlag: '',loginType: '' } = JSON.parse(
  localStorage.getItem('loginVueUser'),
);
  if((loginVueUser.loginOutFlag != '1' && loginVueUser.loginOutFlag != '3' && loginVueUser.loginOutFlag != '4') ) {
    //@ts-ignore
    resumeListStore.queryResumeList(formState.value);
    showResumeRightOutFlag.value = true;
  }
  const searchContentChild = ref(null);
  const dateRange = ref([]);
  const selectedRecruitIdValue = ref([]);
  const clearFromState = () => {
    dateRange.value = [];
    selectedRecruitIdValue.value = [];
    //@ts-ignore
    searchContentChild?.value?.clearSelectOptions();
    formState.value = {
      ...({} as SearchResumeList),
      sortId: formState.value.sortId,
      leftType: formState.value.leftType,
      leftRecruitId: formState.value.leftRecruitId,
      viewType: formState.value.viewType,
      leftTeamId: formState.value.leftTeamId,
      companyNameRuleOut: '1',
      brandRuleOut: '1',
      companyNameNp: '1',
      brandNp: '1',
      marketNp: '1',
      positionNp: '1',
      isTwoYear: '',
      notSelf: '',
    };
  };
  const isTwoYearFlag = ref<boolean>(true);
  watch(
    () => isTwoYearFlagStatus.value,
    () => {
      if (!isTwoYearFlagStatus.value) {
        isTwoYearFlag.value = true;
      }
    },
  );

  const handleChangeTwoYearFlag = () => {
    if (isTwoYearFlag.value) {
      formState.value = { ...formState.value, isTwoYear: '' };
    } else {
      formState.value = { ...formState.value, isTwoYear: '1' };
    }
    onFinish(2);
  };
  const isCommonOtherFlag = ref<boolean>(true);
  watch(
    () => isCommonOtherStatus.value,
    () => {
      if (!isCommonOtherStatus.value) {
        isCommonOtherStatus.value = true;
      }
    },
  );

  const handleChangeCommonOtherFlag = () => {
    if (isCommonOtherFlag.value) {
      formState.value = { ...formState.value, notSelf: '' };
    } else {
      formState.value = { ...formState.value, notSelf: '1' };
    }
    onFinish(2);
  };
  // 渠道简历（登录类型 A）已开放/全部简历切换，默认全部简历
  const isKafangFlag = ref<boolean>(false);
  watch(
    () => channelResumeFlag.value,
    (val) => {
      if (val) {
        isKafangFlag.value = false;
        formState.value = { ...formState.value, isKafang: '' };
      }
    },
  );
  const handleChangeKafangFlag = () => {
    formState.value = { ...formState.value, isKafang: isKafangFlag.value ? '1' : '' };
    onFinish(2);
  };
  const resumeDetailsArr = ref<String[]>([]);
  const handleToResumeDetailsCurrent = (resumeId, addConsultantId) => {
    resumeDetailsArr.value.push(resumeId);
    handleToResumeDetails(resumeId, addConsultantId);
  };
  const onFinish = (e) => {
    resumeDetailsArr.value = [];
    if (e !== 1) {
      pagination.value = { ...pagination.value, current: 1 };
    } else {
      formState.value.totalCount = pagination.value.total;
    }
    //@ts-ignore
    resumeListStore.queryResumeList(formState.value);
  };
  const columnsResumeRseult = [
    {
      title: '完整度',
      dataIndex: 'resumeProgress',
      key: 'resumeProgress',
      ellipsis: true,
      width: 45,
    },
    {
      title: '编号',
      dataIndex: 'index',
      key: 'index',
      ellipsis: true,
      width: 50,
    },
    {
      title: '姓名',
      dataIndex: 'userName',
      ellipsis: true,
      key: 'userName',
      width: 75,
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      ellipsis: true,
      width: 40,
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
      ellipsis: true,
      width: 40,
    },
    {
      title: '城市',
      dataIndex: 'currentCity',
      key: 'currentCity',
      ellipsis: true,
      width: 70,
    },
    {
      title: '当前职位',
      dataIndex: 'positionName',
      key: 'positionName',
      ellipsis: true,
      width: 110,
    },
    {
      title: '顾问',
      dataIndex: 'customerServiceName',
      key: 'customerServiceName',
      ellipsis: true,
      width: 70,
    },
    {
      title: () =>
        createVNode('span', { style: 'display: inline-flex; align-items: center; gap: 4px;' }, [
          createVNode('span', {}, '新增日期'),
          createVNode(
            Tooltip,
            {},
            {
              title: () =>
                createVNode('div', { style: 'white-space: pre-line;' }, [
                  createVNode('div', {}, '1、新增日期倒序；'),
                  createVNode('div', {}, '2、激活简历按照激活日期倒序；'),
                ]),
              default: () =>
                createVNode(QuestionCircleOutlined, {
                  style: 'color: #999; cursor: pointer; font-size: 12px;',
                }),
            },
          ),
        ]),
      dataIndex: 'registTimeStr',
      key: 'registTimeStr',
      ellipsis: true,
      width: 75,
    },
    {
      title: '联络状态',
      dataIndex: 'lastUpdateTimeStr',
      key: 'lastUpdateTimeStr',
      ellipsis: true,
      width: 100,
    },
    {
      title: '标签',
      dataIndex: 'projectFlag',
      key: 'projectFlag',
      ellipsis: true,
      width: 160,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      ellipsis: true,
      width: 35,
    },
  ];
  //const expandedRowKeys = ref(['']);
  const expandedRowKeysFlag = ref(false);
  const expandedRowKeysArr = ref<string[]>([]);

  watch(
    () => expandedRowKeys.value,
    () => {
      if (expandedRowKeysFlag.value) {
        expandedRowKeysArr.value = expandedRowKeys.value;
      }
    },
  );
  const handleExpandedRowKeys = () => {
    expandedRowKeysFlag.value = !expandedRowKeysFlag.value;
    if (expandedRowKeysFlag.value) {
      expandedRowKeysArr.value = expandedRowKeys.value;
    } else {
      expandedRowKeysArr.value = [];
    }
  };
  const onExpand = (expanded, record) => {
    if (expanded) {
      expandedRowKeysArr.value = [...expandedRowKeysArr.value, record.key]; // 确保这里的 key 是唯一的
    } else {
      expandedRowKeysArr.value = expandedRowKeysArr.value.filter((item) => item != record.key);
    }
  };
  const handleResumeListData = (current) => {
    pagination.value = { ...pagination.value, current };
    onFinish(1);
    
  };
  //@ts-ignore
  resumeListStore.queryBranList(formState.value);
  //品牌数据展示
  let optionsBrand = ref<SelectProps['options']>([]);
  watch(brandList, () => {
    let tempOptionBrand = [];
    brandList.value.forEach((item) => {
      //@ts-ignore
      let tempObj = {
        //@ts-ignore
        label: `${brandListShow(item.cnName, item.usName)}(${item.category})`,
        //@ts-ignore
        value: item.brandId,
      };
      //@ts-ignore
      tempOptionBrand.push(tempObj);
    });
    optionsBrand.value = tempOptionBrand;
  });
  function brandListShow(cnName, usName) {
    if (cnName && usName) {
      return `${cnName}/${usName}`;
    } else if (cnName && !usName) {
      return cnName;
    } else if (!cnName && usName) {
      return usName;
    } else {
      return '';
    }
  }
  const formOpenSearchResumeRef = ref<FormInstance>();
  const expandSearchResume = ref(4);
  const confirmLoading = ref<boolean>(false);
  const openSearchResume = ref<boolean>(false);
  const searchName = ref<string>('');
  let openFormState = ref({} as SearchResumeList);
  const handleAddSearchResume = () => {
    if (serchResumeListNum.value >= 5) {
      message.error('最多只能添加5个一键搜索');
      return;
    }
    //@ts-ignore
    openFormState.value = formState.value;
    openSearchResume.value = true;
  };
  const clearSearchResume = () => {
    confirmLoading.value = false;
    searchName.value = '';
    openFormState.value = { ...({} as SearchResumeList) };
    resumeListStore.$patch({
      serchResumeUpdate: false,
      serchResumeUpdateData: {},
    });
  };
  const handleSearchResume = () => {
    if (!searchName.value) {
      message.error('请填写搜索名称');
      return;
    }
    if (searchName.value.length > 6) {
      message.error('最多支持6个汉字或字符');
      return;
    }
    resumeListStore
      .fetchAddSearchResume(openFormState.value, searchName.value)
      .then(() => {
        message.success('操作成功');
        // resumeList.fetchSortData();
        openSearchResume.value = false;
        clearSearchResume();
      })
      .catch(() => {
        openSearchResume.value = false;
        clearSearchResume();
      });
  };
  //修改一键搜搜开始
  watch(serchResumeUpdateData, () => {
    if (serchResumeUpdate) {
      openSearchResume.value = serchResumeUpdate.value;
      setTimeout(() => {
        //@ts-ignore
        openFormState.value = serchResumeUpdateData.value;
        searchName.value = serchResumeUpdateData.value.serchName;
      }, 1000);
    }
  });
  const handleChangeWorkExp = () => {
    resumeListStore.$patch({
      searchWorkExp: searchWorkExp.value == '1' ? '2' : '1',
    });
    onFinish(2);
  };

  const onRangeChangeResume = (dates: RangeValue, dateStrings: string[]) => {
    if (dates) {
      formState.value.startTime = dateStrings[0];
      formState.value.endTime = dateStrings[1];
      onFinish(2);
    } else {
      formState.value.startTime = '';
      formState.value.endTime = '';
    }
  };
  const rangePresetsResume = ref([
    { label: '昨天', value: [dayjs().add(-1, 'd'), dayjs().add(-1, 'd')] },
    { label: '今天', value: [dayjs(), dayjs()] },
    { label: '本周', value: [dayjs().startOf('week'), dayjs().endOf('week')] },
    {
      label: '上周',
      value: [
        dayjs().subtract(1, 'week').startOf('week'),
        dayjs().subtract(1, 'week').endOf('week'),
      ],
    },
    { label: '本月', value: [dayjs().startOf('month'), dayjs().endOf('month')] },
    {
      label: '上月',
      value: [
        dayjs().subtract(1, 'month').startOf('month'),
        dayjs().subtract(1, 'month').endOf('month'),
      ],
    },
  ]);
  const optionsRecruitId = ref([]);
  watch(teamPersonChangeArr,() => {
    if (teamPersonChangeArr.value && teamPersonChangeArr.value.length > 0 ) {
//@ts-ignore
optionsRecruitId.value = teamPersonChangeArr.value.map(item => ({value: item.teamId,label: item.teamName,children: item.recruitList.map(subItem => ({value: subItem.recruitId,label: subItem.realNameEn}))}));
    }
});
  // const formatDisplayRecruitId = (labels) => {
  //   console.log(labels)
  //   return labels[labels.length - 1];
  // }
  const handleSelectedRecruitIdValue = (value) => {
    if (value && value.length > 0) {
      formState.value.serchRecruitId = value[value.length - 1]; // 仅保留末级值
      optionsRecruitId.value.forEach(item => {
        if (item.value === value[0]) {
          selectedRecruitIdValue.value = [item.children.find(subItem => subItem.value === value[value.length - 1])?.label];
        }
      })
      onFinish(2);
    } else {
      formState.value.serchRecruitId = '';
      selectedRecruitIdValue.value = [];
    }
  }
  const newBlackItem = ref({
    name: '',
    phone: '',
    blackRemark: '',
    isBlcak: '1',
  })
  const blackRemark = ref('');
  const openNewBlack = ref<boolean>(false);
   const addNewBlack = (record) => {
    newBlackItem.value.name = record.userName;
    newBlackItem.value.phone = record.phone;
    if (record.isBlack == '1') {
      newBlackItem.value.isBlcak = '2';
    } else {
      newBlackItem.value.isBlcak = '1';
    }
    newBlackItem.value.blackRemark = record.blackRemark;
    blackRemark.value = record.blackRemark;
    openNewBlack.value = true;
  };
  const clearAddNewBlack = () => {
    newBlackItem.value.name = '';
    newBlackItem.value.phone = '';
    newBlackItem.value.blackRemark = '';
    newBlackItem.value.isBlcak = '1';
    openNewBlack.value = false;
    blackRemark.value = '';
  }
 const saveAddNewBlack = () => {
  newBlackItem.value.blackRemark = blackRemark.value;
    resumeListStore.addNewBlack(newBlackItem.value).then((res) => {
      if (res.code == 1) {
        clearAddNewBlack();
        message.success('加入黑名单成功');
        onFinish(2);
      } else {
        message.error('加入黑名单失败');
      }
    });
 }

  const openCanelLimit = ref(false);
  const canelLimitItem = ref({
    record: null as any,
    phone: '',
    recruitId: null as string | null,
    notLimitRemark: '',
  });
  const recruitIdOptions = ref<{ value: string; label: string }[]>([]);

  const canelLimit = async (record: any) => {
    canelLimitItem.value.record = record;
    canelLimitItem.value.phone = record.phone;
    canelLimitItem.value.recruitId = null;
    canelLimitItem.value.notLimitRemark = '';
    
    try {
      const res: any = await resumeListStore.queryResumeRecruitIdByPhone({ phone: record.phone });
      if (res && res.code == 1) {
        recruitIdOptions.value = (res.info || []).map((item: any) => ({
          value: item.recruitId,
          label: item.realNameEn,
        }));
        openCanelLimit.value = true;
      } else {
        message.error(res?.msg || '查询顾问失败');
      }
    } catch (error) {
      message.error('查询顾问失败');
    }
  };

  const clearCanelLimit = () => {
    openCanelLimit.value = false;
    canelLimitItem.value = { record: null, phone: '', recruitId: null, notLimitRemark: '' };
    recruitIdOptions.value = [];
  };

  const saveCanelLimit = async () => {
    if (!canelLimitItem.value.recruitId) {
      message.warning('请选择顾问');
      return;
    }
    if (!canelLimitItem.value.notLimitRemark?.trim()) {
      message.warning('请输入备注');
      return;
    }
    
    const params = {
      phone: canelLimitItem.value.phone,
      recruitId: canelLimitItem.value.recruitId,
      notLimitRemark: canelLimitItem.value.notLimitRemark,
    };
    
    try {
      const res: any = await resumeListStore.canelLimit(params);
      if (res && res.code == 1) {
        message.success('解除指定成功');
        clearCanelLimit();
        onFinish(2);
      } else {
        message.error(res?.msg || '解除指定失败');
      }
    } catch (error) {
      message.error('解除指定失败');
    }
  };

 const canelXianzhi = (record: any) => {
    let remarkValue = '';
    Modal.confirm({
      title: '提示',
      content: () => createVNode('div', {}, [
        createVNode('p', { style: 'margin-bottom: 8px;' }, `确定要取消【${record.userName} - ${record.phone}】的限制吗？`),
        createVNode('div', { style: 'display: flex; align-items: center;' }, [
          createVNode('span', { style: 'white-space: nowrap; margin-right: 8px;' }, '* 取消原由:'),
          createVNode(Input, {
            placeholder: '请输入取消限制的原因',
            'onUpdate:value': (val: string) => {
              remarkValue = val;
            },
          }),
        ]),
      ]),
      onOk() {
        if (!remarkValue.trim()) {
          message.warning('请输入取消原由');
          return Promise.reject(); // 阻止弹窗关闭
        }
        return resumeListStore.canelXianzhi({ ...record, canelRemark: remarkValue }).then((res: any) => {
          if (res.code == 1) {
            message.success('取消限制成功');
            onFinish(2);
          } else {
            message.error(res.msg || '取消限制失败');
            return Promise.reject();
          }
        });
      },
    });
  };

 const calculateDateDiff = (callLastTime) => {
  if (callLastTime) {
    const diffDays = dayjs().diff(dayjs(callLastTime), 'day', true);
    const rounded = Math.round(diffDays * 100) / 100;
    return rounded;
  }
  return 0;
 }
</script>
<style lang="less" scoped>
  .resume-content,
  .resume-content-search {
    background-color: #fff;
    box-shadow: 0 0 2px #ccc;
    border-radius: 5px;
    overflow: hidden;
    padding: 20px;
  }
  .resume-content-search {
    margin-bottom: 10px;
    padding-bottom: 9px;
  }
  .resume-content-search .ant-form .ant-form-item {
    margin-bottom: 10px !important;
  }
  .ant-pagination.ant-pagination-mini .ant-pagination-prev,
  .ant-pagination.ant-pagination-mini .ant-pagination-next {
    margin-right: 5px;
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
  :deep(.row_col_space_brand_detail) {
    display: flex;
    width: 100%;
    justify-content: space-between;
    padding-right: 16px;
  }
  :deep(.row_col_space_brand) {
    display: flex;
    width: 100%;
    justify-content: space-between;
    padding-right: 6px;
  }
  :deep(.row_col_space_right_brand) {
    width: 93%;
  }
  :deep(.row_col_space_right_brand .ant-select-selector) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  :deep(.row_col_space_right_brand .ant-input) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  :deep(.row_col_space_left_keyWords) {
    width: 15%;
    margin-inline-end: -1px;
  }
  :deep(.row_col_space_left_keyWords label) {
    margin-left: 5px;
  }
  :deep(.row_col_space_left_keyWords .ant-form-item-row .ant-form-item-label) {
    display: contents;
  }
  :deep(.row_col_space_left_keyWords .ant-select-selector) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
    height: auto;
  }
  :deep(.row_col_space_left_brand) {
    width: 20%;
    margin-inline-end: -1px;
    margin-inline-start: 19px;
  }
  :deep(.row_col_space_left_brand .ant-form-item-row .ant-form-item-label) {
    display: contents;
  }
  :deep(.row_col_space_left_brand .ant-select-selector) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
    height: auto;
  }
  :deep(.row_col_space_centent_brand) {
    width: 12%;
    margin-inline-end: -1px;
  }
  :deep(.row_col_space_centent_brand .ant-select-selector) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
    border-start-end-radius: 0;
    border-end-end-radius: 0;
    height: auto;
  }
  .resumeDetails {
    color: #333;
  }
</style>
