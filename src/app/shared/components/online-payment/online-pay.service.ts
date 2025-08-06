import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { api_params, ShareDataService } from '../../services';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OnlinePaymentService {

  constructor(private http:HttpClient,private shareData : ShareDataService) { }

  getPaymentGatewayConfigurations(obj){
    return this.http.post(api_params.GET_PAYMENT_GATEWAY_CONFIGURATIONS_URL , obj);
  }
  getConfigurationData(obj,key){
    return this.http.get(api_params.GET_CONFIGURATIONS_DATA_URL.replace('dynamic_key',key),obj);
  }
  getPaymentLogsListing(obj){
    return this.http.get(api_params.GET_PAYMENT_LOGS_URL , obj);
  }
  getPaymentInvoice(obj){
    return this.http.get(api_params.GET_PAYMENT_INVOICE_URL , obj);
  }
  saveOnlinePaymentRecord(obj){
    return this.http.post(api_params.SAVE_ONLINE_PAYMENT_URL , obj);
  }
  voidOnlineTransaction(obj){
    return this.http.post(api_params.VOID_PAYMENT_TRANSACTION_URL,obj);
  }
  refundOnlineTransaction(obj){
    return this.http.post(api_params.REFUND_PAYMENT_TRANSACTION_URL,obj);
  }
  getInvoiceBaseURL(){
    let access_token = localStorage.getItem('access_token');
    let tzOffset = (new Date().getTimezoneOffset());
    return this.shareData.getOrganizationBaseURL() + 'utilities/get_attachment.json?token=' +access_token + '&tz=' + tzOffset + '&attachment=';
  }
  getRealTimeTransactionLog(obj){
    return this.http.post(api_params.GET_REAL_TIME_TRANSACTION_URL,obj);
  }
  getCopayAdvancePaymentInvoice(obj){
    return this.http.post(api_params.GET_COPAY_ADVANCE_PAYMENT_INVOICE , obj);
  }
  checkDuplicateOnlineTransaction(obj){
    return this.http.post(api_params.CHECK_DUPLICATE_TRANSACTION_URL , obj);
  }
  checkDuplicateOnlineTransactionByTransactionID(obj){
    return this.http.post(api_params.CHECK_DUPLICATE_TRANSACTION_BY_TRANSACTION_ID_URL , obj);
  }
  saveSwipeTerminalPayment(obj){
    return this.http.post(api_params.SAVE_TERMINAL_PAYMENT_URL,obj)
  }
  savePatientStatementPayments(obj){
    return this.http.post(api_params.SAVE_PATIENT_STATEMENT_PAYMENTS_URL , obj);
  }
  sendEmailInvoice(obj){
    return this.http.post(api_params.SEND_EMAIL_INVOICE_URL,obj);
  }
  terminalVoidRefundTransaction(obj){
    return this.http.post(api_params.TERMINAL_VOID_REFUND_URL,obj)
  }
  getPatientListWithoutToken(obj){
    return this.http.get(api_params.PATIENT_LISTING_WITHOUT_TOKEN_URL,obj)
  }
  getPatientConfigurationData(key){
    return this.http.get(api_params.GET_PATIENT_CONFIGURATIONS_DATA_URL.replace('dynamic_key',key));
  }
  savePublicOnlinePatientPaymentTransactionsInSystem(obj){
    return this.http.post(api_params.SAVE_PUBLIC_ONLINE_PATIENT_PAYMENTS,obj);
  }
  getTransactionStatus(obj){
    return this.http.post(api_params.GET_TRANSACTION_STATUS_URL,obj);
  }
}