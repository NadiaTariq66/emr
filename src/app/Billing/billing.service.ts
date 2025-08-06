import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
// import { api_params } from "../../services/serviceUrls";
import { map } from 'rxjs/operators';
import { api_params } from 'src/app/shared';

@Injectable({
  providedIn: 'root'
})
export class BillingService {

  constructor(private http:HttpClient) { }
  // saveCharge(obj){
  //   return this.http.post(api_params.SAVE_FEE_SCHEDULE_URL , obj);
  // }
  getChargeListing(obj){
    return this.http.get(api_params.GET_CHARGE_LISTING_URL , obj);
  }
  getChargeHistory(obj){
    return this.http.get(api_params.GET_CHARGE_HISTORY_URL , obj);
  }
  exportIncompleteClaims(obj){
    return this.http.get(api_params.GET_CHARGES_EXPORT_CSV , obj);
  };
  saveCharge(obj){
    return this.http.post(api_params.SAVE_CHARGE_URL , obj);

  }
  isBillingChargeExists(obj){
    return this.http.post(api_params.IS_BILLING_CHARGE_EXISTS_URL , obj);

  }
  saveChargeProcedure(obj){
    return this.http.post(api_params.SAVE_CHARGE_PROCEDURE_URL , obj);

  }
  saveBulkCharge(obj){
    return this.http.post(api_params.SAVE_BULK_CHARGE_URL , obj);
  }
  saveBulkTemplateDefaults(obj){
    return this.http.post(api_params.SAVE_BULK_TEMPLATE_DEFAULTS_URL , obj);
  }

  getBulkTemplateDefaults(obj){
    return this.http.get(api_params.GET_BULK_TEMPLATE_DEFAULTS_URL , obj);
  }
  
  getChargeInsurances(obj){
    return this.http.get(api_params.GET_BILLING_CHARGE_INSURANCES , obj);
  }

  getCptFeeScheduleChargeListing(obj){
    return this.http.get(api_params.GET_CPT_FEE_SCHEDULE_CHARGE_LISTING , obj);
  }
  removeCharge(obj){
    return this.http.post(api_params.REMOVE_CHARGE_URL , obj);
  }
  // updateChargeStatus(obj){
  //   return this.http.get(api_params.UPDATE_FEE_SCHEDULE_STATUS_URL , obj);
  // }
  
  removeChargeProcedure(obj){
    return this.http.post(api_params.REMOVE_CHARGE_PROCEDURE_URL , obj);
  }
  getChargeStatus(obj){
    return this.http.get(api_params.GET_CHARGE_STATUS , obj);
  }
  getEsuperbillStatus(obj){
    return this.http.get(api_params.GET_ESUPERBILL_STATUS , obj);
  }

  getChargeOrSuperbillStatus(obj,type){
    if(type=="charge")
      return this.getChargeStatus(obj);
    else
      return this.getEsuperbillStatus(obj);
  }
  calculateSlidingScale(obj){
    return this.http.post(api_params.CALCULATE_SIDING_SCALE , obj);
  }
  // getChargeListingByKeyword(obj){
  //   return this.http.get(api_params.GET_FEE_SCHEDULE_BY_KEYWORD_URL , obj);
  // }
  // getChargeLookup(obj){
  //   return this.http.get(api_params.GET_FEE_SCHEDULE_LOOKUP_URL , obj);

