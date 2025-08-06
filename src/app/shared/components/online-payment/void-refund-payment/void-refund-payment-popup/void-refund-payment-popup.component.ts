import { Component, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, Validators } from '@angular/forms';
import { OnlinePaymentService } from '../../online-pay.service';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared/services';
import { DatePipe } from '@angular/common';
import { WraperDate } from 'src/app/shared/pipes/date.pipe';
import { PaymentDetails } from 'src/app/shared/models/PatientPayments/PaymentDetails';
import { PaymentLedgers } from 'src/app/shared/models/PatientPayments/PaymentLedgers';

@Component({
  selector: 'app-void-refund-payment-popup',
  templateUrl: './void-refund-payment-popup.component.html',
  styleUrls: ['./void-refund-payment-popup.component.css']
})
export class VoidRefundPaymentPopupComponent implements OnInit,OnChanges {

  constructor(
    private modalService : NgbModal,
    private fb : FormBuilder,
    private onlinePaymentService : OnlinePaymentService,
    private toaster : ToastrService,
    private shareData : ShareDataService,
    private   settingService : SettingService,
  ) { }

  ngOnInit() {
    if(this.payment){
      if(this.payment.method){
        this.payment.method = this.payment.method.toLowerCase();
      }
      this.checkIfRefundable();
    }
  }
  ngOnChanges(changes){
    if(changes && changes['transaction_id'] && changes['transaction_id']['currentValue']){
     this.getRealTimePaymentLogsByTransactionID();
    }

    if(!changes['is_manual_void'] && this.is_manual_void==false && changes['payment'] && changes['payment']['currentValue']){
      changes['is_manual_void']={};
      changes['is_manual_void']['currentValue'] = changes['payment']['currentValue'].id && changes['payment']['currentValue'].amount>0 && changes['payment']['currentValue'].omni_paid==false;
    }
    if(changes && changes['is_manual_void']){
      this.is_manual_void = changes['is_manual_void']['currentValue'];
      if(this.is_manual_void && this.payment){
        this.title = "Void";
        if(typeof this.payment['amount'] == "undefined" && this.payment.amount_paid_debit){
          this.payment['amount'] = this.payment.amount_paid_debit;
        }
        if(typeof this.payment['amount'] == "string"){
          this.payment['amount'] = parseFloat(this.payment['amount']);
        }
        if(typeof this.payment['balance'] == "string"){
          this.payment['balance'] = parseFloat(this.payment['balance']);
        }
        if(this.componentName=='eSuperBill' || (this.componentName=='charge' && this.popup_type =='advances')){
          if((this.paid_payments && this.paid_payments.length>0) ||(this.payment['balance'] < this.payment['amount'])){
            this.payment.is_voidable = false;
            this.isVoidable = false;
            this.is_manual_void = false;
          }
        }
       
      }
          
    }

    //Old
    if(changes && changes['copay_and_advance_id'] && changes['copay_and_advance_id']['currentValue']){
      this.copay_and_advance_id = changes['copay_and_advance_id']['currentValue'];
      if(this.copay_and_advance_id && !this.is_real_time_data){
        this.getOnlinePaymentLogByCopayAndAdvanceID();
      }
    }
    if(changes && changes['getPaymentLogData'] && changes['getPaymentLogData']['currentValue']){
      this.getOnlinePaymentLogByCopayAndAdvanceID();
    }
  }
  
  @Input('is_manual_void') is_manual_void : boolean = false;
  @Input('class') class : string = 'customLink';
  @Input('componentName') componentName : string = '';
  @Input('popup_type') popup_type : string = '';
  @Input('showDropdownIc') showDropdownIc : boolean = false;
  @Input('payment') payment = null;
  @Input('copay_and_advance_id') copay_and_advance_id : string = '';
  @Input('getPaymentLogData') getPaymentLogData : boolean = false;
  @Input('copay_advance_charge_balance') copay_advance_charge_balance = 0;
  @Input('paid_payments') paid_payments : Array<any> = [];

