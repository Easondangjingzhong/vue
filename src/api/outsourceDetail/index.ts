import { post, get } from '/@/utils/http';
enum URL {
  query_outsource_person = '/candidateRecommend/resume-vue-select-out-person.action',
  query_outsource_salary = '/candidateRecommend/resume-vue-select-out-Salary.action',
  query_outsource_shebao = '/candidateRecommend/resume-vue-select-out-SheBao-Month.action',
  query_outsource_attend = '/candidateRecommend/resume-vue-select-out-attend-Month.action',
  query_outsource_month_salary = '/candidateRecommend/resume-vue-select-out-MonthSalary.action',
  query_outsource_month_salary_offer = '/candidateRecommend/resume-vue-select-out-MonthSalary-Offer.action',
  update_out_person_idcard = '/candidateRecommend/resume-vue-update-out-person-idcard.action',
  query_outsource_person_byPhone = '/candidateRecommend/resume-vue-select-out-person-byPhone.action',
  query_outsource_person_contract = '/candidateRecommend/resume-vue-select-out-personContract.action',
  add_outsource_person_contract = '/candidateRecommend/resume-vue-insertupdate-out-personContract.action',
  query_outsource_salary_by_person = '/candidateRecommend/resume-vue-select-out-Salary-byperson.action',
  add_outsource_salary_by_person = '/candidateRecommend/resume-vue-insert-out-Salary-byperson.action',
  query_outsource_shebao_by_person = '/candidateRecommend/resume-vue-select-out-SheBao-person.action',
  add_outsource_shebao_by_person = '/candidateRecommend/resume-vue-insert-out-Shebao-byperson.action',
  update_outsource_basic = '/candidateRecommend/resume-vue-update-out-person-base.action',
  add_outsource_basic = '/candidateRecommend/resume-vue-insert-out-person-base.action',
  query_outsource_shebao_contractRates = '/contractRates/resume-vue-query-contractRates-out-shebao.action',
  query_outsource_brand = '/candidateRecommend/resume-vue-query-out-brand.action',
  query_outsource_city = '/candidateRecommend/resume-vue-query-out-city.action',
  query_outsource_position = '/candidateRecommend/resume-vue-query-out-position.action',
  query_outsource_company = '/candidateRecommend/resume-vue-query-out-company.action',
  query_company_all = '/companyBrand/resume-vue-query-company-all.action',
  query_company_brand = '/companyBrand/rusume-vue-query-brand-for-cid.action',
  query_outsource_bankName = '/candidateRecommend/resume-vue-select-out-bankName.action',
  delete_outsource_shebao_by_id = '/candidateRecommend/resume-vue-delete-out-SheBao-Month.action',
  query_outsource_shebao_collect = '/candidateRecommend/resume-vue-select-out-SheBao-Month-Collect.action',
  update_outsource_attend = '/candidateRecommend/resume-vue-update-out-attend-Month.action',
  delete_outsource_attend_by_id = '/candidateRecommend/resume-vue-delete-out-attend-Month.action',
  update_outsource_shebao_collect = '/candidateRecommend/resume-vue-update-out-SheBao-Month-Collect.action',
  query_outsource_shebao_info = '/contractRates/resune-vue-query-contractRates-out-shebao-page.action',
  update_outsource_info = '/contractRates/resume-vue-update-contractRates-out-shebao_page.action',
  add_outsource_info = '/contractRates/resume-vue-insert-contractRates-out-shebao_page.action',
  query_outsource_person_msg = '/candidateRecommend/resume-vue-query-person-msg-out.action',
  query_work__by_resumeId = '/candidateRecommend/resume-vue-select-out-work-byreusmeId.action',
  query_mark_list = '/candidate/rusume-vue-query-market-addcity.action',
  query_counselor_list = '/candidate/rusume-vue-query-left-teamperson-admin-qie.action',
  query_esign_template_list = '/employee-group/resume-vue-esign-query-template-list.action',
  query_esign_template_detail = '/employee-group/resume-vue-esign-query-template-detail.action',
  query_esign_template_by_sign = '/employee-group/resume-vue-esign-create-template-bysign.action',
  query_esign_template_by_sign_leave = '/employee-group/resume-vue-esign-create-template-bysign-quit.action',
  query_esign_personId_by_phone = '/employee-group/resume-vue-esign-query-personId-info.action',
  update_outsource_person_msg = '/candidateRecommend/resume-vue-update-out-person-msg.action',
  query_outsource_formula = '/candidateRecommend/resume-vue-query-out-gongshi.action',
  delete_outsource_formula = '/candidateRecommend/resume-vue-delete-out-gongshi.action',
  add_update_outsource_formula = '/candidateRecommend/resume-vue-insert-update-out-gongshi.action',
  add_update_outsource_salary_month = '/candidateRecommend/resume-vue-insert-update-out-salary-Month.action',
  add_update_outsource_salary_month_yeji = '/candidateRecommend/resume-vue-update-out-salary-Month-yeji.action',
  query_outsource_leiji_chae = '/candidateRecommend/resume-vue-query-out-pre-leijiChae.action',
  query_outsource_yearTotalPre = '/candidateRecommend/resume-vue-get-out-salary-yearTotalPre.action',
  update_outsource_yearTotalPre = '/candidateRecommend/resume-vue-update-out-salary-yearlPre.action',
  person_msg_esign = '/employee-group/resume-vue-insert-person-msg-esign.action',
  upload_esign_file = '/employee-group/resume-vue-esign-upload-file.action',
  update_user_name = '/candidateRecommend/resume-vue-update-outsource_userName.action',
  query_outsource_person_money = '/candidateRecommend/resume-vue-select-out-MonthQingkuan.action',
  update_outsource_person_marketName = '/candidateRecommend/resume-vue-insert-update-out-marketName.action',
  query_outsource_attend_Month_personId = '/candidateRecommend/resume-vue-select-out-attend-Month-personId.action',
  query_outsource_person_byPersonId = '/candidateRecommend/resume-vue-select-out-person-byPersonId.action',
  query_outsource_salary_by_personId = '/candidateRecommend/resume-vue-select-out-Salary-byperson.action',
  query_outsource_shebao_by_personId = '/candidateRecommend/resume-vue-select-out-SheBao-person-jinxinMonth.action',
  update_outsource_shebao_bucha_money = '/candidateRecommend/resume-vue-select-out-SheBao-person-jinxinMonth-bucha.action',
  query_outsource_gongshi_by_companyName = '/candidateRecommend/resume-vue-query-out-gongshi-CompanyName.action',
  query_outsource_team_msg = '/employee-group/resume-vue-query-team-msg.action',
  query_outsource_checkNum = '/candidateRecommend/resume-vue-query-offer-outSoure-checkNum.action',
  update_outsource_detail = '/candidateRecommend/resume-vue-update-offer-outSoure-detail.action',
  update_outsource_shebao_month = '/employee-group/resume-vue-updateOut-SheBaoMonth-JinxinMonth.action',
  update_outsource_salary_sign = '/candidateRecommend/update-out-month-sally-sign.action',
  update_outsource_month_salary_sign = '/candidateRecommend/update-offer-outSoure-signSalary.action',
  add_outsource_welfare = '/candidateRecommend/resume-vue-add-offer-outSoure-welFare.action',
  del_outsource_welfare = '/candidateRecommend/resume-vue-delete-offer-outSoure-welFare.action',
  query_outsource_old_collectId_by_personId = '/candidateRecommend/resume-vue-get-outSource-oldcollectId.action',
  update_outsource_pay_zonghe = '/candidateRecommend/resume-vue-update-offer-outSoure-pay-ajax-ZongheNew.action',
  query_outsource_company_excel = '/candidateRecommend/resume-vue-query-out-company-excel.action',
  add_outsource_company_excel = '/candidateRecommend/resume-vue-insert-update-out-company-excel.action',
  downLoad_outsource_company_excel = '/candidateRecommend/resume-vue-select-out-salary-downLoad-excel.action',
  query_outsource_salary_commit = '/candidateRecommend/resume-vue-select-out-TiCaiGou-Collect.action',
  query_outsource_salary_commit_detail = '/candidateRecommend/resume-vue-select-out-TiCaiGou-Detail-peron.action',
  query_outsource_salary_commit_collect_detail = '/candidateRecommend/resume-vue-select-out-TiCaiGou-Collect-peron.action',
  add_outsource_salary_purchase_shebao = '/finance/add-bank-purchase-byOutScoureShebao.action',
  add_outsource_salary_purchase = '/finance/add-bank-purchase-byOutScoure.action',
  query_outsource_salary_purchase = '/finance/query-bank-purchase-outsource-salary.action',
  delete_outsource_salary_purchase = '/finance/resume-vue-delete-bank-purchase.action',
  query_outsource_salary_commit_collect_shebao = '/candidateRecommend/resume-vue-select-out-TiCaiGou-Collect-shebao.action',
  add_outsource_salary_purchase_excel = '/finance/add-purchase-Excel.action',
  add_outsource_update_shebao_month_by_sign = '/employee-group/resume-vue-add-update-SheBaoMonth-bySign.action',
  query_outsource_shebao_month_company_brand = '/candidateRecommend/resume-vue-select-out-SheBao-Month-CompanyAndBrand.action',
  query_outsource_attend_month_company_brand = '/candidateRecommend/resume-vue-select-out-attend-Month-CompanyAndBrand.action',
  query_outsource_salary_month_company_brand = '/candidateRecommend/resume-vue-select-out-MonthSalary-CompanyAndBrand.action',
  query_outsource_salary_offer_month_company_brand = '/candidateRecommend/resume-vue-select-out-MonthSalary-Offer-CompanyAndBrand.action',
  query_outsource_yeji_zhixing_month = '/candidateRecommend/resume-vue-select-out-Yeji-zhixingMonth.action',
  query_outsource_attend_zhixing_month = '/candidateRecommend/resume-vue-select-out-attend-zhixing-month.action',
  query_outsource_qingkuan_zhixing_month = '/candidateRecommend/resume-vue-select-out-MonthQingkuan-zhixingMonth.action',
  update_outsource_qingkuan_order_num = '/candidateRecommend/resume-vue-update-out-MonthQingkuan-orderNum.action',
  query_outsource_qingkuan_sendHR = '/candidateRecommend/resume-vue-update-out-MonthQingkuan-SendHR.action',
  query_outsource_qingkuan_hr_confirm = '/candidateRecommend/resume-vue-update-out-MonthQingkuan-HrSUre.action',
  query_outsource_qingkuan_zhandan = '/candidateRecommend/resume-vue-insert-out-MonthQingkuan-Zhandan.action',
  query_outsource_qingkuan_invoice = '/candidateRecommend/resume-vue-update-out-MonthQingkuan-Invoice.action',
  query_outsource_qingkuan_invoice_fen = '/candidateRecommend/resume-vue-update-out-MonthQingkuan-Invoice-Fen.action',
  query_outsource_qingkuan_company_tax = '/candidateRecommend/resume-vue-querry-company-tax.action',
  add_outsource_qingkuan_shebao_weicha = '/candidateRecommend/resume-vue-insert-offerOutsourcepWuyiCha.action',
  add_resignatio_path = '/candidateRecommend/resume-vue-add-resignation-path.action',
}
/**
 * 新增离职证明路径
 * @param id 
 * @param file 
 * @returns 
 */