  // }
  saveCPTCharge(obj){
    return this.http.post(api_params.SAVE_CPT_FEE_SCHEDULE_URL , obj);

  }
  getBillingValidationCode(obj){
    return this.http.post(api_params.GET_BILLING_VALIDATION_CODE , obj);
  }
  getDefaultBillingProvider(obj){
    return this.http.get(api_params.GET_DEFAULT_BILLING_PROVIDER , obj);
  }
  getFinancialChargeList(obj){
    return this.http.get(api_params.GET_FINANCE_CHAREGS_LIST_URL , obj);
  }
  updateFinanceCharge(obj){
    return this.http.post(api_params.UPDATE_BILLING_FINANCE_CHARGES , obj);
  }
  getEPSTDScrubberHealthChecks(obj){
    return this.http.get(api_params.GET_EPSTD_SCRUBBER_HEALTH_CHECKS_URL , obj);
  }
  getClaimScrubberHealthChecks(obj){
    return this.http.get(api_params.GET_CLAIM_SCRUBBER_HEALTH_CHECKS_URL , obj);
  }
  getHIPPAReferralCodeListing(obj){
    return this.http.get(api_params.GET_HIPAA_REFERAL_CODE_LIST_URL , obj);
  }
  updateBillingChargeStatusesInBulk(obj){
    return this.http.post(api_params.UPDATE_BILLING_CHARGE_STATUSES_IN_BULK , obj);
  }
  updateBulkWriteOffPayments(obj){
    return this.http.post(api_params.UPDATE_BULK_WRITEOFFS_URL , obj);
  }
  /*******************************************************************
                        Uncharged Appointments
   ******************************************************************/
  

  getUnchargedAppointmentsListing(obj){
    return this.http.get(api_params.GET_UNCHARGED_APPOINTMENTS_LISTING_URL , obj);

  }
  getUnchargedAppointmentsListingByKeyword(obj){
    return this.http.get(api_params.GET_UNCHARGED_APPOINTMENTS_BY_KEYWORD_URL , obj);
 
  }
  getUnchargedAppointmentsByID(obj){
    return this.http.get(api_params.GET_UNCHARGED_APPOINTMENT_BY_ID, obj);
  }
  exportUnchargedAppointmentsAsCSV(url,obj){
    return this.http.get(url , obj);
  }

  /*******************************************************************
                              E-Superbill
  /*****************************************************************/
  getPatientEncounters(obj){
    return this.http.get(api_params.GET_PATIENT_ENCOUNTER_LOOKUP_URL , obj);
  }
  getVisitReasons(obj){
    return this.http.get(api_params.GET_ENCOUNTER_VISIT_REASONS_URL , obj);
  }
  getVisitType(obj){
    return this.http.get(api_params.GET_ENCOUNTER_VISIT_TYPE_URL , obj);
  }
  getENMCodes(obj){
    return this.http.get(api_params.GET_ENCOUNTER_ENM_CODES_URL , obj);
  }
  getESuperBillListing(obj){
    return this.http.get(api_params.GET_ESUPERBILL_LISTING_URL , obj);
  }
  saveESuperBill(obj){
    return this.http.post(api_params.SAVE_ESUPERBILL_URL , obj);
  }
  deleteESuperBill(obj){
    return this.http.post(api_params.DELETE_ESUPERBILL_URL , obj);
  }
  preViewESuperBill(obj){
    return this.http.post(api_params.PREVIEW_ESUPERBILL_URL , obj);
  }
  signESuperBill(obj){
    return this.http.get(api_params.SIGN_ESUPERBILL_URL , obj);
  }
  markAsCharged(obj){
    return this.http.get(api_params.MARK_AS_CHARGED_URL , obj);
  }
  updateESuperBillStatus(obj){
    return this.http.post(api_params.UPDATE_ESUPER_BILL_STATUS_URL , obj);
  }
  getAlleFax(obj){
    return this.http.get(api_params.GET_ALL_E_FAX_URL , obj);
  }

  getFaxAddressBook(obj){
    return this.http.get(api_params.GET_FAX_ADDRESS_BOOK_URL , obj);
  }
  getMessagesAddressBook(obj){
    return this.http.get(api_params.GET_MESSAGES_ADDRESS_BOOK_URL , obj);
  }
  shareESuperBill(obj){
    return this.http.post(api_params.SHARE_ESUPERBILL_URL , obj);
  }
  createChargesFromESuperBill(obj,isInstitutional:boolean=false){
    if(isInstitutional){
      return this.http.post(api_params.CONVERT_ESUPERBILL_TO_INSTITUTIONAL_CHARGES , obj);
    }else{
      return this.http.post(api_params.CONVERT_ESUPERBILL_TO_BILLING_CHARGES , obj);
    }
  }
  addVisitReason(obj){
    return this.http.post(api_params.ADD_VISIT_REASON_URL , obj);
  }

