import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { api_params } from "../../services/serviceUrls";
import { map } from 'rxjs/operators';


@Injectable({
  providedIn: 'root'
})
export class SettingService {

  constructor(private http:HttpClient) { }

  
  //External / Referring providers
  searchProviders(obj:any = {}){
    let url;
    if(obj.provider_type == "referring"){
      url = api_params.GET_REFERRING_PROVIDERS_LOOKUP_URL;
    }else{
      url = api_params.GET_PROVIDERS_LISTING_URL;
    }
    return this.http.get(url ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }
  searchOrderingProviders(obj:any = {}){
    return this.http.get(api_params.GET_ORDERING_PROVIDERS_LOOKUP_URL ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }
  searchReferringProvidersByKeyword(params:any = {}){
    return this.http.get(api_params.SEARCH_REFERRING_PROVIDER_BY_KEYWORD ,params).pipe(
      map(response => response['response'])
    );
  }
  saveReferringProvider(obj){
    return this.http.post(api_params.SAVE_REFERRING_PROVIDER_URL , obj);
  }
  getAllProviders(type:String = "",queryParams:any = {}){
    let url;
    if(type == "referring"){
      url = api_params.GET_REFERRING_PROVIDERS_LISTING_URL;
    }else if(type == "ordering"){
      url = api_params.GET_ORDERING_PROVIDERS_LISTING_URL;
    }
    else{
      url = api_params.GET_PROVIDERS_LISTING_URL;
    }
    return this.http.get(url,queryParams);
  }
  removeReferringProvider(params){
    return this.http.get(api_params.REMOVE_REFERRING_PROVIDER ,params);
  }
  exportReferringProviderExcel(obj){
    return this.http.get(api_params.EXPORT_REFERRING_PROVIDER_EXCEL_URL,obj);
  }
  //Ordering providers
  searchOrderingProvidersByKeyword(params:any = {}){
    return this.http.get(api_params.SEARCH_ORDERING_PROVIDER_BY_KEYWORD ,params).pipe(
      map(response => response['response'])
    );
  }
  saveOrderingProvider(obj){
    return this.http.post(api_params.SAVE_ORDERING_PROVIDER_URL , obj);
  }
  removeOrderingProvider(params){
    return this.http.get(api_params.REMOVE_ORDERING_PROVIDER ,params);
  }
  attachProviderAsOrdering(obj){
    return this.http.get(api_params.ATTACH_PROVIDER_AS_ORDERING , obj);
  }
  //Providers
  getProvidersByUsername(obj){
    return this.http.get(api_params.GET_PROVIDERS_BY_USERNAME_URL , obj);
  }
  getProviderRoles(obj){
    return this.http.get(api_params.GET_PROVIDERS_ROLES_URL , obj);
  }
  getUserTypesList(obj){
    return this.http.get(api_params.GET_USER_TYPES_URL , obj);
  }
  saveProviderByInvitation(obj){
    return this.http.post(api_params.SAVE_PROVIDER_URL , obj);
  }
  getProviderProfile(obj){
    return this.http.get(api_params.GET_PROVIDER_PROFILE_URL , obj);
  }
  updateProviderProfile(obj){
    return this.http.post(api_params.UPDATE_PROVIDER_PROFILE_URL , obj);

  }
  deleteProvider(obj){
    return this.http.post(api_params.DELETE_PROVIDER_URL , obj);
  }
 exportProviderExcel(obj){
    return this.http.get(api_params.EXPORT_PROVIDER_EXCEL_URL,obj);
  }
  updateInPractice(obj){
    return this.http.post(api_params.UPDATE_IN_PRACTICE_URL , obj);
    
  }
  sendForgetPasswordRequest(obj){
    return this.http.post(api_params.SEND_FORGET_PASSWORD_URL , obj);
  }
  generateNewPasswordRequest(obj){
    return this.http.post(api_params.GENERATE_NEW_PASSWORD_URL , obj);
  }
  activateUserAccount(obj){
    return this.http.post(api_params.ACTIVATE_USER_ACCOUNT_URL , obj);
  }
  attachProviderAsReferring(obj){
    return this.http.get(api_params.ATTACH_PROVIDER_AS_REFERRING , obj);
  }
  getPracticeTypesList(obj){
    return this.http.get(api_params.GET_UTILITIES_PRACTICE_TYPES_URL , obj);

  }
  getUserPracticeDetails(obj){
    return this.http.get(api_params.GET_USER_PRACTICE_DETAILS_URL,obj);
  }
  updateUserPractice(obj){
    return this.http.post(api_params.UPDATE_USER_PRACTICE_URL,obj);
  }
  

  //PLAN MODULE
  getPlanChargeAssociation(obj){
    return this.http.get(api_params.GET_INSURANCE_CHARGE_ASSOCIATIONS_URL , obj);
  }
  getPlanListing(obj){
    return this.http.get(api_params.FETCH_PLAN_DATA_URL , obj);
  }
  getPlanListByKeyword(obj){
    return this.http.get(api_params.GET_PLAN_BY_KEYWORD , obj);
  }
  getPlanFormSetting(obj){
    return this.http.get(api_params.GET_PLAN_SETTINGS_URL , obj);
  }
  getPlanInExcel(obj){
    return this.http.get(api_params.EXPORT_PLANS_EXCEL_URL , obj);
  }
  saveNewPlan(obj){
    return this.http.post(api_params.CREATE_PLAN_URL , obj);
  }
  getEdiInsurancesList(){
    return this.http.get(api_params.GET_EDI_SUBMIT_INSURANCES_LOOK_URL);
  }
  getEligibilityInsurancesList(){
    return this.http.get(api_params.GET_EDI_ELIGIBILITY_INSURANCES_LOOK_URL);
  }
  getEligibilityInsurancesListing(obj){
    return this.http.get(api_params.GET_EDI_ELIGIBILITY_INSURANCES_LISTING_URL,obj);
  }
  getEligibilityInsurancesByKeyword(obj){
    return this.http.get(api_params.GET_EDI_ELIGIBILITY_INSURANCES_BY_KEYWORD , obj);
  }

  searchEligibilityInsurancesByKeyword(obj){
    let url = api_params.GET_EDI_ELIGIBILITY_INSURANCES_BY_KEYWORD;
    return this.http.get(url ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }

  removeEligibilityInsurances(obj){
    return this.http.get(api_params.REMOVE_EDI_ELIGIBILITY_INSURANCES_URL , obj);
  }

  removePlan(obj){
    return this.http.get(api_params.REMOVE_PLAN_URL , obj);
  }
  removePlanAddress(obj){
    return this.http.get(api_params.REMOVE_PLAN_ADDRESS_URL , obj);
  }
  updatePlanAddressStatus(obj){
    return this.http.get(api_params.UPDATE_PLAN_ADDRESS_STATUS_URL , obj);

  }
  updatePlanStatus(obj){
    return this.http.get(api_params.UPDATE_PLAN_STATUS_URL , obj);

  }
  insurancePlanLookup(obj:any = {}){
    return this.http.get(api_params.INSURANCE_LOOKUP_URL , obj);
  }
  getPaymentTypologies(obj:any = {}){
    return this.http.get(api_params.GET_PAYMENT_TYPOLOGIES_URL , obj);
  }
  // CLEARING HOUSING 
  //EDI SUBMIT INSURANCE MODULE
  getClearingHouseListing(obj){
    return this.http.get(api_params.GET_CLEARING_HOUSE_LISTING_URL , obj);
  }
  getClearingHouseLookup(obj){
    return this.http.get(api_params.GET_CLEARING_HOUSE_LOOKUP_URL , obj);
  }
  saveClearingHouse(obj){
    return this.http.post(api_params.SAVE_CLEARING_HOUSE , obj);
  }
  removeClearingHouse(obj){
    return this.http.get(api_params.REMOVE_CLEARING_HOUSE , obj);
  }
  updateStatusClearingHouse(obj){
    return this.http.get(api_params.UPDATE_STATUS_CLEARING_HOUSE , obj);
  }

  
  // X12 PARTNERS
  
  getX12PartnerListing(obj){
    return this.http.get(api_params.GET_X12_LISTING_URL, obj);
  }
  getX12PartnerLookup(obj){
    return this.http.get(api_params.GET_X12_LOOKUP_URL, obj);
  }
  saveX12Partner(obj){
    return this.http.post(api_params.SAVE_X12, obj);
  }
  removeX12Partner(obj){
    return this.http.get(api_params.REMOVE_X12, obj);
  }
  updateStatusX12Partner(obj){
    return this.http.get(api_params.UPDATE_STATUS_X12, obj);
  }
  

  getISA01Lookup(obj){
    return this.http.get(api_params.GET_UTILITIES_ISA01_URL, obj);
  }
  getISA03Lookup(obj){
    return this.http.get(api_params.GET_UTILITIES_ISA03_URL, obj);
  }
  getISA05Lookup(obj){
    return this.http.get(api_params.GET_UTILITIES_ISA05_URL, obj);
  }
  getISA07Lookup(obj){
    return this.http.get(api_params.GET_UTILITIES_ISA07_URL, obj);
  }
  getISA14Lookup(obj){
    return this.http.get(api_params.GET_UTILITIES_ISA14_URL, obj);
  }
  getISA15Lookup(obj){
    return this.http.get(api_params.GET_UTILITIES_ISA15_URL, obj);
  }
  

  
  // EDI Submited //

  getEdiSubmitInsuranceListing(obj){
    return this.http.get(api_params.GET_EDI_SUBMIT_INSURANCES_LISTING_URL , obj);
  }
  getEdiSubmitInsuranceListingByKeyword(obj){
    return this.http.get(api_params.GET_EDI_SUBMIT_INSURANCES_LISTING_BY_KEYWORD_URL , obj);

  }
  searchEdiSubmitInsuranceListingByKeyword(obj:any = {}){
    let url = api_params.GET_EDI_SUBMIT_INSURANCES_LISTING_BY_KEYWORD_URL;
    return this.http.get(url ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }

  saveEdiSubmitInsurance(obj){
    return this.http.post(api_params.SAVE_EDI_SUBMIT_INSURANCE_URL , obj);
  }
  removeEdiSubmitInsurance(obj){
    return this.http.get(api_params.REMOVE_EDI_SUBMIT_INSURANCE_URL , obj);

  }
  updateEdiSubmitInsuranceStatus(obj){
    return this.http.get(api_params.UPDATE_EDI_SUBMIT_INSURANCE_STATUS_URL , obj);

  }

   //EDI Eligibility Insurance Module
   saveEdiEligibilityInsurance(obj){
    return this.http.post(api_params.SAVE_EDI_ELIGIBILITY_INSURANCE_URL , obj);
  }
  getEdiEligibilityInsuranceListing(obj){
    return this.http.get(api_params.GET_EDI_ELIGIBILITY_INSURANCES_LISTING_URL , obj);
  }
  updateEdiEligibilityInsuranceStatus(obj){
    return this.http.get(api_params.UPDATE_EDI_ELIGIBILITY_INSURANCE_STATUS_URL , obj);
  }
  /**************************************** Diagnosis Module ******************************************/
  getDiagnosisListing(obj){
    return this.http.get(api_params.GET_DIAGNOSIS_LISTING_URL , obj);
  }
  saveDiagnosis(obj){
    return this.http.post(api_params.SAVE_DIAGNOSIS_URL , obj);
  }
  updateDiagnosisStatus(obj){
    return this.http.get(api_params.UPDATE_DIAGNOSIS_STATUS_URL , obj);
  }
  removeDiagnosis(obj){
    return this.http.get(api_params.REMOVE_DIAGNOSIS_URL , obj);

  }
  getDiagnosisListingByKeyword(obj){
    return this.http.get(api_params.GET_DIAGNOSIS_BY_KEYWORD_URL , obj);
  }
  getDiagnosisListingLookup(obj){
    return this.http.get(api_params.DIAGNOSIS_LOOKUP , obj);
  }
  checkICD10CodeValidity(obj){
    return this.http.post(api_params.ICD10_CODE_CHECK_VALIDITY , obj);
  }

  /**************************************** Drugs Module ******************************************/
  saveDrugs(obj){
    return this.http.post(api_params.SAVE_DRUGS_URL , obj);
  }
  getDrugsListing(obj){
    return this.http.get(api_params.GET_DRUGS_LISTING_URL , obj);
  }
  getRoutesListing(obj){
    return this.http.get(api_params.GET_ROUTES_LIST_URL , obj);
  }
  updateDrugsStatus(obj){
    return this.http.get(api_params.UPDATE_DRUGS_STATUS_URL , obj);
  }
  removeDrugs(obj){
    return this.http.get(api_params.REMOVE_DRUGS_URL , obj);
  }
  getDrugsListingByKeyword(obj){
    return this.http.get(api_params.GET_DRUGS_BY_KEYWORD_URL , obj);
  }

  searchDrugsListingByKeyword(obj){
    let url = api_params.GET_DRUGS_BY_KEYWORD_URL;
    return this.http.get(url ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }

  searchDrugsLookup(obj:any = {}){
    let url = api_params.GET_NDC_CODE_LOOKUP_URL;
    return this.http.get(url ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }

  getNDCCodeLookup(obj){
    return this.http.get(api_params.GET_NDC_CODE_LOOKUP_URL , obj);

  }

  /**************************************** ADVANCE PAYMENT MODULE ******************************************/
  saveAdvancePayment (obj){
    return this.http.post(api_params.SAVE_ADVANCE_PAYMENT_URL , obj);
  }
  getAdvancePaymentListing(obj){
    return this.http.get(api_params.GET_ADVANCE_PAYMENT_LISTING_URL , obj);
  }
  updateAdvancePaymentStatus(obj){
    return this.http.get(api_params.UPDATE_ADVANCE_PAYMENT_STATUS_URL , obj);
  }
  removeAdvancePayment(obj){
    return this.http.get(api_params.REMOVE_ADVANCE_PAYMENT_URL , obj);
  }
  getAdvancePaymentListingByKeyword(obj){
    return this.http.get(api_params.GET_ADVANCE_PAYMENT_BY_KEYWORD_URL , obj);
  }
  exportAdvancePaymentsInExcel(obj){
    return this.http.get(api_params.EXPORT_ADVANCE_PAYMENTS_EXCEL_URL , obj);
  }
  
  /**************************************** COPAY PAYMENTS MODULE ******************************************/
  getCopayPaymentListing(obj){
    return this.http.get(api_params.GET_COPAY_PAYMENT_LISTING_URL , obj);
  }
  getCopayPaymentById(obj){
    return this.http.get(api_params.GET_COPAY_PAYMENT_BY_ID_URL , obj);
  }
  getPatientPaymentData(obj){
    return this.http.get(api_params.GET_PATIENT_PAYMENT_URL , obj);
  }
  saveCopayPayment (obj){
    return this.http.post(api_params.SAVE_COPAY_PAYMENT_URL , obj);
  }
  saveAndPrintCopayAndAdvance (obj){
    return this.http.post(api_params.SAVE_AND_PRINT_COPAY_AND_ADVANCE , obj);
  }
  exportCopayPaymentsInExcel(obj){
    return this.http.get(api_params.EXPORT_COPAY_PAYMENTS_EXCEL , obj);
  }
  getPreviousBalanceData(obj){
    return this.http.get(api_params.GET_PREVIOUS_BALANCE_URL , obj);
  }
  savePreviousBalanceData(obj){
    return this.http.post(api_params.SAVE_PREVIOUS_BALANCE_URL , obj);
  }
/**************************************** PATIENT PAYMENTS MODULE ******************************************/
  savePatientPayments (obj){
    return this.http.post(api_params.SAVE_PATIENT_PAYMENTS , obj);
  }
  saveMultiplePatientPayments (obj){
    return this.http.post(api_params.SAVE_MULTIPLE_PATIENT_PAYMENTS , obj);
  }
  getPatientPaymentsListing(obj){
    return this.http.get(api_params.SEARCH_PATIENT_PAYMENTS , obj);
  }
  getPatientPaymentLookUp(obj){
    return this.http.get(api_params.GET_PATIENT_PAYMENTS_LOOKUP_URL , obj);
  }
  getPatientPaymentDetail(obj){
    return this.http.get(api_params.GET_PATIENT_PAYMENT_DETAIL , obj);
  }
  updatePatientPaymentStatus(obj){
    return this.http.get(api_params.UPDATE_PATIENT_PAYMENT_STATUS , obj);
  }
  removePatientPayment(obj){
    return this.http.post(api_params.REMOVE_PATIENT_PAYMENT , obj);
  }
  removePatientPaymentDetail(obj){
    return this.http.post(api_params.REMOVE_PATIENT_PAYMENT_DETAIL , obj);
  }
  getPatientPaymentListingByKeyword(obj){
    return this.http.get(api_params.SEARCH_PATIENT_PAYMENTS_BY_KEYWORD , obj);
  }
  getProceduresBalances(obj){
    return this.http.get(api_params.UPDATE_PROCEDURES_BALANCES , obj);
  }
  getMultipleChargeProceduresBalances(obj){
    return this.http.get(api_params.GET_MULTIPLE_CHARGE_PROCEDURES_BALANCES , obj);
  }
  getPatientDeductibleLedger(obj){
    return this.http.get(api_params.GET_PATIENT_DEDUCTIBLE_LEDGER_URL , obj);
  }
  saveCopay (obj){
    return this.http.post(api_params.SAVE_COPAY , obj);
  }
  savePatientPaymentsDefaults (obj){
    return this.http.post(api_params.SAVE_PATIENT_PAYMENTS_DEFAULTS , obj);
  }
  getPatientPaymentsDefaults (obj){
    return this.http.get(api_params.GET_PATIENT_PAYMENTS_DEFAULTS , obj);
  }
  /**************************************** Fee Schedule Module ******************************************/
  saveFeeSchedule(obj){
    return this.http.post(api_params.SAVE_FEE_SCHEDULE_URL , obj);
  }
  getFeeScheduleListing(obj,return_array = false){
    if(return_array){
      return this.http.get(api_params.GET_FEE_SCHEDULE_LISTING_URL , obj).pipe(
        map(response => response['response']['data'])
      );
    }else{
      return this.http.get(api_params.GET_FEE_SCHEDULE_LISTING_URL , obj);
    }
  }
  
  updateFeeScheduleStatus(obj){
    return this.http.get(api_params.UPDATE_FEE_SCHEDULE_STATUS_URL , obj);
  }
  removeFeeSchedule(obj){
    return this.http.get(api_params.REMOVE_FEE_SCHEDULE_URL , obj);
  }
  removeCPTFeeSchedule(obj){
    return this.http.get(api_params.REMOVE_CPT_FEE_SCHEDULE_URL , obj);
  }
  getFeeScheduleListingByKeyword(obj){
    return this.http.get(api_params.GET_FEE_SCHEDULE_BY_KEYWORD_URL , obj);
  }
  getFeeScheduleLookup(obj){
    return this.http.get(api_params.GET_FEE_SCHEDULE_LOOKUP_URL , obj);
    
  }
  saveCPTFeeSchedule(obj){
    return this.http.post(api_params.SAVE_CPT_FEE_SCHEDULE_URL, obj);

  }
  exportFeeSchedule(obj){
    return this.http.get(api_params.EXPORT_FEE_SCHEDULE_URL,obj);
  }

  /**************************************** Modifiers Module ******************************************/
  saveModifiers(obj){
    return this.http.post(api_params.SAVE_MODIFIERS_URL , obj);
  }
  getModifiersListing(obj){
    return this.http.get(api_params.GET_MODIFERS_LISTING_URL , obj);
  }
  updateModifiersStatus(obj){
    return this.http.get(api_params.UPDATE_MODIFITERS_STATUS_URL , obj);
  }
  removeModifiers(obj){
    return this.http.get(api_params.REMOVE_MODIFIERS_URL , obj);
  }
  getModifiersListingByKeyword(obj){
    return this.http.get(api_params.GET_MODIFIERS_BY_KEYWORD_URL , obj);
  }
  getModifierLookup(obj){
    return this.http.get(api_params.GET_MODIFIER_LOOKUP_URL , obj);
  }
  exportModifierInExcel(obj){
      return this.http.get(api_params.GET_MODIFIER_EXCEL_URL,obj);
  }
  getCodeCategoryLookup(obj){
    return this.http.get(api_params.GET_CODE_CATEGORY_URL , obj);
  }
  getCodeGroupLookup(obj){
    return this.http.get(api_params.GET_CODE_GROUP_URL , obj);
  }

    /**************************************** Ledger Account Module ******************************************/
    saveLedgerAccount(obj){
      return this.http.post(api_params.SAVE_LEDGER_ACCOUNT_URL , obj);
    }
    getLedgerAccountListing(obj){
      return this.http.get(api_params.GET_LEDGER_ACCOUNT_LISTING_URL , obj);
    }
    updateLedgerAccountStatus(obj){
      return this.http.get(api_params.UPDATE_LEDGER_ACCOUNT_STATUS_URL , obj);
    }
    removeLedgerAccount(obj){
      return this.http.get(api_params.REMOVE_LEDGER_ACCOUNT_URL , obj);
    }
    getLedgerAccountListingByKeyword(obj){
      return this.http.get(api_params.GET_LEDGER_ACCOUNT_BY_KEYWORD_URL , obj);
    }

   /**************************************** Procedure Module ******************************************/
  saveProcedure(obj){
    return this.http.post(api_params.SAVE_PROCEDURE_URL , obj);
  }
  getProcedureListing(obj){
    return this.http.get(api_params.GET_PROCEDURE_LISTING_URL , obj);
  }
  
  updateProcedureStatus(obj){
    return this.http.get(api_params.UPDATE_PROCEDURE_STATUS_URL , obj);
  }
  removeProcedure(obj){
    return this.http.get(api_params.REMOVE_PROCEDURE_URL , obj);

  }
  getProcedureListingByKeyword(obj){
    return this.http.get(api_params.GET_PROCEDURE_BY_KEYWORD_URL , obj);
  }
  exportProcedureInExcel(obj){
    return this.http.get(api_params.GET_PROCEDURES_EXPORT_CSV , obj);
  }
  getMeasurementCodeList(obj){
    return this.http.get(api_params.GET_UNIT_LIST_URL , obj);

  }
  saveNDC(obj){
    return this.http.post(api_params.SAVE_NDC_CODE_URL , obj);
  }
  removeCPTNDC(obj){
    return this.http.get(api_params.REMOVE_CPT_NDC_CODE_URL , obj);

  }
  getCPTNDCData(obj){
    return this.http.get(api_params.GET_CPT_NDC_CODE_DATA_URL , obj);

  }
  getProcedureLookup(obj,return_array = false,is_revenue_code = false){
    let lookUP_URL = is_revenue_code ? api_params.GET_REVENUE_CODE_LOOKUP_URL : api_params.GET_PROCEDURE_CODE_LOOKUP_URL; 
    if(return_array){
      return this.http.get(lookUP_URL , obj).pipe(
        map(response => response['response']['data'])
      );
    }else{
      return this.http.get(lookUP_URL, obj);
    }
  }
  getEncounterIDLookup(obj,search){
    return this.http.get(api_params.GET_ENCOUNTER_ID_LOOKUP_URL + `/${search}.json` , obj).pipe(
      map(response => response['response']['data'])
    );
  }
     /**************************************** Location Module ******************************************/
    saveLocation(obj){
      return this.http.post(api_params.SAVE_LOCATION_URL , obj);
    }
    getLocationByID(obj){
      return this.http.get(api_params.GET_LOCATION_BY_ID_URL , obj);
    }
    updateLocationStatus(obj){
      return this.http.post(api_params.UPDATE_LOCATION_STATUS_URL , obj);
    }
    getLocationRegions(obj){
      return this.http.get(api_params.GET_REGIONS_LIST_URL , obj);
    }
    
    //Same as advance search
    // getLocationListingByKeyword(obj){
    //   return this.http.get(api_params.GET_PROCEDURE_BY_KEYWORD_URL , obj);
    // }
   
    /************************************************************************
                                HOSPICE MODULE
     ***********************************************************************/
    getOrganizationListing(obj){
      return this.http.get(api_params.GET_ORGANIZATION_LISTING_URL , obj);

    }
    saveOrganization(obj){
      return this.http.post(api_params.SAVE_ORGANIZATION_URL , obj);
    }
    linkOrgnaizationWithPatient(obj){
      return this.http.post(api_params.LINK_ORGANIZATION_WITH_PATIENT , obj);
    }
    getPatientOrganizationData(obj){
      return this.http.get(api_params.GET_PATIENT_ORGANIZATION_DATA_URL , obj);
    }
    inactivePatientOrganizationLink(obj){
      return this.http.post(api_params.INACTIVE_ORGANIZATION_WITH_PATIENT , obj);
    }
    getHospiceHistoryList(obj){
      return this.http.get(api_params.GET_HOSPICE_HISTORY_URL , obj);
    }
    getDemographicsMetaData(obj){
      return this.http.get(api_params.GET_DEMOGRAPHICS_META_DATA_URL , obj);
    }
    updatePatientHospiceHomeHealthCommentsHistory(obj) {
      return this.http.post(api_params.UPDATE_PATIENT_ORGANIZATION_URL , obj);
    }

    /**************************************** UB_04 Module ******************************************/
  saveConditionCodes(obj){
    return this.http.post(api_params.SAVE_CONDITION_CODES_URL , obj);
  }
  getConditionCodesListing(obj){
    return this.http.get(api_params.GET_CONDITION_CODES_LISTING_URL , obj);
  }
  updateConditionCodesStatus(obj){
    return this.http.post(api_params.SAVE_CONDITION_CODES_URL , obj);
  }
  saveOccurrenceCodes(obj){
    return this.http.post(api_params.SAVE_OCCURRENCE_CODES_URL , obj);
  }
  getOccurrenceCodesListing(obj){
    return this.http.get(api_params.GET_OCCURRENCE_CODES_LISTING_URL , obj);
  }
  updateOccurrenceCodesStatus(obj){
    return this.http.post(api_params.SAVE_OCCURRENCE_CODES_URL , obj);
  }
  saveOccurrenceSpanCodes(obj){
    return this.http.post(api_params.SAVE_OCCURRENCE_SPAN_CODES_URL , obj);
  }
  getOccurrenceSpanCodesListing(obj){
    return this.http.get(api_params.GET_OCCURRENCE_SPAN_CODES_LISTING_URL , obj);
  }
  updateOccurrenceSpanCodesStatus(obj){
    return this.http.post(api_params.SAVE_OCCURRENCE_SPAN_CODES_URL , obj);
  }
  saveValueCodes(obj){
    return this.http.post(api_params.SAVE_VALUE_CODES_URL , obj);
  }
  getValueCodesListing(obj){
    return this.http.get(api_params.GET_VALUE_CODES_LISTING_URL , obj);
  }
  updateValueCodesStatus(obj){
    return this.http.post(api_params.SAVE_VALUE_CODES_URL , obj);
  }
  searchUB04CodeLookup(obj){
    return this.http.get(api_params.SEARCH_UB04_CODE_LOOKUP ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }
    /***********************************************************************/
   /**************************************** UTILITIES Module ******************************************/
   getBillingProviderUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_BILLING_PROVIDERS_URL , obj);

   }
   getRenderingProviderUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_RENDERING_PROVIDERS_URL , obj);
    
   }
   getClaimIndicatorUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CLAIM_INDICATOR_URL , obj);
     
   }
   getMCRPlanTypeUtilities(obj){
    return this.http.get(api_params.GET_MCR_PLAN_TYPE_URL , obj);
     
   }
   getServiceLocationUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_SERVICE_LOCATION_URL , obj);
   }
   getCategoriesUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CATEGORIES_URL , obj);
   }
   getSexUtilities(obj : any = {}){
    return this.http.get(api_params.GET_UTILITIES_SEX_URL , obj);
   }
   getSuffixUtilities(obj:any = {}){
    return this.http.get(api_params.GET_UTILITIES_SUFIX_URL , obj);
   }
   getTitleUtilities(obj:any = {}){
    return this.http.get(api_params.GET_UTILITIES_TITLES_URL , obj);
   }
   getReferralSourceUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_REF_SOURCE_URL , obj);
   }
   getMaritalUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_MARITAL_URL , obj);
   }
   getGenderIdentityUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_GENDER_IDENTITY_URL , obj);
   }
   getSexualOrientationUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_SEXUAL_ORIENTATION_URL , obj);
   }
   getCountryUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_COUNTRY_URL , obj);
   }
   getRelationshipUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_RELATIONSHIP_URL , obj);
   }
   getInactiveReasonUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_INACTIVE_REASON_URL , obj);
   }
   getPaymentMethodUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_PAYMENT_METHOD , obj);
   }
   getCopayPaymentMethodUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_COPAY_PAYMENT_METHOD , obj);
   }
   getCreditCardTypeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CREDIT_CARD_TYPE , obj);
   }
   getLocationListing(obj){
    return this.http.get(api_params.LOCATION_LISTING_URL , obj);
  }
 exportLocationInExcel(obj){
      return this.http.get(api_params.LOCATION_EXCEL,obj);
    }
  getStateList(obj:any = {}){
    return this.http.get(api_params.GET_STATES_LIST_URL,obj);
  }
  listProviderGroups(obj){
    return this.http.get(api_params.LIST_PROVIDER_GROUPS , obj);
  }
  saveProviderGroup(obj){
    return this.http.post(api_params.SAVE_PROVIDER_GROUP , obj);
  }
  updateProviderGroupStatus(obj){
    return this.http.get(api_params.UPDATE_STATUS_PROVIDER_GROUP , obj);
  }
  removeProviderGroup(obj){
    return this.http.get(api_params.REMOVE_PROVIDER_GROUP , obj);
  }
  getProviderGroup(obj){
    return this.http.get(api_params.GET_PROVIDER_GROUP , obj);
  }
  searchProviderGroupsByKeyword(params:any = {}){
    return this.http.get(api_params.SEARCH_PROVIDER_GROUP_BY_KEYWORD ,params).pipe(
      map(response => response['response'])
    );
  }
  fetchGroupAssociatedCombinations(obj){
    return this.http.get(api_params.FETCH_GROUP_ASSOCIATED_COMBINATIONS , obj);
  }
  searchProviderGroupLookup(obj){
    return this.http.get(api_params.SEARCH_PROVIDER_GROUP_LOOKUP ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }
  getACOStateConfigList(obj){
    return this.http.get(api_params.GET_ACO_STATE_CONFIGURATIONS , obj);
  }
  getTypeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_LEDGER_TYPE_URL , obj);
  }
  getApplyToUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_APPLY_TO_URL , obj);
  }
  getSystemCategoryUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_SYSTEM_CATEGORY_URL , obj);
  }
  getLanguageUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_LANGUAGE_URL , obj);
  }
  getRaceUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_RACE_URL , obj);
  }
  getEthnicityUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_ETHNICITY_URL , obj);
  }
  getProviderAdjustmentCodesUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_PROVIDER_ADJUSTMENT_CODES_URL , obj);
  }
  getPosCodeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_POS_CODE_TYPE , obj);

  }
  getClaimStatusUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CLAIM_STATUS_URL , obj);
  }
  getHoldClaimReasonUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_HOLD_CLAIM_REASON_URL , obj);
  }
  getInsuranceTypeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL , obj);
  }
  getClaimRelationshipUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CLAIM_INSURANCE_RELATIONSHIP_URL , obj);
  }
  getMSPTypesUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_MSP_TYPES , obj);
  }
  getAccidentTypeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_ACCIDENT_TYPE_URL , obj);
  }
  getSpecialProgramCodeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_SPECIAL_PROGRAM_CODE_URL , obj);
  }
  getDelayReasonCodeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_DELAY_REASON_CODE_URL , obj);
  }
  getClaimTypeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CLAIM_TYPES_URL , obj);
  }
  getCopayTypeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_COPAY_URL , obj);
  }
  getDeductibleTypeUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_DEDUCTIBLE_URL , obj);
  }
  getCptCodeUnitUtilities(obj,isInstitutionalCharge=false){
    if(isInstitutionalCharge) {
      return this.http.get(api_params.GET_UTILITIES_INSTITUTIONAL_CODE_UNIT , obj);
    }else {
      return this.http.get(api_params.GET_UTILITIES_CPT_CODE_UNIT , obj);
    }
  }
  getClaimAdjustmentReasonCodesUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CLAIM_ADJUSTMENT_REASON_CODES_URL , obj);
  }
  getClaimAdjustmentGroupCodesUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_CLAIM_ADJUSTMENT_GROUP_CODES_URL , obj);
  }
  getAddressTypeUtilities(obj = null){
    return this.http.get(api_params.GET_UTILITIES_ADDRESS_TYPES_URL , obj);
  }
  getAgingTypesUtilities(obj = null){
    return this.http.get(api_params.GET_UTILITIES_AGING_TYPES_URL , obj);
  }
  getTaskSettings(obj = {}){
    return this.http.get(api_params.GET_TASK_SETTINGS_URL, obj);
  }
  // getTaskPriorityUtilities(obj={}){
  //   return this.http.get(api_params.GET_UTILITIES_TASK_PRIORITY , obj);
  // }
  // getTaskTypesUtilities(obj={}){
  //   return this.http.get(api_params.GET_UTILITIES_TASK_TYPE , obj);
  // }
  // getTaskStatusUtilities(obj={}){
  //   return this.http.get(api_params.GET_UTILITIES_TASK_STATUS , obj);
  // }
  // getAssignedToProvidersUtilities(obj={}){
  //   return this.http.get(api_params.GET_UTILITIES_ASSIGNED_TO_PROVIDERS , obj);
  // }
  searchPharmacyList(obj,return_array = false){
    if(return_array){
      return this.http.post(api_params.SEARCH_PHARMACY_LIST_URL , obj).pipe(
        map(response => response['response']['data'])
      );
    }else{
      return this.http.post(api_params.SEARCH_PHARMACY_LIST_URL,obj);
    }
    
  }
  getPharmacyUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_PHARMACY_URL,obj);
  }
   
  getPlanTypesUtilities(url = api_params.GET_UTILITIES_PLAN_TYPES_URL){
    return this.http.get(url);
  }
  getAppointmentTypesUtilities(obj=null){
    return this.http.get(api_params.GET_UTILITIES_APPOINTMENT_TYPES_URL , obj);
  }
  getInsuranceCardScanConfigs(){
    return this.http.get(api_params.GET_INSURANCE_CARD_SCAN_CONFIGS_URL);
  }
  getServiceTypesList(obj){
    return this.http.get(api_params.GET_ELIGIBILITY_SERVICE_TYPES_URL , obj);
  }
  getContactRelationshipUtilities(obj){
    return this.http.get(api_params.GET_CONTACT_RELATIONSHIP_UTILITIES , obj);
  }
  getResidentialStatusUtilities(obj){
    return this.http.get(api_params.GET_RESIDENTIAL_STATUS_URL , obj);
  }
  getPatientEducationUtilityList(obj={}){
    return this.http.get(api_params.GET_PATIENT_EDUCATION_UTILITIES , obj);
  }
  getPatientOccupationUtilityList(obj={}){
    return this.http.get(api_params.GET_PATIENT_OCCUPATION_UTILITIES , obj);
  }
  getFinancialClassUtilities(obj){
    return this.http.get(api_params.GET_FINANCIAL_CLASS_UTILITIES , obj);
  }
  getLocationGroupUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_LOCATION_GROUP , obj);
  }
  getLocationSubGroupUtilities(obj){
    return this.http.get(api_params.GET_UTILITIES_LOCATION_SUB_GROUP , obj);
  }
  getNonPrimaryDiagnosisListUtilities(obj){
    return this.http.get(api_params.GET_NON_PRIMARY_DIAGNOSIS_LIST_URL , obj);
  }
  /************************************************************************
                          PRACTICE MODULE 
   ***********************************************************************/
  savePractice(obj){
    return this.http.post(api_params.SAVE_PRACTICE_URL, obj);

  }
  /***********************************************************************/

  /************************************************************************
                          DENTAL PROCEDURE MODULE
   ************************************************************************/
  getDentalProcedureListing(obj){
    return this.http.get(api_params.GET_DENTAL_PROCEDURE_LISTING_URL , obj);
  }
  getDentalCategoryList(obj=null){
    return this.http.get(api_params.GET_DENTAL_CATEGORY_LIST_URL , obj);
  }
  getDentalProcedureListingByKeyword(obj,is_lookUp=false){

    if(is_lookUp){
      return this.http.get(api_params.GET_DENTAL_PROCEDURE_BY_KEYWORD_URL ,obj).pipe(
        map(response => response['response']['data'].map(p=>{ return {id: p.dental_code,name: p.dental_code +' - ' + p.short_description,effective_start_date:p.effective_start_date,effective_end_date:p.effective_end_date}}))
      );
    }else{
      return this.http.get(api_params.GET_DENTAL_PROCEDURE_BY_KEYWORD_URL , obj);
    }
  }
  saveDentalProcedure(obj){
    return this.http.post(api_params.SAVE_DENTAL_PROCEDURE_URL , obj);
  }
  getDentalToothList(obj=null){
    return this.http.get(api_params.GET_DENTAL_TOOTH_NUMBER_URL , obj);
  }
  getDentalSurfaceCodesList(obj=null){
    return this.http.get(api_params.GET_DENTAL_TOOTH_SURFACE_CODES_URL , obj);
  }
  getOralCavityDesignationList(obj=null){
    return this.http.get(api_params.GET_DENTAL_ORAL_CAVITY_DESIGNATIONS_URL , obj);
  }
  getPlacementStatusList(obj=null){
    return this.http.get(api_params.GET_DENTAL_PLACEMENT_STATUS_URL , obj);
  }
  getDentalProcedureLookup(obj,returnDataArray = false){
    if(returnDataArray){
      return this.http.get(api_params.GET_DENTAL_PROCEDURE_CODE_LOOKUP_URL ,obj).pipe(
        map(response => response['response']['data'])
      );
    }else{
      return this.http.get(api_params.GET_DENTAL_PROCEDURE_CODE_LOOKUP_URL , obj);
    }

  }
  updateDentalProcedureStatus(obj){
    return this.http.get(api_params.UPDATE_DENTAL_PROCEDURE_STATUS_URL , obj);
  }
  removeDentalProcedure(obj){
    return this.http.get(api_params.REMOVE_DENTAL_PROCEDURE_URL , obj);

  }
  getToothStatuses(obj=null){
    return this.http.get(api_params.GET_TOOTH_STATUSES_URL , obj);
  }
  getPriorPlacementList(obj=null){
    return this.http.get(api_params.GET_PRIOR_PLACEMENT_URL , obj);
  }

  checkMIPSBillingProviderGroup(obj){
    return this.http.get(api_params.GET_CHECK_MIPS_BILLING_PROVIDER , obj);
  }
  updateMIPSBillingProviderGroup(obj){
    return this.http.post(api_params.UPDATE_MIPS_BILLING_PROVIDER , obj);
  }
  getFollowUpTypes(url,obj){
    return this.http.get(url , obj);

  }
  getFollowUpActions(obj){
    return this.http.get(api_params.GET_UTILITIES_FOLLOW_UP_ACTIONS , obj);
  }
  /*************************************************************************/
  /******************  INSTITUTIONAL CHARGES - UB04  **********************/
  getAdmissionTypeUtilities(obj={}){
    return this.http.get(api_params.GET_UTILITIES_ADMISSION_TYPE , obj);
  }
  getPatientStatusUtilities(obj={}){
    return this.http.get(api_params.GET_UTILITIES_PATIENT_STATUS , obj);
  }
  getBillTypesUtilities(obj={}){
    return this.http.get(api_params.GET_UTILITIES_TYPES_OF_BILLS , obj);
  }
  getClaimFrequencyUtilities(obj={}){
    return this.http.get(api_params.GET_UTILITIES_CLAIM_FREQUENCY , obj);
  }
  getAdmissionSourceUtilities(obj={}){
    return this.http.get(api_params.GET_UTILITIES_ADMISSION_SOURCE , obj);
  }
  getDiagnosisPOAUtilities(obj={}){
    return this.http.get(api_params.GET_UTILITIES_DIAGNOSIS_POA_URL , obj);
  }
    

  /**************************************** ICD 10 Procedure Module ******************************************/
  getICD10ProcedureListing(obj){
    return this.http.get(api_params.GET_ICD10PROCEDURES_LISTING_URL , obj);
  }
  saveICD10Procedure(obj){
    return this.http.post(api_params.SAVE_ICD10PROCEDURES_URL , obj);
  }
  updateICD10ProcedureStatus(obj){
    return this.http.post(api_params.UPDATE_ICD10PROCEDURES_STATUS_URL , obj);
  }
  removeICD10Procedure(obj){
    return this.http.get(api_params.REMOVE_ICD10PROCEDURES_URL , obj);

  }
  getICD10ProcedureByKeyword(obj){
    return this.http.get(api_params.GET_ICD10PROCEDURES_LISTING_URL , obj);
  }
  getICD10ProcedureListingLookup(obj){
    return this.http.get(api_params.ICD10PROCEDURES_LOOKUP , obj);
  }
  searchICD10ProcedureLookup(obj){
    return this.http.get(api_params.GET_ICD10PROCEDURES_LISTING_URL ,{params:obj}).pipe(
      map(response => response['response']['data'])
    );
  }
  /*************************************************************************/