const addResignatioPath = async (data: any) =>
  post<any>({ url: URL.add_resignatio_path, data});
/**
 * 新增51社保尾差
 * @param yearAndMonth
 * @param companyName
 * @param chaMoney 
 * @returns 
 */
const addOutsourceQingKuanShebaoaoWeiCha = async (data: any) =>
  post<any>({ url: URL.add_outsource_qingkuan_shebao_weicha, data});
/**
 * @param companyBankId
 * @param invoiceTime
 * @param data 
 * @returns 
 */
const queryOutsourceQingKuanCompanyTax= async (data: any) =>
  post<any>({ url: URL.query_outsource_qingkuan_company_tax, data});
/**
 * 执行月账单开票分函
 * @param oldCollectId
 * @param invoiceFlag
 * @param invoiceTime
 * @param  invoiceNumber
 * @param  invoiceCompany
 * @param  invoiceMoney
 * @param  invoiceMoneyAfter
 * @param  taxMoney
 * @param  taxRate
 * @param  invoiceType
 * @param  kehuName
 * @param  SystemRecruitId
 * @param  file
 * @returns
 */
const queryOutsourceQingKuanInvoiceFen= async (data: any) =>
  post<any>({ url: URL.query_outsource_qingkuan_invoice_fen, data});
/**
 * 执行月账单开票
 * @param collectId
 * @param invoiceFlag
 * @param invoiceTime
 * @param  invoiceNumber
 * @param  invoiceCompany
 * @param  invoiceMoney
 * @param  invoiceMoneyAfter
 * @param  taxMoney
 * @param  taxRate
 * @param  invoiceType
 * @param  kehuName
 * @param  SystemRecruitId
 * @param  file
 * @returns
 */
