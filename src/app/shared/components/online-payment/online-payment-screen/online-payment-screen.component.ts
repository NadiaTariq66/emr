import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService } from 'src/app/shared';
import { AuthService } from 'src/app/shared/services/auth.service';
import { OnlinePaymentService } from '../online-pay.service';

@Component({
  selector: 'app-online-payment-screen',
  templateUrl: './online-payment-screen.component.html',
  styleUrls: ['./online-payment-screen.component.css']
})
export class OnlinePaymentScreenComponent implements OnInit {

  componentName ='advance-payment';
  paymentComponentType="advance";
  pid="";
  view:string = 'template';
  selectedPayment = '4'
  amount = 0 ;
  payment_type = 'patientadvance';
  patient_statement_id = '';
  modeParamSubscription;
  id="";
  states=[];
  config=null;
  current_patient = {};
  payment_status='';
  payment_message = '';
  advance_payment_obj = {};
  is_already_paid = false;
  
  constructor(
    private route: ActivatedRoute,
    private shareData : ShareDataService,
    private toaster : ToastrService,
    private onlinePaymentService : OnlinePaymentService,
    private modalService : NgbModal,
    private authService : AuthService
  ) { }

  ngOnInit() {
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
          }else{
            localStorage.removeItem('practice_code');
          }
          this.id = p.get('id');
          if(this.id)
             this.getConfigData();
             
        });
      }else{
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err.message);
    })
  }

  getConfigData(){
    this.shareData.showHideLoader('show');
    let paramObj = {
      params : {
        practice_id : null,
      }
    }
    this.onlinePaymentService.getConfigurationData(paramObj,this.id).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0 && response.data){
        
        this.advance_payment_obj['amount'] = '';
        this.advance_payment_obj['amount_paid_credit'] = 0;
        this.advance_payment_obj['amount_paid_debit'] = response.data.statement.amount;
        this.advance_payment_obj['is_active'] = true;
        this.advance_payment_obj['is_paid'] = false;
        this.advance_payment_obj['patient_name'] = response.data.patient.name;
        this.advance_payment_obj['patient_id'] = response.data.patient.pid;
        this.advance_payment_obj['balance'] = '';
        this.advance_payment_obj['omni_paid'] = false;
        this.advance_payment_obj['paid'] = false;


        this.states = response.data.states;
        this.config = response.data.config;
        this.pid = response.data.patient.pid;
        this.patient_statement_id = response.data.statement.id;
        this.is_already_paid = response.data.statement.is_paid;
        this.amount  = response.data.statement.amount;
        this.current_patient = response.data.patient;
        this.current_patient['postal_code'] = response.data.patient.zip;
        localStorage.setItem('current_practice_id',response.data.practice_id);
        if(response.data.user){
          // localStorage.setItem('qr_code_user_id',response.data.user.id?response.data.user.id : '');
          localStorage.setItem('qr_code_user_id','7089');
        }

      }else if(response.code==-1){
        // Data not loaded
        this.toaster.error(response['msg']);
      }
    },err=>{
      this.toaster.error(err['message']);
      this.shareData.showHideLoader('hide');

    });

  }

  onlinePaidPaymentObject(event){

    if(event.status){
      this.payment_status = "success";
      this.payment_message = event.message;
    }
    else{

      
      this.payment_status = event.is_already_paid == true ? "already-paid" :  "failed";
      this.payment_message = event.message;
    }
    
  }

  ngOnDestroy(){

    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    
  }

}
