import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { api_params } from "../serviceUrls";
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class BatchesService {

  constructor(private http:HttpClient) { }
  
  save_referrals(obj){
    // let headers = new HttpHeaders();
    // headers = headers.set('Content-Type', 'multipart/form-data; charset=utf-8;');
    // obj.headers = headers;
    return this.http.post(api_params.SAVE_REFERRAL , obj);
  }
  listReferrals(obj:any = {}){
    return this.http.get(api_params.LIST_REFERRALS , obj);
  }
  updateReferralStatus(obj:any = {}){
    return this.http.get(api_params.UPDATE_REFERRAL_STATUS , obj);
  }
  removeReferral(obj:any = {}){
    return this.http.post(api_params.REMOVE_REFERRAL , obj);
  }
  getReferralDetails(obj:any = {}){
    return this.http.get(api_params.GET_REFERRAL_DETAILS , obj);
  }
  getReferralsByKeyword(obj:any = {}){
    return this.http.get(api_params.REFERRAL_KEYWORD_SEARCH , obj);
  }
  referralLookup(obj:any = {}){
    return this.http.get(api_params.REFERRAL_LOOKUP , obj);
  }
  searchReferralByKeyword(params:any = {}){
    return this.http.get(api_params.REFERRAL_KEYWORD_SEARCH ,params).pipe(
      map(response => response['response'])
    );
  }
  getFileFromServer(url,obj:any = {}){
    return this.http.get(url,obj);
  }
  printReferral(obj){
    return this.http.get(api_params.PRINT_REFERRAL_URL,obj);

  }
  getReferralMeta(obj:any = {}){
    return this.http.get(api_params.GET_REFERRAL_META,obj);
  }
  // batch utilities --------------------------------------------

  getReferralStatus(obj:any = {}){
    return this.http.get(api_params.GET_UTILITIES_REFERRAL_STATUS,obj);
  }
  getReferralUrgency(obj:any = {}){
    return this.http.get(api_params.GET_UTILITIES_REFERRAL_URGENCY,obj);
  }
  removeReferralDocument(obj:any = {}){
    return this.http.post(api_params.REMOVE_REFERRAL_DOCUMENT,obj);
  }
  getTwilioCallList(obj){
    return this.http.get(api_params.GET_TWILIO_CALLS_URL,obj);
  }
  getReferralRandomNumber(obj){
    return this.http.get(api_params.GET_REFERRAL_RANDOM_NUMBER,obj);
    
  }



  getBatchList(obj){
    return this.http.get(api_params.GET_BATCH_LIST,obj);
  }
  exportBatchExcel(obj){
    return this.http.get(api_params.EXPORT_BATCH_EXCEL_URL,obj);
  }
  remove837BatchClaimFile(obj){
    return this.http.post(api_params.REMOVE_837_BATCHES_CLAIMS_URL , obj);
  }
  uploadFilesToFTP(obj){
    return this.http.post(api_params.UPLOAD_FILES_TO_FTP_URL , obj);
  }
  exportClaimsFileExcel(obj){
    return this.http.get(api_params.EXPORT_CLAIM_FILE_EXCEL_URL,obj);
  }
  getDentalSettings(obj){
    return this.http.get(api_params.GET_DENTAL_SETTINGS_URL , obj);
  }
  getEDIReports(obj){
    return this.http.get(api_params.SEARCH_EDI_REPORTS , obj);
  }
  getClaimHistory(obj){
    return this.http.get(api_params.SEARCH_CLAIM_HISTORY , obj);
  }
}