const queryOutsourceQingKuanInvoice= async (data: any) =>
  post<any>({ url: URL.query_outsource_qingkuan_invoice, data});
/**
 * 执行月账单发送HR
 * @param collectId
 * @param sendHr
 * @param sendTime
 * @returns
 */
const queryOutsourceQingKuanSendHR= async (data: any) =>
  post<any>({ url: URL.query_outsource_qingkuan_sendHR, data});
/**
 * 执行月账单HR确认
 * @param collectId
 * @param hrSure
 * @param sureTime
 * @returns
 */
const queryOutsourceQingKuanHrConfirm= async (data: any) =>
  post<any>({ url: URL.query_outsource_qingkuan_hr_confirm, data});
/**
 * 执行月账更新账单
 * @param collectId
 * @param companyName
 * @param zhanDanMonth
 * @param zhixingMonth
 * @param xinZiRi
 * @param jobType
 * @param billType '0'工资（默认） '1'转换费
 * @param brand billType='1'时必传，取汇总行brand
 * @returns
 */
const queryOutsourceQingKuanZhandan= async (data: any) =>
  post<any>({ url: URL.query_outsource_qingkuan_zhandan, data});
/**
 * 执行月查询查询外包账单
 * @param zhixingMonth
 * @returns
 */
const queryOutsourceQingKuanZhixingMonth= async (data: any) =>
  post<any>({ url: URL.query_outsource_qingkuan_zhixing_month, data});