  getNote(obj){
    return this.http.get(api_params.GET_NOTE_URL , obj);
  }
  getProcedures(obj){
    return this.http.get(api_params.GET_PROCEDURES_URL , obj);
  }
  getNonEsuperBillAppointments(obj){
    return this.http.get(api_params.GET_NON_ESUPER_BILL_APPOINTMENTS_URL , obj);
  }

  getLastVisitCods(obj){
      return this.http.get(api_params.GET_LAST_USED_CPT_ICD_CODES_URL , obj);
  }
  getBillingChargeLastVisitCods(obj){
      return this.http.get(api_params.GET_BILLING_CHARGE_LAST_USED_CPT_ICD_CODES_URL , obj);
  }
  geteSuperBillTemplate(obj){
    return this.http.get(api_params.GET_ESUPERBILL_TEMPLATES_BY_PROVIDER_URL , obj);
  }
  deleteESuperBillTemplate(obj={}){
    return this.http.post(api_params.DELETE_ESUPERBILL_TEMPLATE,obj);
  }
  saveESuperBillTemplate(obj){
    return this.http.post(api_params.SAVE_ESUPERBILL_TEMPLATE_URL , obj);
  }
  getESuperbillTemplateList(obj={}){
    return this.http.get(api_params.GET_ESUPERBILL_TEMPLATE_LISTING_URL,obj);
  }
  getESuperbillTemplateListByKeyword(obj={}){
    return this.http.get(api_params.GET_ESUPERBILL_TEMPLATE_LISTING_BY_KEYWORD_URL,obj);
  }
  getESuperbillTemplateSettings(obj={}){
    return this.http.get(api_params.GET_ESUPERBILL_TEMPLATE_SETTINGS_URL,obj);
  }
  updateESuperbillTemplateStatus(obj={}){
    return this.http.post(api_params.UPDATE_ESUPERBILL_TEMPLATE_STATUS_URL,obj)
  }
  getESuperbillTemplateBYID(obj={}){
    return this.http.get(api_params.GET_ESUPERBILL_TEMPLATE_BY_ID_URL,obj);
  }
  getMostFrequentCPTICDCodes(obj={}){
    return this.http.get(api_params.GET_MOST_FREQUENT_CPT_ICD_CODES_URL,obj);
  }

  getNotesPreview(obj={}){
    return this.http.get(api_params.GET_NOTES_PREVIEW_URL,obj);
  }
  getEncounterESuperbillData(obj){
    return this.http.get(api_params.GET_ENCOUNTER_ESUPERBILL_DATA_URL,obj);
  }
  getPatientAppointments(obj){
    // This API will return those appointments
    // that are not linked to any eSuperbill. 
    return this.http.get(api_params.GET_PATIENT_APPOINTMENTS,obj);
  }
  exportESuperbillsAsCSV(url,obj){
    return this.http.get(url , obj);
  }
  exportChargesAsCSV(url,obj){
    return this.http.get(url , obj);
  }
  searchChargeReviewNotes(obj){
    return this.http.get(api_params.SEARCH_CHARGE_REVIEW_NOTES,obj);
  }
  saveChargeReviewNotes(obj){
    return this.http.post(api_params.SAVE_CHARGE_REVIEW_NOTES,obj);
  }
  getProblemCodeUtility(obj){
    return this.http.get(api_params.GET_PROBLEM_CODES_URL,obj);
  }
  getLevelOfCareByDOS(obj){
    return this.http.get(api_params.GET_LEVEL_OF_CARE_URL,obj);
  }

