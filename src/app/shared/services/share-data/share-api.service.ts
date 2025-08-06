import { Injectable } from "@angular/core";
import { ToastrService } from "ngx-toastr";
import { ShareDataService } from "./share-data.service";
import { BillingService } from "src/app/Billing/billing.service";
import { environment } from "src/environments/environment";

@Injectable({
    providedIn: 'root'
  })
  export class ShareAPIService {

    constructor(
        private toasterService : ToastrService,
        private shareData : ShareDataService,
        private billingService : BillingService,
    ){}


    getHCFA(billing_charge_array,billing_claim_ids,is_preview=1,appointment_type_id,submit_type='P',batch_type=1,downloadZip=null){

        batch_type = appointment_type_id;
        var resonse_obj = {
            hcfa_errors_list : [],
            pdf_url:'',
            is_error:false,
            pdf_uuid : '',
            individual_file_uuid : ''
        }
        return new Promise<any>((resolve, reject) => {
        
            if((billing_charge_array && billing_charge_array.length>0 && appointment_type_id) || billing_claim_ids){

                var input_Params = {
                      billing_charge_params  :  billing_charge_array ? billing_charge_array : [],
                      billing_claim_id : billing_claim_ids ? billing_claim_ids : '',
                      is_preview : is_preview,
                      submit_type : submit_type,
                      batch_type : batch_type,
                      appointment_type_id : appointment_type_id,
                };
                var extraHTTPParams = {};
                if(downloadZip){
                    input_Params['is_zip'] = 1;
                }
            
            var urlParams:any = {
                token:localStorage.getItem('access_token'),
                tzOffset:String(new Date().getTimezoneOffset()),
                practice_id:localStorage.getItem('current_practice_id'),
                actor_id:localStorage.getItem('user_id'),
                baseUrl : this.shareData.getOrganizationBaseURL()
            }

            this.shareData.showHideLoader('show');
            this.billingService.GenerateHCFA_Form(input_Params,extraHTTPParams).subscribe(res=>{
                if(res instanceof Blob){
                    this.shareData.showHideLoader('hide');
                    resolve(res);
                }else{
                    var response = res['response'];
                    if(response.code==0){
                    if(response.data){
                    
                        if(response.data.charge_errors && response.data.charge_errors.length>0){
                            response.data.charge_errors.forEach(element => {
                                resonse_obj.hcfa_errors_list.push({
                                billing_charge_id:element.billing_charge_id,
                                messages: element.message,
                                patient_name: element.patient_name,
                                dos: element.dos,
                                });
                            });
                        }
    
                        if(response.data.pdf_uuid){
                            resonse_obj.pdf_url = urlParams.baseUrl + 'utilities/get_attachment.json?attachment=' + response.data.pdf_uuid + '&token=' + urlParams.token + '&tz=' + urlParams.tzOffset;
                            resonse_obj.pdf_uuid = response.data.pdf_uuid;
                        }
                        if(response.data['individual_file_uuid']){
                            let uuids = [];
                            for(let i=0;i<response.data['individual_file_uuid'].length;i++){
                                uuids.push(response.data['individual_file_uuid'][i]);
                            }
                            resonse_obj.individual_file_uuid = uuids.join(',');
                        }
                    }
                    this.shareData.showHideLoader('hide');
                    }else{
                        this.shareData.showHideLoader('hide');
                        this.toasterService.error(response.msg);
                    }
    
                    resolve(resonse_obj);
                }
                

            },err=>{
                this.shareData.showHideLoader('hide');
                this.toasterService.error(err.message);
                resonse_obj.is_error = true;
                resolve(resonse_obj);
            });
            
            }
            else{
                this.toasterService.info('Select charge first.');
                resonse_obj.is_error = true;
                resolve(resonse_obj);
            }

        });

        

    }
  }