/**
 * 执行月查询查询外包出勤
 * @param zhixingMonth
 * @returns
 */
const queryOutsourceAttendZhixingMonth= async (data: any) =>
  post<any>({ url: URL.query_outsource_attend_zhixing_month, data});
/**
 * 执行月查询查询外包业绩
 * @param zhixingMonth
 * @returns
 */
const queryOutsourceYeJiZhixingMonth= async (data: any) =>
  post<any>({ url: URL.query_outsource_yeji_zhixing_month, data});
/**
 * 月度业绩搜索条件公司品牌
 * @param yearAndMonth
 * @returns
 */
const queryOutsourceSalaryOfferMonthCompanyBrand = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_offer_month_company_brand, data});
/**
 * 月度薪资搜索条件公司品牌
 * @param yearAndMonth
 * @returns
 */
const queryOutsourceSalaryMonthCompanyBrand = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_month_company_brand, data});
/**
 * 出勤搜索条件公司品牌
 * @param yearAndMonth
 * @returns
 */
const queryOutsourceAttendMonthCompanyBrand = async (data: any) =>
  post<any>({ url: URL.query_outsource_attend_month_company_brand, data});
/**
 * 社保搜索条件公司品牌
 * @param yearAndMonth
 * @returns
 */
const queryOutsourceSheBaoMonthCompanyBrand = async (data: any) =>
  post<any>({ url: URL.query_outsource_shebao_month_company_brand, data});
/**
 * 补缴预缴月度社保
 * @param OfferOutsourceSheBaoMonth
 * @returns
 */
const addOutsourceUpdateSheBaoMonthBySign = async (data: any) =>
  post<any>({ url: URL.add_outsource_update_shebao_month_by_sign, data});
/**
 * 51上传采购社保
 * @param companyName
 * @param totalMoney
 * @param applyRecruitId
 * @param applyRealNameEn
 * @param personNum
 * @returns
 */
const addOutsourceSalaryPurchaseSheBao = async (data: any) =>
  post<any>({ url: URL.add_outsource_salary_purchase_shebao, data});
/**
 * 51上传采购文件excel
 * @param id
 * @param purchaseId
 * @param file
 * @returns
 */
const addOutsourceSalaryPurchaseExcel = async (data: any) =>
  post<any>({ url: URL.add_outsource_salary_purchase_excel, data});
/**
 * 采购记录删除
 * @param ids
 * @returns
 */
const deleteOutsourceSalaryPurchase = async (data: any) =>
  post<any>({ url: URL.delete_outsource_salary_purchase, data});
/**
 * 采购记录查询
 * @param pageNumber
 * @param pageSize
 * @returns
 */
const queryOutsourceSalaryPurchase = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_purchase, data});
/**
 * 工资社保账单
 * @param jinXinMonth
 * @returns
 */
const queryOutsourceSalaryCommitCollectSheBao = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_commit_collect_shebao, data});
/**
 * 工资发薪提交到采购系统
 * @param List<OutsourceMonthSalaryCaigou>  发薪列表
 * @param 实体类里 加 heBing  1 代表合并
 * @returns
 */
const addOutsourceSalaryPurchase = async (data: any) =>
  post<any>({ url: URL.add_outsource_salary_purchase, data});
/**
 * 工资发薪详情查询
 * @param jinXinMonth
 * @param companyName
 * @returns
 */
const queryOutsourceSalaryCommitCollectDetail = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_commit_collect_detail, data});
/**
 * 工资发薪查询
 * @param jinXinMonth
 * @returns
 */
const queryOutsourceSalaryCommit = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_commit, data});
/**
 * 工资发薪详情查询
 * @param jinXinMonth
 * @param companyName
 * @param faxinCompany
 * @param bankGroup
 * @returns
 */
const queryOutsourceSalaryCommitDetail = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_commit_detail, data});
/**
 * 公司导出表格
 * @param companyName
 * @param yearAndMonth
 * @returns
 */
const downLoadOutsourceCompanyExcel = async (data: any) =>
  post<any>({ url: URL.downLoad_outsource_company_excel, data, responseType: 'blob' });
/**
 * 查询公司导出表格标题
 * @param companyName
 * @returns
 */
const queryOutsourceCompanyExcel = async (data: any) =>
  post<any>({ url: URL.query_outsource_company_excel, data });
/**
 * 添加公司导出表格标题
 * @param OfferOutsourceCompanyExcel
 * @returns
 */
const addOutsourceCompanyExcel = async (data: any) =>
  post<any>({ url: URL.add_outsource_company_excel, data });
/**
 * 更新老系统成本
 * param OfferOutsource
 * @returns
 */
const updateOutsourcePayZonghe = async (data: any) =>
  post<any>({ url: URL.update_outsource_pay_zonghe, data });
/**
 * 查询老的外包系统的id
 * param personId  jinxinMonth
 * @returns
 */