/**************************************** ADVANCE PAYMENT MODULE ******************************************/
saveProviderPayment (obj){
  return this.http.post(api_params.SAVE_PROVIDER_PAYMENT_URL , obj);
}
getProviderPaymentListing(obj){
  return this.http.get(api_params.GET_PROVIDER_PAYMENT_LISTING_URL , obj);
}
removeProviderPaymentListing(obj){
  return this.http.post(api_params.REMOVE_PROVIDER_ADVANCE_PAYMENT_URL , obj);
}
// updateAdvancePaymentStatus(obj){
//   return this.http.get(api_params.UPDATE_ADVANCE_PAYMENT_STATUS_URL , obj);
// }
// removeAdvancePayment(obj){
//   return this.http.get(api_params.REMOVE_ADVANCE_PAYMENT_URL , obj);
// }
// getAdvancePaymentListingByKeyword(obj){
//   return this.http.get(api_params.GET_ADVANCE_PAYMENT_BY_KEYWORD_URL , obj);
// }
/**************************************** Revenue Codes Module ******************************************/
  saveRevenueCode(obj){
    return this.http.post(api_params.SAVE_REVENUE_CODE_URL , obj);
  }
  getRevenueCodeListing(obj,returnDataArray=false){
    if(returnDataArray){
      return this.http.get(api_params.GET_REVENUE_CODE_LISTING_URL ,obj).pipe(
        map(response => response['response']['data'])
      );
    }else{
      return this.http.get(api_params.GET_REVENUE_CODE_LISTING_URL , obj);
    }
  }
  updateRevenueCodeStatus(obj){
    return this.http.get(api_params.UPDATE_REVENUE_CODE_STATUS_URL , obj);
  }
  removeRevenueCode(obj){
    return this.http.get(api_params.REMOVE_REVENUE_CODE_URL , obj);
  }

