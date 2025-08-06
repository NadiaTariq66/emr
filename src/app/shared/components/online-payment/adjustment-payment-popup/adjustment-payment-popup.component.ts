import { Component, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared/services';
@Component({
  selector: 'app-adjustment-payment-popup',
  templateUrl: './adjustment-payment-popup.component.html',
  styleUrls: ['./adjustment-payment-popup.component.css']
})
export class AdjustmentPaymentPopupComponent implements OnInit {
  constructor(
    private modalService : NgbModal,
    private fb : FormBuilder,
    private toaster : ToastrService,
    private shareData : ShareDataService,
    private  settingService : SettingService,
    private toasterService: ToastrService,
  ) { }

  ngOnInit() {
    this.voidAdjusmentForm.get('total').setValue(this.payment['balance']);
    this.voidAdjusmentForm.get('total').disable();
  }
  @Input('label') label = "Adjustment";
  @Input('payment') payment = null;
  @Input('isAdjustment') isAdjustment = true;
  @Input('isCopay') isCopay = false;
  @Output('transactionReverted') transactionReverted = new EventEmitter<any>();
  popupRef;
  formSubmitted : boolean = false;
  voidAdjusmentForm= this.fb.group({
    total : ['',[]],
    comments:['',[]]
  });
  openVoidAdjustmentPopup(popupRef,alertPopupRef){
    if(!this.payment || (this.payment && this.payment['balance']<=0)){
      this.toasterService.error("Balance must be greater the zero");
    }
    else{
    this.modalService.open(alertPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{ 
      if(res=='yes'){
        this.formSubmitted = false;  
        this.popupRef = this.modalService.open(popupRef);
      }
    });
  }
}
voidManualAdvance(){
  var paramObj = {
    params : {
      id : this.payment['id'],
      'use_latest': true
    }
  }
  this.shareData.showHideLoader('show');
  this.settingService.getAdvancePaymentListing(paramObj).subscribe(res=>{
    this.shareData.showHideLoader('hide');
    var response = res['response'];
    if(response.code==0){
        var data = response.data[0];

         var PaymentObj = Object.assign({},data);
         // set this id as parent id and amount_paid_debit as amount_paid_credit with Type of advance_payment_adjustment
         var id = PaymentObj.id;
         var amount = PaymentObj.balance;
         PaymentObj.parent_id = id;
         PaymentObj.id='';
         PaymentObj.is_default=0;
         PaymentObj.paid=false;
         PaymentObj.balance=0;
         PaymentObj.amount_paid_credit = amount;
         if(this.isAdjustment){
          PaymentObj.payment_type = 'advance_payment_adjustment';
         }else{
          PaymentObj.payment_type = 'advance_payment_manual_refund';
         }
         PaymentObj.amount_paid_debit=0;
         PaymentObj['comments'] = this.voidAdjusmentForm.get('comments').value;
         delete PaymentObj.ledger_account_id;
         delete PaymentObj.ledger_account_name;
         delete PaymentObj.created;
         delete PaymentObj.updated;

         this.shareData.showHideLoader('show');
         this.settingService.saveAdvancePayment(PaymentObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          var response = res['response'];
          if(response.code==0){
            //Refresh the patient dashboard banner values
            if(PaymentObj && PaymentObj['pid']){
              this.shareData.setUpdatedPatientPID(PaymentObj['pid']);
            }
            this.popupRef.close();
            let msg = "Payment Adjusted Successfully";
            if(!this.isAdjustment){
              msg = "Payment manually refunded Successfully";
            }
            this.toaster.success(msg);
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
refundManualCopay(){
  var paramObj = {
    params : {
      id : this.payment['id'],
    }
  }
  this.shareData.showHideLoader('show');
  this.settingService.getCopayPaymentById(paramObj).subscribe(res=>{
    this.shareData.showHideLoader('hide');
    var response = res['response'];
    if(response.code==0){
        var data = response.data;

         var PaymentObj = Object.assign({},data);
         // set this id as parent id and amount_paid_debit as amount_paid_credit with Type of advance_payment_adjustment
         var id = PaymentObj.id;
         var amount = PaymentObj.balance;
         PaymentObj.parent_id = id;
         PaymentObj.id='';
         PaymentObj.is_default=0;
         PaymentObj.paid=false;
         PaymentObj.balance=0;
         PaymentObj.amount_paid_credit = amount;
         if(this.isAdjustment){
          PaymentObj.payment_type = 'advance_payment_adjustment';
         }else{
          PaymentObj.payment_type = 'copay_manual_refund';
         }
         PaymentObj.amount_paid_debit=0;
         PaymentObj.amount=0;
         PaymentObj['comments'] = this.voidAdjusmentForm.get('comments').value;
         delete PaymentObj.ledger_account_id;
         delete PaymentObj.ledger_account_name;
         delete PaymentObj.created;
         delete PaymentObj.updated;

         this.shareData.showHideLoader('show');
         this.settingService.saveCopayPayment(PaymentObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          var response = res['response'];

          if(response.code==0){
            //Refresh the patient dashboard banner values
            if(PaymentObj && PaymentObj['pid']){
              this.shareData.setUpdatedPatientPID(PaymentObj['pid']);
            }
            this.popupRef.close();
            let msg = "Payment Adjusted Successfully";
            if(!this.isAdjustment){
              msg = "Payment manually refunded Successfully";
            }
            this.toaster.success(msg);
            // response.data.PatientAdvancePayment.amount_paid_credit=0;
            this.transactionReverted.emit({});//updated_object:response.data.PatientAdvancePayment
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
submitAdjustment(){
  if(!this.isCopay){
    this.voidManualAdvance();
  }else{
    this.refundManualCopay();
  }
}
}