const queryOutsourceOldCollectIdByPersonId = async (data: any) =>
  post<any>({ url: URL.query_outsource_old_collectId_by_personId, data });
/**
 * 删除员工福利
 * param personId
 * @returns
 */
const deleteOutsourceWelfare = async (data: any) =>
  post<any>({ url: URL.del_outsource_welfare, data });
/**
 * 员工福利
 * @returns
 */
const addOutsourceWelfare = async (data: any) =>
  post<any>({ url: URL.add_outsource_welfare, data });
/**
 * 月度信息核对
 * @param data id
 * @param data signSalary 1未核 2已核
 * @returns
 */
const updateOutsourceMonthSalarySign = async (data: any) =>
  post<any>({ url: URL.update_outsource_month_salary_sign, data });
/**
 * 业绩分配核对
 * @param data id
 * @param data sign 1未核 2已核
 * @returns
 */
const updateOutsourceSalarySign = async (data: any) =>
  post<any>({ url: URL.update_outsource_salary_sign, data });
/**
 * 业绩分配
 * @param data personId
 * @param data jinxinMonth
 * @returns
 */
const updateOutsourceSheBaoMonth = async (data: any) =>
  post<any>({ url: URL.update_outsource_shebao_month, data });
/**
 * 业绩分配
 * @param data collectId
 * @returns
 */
const updateOutsourceDetail = async (data: any) =>
  post<any>({ url: URL.update_outsource_detail, data });
/**
 * 查询外包人员比例
 * @param data personId
 * @param data rId
 * @param data companyName
 * @param data phoneNumber
 * @param data jinxinStart
 * @param data jinxinEnd
 * @returns
 */
const queryOutsourceCheckNum = async (data: any) =>
  post<any>({ url: URL.query_outsource_checkNum, data });
/**
 * 查询外包人员团队数据
 * @param data id
 * @returns
 */
const queryOutsourceTeamMsg = async (data: any) =>
  post<any>({ url: URL.query_outsource_team_msg, data });
/**
 * 查询外包人员业绩分配出勤月份
 * @param data companyName
 * @param data bId
 * @param data city
 * @param data jobType
 * @param data jinxinMonth
 * @param data mId
 * @returns
 */
const queryOutsourceGongShiByCompany = async (data: any) =>
  post<any>({ url: URL.query_outsource_gongshi_by_companyName, data });
/**
 * 查询外包人员业绩分配出勤月份
 * @param data personId
 * @param data jinXinMonth
 * @returns
 */
const queryOutsourceAttendMonthPersonId = async (data: any) =>
  post<any>({ url: URL.query_outsource_attend_Month_personId, data });
/**
 * 查询外包人员业绩分配基本信息
 * @param data personId
 * @param data jinXinMonth
 * @returns
 */
const queryOutsourcePersonByPersonId = async (data: any) =>
  post<any>({ url: URL.query_outsource_person_byPersonId, data });
/**
 * 查询外包人员业绩分配薪资标准
 * @param data personId
 * @param data jinXinMonth
 * @returns
 */
const queryOutsourceSalaryByPersonId = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_by_personId, data });
/**
 * 查询外包人员业绩分配月度社保
 * @param data personId
 * @param data jinXinMonth
 * @returns
 */
const queryOutsourceShebaoByPersonId = async (data: any) =>
  post<any>({ url: URL.query_outsource_shebao_by_personId, data });
/**
 * 更新外包人员社保补差
 * @param data id buchaMoney
 * @returns
 */
const updateOutsourceSheBaoBuchaMoney = async (data: any) =>
  post<any>({ url: URL.update_outsource_shebao_bucha_money, data });
/**
 * 更新外包店铺简称
 * @param data yearAndMonth companyName
 * @returns
 */
const outsourcePersonMarketName = async (data: any) =>
  post<any>({ url: URL.update_outsource_person_marketName, data });
/**
 * 请款单
 * @param data yearAndMonth companyName
 * @returns
 */
const outsourcePersonMoney = async (data: any) =>
  post<any>({ url: URL.query_outsource_person_money, data });
/**
 * 请款单行排序
 * @param data Array<{ id: string; orderNum: number }>
 * @returns
 */
const updateOutsourceQingKuanOrderNum = async (data: any) =>
  post<any>({ url: URL.update_outsource_qingkuan_order_num, data });
/**
 * 同步姓名
 * @param data rId resumeId
 * @returns
 */
const updateUserName = async (data: any) => post<any>({ url: URL.update_user_name, data });
/**
 * 信息表签署
 * @param data personId jinxinMonth
 * @returns
 */
const uploadMessageEsignFile = async (data: any) => post<any>({ url: URL.upload_esign_file, data });
/**
 * 信息表签署
 * @param data personId jinxinMonth
 * @returns
 */
const personMessageEsign = async (data: any) => post<any>({ url: URL.person_msg_esign, data });
/**
 * 添加修改年度累计
 * @param data personId jinxinMonth
 * @returns
 */