  /*******************************************************************
                        Electronic Claims
   ******************************************************************/
  getInvalidElementsStatus(obj){
    return this.http.get(api_params.CHECK_INVALID_ELEMENTS_STATUS_URL, obj);
  }
  markAsIsRebilled(obj){
    return this.http.get(api_params.MARK_IS_REBILLED_STATUS_URL, obj);
  }
  generate_claim(obj){
    return this.http.post(api_params.GENERATE_ELECTRONIC_CLAIMS_URL , obj);
  }
  scrub_billing_charge_and_update_error_json(obj){
    return this.http.post(api_params.SCRUB_BILLING_CHARGE_AND_UPDATE_ERROR , obj);
  }
  markClaimErrorStatus(obj,url=""){
    return this.http.post(url , obj);
  }
  markAsResolved(obj){
    return this.http.post(api_params.MARK_IS_REJECTED_URL, obj);
  }
  moveTab(obj){
    return this.http.post(api_params.INCOMPLETE_MOVE_TAB_URL, obj);
  }
  exportCleanClaims(obj){
    return this.http.get(api_params.EXPORT_CLEAN_CLAIMS_URL , obj);
  }
  exportRebillRequiredClaims(obj){
    return this.http.get(api_params.EXPORT_CLEAN_CLAIMS_URL , obj);
  }
  /*******************************************************************
                         Claims Responses
   ******************************************************************/
  searchBillingClaims(obj,url=null){
    let billing_claims_url = url ? url : api_params.GET_BILLING_CLAIMS_URL;
    return this.http.get(billing_claims_url , obj);
  }
  updateBillingClaimResponse(obj){
    return this.http.post(api_params.UPDATE_CLAIM_RESPONSE_STATUS_URL , obj);
  }
  exportBillingClaimsInExcel(obj){
    return this.http.get(api_params.BILLING_CLAIM_EXCEL_URL , obj);
  }
  /*******************************************************************
                         ERA
   ******************************************************************/
  searchERALog(obj){
    return this.http.get(api_params.GET_ERA_LOG_URL , obj);
  }
  searchERA(obj){
    return this.http.get(api_params.GET_ERA_SEARCH_URL , obj);
  }
  exportERAExcel(url,obj){   
    return this.http.get(url,obj);
  }
  updateERAStatus(obj){
    return this.http.post(api_params.UPDATE_ERA_STATUS_URL , obj);
  }
  getPatientInsurancesListByPIDs(obj){
    return this.http.get(api_params.GET_PATIENT_INSURANCES_BY_PIDs , obj);
  }

  autoPosting(obj){
    return this.http.post(api_params.AUTO_POSTING_URL , obj);
  }
  
  linkClaimInsurances(obj){
    return this.http.post(api_params.LINK_CLAIM_INSURANCES_URL , obj);
  }