/**************************************** PRACTICE INVOICES MODULE ******************************************/
getPatientStatementInvoiceListing(obj){
  return this.http.get(api_params.GET_PATIENT_STATEMENT_INVOICE_LISTING_URL , obj);
}
getPatientStatementInvoiceDetailListing(obj){
  return this.http.get(api_params.GET_PATIENT_STATEMENT_INVOICE_DETAIL_LISTING_URL , obj);
}
getStatementInvoice(obj){
  return this.http.get(api_params.GET_STATEMENT_INVOICE_URL , obj);
}
/**************************************** Adjustment Codes Module ******************************************/
saveAdjustmentCode(obj){
  return this.http.post(api_params.SAVE_ADJUSTMENT_CODE_URL , obj);
}
getAdjustmentCodeListing(obj){
  return this.http.get(api_params.GET_ADJUSTMENT_CODE_LISTING_URL , obj);
}
updateAdjustmentCodeStatus(obj){
  return this.http.post(api_params.UPDATE_ADJUSTMENT_CODE_STATUS_URL , obj);
}
removeAdjustmentCode(obj){
  return this.http.post(api_params.REMOVE_ADJUSTMENT_CODE_URL , obj);
}
getAdjustmentCodeLookup(obj){
  return this.http.get(api_params.GET_ADJUSTMENT_CODE_LOOKUP_URL , obj);
}
ExportAdjusmentCodeInExcel(obj){
  return this.http.get(api_params.EXPORT_ADJUSTMENT_CODE_EXCEL_URL , obj);
}
/**************************************** Family List Module ******************************************/
getFamilyList(obj){
  return this.http.get(api_params.GET_FAMILY_LIST_URL , obj);
}
transferFamilyAdvancePayment(obj){
  return this.http.post(api_params.TRANSFER_ADVANCE_PAYMENT_URL , obj);
}