const addUpdateOutsourceSalaryMonthYearlPre = async (data: any) =>
  post<any>({ url: URL.update_outsource_yearTotalPre, data });
/**
 * 添加修改月度薪资
 * @param data personId jinxinMonth
 * @returns
 */
const queryOutsourceYearTotalPre = async (data: any) =>
  post<any>({ url: URL.query_outsource_yearTotalPre, data });
/**
 * 添加修改月度薪资
 * @param data personId jinxinMonth
 * @returns
 */
const queryOutsourceLeijiChae = async (data: any) =>
  post<any>({ url: URL.query_outsource_leiji_chae, data });

/**
 * 添加修改月度薪资
 * @param data OfferOutsourceMonthSalary
 * @returns
 */
const addUpdateOutsourceSalaryMonth = async (data: any) =>
  post<any>({ url: URL.add_update_outsource_salary_month, data });

/**
 * 添加修改月度薪资
 * @param data OfferOutsourceMonthSalary
 * @returns
 */
const addUpdateOutsourceSalaryMonthYeji = async (data: any) =>
  post<any>({ url: URL.add_update_outsource_salary_month_yeji, data });
/**
 * 查询外包公司公式
 * @param data companyName
 * @returns
 */
const queryOutsourceFormula = async (data: any) =>
  post<any>({ url: URL.query_outsource_formula, data });
/**
 * 删除外包公司公式
 * @param data id
 * @returns
 */
const deleteOutsourceFormula = async (data: any) =>
  post<any>({ url: URL.delete_outsource_formula, data });

/**
 * 新增或更新外包公司公式
 * @param data OfferOutsourcepGongshi
 * @returns
 */
const addUpdateOutsourceFormula = async (data: any) =>
  post<any>({ url: URL.add_update_outsource_formula, data });

/**
 * 更新外包人员信息表
 * @param data
 * @returns
 */
const updateOutsourcePersonMsg = async (data: any) =>
  post<any>({ url: URL.update_outsource_person_msg, data });
/**
 * 查询经办人信息
 * @param data psnAccount ruCompanyName
 * @returns
 */
const handleChangePsnAccount = async (data: any) =>
  post<any>({ url: URL.query_esign_personId_by_phone, data });
/**
 * 查询签署模板列表
 * @param data pageNumber pageSize ruCompanyName status  //1启用 2未启用
 * @returns
 */
const queryEsignTemplateList = async (data: any) =>
  post<any>({ url: URL.query_esign_template_list, data });
/**
 * 查询签署模板详情
 * @param data templateId ruCompanyName
 * @returns
 */
const queryEsignTemplateDetail = async (data: any) =>
  post<any>({ url: URL.query_esign_template_detail, data });
/**
 * 查询签署模板拟定合同
 * @param data TemplateDetail
 * @returns
 */
const queryEsignTemplateBySign = async (data: any) =>
  post<any>({ url: URL.query_esign_template_by_sign, data });
/**
 * 查询签署模板离职申请
 * @param data TemplateDetail
 * @returns
 */
const queryEsignTemplateBySignLeave = async (data: any) =>
  post<any>({ url: URL.query_esign_template_by_sign_leave, data });
/**
 * 查询顾问列表
 * @returns
 */
const queryCounselorList = async () => post<any>({ url: URL.query_counselor_list });
/**
 * 根据城市和店铺名称查询店铺列表
 * @param data city marketName
 * @returns
 */
const queryMarkList = async (data: any) => post<any>({ url: URL.query_mark_list, data });
/**
 * 根据resumeId查询工作经历
 * @param data resumeId
 * @returns
 */
const handleQueryWorkByResumeId = async (data: any) =>
  post<any>({ url: URL.query_work__by_resumeId, data });
/**
 * 根据手机号查询简历基础信息
 * @param data phoneNumber
 * @returns
 */
const queryOutsourcePersonMsg = async (data: any) =>
  post<any>({ url: URL.query_outsource_person_msg, data });
/**
 * 新增外包社保基数信息
 * @param data id
 * @returns
 */
const addOutsourceInfo = async (data: any) => post<any>({ url: URL.add_outsource_info, data });
/**
 * 修改外包社保基数信息
 * @param data id
 * @returns
 */
const updateOutsourceInfo = async (data: any) =>
  post<any>({ url: URL.update_outsource_info, data });
/**
 * 删除外包考勤月度明细
 * @param data id
 * @returns
 */
const deleteOutsourceAttendById = async (data: any) =>
  post<any>({ url: URL.delete_outsource_attend_by_id, data });
/**
 * 查询外包社保基数信息
 * @param data city
 * @returns 外包社保基数信息
 */
const queryOutsourceShebaoInfo = async (data: any) =>
  post<any>({ url: URL.query_outsource_shebao_info, data });