  updateERAPlbStatus(obj){
    return this.http.post(api_params.UPDATE_ERA_PLB_STATUS_URL , obj);
  }
  upload835Files(obj){
    return this.http.post(api_params.UPLOAD_835_FILES_URL , obj);
  }
  changeEraStatus(obj){
    return this.http.post(api_params.CHANGE_ERA_STATUS_URL , obj);
  }
  getClaimStatusUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_ERA_CLAIM_STATUS_URL , obj);
  }
  getClaimAssignedUser(obj){
    return this.http.get(api_params.GET_CLAIM_ASSIGNED_USER , obj);
  }
  /*******************************************************************
                         Patient Statement
   ******************************************************************/
  getPatientStatementSettingList(obj){
    return this.http.get(api_params.GET_PATIENT_STATEMENT_SETTING_URL , obj);
  }
  savePatientStatementSetting(obj){ 
    return this.http.post(api_params.SAVE_PATIENT_STATEMENT_SETTING_URL , obj);
  }
  searchPatientStatement(obj){
    return this.http.get(api_params.GET_PATIENT_STATEMENT_LIST_URL , obj);
  }
  getPatientStatement(obj){
    return this.http.post(api_params.GET_PATIENT_STATEMENT_URL , obj);
  }
  getPatientStatementSubmittedList(obj){
    return this.http.get(api_params.GET_PATIENT_STATEMENT_SUBMITTED_URL , obj);
  }
  generateAndUploadPatientStatement(obj){
    return this.http.get(api_params.GET_GENERATE_UPLOAD_PATIENT_STATEMENT_URL , obj);
  }
   deletePatientStatement(obj){
    return this.http.post(api_params.DELETE_PATIENT_STATEMENT,obj);
  }
  viewLogStatement(obj){
    return this.http.get(api_params.VIEW_LOG_PATIENT_STATEMENT,obj);
  }
  saveStatementLogs(obj){
    return this.http.post(api_params.SAVE_LOG_PATIENT_STATEMENT,obj);
  }
  viewStatementChargeDetail(obj){
    return this.http.get(api_params.GET_CHARGE_PROCEDURES_BY_CHARGE_ID,obj);
  }
  getBatchPrintNumberList(obj){
    return this.http.get(api_params.SEARCH_BATCHES_URL , obj).pipe(
      map(response => response['response']['data'])
    );
  }
  searchBatchPrintNumberList(obj){
    return this.http.get(api_params.SEARCH_BATCHES_URL , obj);
  }
  getReportsSettings(obj){
    return this.http.get(api_params.GET_REPORTS_SETTINGS_URL , obj);
  }
  saveReportsSettings(obj){
    return this.http.post(api_params.SAVE_REPORTS_SETTINGS_URL , obj);
  }
  getPatientStatementHistory(obj){
    return this.http.get(api_params.GET_PATIENT_STATEMENT_HISTORY_URL , obj);
  }
  getDentalSettings(obj){
    return this.http.get(api_params.GET_DENTAL_SETTINGS_URL , obj);
  }


  SearchFollowUpNotes(obj,isEsuperbillNote){
    let url = isEsuperbillNote?api_params.SEARCH_ESUPERBILL_FOLLOW_UP_NOTES_LIST:api_params.SEARCH_FOLLOW_UP_NOTES_LIST;
    return this.http.get(url , obj);
  }
  SaveFollowUpNotes(obj){
    return this.http.post(api_params.SAVE_FOLLOW_UP_NOTES , obj);
  }
  SaveEsuperbillFollowUpNotes(obj){
    return this.http.post(api_params.SAVE_ESUPERBILL_FOLLOW_UP_NOTES , obj);
  }
  DeleteEsuperbillFollowUpNotes(id='',obj){
    return this.http.post(`${api_params.DELETE_ESUPERBILL_FOLLOW_UP_NOTES}/${id}.json` , obj);
  }
  GenerateHCFA_Form(obj,httpObj={}){
    return this.http.post(api_params.GET_GENERATE_HCFA_FORM , obj,httpObj);
  }
  SearchPaymentBatch(obj){
    return this.http.get(api_params.SEARCH_PAYMENT_BATCH , obj);
  }
  SearchPaymentBatchByKeyword(obj){
    return this.http.get(api_params.KEYWORD_SEARCH_PAYMENT_BATCH , obj);
  }
  SearchPaymentBatchLookup(obj){
    let url = api_params.SEARCH_PAYMENT_BATCH;
    return this.http.get(url ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }

  removePaymentBatch(obj){
    return this.http.post(api_params.REMOVE_PAYMENT_BATCH , obj);
  }
  SavePaymentBatch(obj){
    return this.http.post(api_params.SAVE_PAYMENT_BATCH , obj);
  }
  getPaymentBatchChargesList(obj){
    return this.http.get(api_params.PAYMENT_BATCH__CHARGES_LIST , obj);
  }
  exportPaymentBatchExcel(obj){
    return this.http.get(api_params.EXPORT_PAYMENT_BATCH_EXCEL_URL , obj);
  }
  getPatientLedger(obj){
    return this.http.get(api_params.GET_PATIENT_LEDGER_URL , obj);
  }
  getPatientLedgerAccounts(obj){
    return this.http.get(api_params.GET_PATIENT_LEDGER_ACCOUNTS_URL , obj);
  }
  
  sendPatientStatementInEmail(obj){
    return this.http.post(api_params.EMAIL_PATIENT_STATEMENT_URL , obj);
  }
  exportSubmittedStatements(obj){
    return this.http.get(api_params.EXPORT_SUBMITTED_STATEMENTS_URL , obj);
  }
  exportPendingStatements(obj){
    return this.http.get(api_params.EXPORT_PENDING_STATEMENTS_URL , obj);
  }

  /*******************************************************************
                         Denial Claims and Reasons
   ******************************************************************/

  SearchDenialClaims(obj){
    return this.http.get(api_params.SEARCH_DENIAL_CLAIMS , obj);
  }

  getDenialClaimAdditionalDetail(obj){
    return this.http.get(api_params.GET_DENIAL_CLAIM_ADDITIONAL_DETAIL , obj);
  }

  saveUserAndFollowupNotes(obj){
    return this.http.post(api_params.SAVE_USER_N_FOLLOWUP_NOTES , obj);
  }

  updateDenialStatus(obj){
    return this.http.post(api_params.UPDATE_DENIAL_STATUS,obj);
  }

  getDenialFollowUpNotes(obj){
    return this.http.get(api_params.GET_DENIAL_FOLLOW_UO_NOTES_URL,obj);
  }

  SearchDenialClaimsList(obj){
    return this.http.get(api_params.SEARCH_DENIAL_CLAIMS_LIST , obj);
  }

  saveDenialBulkCharges(obj){
    return this.http.post(api_params.SAVE_DENIAL_BULK_CHARGES,obj);
  }

  getPatientSummary(obj){
    return this.http.get(api_params.GET_PATIENT_SUMMARY_URL,obj);
  }

  exportDenialClaims(obj){
    return this.http.get(api_params.EXPORT_DENIAL_CLAIMS_URL , obj);
  }
  
/******************************************************************
                            Billing Documents
 ******************************************************************/
  searchBillingDocuments(obj){
    return this.http.get(api_params.GET_BILLING_DOCUMENTS,obj);
  }
  saveBillingDocuments(obj){
    return this.http.post(api_params.SAVE_BILLING_DOCUMENTS,obj);
  }
  getDocumentCategoriesUtility(obj){
    return this.http.get(api_params.GET_BILLING_DOCUMENT_CATEGORIES_UTILITY_URL,obj);
  }
  deleteBillingDocument(obj){
    return this.http.post(api_params.DELETE_BILLING_DOCUMENT,obj);
  }
  splitCharge(obj){
    return this.http.post(api_params.SPLIT_CHARGE_URL , obj);
  }

  /*******************************************************************
                              EnCounters
  /*****************************************************************/
  searchEncountersList(obj){
    return this.http.get(api_params.GET_GLOBAL_ENCOUNTERS_URL,obj);
  }
  getAddendedEncounters(obj){
    return this.http.get(api_params.GET_NOTES_ADDENDUM_URL,obj);
  }
  markAddendumAsReviewed(obj){
    return this.http.post(api_params.MARK_AS_REVIEWED_ADDENDUMS_URL,obj);
  }
  exportEncounterExcel(obj){
    return this.http.get(api_params.GET_ENCOUNTER_EXPORT_CSV,obj);
  }

  searchInsurancePaymentList(obj){
    return this.http.get(api_params.GET_INSURANCE_PAYMENT_LIST_URL,obj);
  }

  getPatientLatestAdmissionInfo(obj){
    return this.http.get(api_params.GET_LATEST_ADMISSION_URL,obj);
  }
  
  SearchPatientNotes(obj){
    return this.http.get(api_params.SEARCH_PATIENT_NOTES_LIST , obj);
  }
  deletePatientNote(obj){
    return this.http.post(api_params.DELETE_PATIENT_NOTE,obj);
  }
  savePatientNotes(obj,isShareEmail=false){
    let url = isShareEmail?api_params.NOTE_SHARE_EMAIL:api_params.SAVE_PATIENT_NOTES;
    return this.http.post(url,obj);
  }
  patientEmailNote(obj){
    return this.http.post(api_params.PATIENT_EMAIL_NOTE,obj);
  }
  updateClaimStatusesInBulk(obj){
    return this.http.post(api_params.UPDATE_CLAIM_STATUSES_IN_BULK , obj);
  }
  getAssignedUserHoldClaimData(obj){
    return this.http.get(api_params.SEARCH_ASSIGN_USER_IN_HOLD_CLAIM,obj);
  }
  updateAssignedClaimStatusesInBulk(obj){
    return this.http.post(api_params.UPDATE_ASSIGNED_CLAIM_STATUSES_IN_BULK , obj);
  }
  getUserHoldClaimsData(obj){
    return this.http.get(api_params.GET_USER_DATA_IN_HOLD_CLAIM,obj);
  }
}