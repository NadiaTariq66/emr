import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { api_params } from "../../services/serviceUrls";



@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private http:HttpClient) { }

  getPracticeListing(obj){
    return this.http.get(api_params.PRACTICE_LISTING_URL , obj);
  }
  getLocationListing(obj){
    return this.http.get(api_params.LOCATION_LISTING_URL , obj);
  }
  getDashboard(obj){
    return this.http.get(api_params.DASHBOARD_DATA_URL , obj);
  }
  getDailyPaymentData(obj){
    return this.http.get(api_params.DAILY_PAYMENT_DATA_URL , obj);
  }
  getDailyChargeData(obj){
    return this.http.get(api_params.DAILY_CHARGE_DATA_URL , obj);
  }
  getNotesReviewsAndAddendumsCount(obj){
    return this.http.get(api_params.GET_NOTES_DASHBOARD_COUNTS_URL , obj);
  }

  getPatientListing(obj){
    return this.http.get(api_params.PATIENT_LISTING_URL,obj);
  }
  getPatientCount(obj){
    return this.http.get(api_params.PATIENT_COUNT_URL,obj);
  }
  getCareTeamList(obj){
    return this.http.get(api_params.GET_CARETEAM_URL,obj);
  }
  getCarePlanData(obj){
    return this.http.get(api_params.GET_CAREPLAN_URL,obj);
  }
  getContactListing(obj){
    return this.http.get(api_params.GET_CONTACT_LIST_URL,obj);
  }
  savePatientContact(obj){
    return this.http.post(api_params.SAVE_PATIENT_CONTACT_URL,obj)
  }
  deletePatientContact(obj){
    return this.http.post(api_params.DELETE_PATIENT_CONTACT_URL,obj)
  }
  getTaskList(obj){
    return this.http.get(api_params.GET_TASK_LIST_URL,obj);
  }
  addUserGroup(obj){
    return this.http.post(api_params.ADD_USER_GROUP,obj);
  }
  getUserGroupList(obj){
    return this.http.post(api_params.GET_TASKS_USER_GROUPS,obj);
  }
  getUserGroupByID(obj){
    return this.http.get(api_params.GET_GROUP_BY_ID,obj);
  }
  deleteUserGroupByID(obj){
    return this.http.post(api_params.DELETE_GROUP_URL,obj);
  }
  saveTask(obj){
    return this.http.post(api_params.SAVE_TASK_URL,obj);
  }
  getTaskByID(obj){
    return this.http.get(api_params.GET_TASK_BY_ID,obj);
  }
  saveTaskNotes(obj){
    return this.http.post(api_params.SAVE_TASK_NOTES_URL,obj);
  }
  getTaskReviewHistory(obj){
    return this.http.get(api_params.GET_TASK_REVIEW_HISTORY_URL,obj);
  }
  getChargesIntoPaymentsChart(obj){
    return this.http.get(api_params.GET_CHARGES_INTO_PAYMENT_CHART,obj)
  }

  getCollectionRevenueChart(obj){
    return this.http.get(api_params.GET_COLLECTION_REVENUE_CHART,obj)
  }

  getPracticeDetail(obj){
    return this.http.get(api_params.GET_PRACTICE_DETAIL_URL , obj);
  }

  getPMSDashboardKPIs(obj){
    return this.http.get(api_params.GET_PMS_DASHBOARD_KPIS , obj);
  }
  getFamilyListing(obj){
    return this.http.get(api_params.GET_FAMILY_LIST_URL,obj);
  }
  deleteFamilyMember(obj){
    return this.http.get(api_params.DELETE_FAMILY_MEMBER_URL,obj)
  }
  getFamilyRelations(obj){
    return this.http.get(api_params.GET_FAMILY_RELATIONS_URL,obj);
  }
  savePatientRelations(obj,pid){
    return this.http.post(api_params.SAVE_PATIENT_RELATIONS+"?pid="+pid,obj);
  }
  saveUnregisterFamily(obj,pid){
    return this.http.post(api_params.SAVE_UNREGISTER_FAMILY+"?pid="+pid,obj);
  }
  getFamilyIncome(obj){
    return this.http.get(api_params.GET_FAMILY_INCOME,obj);
  }
  saveFamilyIncome(obj){
    return this.http.post(api_params.SAVE_FAMILY_INCOME,obj);
  }
  getFamilyIncomeMeta(obj){
    return this.http.get(api_params.FAMILY_INCOME_META,obj);
  }
  deleteFamilyIncome(obj){
    return this.http.post(api_params.DELETE_FAMILY_INCOME,obj);
  }
  getTwoFactorSecurityStatus(){
    return this.http.get(api_params.GET_TWO_FA_SECURITY_INFO_STATUS_URL,{});
  }
  enableTwoFactorAuthentication(obj){
    return this.http.post(api_params.ENABLE_TWO_FA_AUTH_URL,obj);
  }
  verifyTwoFactorAuthCode(obj){
    return this.http.post(api_params.VERIFY_TWO_FA_AUTH_CODE,obj);
  }
  disableTwoFAAuthentication(obj){
    return this.http.post(api_params.DISABLE_TWO_FA_AUTH_URL,obj);
  }
  regenerateBackupCodes(obj){
    return this.http.post(api_params.REGENERATE_TWO_FA_BACKUP_CODES_URL,obj);
  }
  getSmartPhraseList(obj) {
    return this.http.get(api_params.GET_SMART_PHRASE_LIST_URL, obj);
  } 
}