  @Input('appointment_id') appointment_id : string = '';
  @Input('transaction_id') transaction_id : string = '';
  @Input('location_id') location_id : string = '';
  @Input('is_real_time_data') is_real_time_data : boolean = false;
  @Output('transactionReverted') transactionReverted = new EventEmitter<any>();
  @Output('getPaymentLogsEvt') getPaymentLogsEvt = new EventEmitter<any>();
  @Output('voidRefundPopupOpenEvt') voidRefundPopupOpenEvt = new EventEmitter<any>();
  popupRef;
  paymentHoursDiff;
  title = '';
  formSubmitted : boolean = false;
  isVoidable : boolean = false;
  isRefundable : boolean = false;
  settled_at : string = '';
  practice_id = localStorage.getItem('current_practice_id');
  voidRefundForm = this.fb.group({
    location_id : ['',[]],
    practice_id : ['',[]],
    total : ['',[]],
    payment_type : ['',[]],
    transaction_type : ['',[]],
    pid : ['',[]],
    transaction_id : ['',[]],
    comments:['',[]]
  });
  openVoidRefundPopup(popupRef,alertPopupRef){

      this.modalService.open(alertPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='yes'){
          if(this.is_manual_void){
            if(this.popup_type == 'advances'){
              this.voidManualAdvance(this.copay_and_advance_id);
            }
            else if(this.popup_type=='copay'){

              if(this.componentName=='charge' || (this.payment && this.payment['billing_charge_id'] && this.payment['billing_charge_id']!='0'))
                 this.voidManualCopayCharge(this.copay_and_advance_id);
              else
                 this.voidManualCopayESuperbill(this.copay_and_advance_id);
            }
          }
          else{

              // console.log('copay_advance_charge_balance:',this.copay_advance_charge_balance)
              this.formSubmitted = false;
              let total = 0;
              if(!this.copay_advance_charge_balance || this.copay_advance_charge_balance<=0){
                total = this.payment['total'];
                if(this.isRefundable){
                  total = total - this.payment['total_refunded'];
                }
              }else{
                total = this.copay_advance_charge_balance;
              }
              if(!this.payment['practice_id']){
                this.payment['practice_id'] = this.practice_id;
              }
              if(!this.payment['payment_type']){
                this.payment['payment_type'] = 'advance';
              }
              //Old
              this.voidRefundForm.patchValue(this.payment);
    
              //New
              // let formObj = this.payment['meta'];
              // formObj['transaction_id'] = this.payment['id'];
              // this.voidRefundForm.patchValue(formObj);
    
              this.voidRefundForm.get('total').setValue(total);
              this.setVoidAndRundableAmountLimit();
              this.voidRefundForm.get('transaction_id').disable();
              this.popupRef = this.modalService.open(popupRef);
              this.voidRefundPopupOpenEvt.emit(true);
          }
        }
      });
  }

  voidManualCopayESuperbill(id){

    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getCopayPaymentById(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        var data  = response.data;
        var PaymentObj = Object.assign({},data);
            //set is_paid false amount 0 and then update
            PaymentObj.paid='0';
            PaymentObj.amount=0;
            PaymentObj['payment_type'] = 'copay_void';
            PaymentObj['parent_id'] = PaymentObj['id'];
            PaymentObj['id'] = '';
            PaymentObj['amount_paid_credit'] = this.copay_advance_charge_balance;

           this.shareData.showHideLoader('show');
           this.settingService.saveCopayPayment(PaymentObj).subscribe(res=>{
            this.shareData.showHideLoader('hide');
            var response = res['response'];
            if(response.code==0){
              //Refresh the patient dashboard banner values
              if(PaymentObj && PaymentObj['pid']){
                this.shareData.setUpdatedPatientPID(PaymentObj['pid']);
              }
              this.toaster.success(response.msg);
              this.is_manual_void=false;
              this.transactionReverted.emit({updated_object:response.data});
            }
            else{
              this.toaster.error(response.msg);
            }
          });

      }else{
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err.message);
    });

  }

  voidManualAdvance(id){
    
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getAdvancePaymentListing(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
          var data = response.data[0];

           var PaymentObj = Object.assign({},data);
           // set this id as parent id and amount_paid_debit as amount_paid_credit with Type of void
           var id = PaymentObj.id;
           var amount = PaymentObj.amount_paid_debit;
           PaymentObj.parent_id = id;
           PaymentObj.id='';
           PaymentObj.is_default=0;
           PaymentObj.paid=false;
           PaymentObj.balance=0;
           PaymentObj.amount_paid_credit = amount;
           PaymentObj.payment_type = 'advance_payment_void';
           PaymentObj.amount_paid_debit=0;
           delete PaymentObj.ledger_account_id;
           delete PaymentObj.ledger_account_name;

           this.shareData.showHideLoader('show');
           this.settingService.saveAdvancePayment(PaymentObj).subscribe(res=>{
            this.shareData.showHideLoader('hide');
            var response = res['response'];
            if(response.code==0){
              //Refresh the patient dashboard banner values
              if(PaymentObj && PaymentObj['pid']){
                this.shareData.setUpdatedPatientPID(PaymentObj['pid']);
              }
              this.toaster.success(response.msg);
              response.data.PatientAdvancePayment.amount_paid_credit=0;
              this.transactionReverted.emit({updated_object:response.data.PatientAdvancePayment});
            }
            else{
              this.toaster.error(response.msg);
            }
           });
          
      }else{
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err.message);
    });

  }

  voidManualCopayCharge(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getPatientPaymentData(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
          var data = response.data[0];
          var PaymentObj = Object.assign({},data);

          if(PaymentObj.PatientPaymentsDetail && PaymentObj.PatientPaymentsDetail.length>0){
            var copayRow = PaymentObj.PatientPaymentsDetail.filter(p=>p.patient_payment_id == PaymentObj.id && p.ledger_account_name == PaymentLedgers.Copay);
            if(copayRow && copayRow.length>0){

              var copayRow = copayRow[0];
              copayRow.paid_amount_credit = copayRow.paid_amount_debit;
              copayRow.payment_type = PaymentLedgers.CopayVoid;
              copayRow.paid_amount_debit = null;
              copayRow.ledger_account_id = null;
              copayRow.ledger_account_name = null;
              copayRow.id = null;
              copayRow.created = null;
              copayRow.created_by = null;
              copayRow.updated = null;
              copayRow.updated_by = null;

              PaymentObj.payment_detail = [copayRow];
              delete PaymentObj.PatientPaymentsDetail;
              delete PaymentObj.copay;

              this.shareData.showHideLoader('show');
              this.settingService.savePatientPayments(PaymentObj).subscribe(res=>{
               this.shareData.showHideLoader('hide');
                var response = res['response'];
                if(response.code==0){
                  if(PaymentObj && PaymentObj['pid']){
                    this.shareData.setUpdatedPatientPID(PaymentObj['pid']);
                  }
                  this.toaster.success(response.msg);
                  PaymentObj['copay_info']={};
                  PaymentObj['id']='';
                  PaymentObj.PatientPaymentsDetail = PaymentObj.payment_detail;
                  PaymentObj.copay_info = {
                    balance:PaymentObj.payment_detail[0].balance?PaymentObj.payment_detail[0].balance: 0,
                    is_paid:false
                  };
                  this.transactionReverted.emit({updated_object:PaymentObj});
                }
                else{
                  this.toaster.error(response.msg);
                }
              });

            }
            else{
              this.toaster.error("Copayment not found.");
            }
          }
          else{
            this.toaster.error("Payment not found.");
          }

      }else{
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err.message);
    });
  }

  getPaymentDetailForCopayOrAdvance(){

    let paramObj = {
      params : {
      }
    }
    if((this.componentName == 'eSuperBill' || this.appointment_id) && this.popup_type=='copay'){
      paramObj.params['copay_and_advance_id'] =  this.copay_and_advance_id
    }else if(this.componentName == 'eSuperBill' && this.popup_type=='advances'){
      paramObj.params['patient_advance_payment_id'] =  this.copay_and_advance_id
    }else if(this.componentName == 'charge' && this.popup_type=='advances'){
      paramObj.params['patient_advance_payment_id'] =  this.copay_and_advance_id
    }else if(this.componentName == 'charge' && this.popup_type=='copay'){
      paramObj.params['patient_payment_id'] =  this.copay_and_advance_id
    }
    this.shareData.showHideLoader('show');
    this.payment = null;
    this.onlinePaymentService.getPaymentLogsListing(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){

        if(response.data && response.data[0]){
          this.payment = response.data[0]; 
          this.getPaymentLogsEvt.emit(this.payment);
          // this.checkIfRefundable();
        }
      }else if(response.code==-1){
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err['message']);
    });
  }

  checkIfRefundable(){
    let datePipe = new WraperDate("en-US");
    let currentDate : any = new Date();
    let paymentDate : any = new Date(this.payment['created_at'])
    const diffTime = Math.abs(currentDate - paymentDate);
    this.paymentHoursDiff = Math.ceil(diffTime / (1000 * 60 * 60)); 
    
    this.isVoidable = false;
    this.isRefundable = false;
    if(this.is_real_time_data){
      this.isVoidable = this.payment.is_voidable;
      this.isRefundable = this.payment.is_refundable;
      this.settled_at = this.payment.settled_at;
    }


    if(this.payment){
      if(this.is_real_time_data){
        if(this.isVoidable || this.is_manual_void){
          this.title = 'Void';
          if(this.payment && this.payment.is_voidable){
            this.voidRefundForm.get('total').disable();
          }
          if(typeof this.payment['amount'] == "undefined" && this.payment.amount_paid_debit){
            this.payment['amount'] = this.payment.amount_paid_debit;
          }

          if(typeof this.payment['amount'] == "string"){
            this.payment['amount'] = parseFloat(this.payment['amount']);
          }
          if(typeof this.payment['balance'] == "string"){
            this.payment['balance'] = parseFloat(this.payment['balance']);
          }

          if((this.paid_payments && this.paid_payments.length>0) ||(this.payment['balance'] < this.payment['amount'])){
            this.payment.is_voidable = false;
            this.isVoidable = false;
            this.is_manual_void = false;
          }
        }else if(this.isRefundable){
          this.title = 'Refund'
          this.voidRefundForm.get('total').enable();
        }
      }else if(this.paymentHoursDiff<24){
        this.title = 'Void';
        this.isVoidable = this.payment.is_voidable;
        if(this.payment && this.payment.is_voidable){
          this.voidRefundForm.get('total').disable();
        }
        if((this.paid_payments && this.paid_payments.length>0) || (this.payment['balance'] < this.payment['total'])){
          this.payment.is_voidable = false;
          this.isVoidable = false;
          this.is_manual_void = false;
        }
      }else{
        this.title = 'Refund'
        this.voidRefundForm.get('total').enable();
        this.isRefundable = true;
      }
    }else if(this.payment && (this.payment.method=='bank' || this.payment.method=='ach' || this.payment.payment_type_id == '3')){
      if(!this.settled_at){
        this.isVoidable = false;
        this.isRefundable = false;
      }else{
        this.title = 'Refund';
        this.voidRefundForm.get('total').enable();
      }
    }
    //Hiding Void/Refund for swipe payments
    if(this.payment && this.payment['is_manual']){
      // this.isVoidable = false;
      // this.isRefundable = false;
      // this.is_manual_void = false;
    }
  }
  setVoidAndRundableAmountLimit(){
    // let total = this.payment['total'] - this.payment['total_refunded'];
    let total = this.voidRefundForm.get('total').value;
    this.voidRefundForm.get('total').setValidators([Validators.required,Validators.min(0.01),Validators.max(total)]); 
    this.voidRefundForm.get('total').updateValueAndValidity();
  }
  voidRefundPayment(){
    let params = this.voidRefundForm.getRawValue();
    if(this.componentName=='advance-payment'){
      this.payment['patient_advance_payment_id'] =  !this.payment['patient_advance_payment_id']?this.payment['id']:this.payment['patient_advance_payment_id'];
      if(this.payment && this.payment['billing_charge_id'] && this.payment['billing_charge_id']!="0"){
        params['billing_charge_id'] = this.payment['billing_charge_id'];
      }else if(this.payment && this.payment['charge_id'] && this.payment['charge_id']!="0"){
        params['charge_id'] = this.payment['charge_id'];
      }else if(this.payment && this.payment['appointment_id'] && this.payment['appointment_id']!="0"){
        params['appointment_id'] = this.payment['appointment_id'];
      }else{
        params['payment_type'] =  'patientadvance';
      }
    }else if(this.componentName=='copay-payment' || this.popup_type == 'patientcopay'){
      //This clause is for Batches/PID level copay payments
      params['payment_type'] =  'copay';
      if(this.payment && this.payment['billing_charge_id'] && this.payment['billing_charge_id']!="0"){
        params['billing_charge_id'] = this.payment['billing_charge_id'];
        if(this.popup_type=='copay'){
          params['patient_payments_detail_id'] = this.payment?this.payment['patient_payments_detail_id'] : '';
        }
      }else if(this.payment && this.payment['charge_id'] && this.payment['charge_id']!="0"){
        params['charge_id'] = this.payment['charge_id'];
      }else if(this.payment && this.payment['appointment_id'] && this.payment['appointment_id']!="0"){
        params['appointment_id'] = this.payment['appointment_id'];
      }else{
        params['payment_type'] =  'patientcopay';
        params['copay_and_advance_id'] = this.payment['copay_advance_id']?this.payment['copay_advance_id'] : this.payment['copay_and_advance_id']?this.payment['copay_and_advance_id']:'';
      }
    }else{
      if(this.appointment_id){
        params['appointment_id'] = this.payment?this.payment['appointment_id'] : '';
      }else if(this.componentName=='charge'){
        params['billing_charge_id'] = this.payment?this.payment['billing_charge_id'] : '';
        if(this.popup_type=='copay'){
          params['patient_payments_detail_id'] = this.payment?this.payment['patient_payments_detail_id'] : '';
        }
      }else if(this.componentName=='eSuperBill'){
        params['charge_id'] = this.payment?this.payment['charge_id'] : '';
      }
    }
    if(this.popup_type=='advances' || this.popup_type=='patientadvance'){
      params['patient_advance_payment_id'] = this.payment?this.payment['patient_advance_payment_id'] : '';
    }
    this.formSubmitted = true;
    if(this.voidRefundForm.valid){
      //Swipe Card Void/Refund
      if(this.payment && this.payment['is_manual'] && this.payment['source'].indexOf('terminal')>-1){
        if(this.payment['is_voidable']){
          params['transaction_type'] = 'void';
        }else if(this.payment['is_refundable']){
          params['transaction_type'] = 'refund';
        }
        this.shareData.showHideLoader('show');
        this.onlinePaymentService.terminalVoidRefundTransaction(params).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          let response = res['response'];
          if(response.code==0){
            //Refresh the patient dashboard banner values
            if(params && params['pid']){
              this.shareData.setUpdatedPatientPID(params['pid']);
            }
            this.toaster.success('Transaction voided successfully.');
            if(this.popupRef){
              this.popupRef.close();
              this.transactionReverted.emit(response.data);
              if(this.transaction_id){
                this.getRealTimePaymentLogsByTransactionID();
              }
              //Old
              if(this.copay_and_advance_id){
                this.getOnlinePaymentLogByCopayAndAdvanceID();
              }
            }
          }else if(response.code==-1){
            this.toaster.error(response.msg);
          }

        },err=>{
          console.log(err);
          this.shareData.showHideLoader('hide');
        });
      }else{
        if(this.isVoidable){
          this.shareData.showHideLoader('show');
          this.onlinePaymentService.voidOnlineTransaction(params).subscribe(res=>{
            this.shareData.showHideLoader('hide');
            let response = res['response'];
            console.log('Voided Transaction Response:',response);
            if(response.code==0){
              //Refresh the patient dashboard banner values
              if(params && params['pid']){
                this.shareData.setUpdatedPatientPID(params['pid']);
              }
              this.toaster.success('Transaction voided successfully.');
              if(this.popupRef){
                this.popupRef.close();
                this.transactionReverted.emit(response.data);
                if(this.transaction_id){
                  this.getRealTimePaymentLogsByTransactionID();
                }
                //Old
                if(this.copay_and_advance_id){
                  this.getOnlinePaymentLogByCopayAndAdvanceID();
                }
              }
            }else if(response.code==-1){
              this.toaster.error(response.msg);
            }
          },err=>{
            this.toaster.error(err['message']);
            this.shareData.showHideLoader('hide');
          });
        }else if(this.isRefundable){
          this.shareData.showHideLoader('show');
          this.onlinePaymentService.refundOnlineTransaction(params).subscribe(res=>{
            this.shareData.showHideLoader('hide');
            let response = res['response'];
            console.log('Refunded Transaction Response:',response);
            if(response.code==0){
               //Refresh the patient dashboard banner values
               if(params && params['pid']){
                this.shareData.setUpdatedPatientPID(params['pid']);
              }
              this.toaster.success('Transaction refunded successfully.');
              if(this.popupRef){
                this.popupRef.close();
                this.transactionReverted.emit(response.data);
                if(this.transaction_id){
                  this.getRealTimePaymentLogsByTransactionID();
                }
                
                //Old
                if(this.copay_and_advance_id){
                  this.getOnlinePaymentLogByCopayAndAdvanceID();
                }
              }
            }else if(response.code==-1){
              this.toaster.error(response.msg);
            }
          },err=>{
            this.toaster.error(err['message']);
            this.shareData.showHideLoader('hide');
          });
        }
      }
      
    }else{
      console.log(this.voidRefundForm);
    }
  }
  getOnlinePaymentLogByCopayAndAdvanceID(){

    let paramObj = {
      params : {
        'transaction_type' : 'charge'
      }
    }
    if((this.componentName == 'eSuperBill' || this.appointment_id) && this.popup_type=='copay'){
      paramObj.params['copay_and_advance_id'] =  this.copay_and_advance_id
    }else if(this.componentName == 'eSuperBill' && this.popup_type=='advances'){
      paramObj.params['patient_advance_payment_id'] =  this.copay_and_advance_id
    }else if(this.componentName == 'charge' && this.popup_type=='advances'){
      paramObj.params['patient_advance_payment_id'] =  this.copay_and_advance_id
    }else if(this.componentName == 'charge' && this.popup_type=='copay'){
      paramObj.params['patient_payment_id'] =  this.copay_and_advance_id
    }
    this.shareData.showHideLoader('show');
    this.payment = null;
    this.onlinePaymentService.getPaymentLogsListing(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){

        if(response.data && response.data[0]){
          this.payment = response.data[0]; 
          this.getPaymentLogsEvt.emit(this.payment);
          // this.checkIfRefundable();
        }
      }else if(response.code==-1){
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err['message']);
    });
  }
  getRealTimePaymentLogsByTransactionID(){
    let postParamObj = {
      location_id : this.location_id['id']?this.location_id['id'] : this.location_id,
      practice_id : this.practice_id,
      transaction_id : this.transaction_id
    }
    this.isVoidable = false;
    this.isRefundable = false;
    this.settled_at = '';
    this.shareData.showHideLoader('show');
    this.onlinePaymentService.getRealTimeTransactionLog(postParamObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){
        this.isVoidable = response.data['is_voidable'];
        this.isRefundable = response.data['is_refundable'];
        this.settled_at = response.data['settled_at'];

        this.checkRealTimeRufundableStatus();
      }else if(response.code==-1){
        this.toaster.error(response.msg);
      }
      console.log('Response:',res);

    },err=>{
      this.shareData.showHideLoader('hide');
      let errMsg = err.message?err.message : err;
      this.toaster.error(errMsg);
    });

  }
  checkRealTimeRufundableStatus(){
    if(this.payment && (this.payment.method=='card' || this.payment.method=='credit card')){
      if(this.isVoidable){
        this.title = 'Void';
        this.voidRefundForm.get('total').disable();
        if((this.paid_payments && this.paid_payments.length>0) || (this.payment['balance'] < this.payment['total'])){
          this.isVoidable = false;
        }
      }else if(this.isRefundable){
        this.title = 'Refund'
        this.voidRefundForm.get('total').enable();
      }
    }else if(this.payment && (this.payment.method=='bank' || this.payment.method=='ach')){
      if(!this.settled_at){
        this.isVoidable = false;
        this.isRefundable = false;
      }else{
        this.title = 'Refund';
        this.voidRefundForm.get('total').enable();
      }

    }
    //Hiding Void/Refund for swipe payments
    if(this.payment && this.payment['is_manual']){
      // this.isVoidable = false;
      // this.isRefundable = false;
      // this.is_manual_void = false;
    }
  }
}