/**
 * 修改外包社保月度是否已核对
 * @param data
 * @returns
 */
const updateOutsourceShebaoChecked = async (data: any) =>
  post<any>({ url: URL.update_outsource_shebao_collect, data });
/**
 * 修改考勤信息
 * @param data
 * @returns
 */
const updateOutsourceAttend = async (data: any) =>
  post<any>({ url: URL.update_outsource_attend, data });

/**
 * 查询外包社保月度总计
 * @param data year yearAndMonth
 * @returns
 */
const queryOutsourceShebaoCollect = async (data: any) =>
  post<any>({ url: URL.query_outsource_shebao_collect, data });

/**
 * 删除外包社保月度明细
 * @param data id
 * @returns
 */
const deleteOutsourceShebaoById = async (data: any) =>
  post<any>({ url: URL.delete_outsource_shebao_by_id, data });
/**
 * 查询外包银行名称
 * @param data personId
 * @returns
 */
const queryOutsourceBankName = async () => post<any>({ url: URL.query_outsource_bankName });

/**
 * 查询所有外包公司品牌
 * @param data companyName
 * @returns
 */
const queryCompanyBrand = async (data: any) => post<any>({ url: URL.query_company_brand, data });
/**
 * 查询所有公司
 * @param data jobType
 * @returns
 */
const queryCompanyAll = async (data: any) => post<any>({ url: URL.query_company_all, data });
/**
 * 搜索条件外包公司
 * @returns
 */
const queryOutsourceCompany = async () => get<any>({ url: URL.query_outsource_company });
/**
 * 搜索条件岗位
 * @returns
 */
const queryOutsourcePosition = async () => get<any>({ url: URL.query_outsource_position });
/**
 * 搜索条件城市
 * @returns
 */
const queryOutsourceCity = async () => get<any>({ url: URL.query_outsource_city });
/**
 * 搜索条件品牌
 * @returns
 */
const queryOutsourceBrand = async () => get<any>({ url: URL.query_outsource_brand });
/**
 * 查询外包社保合同费率
 * @param data personId
 * @returns
 */
const queryOutsourceShebaoContractRates = async (data: any) =>
  post<any>({ url: URL.query_outsource_shebao_contractRates, data });

/**
 * 新增修改外包信息
 * @param data personId
 * @returns
 */
const addUpdateOutsourceBasic = async (data: any) =>
  post<any>({ url: URL.update_outsource_basic, data });
/**
 * 新增修改外包信息
 * @param data personId
 * @returns
 */
const addOutsourceBasic = async (data: any) => post<any>({ url: URL.add_outsource_basic, data });
/**
 * 新增外包社保
 * @param data personId
 * @returns
 */
const addOutsourceShebaoByPerson = async (data: any) =>
  post<any>({ url: URL.add_outsource_shebao_by_person, data });
/**
 * 查询外包社保
 * @param data personId
 * @returns
 */
const queryOutsourceShebaoByPerson = async (data: any) =>
  post<any>({ url: URL.query_outsource_shebao_by_person, data });
/**
 * 查询外包薪资
 * @param data personId
 * @returns
 */
const queryOutsourceSalaryByPerson = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary_by_person, data });
/**
 * 新增外包薪资
 * @param data personId
 * @returns
 */
const addOutsourceSalaryByPerson = async (data: any) =>
  post<any>({ url: URL.add_outsource_salary_by_person, data });
/**
 * 新增修改合同信息
 * @param data personId
 * @returns
 */
const addOutsourcePersonContract = async (data: any) =>
  post<any>({ url: URL.add_outsource_person_contract, data });
/**
 * 查询合同信息
 * @param data personId
 * @returns
 */
const queryOutsourcePersonContract = async (data: any) =>
  post<any>({ url: URL.query_outsource_person_contract, data });
/**
 * 查询同一手机号的外包记录
 * @param data phoneNumber
 * @returns
 */
const queryOutsourcePersonByPhone = async (data: any) =>
  post<any>({ url: URL.query_outsource_person_byPhone, data });
/**
 * 外包个人信息上传身份证
 * @param data id file
 * @returns
 */
const updateOutsourcePersonIdcard = async (data: any) =>
  post<any>({ url: URL.update_out_person_idcard, data });
/**
 * 查原本HR信息
 * @param data cId jobType companyName hrId
 * @returns
 */
const queryOutsourcePerson = async (data: any) =>
  post<any>({ url: URL.query_outsource_person, data });
/**
 * 查外包薪资
 * @param data cId jobType companyName hrId
 * @returns
 */
const queryOutsourceSalary = async (data: any) =>
  post<any>({ url: URL.query_outsource_salary, data });
/**
 * 查外包社保
 * @param data cId jobType companyName hrId
 * @returns
 */
const queryOutsourceSheBao = async (data: any) =>
  post<any>({ url: URL.query_outsource_shebao, data });
/**
 * 查外包考勤
 * @param data cId jobType companyName hrId
 * @returns
 */
