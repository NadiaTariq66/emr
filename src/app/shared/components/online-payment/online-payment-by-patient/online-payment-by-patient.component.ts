import { Input } from '@angular/core';
import { Output } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService } from 'src/app/shared/services';
import { AuthService } from 'src/app/shared/services/auth.service';
@Component({
  selector: 'app-online-payment-by-patient',
  templateUrl: './online-payment-by-patient.component.html',
  styleUrls: ['./online-payment-by-patient.component.css']
})
export class OnlinePaymentByPatientComponent implements OnInit {

  componentName ='advance-payment';
  paymentComponentType="advance";
  pid="";
  @Input('view') view = 'template';

  selectedPayment = '4'
  amount = 0 ;
  payment_type = 'patientadvance';
  modeParamSubscription;
  id="";
  states=[];
  config=null;
  current_patient = {};
  payment_status='';
  payment_message = '';
  advance_payment_obj = {};
  is_already_paid = false;
  @Output('popupClosed') popupClosed = new EventEmitter();
  constructor(
    private shareData : ShareDataService,
    private authService : AuthService,
    private route : ActivatedRoute,
    private toastr : ToastrService
  ) { }
  ngOnInit() {
    let access_token = localStorage.getItem("access_token"); //To check if user is already logged in
    let logged_user_data = localStorage.getItem("logged_user_data");
    if(this.view == 'template'){
      this.shareData.showHideLoader('show');
      let paramObj = {
        params : {
          practice_id : null,
          isformatedResponse : 'false'
        }
      }
      this.authService.getOrganizationSettings(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code == 0){
          localStorage.setItem("organization_configs",JSON.stringify(response.data))
          this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
            if(p.get("org_code")){
              localStorage.setItem('practice_code',p.get("org_code"));
            }else if(!access_token && !logged_user_data){ 
              //If user is not logged in bcz this page is also publicly accessible.
              localStorage.removeItem('practice_code');
            }
          });
        }else{
          this.toastr.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toastr.error(err.message);
      })
    }
    
  }
  onlinePaidPaymentObject(event){
    if(event.status){
      this.payment_status = "success";
      this.payment_message = event.message;
    }else{
      this.payment_status = event.is_already_paid == true ? "already-paid" :  "failed";
      this.payment_message = event.message;
    }
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
  }
  closePopup(){
    this.popupClosed.emit();
  }
}