/************************************* Default REPORT FILTERS ***********************************/
  getReportFilterUserList(obj){
    return this.http.get(api_params.GET_REPORT_FILTER_USERS_URL,obj);
  }
  saveDefaultReportFilters(obj){
    return this.http.post(api_params.SAVE_DEFAULT_REPORT_FILTERS_URL,obj);
  }
  getDefaultReportFilters(obj){
    return this.http.get(api_params.GET_DEFAULT_REPORT_FILTERS_URL,obj);
  }

  /**************************************** Medicare FQHC PPS Rate Module ******************************************/
  // saveMedicareFQHCPPSRate(obj){
  //   return this.http.post(api_params.SAVE_MEDICARE_FQHC_PPS_LISTING_URL , obj);
  // }
  getMedicareFQHCListing(obj){
    return this.http.get(api_params.GET_MEDICARE_FQHC_PPS_LISTING_URL , obj);
  }
   getEnmCodeListing(obj){
    return this.http.get(api_params.GET_ENM_CODE_LISTING_URL , obj);
  }
   SaveMedicareCode(obj){
    return this.http.post(api_params.GET_MEDICARE_FQHC_SAVE_URL , obj);
  }
  DeleteMedicareCode(obj){
    return this.http.get(api_params.GET_MEDICARE_FQHC_PPS_LISTING_REMOVING_URL , obj);
  }
  removeG_CodeSchedule(obj){
    return this.http.get(api_params.REMOVE_G_CODE_URL , obj);
  }
  searchMedicareFQHCLookup(obj){
    return this.http.get(api_params.GET_MEDICARE_FQHC_PPS_LISTING_URL ,{params:obj}).pipe(
      map(response => response['response']['data']['pps_rates'])
    );
  }
  exportToExcelReport(url,obj){
    return this.http.get(url , obj);
  }

  /**************************************** Plan HCFA Settings Module ******************************************/
  getPlanHcfaSettingsListing(obj){
    return this.http.get(api_params.GET_PLAN_HCFA_SETTINGS_LISTING_URL , obj);
  }
  deletePlanHcfaSetting(obj){
    return this.http.get(api_params.GET_PLAN_HCFA_SETTINGS_REMOVE_URL , obj);
  }
  savePlanHcfaSettings(obj){
    return this.http.post(api_params.SAVE_PLAN_HCFA_SETTINGS_URL , obj);
  }
  downloadDocumentAttachment(obj){
    return this.http.get(api_params.GET_DOC_ATTACHMENT_URL , obj);
  }

  /**************************************** File Maintainance Settings Module ******************************************/
  getOptionsByListID(obj){
    return this.http.get(api_params.GET_OPTIONS_BY_LISTID_SETTINGS_URL , obj);
  }
  getAllListOptionCategories(){
    return this.http.get(api_params.GET_ALL_LIST_OPTION_CATEGORIES_URL);
  }
  updateListOptionStatus(obj){
    return this.http.get(api_params.UPDATE_LIST_OPTION_STATUS_URL,obj);
  }
  saveListOptions(obj){
    return this.http.post(api_params.SAVE_LIST_OPTION_URL , obj);
  }
  getListOptionUtilities(obj,url){
    return this.http.get(url, obj);
  }
  updateEffectiveDates(obj){
    return this.http.post(api_params.UPDATE_LIST_OPTION_EFFECTIVE_DATES_URL , obj);
  }

  
  syncBillingChargeInsurancesData(obj){
    return this.http.post(api_params.SYNC_BILLING_CHARGE_INSURANCE_DATA , obj);
  }

  /**************************************** Audit Logs Module ******************************************/
  getAuditLogListing(obj){
    return this.http.get(api_params.GET_AUDIT_LOG_LISTING_URL , obj);
  }
  getAuditLogMetaData(obj){
    return this.http.get(api_params.GET_AUDIT_LOG_META_DATA_URL , obj);
  }
  refreshAuditLogData(obj){
    return this.http.get(api_params.AUDIT_LOG_REFRESH_DATA_URL , obj);
  }
  getAuditLogExcelData(obj){
    return this.http.get(api_params.GET_AUDIT_LOG_EXCEL_DATA_URL , obj);
  }

  
  saveERAPlanSettings(obj){
    return this.http.post(api_params.SAVE_ERA_MAPPING_SETTINGS_URL , obj);
  }
  getERAMappingListing(obj){
    return this.http.get(api_params.GET_ERA_MAPPING_LISTING_URL , obj);
  }
  removeERAMapping(obj){
    return this.http.get(api_params.REMOVE_ERA_MAPPING_URL , obj);
  }
  getInvoiceLogoSettings(obj){
    return this.http.get(api_params.GET_INVOICE_LOGO_SETTINGS_URL , obj);
  }
  saveInvoiceLogoSettings(obj){
    return this.http.post(api_params.SAVE_INVOICE_LOGO_SETTINGS_URL , obj);
  }

  /**************************************** Insurance policy ID Format Module ******************************************/
  getInsurancePolicyIDFormatListing(obj) {
    return this.http.get(api_params.GET_INSURANCE_POLICY_ID_FORAMT_LISTING_URL, obj);
  }
  saveInsurancePolicyIDFormat(obj) {
    return this.http.post(api_params.SAVE_INSURANCE_POLICY_ID_FORAMT_URL, obj);
  }
  removeInsurancePolicyIDFormat(obj) {
    return this.http.get(api_params.REMOVE_INSURANCE_POLICY_ID_FORAMT_URL, obj);
  }
  updateInsurancePolicyIDFormatStatus(obj) {
    return this.http.get(api_params.REMOVE_INSURANCE_POLICY_ID_FORAMT_URL, obj);
  }

   /**************************************** Billing Setting Screen ******************************************/
   getBillingSettings(obj){
    return this.http.get(api_params.GET_BILLING_SETTINGS_URL , obj);
  }
  saveBillingSettings(obj){
    return this.http.post(api_params.SAVE_BILLING_SETTINGS_URL , obj);
  }
  /**************************************** PAYMENT BATCHES SCREEN ******************************************/
  getBatchDepositMethodList(obj){
    return this.http.get(api_params.GET_UTILITIES_BATCH_DEPOSIT_METHOD , obj);
  }
   /**************************************** UI CUSTOMIZATION SCREEN ******************************************/
  getUiCustomizationSettings(obj){
   return this.http.get(api_params.GET_UI_CUSTOMIZATION_SETTINGS_URL , obj);
  }
  saveUiCustomizationSettings(obj){
    return this.http.post(api_params.SAVE_UI_CUSTOMIZATION_SETTINGS_URL , obj);
  }

  /**************************************** Hold Charge Rule Module ******************************************/
  saveHoldChargeRule(obj){
    return this.http.post(api_params.SAVE_HOLD_CHARGE_RULE_URL , obj);
  }
  getHoldChargeRulesListing(obj){
    return this.http.get(api_params.GET_HOLD_CHARGE_RULE_LISTING_URL , obj);
  }
  updateHoldChargeRuleStatus(obj){
    return this.http.post(api_params.SAVE_HOLD_CHARGE_RULE_URL , obj);
  }
  removeHoldChargeRule(obj){
    return this.http.get(api_params.REMOVE_HOLD_CHARGE_RULE_URL , obj);
  }
}