const queryOutsourceAttend = async (data: any) =>
  post<any>({ url: URL.query_outsource_attend, data });
/**
 * 查外包月度薪资
 * @param data cId jobType companyName hrId
 * @returns
 */
const queryOutsourceMonthSalary = async (data: any) =>
  post<any>({ url: URL.query_outsource_month_salary, data });
/**
 * 查外包月度薪资
 * @param data cId jobType companyName hrId
 * @returns
 */
const queryOutsourceMonthSalaryOffer = async (data: any) =>
  post<any>({ url: URL.query_outsource_month_salary_offer, data });

export default {
  addResignatioPath,
  queryOutsourceQingKuanInvoiceFen,
  addOutsourceQingKuanShebaoaoWeiCha,
  queryOutsourceQingKuanCompanyTax,
  queryOutsourceQingKuanInvoice,
  queryOutsourceQingKuanSendHR,
  queryOutsourceQingKuanHrConfirm,
  queryOutsourceQingKuanZhandan,
  queryOutsourceQingKuanZhixingMonth,
  queryOutsourceAttendZhixingMonth,
  queryOutsourceYeJiZhixingMonth,
  queryOutsourceSalaryOfferMonthCompanyBrand,
  queryOutsourceSalaryMonthCompanyBrand,
  queryOutsourceAttendMonthCompanyBrand,
  queryOutsourceSheBaoMonthCompanyBrand,
  addOutsourceUpdateSheBaoMonthBySign,
  addOutsourceSalaryPurchaseSheBao,
  addOutsourceSalaryPurchaseExcel,
  deleteOutsourceSalaryPurchase,
  queryOutsourceSalaryPurchase,
  queryOutsourceSalaryCommitCollectSheBao,
  addOutsourceSalaryPurchase,
  queryOutsourceSalaryCommitCollectDetail,
  queryOutsourceSalaryCommitDetail,
  queryOutsourceSalaryCommit,
  downLoadOutsourceCompanyExcel,
  queryOutsourceCompanyExcel,
  addOutsourceCompanyExcel,
  updateOutsourcePayZonghe,
  queryOutsourceOldCollectIdByPersonId,
  deleteOutsourceWelfare,
  addOutsourceWelfare,
  updateOutsourceMonthSalarySign,
  updateOutsourceSalarySign,
  updateOutsourceSheBaoMonth,
  updateOutsourceDetail,
  queryOutsourceCheckNum,
  queryOutsourceTeamMsg,
  queryOutsourceGongShiByCompany,
  queryOutsourceAttendMonthPersonId,
  queryOutsourcePersonByPersonId,
  queryOutsourceSalaryByPersonId,
  queryOutsourceShebaoByPersonId,
  updateOutsourceSheBaoBuchaMoney,
  outsourcePersonMarketName,
  outsourcePersonMoney,
  updateOutsourceQingKuanOrderNum,
  updateUserName,
  uploadMessageEsignFile,
  personMessageEsign,
  addUpdateOutsourceSalaryMonthYearlPre,
  queryOutsourceYearTotalPre,
  queryOutsourceLeijiChae,
  addUpdateOutsourceSalaryMonth,
  addUpdateOutsourceSalaryMonthYeji,
  deleteOutsourceFormula,
  queryOutsourceFormula,
  addUpdateOutsourceFormula,
  updateOutsourcePersonMsg,
  handleChangePsnAccount,
  queryEsignTemplateList,
  queryEsignTemplateDetail,
  queryEsignTemplateBySignLeave,
  queryEsignTemplateBySign,
  queryCounselorList,
  addOutsourceBasic,
  queryMarkList,
  handleQueryWorkByResumeId,
  queryOutsourcePersonMsg,
  addOutsourceInfo,
  updateOutsourceInfo,
  deleteOutsourceAttendById,
  queryOutsourceShebaoInfo,
  updateOutsourceShebaoChecked,
  updateOutsourceAttend,
  queryOutsourceAttend,
  queryOutsourceShebaoCollect,
  deleteOutsourceShebaoById,
  queryOutsourceBankName,
  queryCompanyBrand,
  queryCompanyAll,
  queryOutsourceCity,
  queryOutsourceBrand,
  queryOutsourceCompany,
  queryOutsourcePosition,
  queryOutsourceShebaoContractRates,
  addOutsourcePersonContract,
  addUpdateOutsourceBasic,
  addOutsourceShebaoByPerson,
  queryOutsourceShebaoByPerson,
  addOutsourceSalaryByPerson,
  queryOutsourceSalaryByPerson,
  queryOutsourcePersonContract,
  queryOutsourcePersonByPhone,
  updateOutsourcePersonIdcard,
  queryOutsourcePerson,
  queryOutsourceSalary,
  queryOutsourceSheBao,
  queryOutsourceMonthSalary,
  queryOutsourceMonthSalaryOffer,
};
