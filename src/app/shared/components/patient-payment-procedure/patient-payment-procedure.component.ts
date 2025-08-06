import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { SettingService, ShareDataService } from '../..';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbDateParserFormatter, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, Validators, FormArray } from '@angular/forms';
import { ClaimAdjustments } from '../../models/PatientPayments/ClaimAdjustments';
import { PaymentDetails } from '../../models/PatientPayments/PaymentDetails';

@Component({
  selector: 'app-patient-payment-procedure',
  templateUrl: './patient-payment-procedure.component.html',
  styleUrls: ['./patient-payment-procedure.component.css']
})
export class PatientPaymentProcedureComponent implements OnInit {

  //Inputs
  payment_by="";
  chargeId="";

  @Input('paymentForm') paymentForm = this.fb.group({});
  @Input('settings') settings = {
    Is_setPaymentBy:false
  };
  @Output('setPaymentBy') setPaymentBy = new EventEmitter<any>();

  itemCollapsible : Array<any> = [false];
  formSubmitted = false;
  IsWriteOff = false;
  commentsformSubmitted = false;
  otherTransfersformSubmitted = false;
  paymentCommentTitle :string;
  commentsModalRef : NgbModalRef;
  otherTransfersModalRef : NgbModalRef;
  UnappliedAmountRef : NgbModalRef;
  UnappliedPayments = [];
  claimAdjustmentGroupCodes = [];
  claimAdjustmentReasonCodes = [];
  remaningBalanceSubscription=[];
  allowedSubscription=[];
  // Values to exclude for Other WriteOff and Other Transfers.
  WriteOffReasonCodes = ["1","2","3","45"];
  WriteOffGroupCodes = ["PR"];
  OtherTrasnfersReasonCodes = ["1","2","3"];
  OtherTrasnfersGroupCodes = ["CO","OA","PI","OTH"];

  ProcedurePayment = this.fb.array([
      this.fb.group({
        id : ['',[]],
        billing_charge_procedure_id: ['',[]],
        patient_advance_payment_id: ['',[]],
        patient_payment_id: [null,[]],
        next_responsibility_id : [null,[]],
        cpt_code : ['',[]],
        dos_start : ['',[]],
        charge_amount: [null,[]],
        allowed: ['',[]],
        paid: ['',[]],
        co_insurance: ['',[]],
        copay: ['',[]],
        deductables: ['',[]],
        write_off_co45_amount: ['',[]],
        balance: [null,[]],
        remaining_balance: ['',[]],
        comments: ['',[]],
        payment_type: ['',[]],
        ledger_account_id: [null,[]],
        ledger_account_name: [null,[]],
        paid_amount_debit: [null,[]],
        paid_amount_credit: [null,[]],
        other_transfersArray_sum: [null,[]],
        other_writeOffsArray_sum: [null,[]],
        other_transfers:['',[]],
        other_transfersArray:[Array<ClaimAdjustments>(),[]],
        other_writeOffsArray:[Array<ClaimAdjustments>(),[]],
        Payments:[Array<PaymentDetails>(),[]],
        write_off_co45_id: ['',[]],
        remit_code_id: ['',[]],
        is_active: [true,[]],
        group_code: ['',[]],
        reason_code: ['',[]],
        created: ['',[]],
        payment_by_name: ['',[]],
        created_by_name: ['',[]],
        Is_edit: ['',[]],
        patient_balance: ['',[]],
        plan_balance: ['',[]],
        otherTransfers_codes: ['',[]],
        otherWriteOff_codes: ['',[]],
        ids_to_remove: ['',[]],
      })
    ]);
 
  otherTransfersForm = this.fb.group({
    id : ['' , []],
    ClaimAdjustments : this.fb.array([
      this.fb.group({
        id : ['',[]],
        group_code : [null,[Validators.required]],
        reason_code : [null,[Validators.required]],
        amount: [null,[Validators.required]],
        IsNew: [true,[]]
      })
    ]),
  });

  paymentCommentsForm = this.fb.group({
    id : ['' , []],
    comments: [null,[]]
  });

  constructor(
    public router : Router,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    private fb: FormBuilder,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
  ) { 

  this.paymentForm.addControl('ProcedurePayment',this.ProcedurePayment);

  }

  

  public get form(){
    return this.paymentForm.controls;
  }
  private get PaymentProcedureControlsArr(): FormArray {
    return this.paymentForm.get('ProcedurePayment') as FormArray;
  };
  private get OtherTrasnferAdjustementsControlsArr(): FormArray {
    return this.otherTransfersForm.get('ClaimAdjustments') as FormArray;
  };

  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }

  ngOnInit() {

    this.setSubscriptions();
  }

  ngOnDestroy(){

    if(this.remaningBalanceSubscription.length>0){
      this.remaningBalanceSubscription.forEach(element => {
        element.unsubscribe();
      }); 
    }

    if(this.allowedSubscription.length>0){
      this.allowedSubscription.forEach(element => {
        element.unsubscribe();
      }); 
    }
  }

  savePayments()
  {

  }

  removePatientPaymentAlert(i,ids,index , popupRef){

    var paramObj = { billing_charge_id : this.chargeId , id : ids };
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.removePayment(i,index, paramObj);
      }
    });
    
  }

  removePayment(i,index,paramObj){
    this.shareData.showHideLoader('show');
    this.settingService.removePatientPaymentDetail(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.toasterService.success(response.msg);
        this.PaymentProcedureControlsArr.at(i).get("Payments").value.splice(index, 1);
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  setSubscriptions(){

    this.PaymentProcedureControlsArr.controls.forEach((element,index) => {
     this.allowedSubscription.push(element.get("allowed").valueChanges.subscribe(allowed => {
        allowed = parseFloat(allowed);
        let  balance = parseFloat(this.PaymentProcedureControlsArr.at(index).get("balance").value);
        let writeoff = balance - allowed
        if(allowed <= 0)
           writeoff = 0;

        let co45 = isNaN(writeoff) ? "" : (writeoff).toFixed(2);
        if(parseFloat(co45)>0)
           this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setValue(co45,{emitEvent:false});
        else
           this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setValue('',{emitEvent:false});
      }));
    }); 

    this.PaymentProcedureControlsArr.controls.forEach((element,i) => {
      this.remaningBalanceSubscription.push(
        this.PaymentProcedureControlsArr.at(i).valueChanges.subscribe(charge=>{
              var paid = charge.paid ? charge.paid : 0.0;
              var co_insurance = charge.co_insurance ? charge.co_insurance : 0.0;
              var copay = charge.copay ? charge.copay : 0.0;
              var deductables = charge.deductables ? charge.deductables : 0.0;
              var WriteOff = charge.write_off_co45_amount ? charge.write_off_co45_amount : 0.0;
              var WriteOff_Sum = charge.other_writeOffsArray_sum ? charge.other_writeOffsArray_sum : 0.0;
              var OtherTrasnfers_Sum = charge.other_transfersArray_sum ? charge.other_transfersArray_sum : 0.0;
              var remaining_balance = (parseFloat(charge.balance)) -
                                    (parseFloat(paid) + parseFloat(WriteOff) + parseFloat(WriteOff_Sum)
                                      + parseFloat(co_insurance) + parseFloat(copay) + parseFloat(deductables)
                                      + parseFloat(OtherTrasnfers_Sum)
                                    );
              remaining_balance = isNaN(remaining_balance) ? 0.00 : remaining_balance ;
              this.PaymentProcedureControlsArr.at(i).get("remaining_balance").setValue(remaining_balance.toFixed(2) ,{emitEvent:false});
      
              // Fields Validation
              this.ValidateRow(i);
        }));
    });
  }

  ValidateRow(i)
  {
    if(this.PaymentProcedureControlsArr.at(i).get("paid").value <= 0
      && this.PaymentProcedureControlsArr.at(i).get("co_insurance").value <= 0
      && this.PaymentProcedureControlsArr.at(i).get("copay").value <= 0
      && this.PaymentProcedureControlsArr.at(i).get("deductables").value <= 0
      && this.PaymentProcedureControlsArr.at(i).get("write_off_co45_amount").value <= 0
      && this.PaymentProcedureControlsArr.at(i).get("other_writeOffsArray_sum").value <= 0
      && this.PaymentProcedureControlsArr.at(i).get("other_transfersArray_sum").value <= 0
      ) // have some value
    {

      this.PaymentProcedureControlsArr.controls.forEach((item,index) => {
      
      this.PaymentProcedureControlsArr.at(index).get("paid").setValidators([Validators.required]);
      this.PaymentProcedureControlsArr.at(index).get("paid").setErrors({required : true});
      this.PaymentProcedureControlsArr.at(index).get("co_insurance").setValidators([Validators.required]);
      this.PaymentProcedureControlsArr.at(index).get("co_insurance").setErrors({required : true},{emitEvent:false});
      this.PaymentProcedureControlsArr.at(index).get("copay").setValidators([Validators.required]);
      this.PaymentProcedureControlsArr.at(index).get("copay").setErrors({required : true},{emitEvent:false});
      this.PaymentProcedureControlsArr.at(index).get("deductables").setValidators([Validators.required]);
      this.PaymentProcedureControlsArr.at(index).get("deductables").setErrors({required : true},{emitEvent:false});
      this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setValidators([Validators.required]);
      this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").setErrors({required : true},{emitEvent:false});
      this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").setValidators([Validators.required]);
      this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").setErrors({required : true},{emitEvent:false});
      this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").setValidators([Validators.required]);
      this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").setErrors({required : true},{emitEvent:false});

      });
      
    } 
    else // empty
    {
      this.PaymentProcedureControlsArr.controls.forEach((item,index) => {

        this.PaymentProcedureControlsArr.at(index).get("paid").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("paid").updateValueAndValidity({emitEvent:false});
        this.PaymentProcedureControlsArr.at(index).get("co_insurance").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("co_insurance").updateValueAndValidity({emitEvent:false});
        this.PaymentProcedureControlsArr.at(index).get("copay").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("copay").updateValueAndValidity({emitEvent:false});
        this.PaymentProcedureControlsArr.at(index).get("deductables").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("deductables").updateValueAndValidity({emitEvent:false});
        this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("write_off_co45_amount").updateValueAndValidity({emitEvent:false});
        this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("other_writeOffsArray_sum").updateValueAndValidity({emitEvent:false});
        this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").clearValidators();
        this.PaymentProcedureControlsArr.at(index).get("other_transfersArray_sum").updateValueAndValidity({emitEvent:false});

      });
    }

    if(this.settings.Is_setPaymentBy)
    {
        // If there is any Trasnfer amount then Next Responsibility should be Required
        if(this.PaymentProcedureControlsArr.at(i).get("co_insurance").value > 0
        ||this.PaymentProcedureControlsArr.at(i).get("copay").value > 0
        ||this.PaymentProcedureControlsArr.at(i).get("deductables").value > 0
        ||this.PaymentProcedureControlsArr.at(i).get("other_transfersArray_sum").value > 0
        )
        {
            this.setValidatorForNextResponsibility(true,true);
        }
        else
        {
            this.setValidatorForNextResponsibility(false,true);
        }
    }
  }

  setValidatorForNextResponsibility(is_required=false,from_trasnfer=false)
  {
      var value = null;
      this.form.next_responsibility_id.clearValidators();
      //this.form.next_responsibility_id.disable();

      if(this.form.payment_by.value !=-1 )
         this.form.next_responsibility_id.setValue(value);

      if(is_required)
      {
        
        this.form.next_responsibility_id.setValidators([Validators.required]);
        this.form.next_responsibility_id.setErrors({required : true});
        this.form.next_responsibility_id.enable();
        value = 0;
        //this.form.next_responsibility_id.setValue(this.nextResponsibilityArray[0]);
      }
      this.setPaymentBy.emit({
        next_responsibility_index:value
      });
      //this.form.next_responsibility_id.updateValueAndValidity();
  }

  //#region ' Other Transfer Popup '

  viewOtherTransfer(popupRef,isWriteOff,id){

    // when payment by is patient it is not allowed to add. 
    if(this.payment_by  == "-1")
       return;

    this.IsWriteOff = isWriteOff;
    var Items = [];

    this.getReasonCodesUtilities();
    this.getGroupCodesUtilities();

    Items = this.chargeProcedureItemValue(id,this.controlName);
    this.fillOtherTrasnfer(id,Items);
    this.otherTransfersModalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.otherTransfersModalRef.result.then(() => { 
      //on close
      this.resetOtherTransfersForm();
    },()=>{
       //on dismiss
       this.resetOtherTransfersForm();
    });

  }

  resetOtherTransfersForm()
  {
    this.otherTransfersForm.reset();
    this.clearOtherTransfersForm();
    this.otherTransfersformSubmitted=false;
  }

  clearOtherTransfersForm(){
    let i = 1;
    while(i<this.TransferControlsArr.length){
      this.TransferControlsArr.removeAt(i);
      i = 1;
    }
  }

  fillOtherTrasnfer(id,Items)
  {
    var ItemsArray : Array<ClaimAdjustments> = [];
    Items.forEach(element => {
      var AdjustementObj = new  ClaimAdjustments(element.id,element.group_code,element.reason_code,element.amount);
      ItemsArray.push(AdjustementObj);
    });

    this.addTransferControls(ItemsArray.length);
    this.otherTransfersForm.patchValue({ id : id,ClaimAdjustments : ItemsArray});
  }

  getGroupCodesUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getClaimAdjustmentGroupCodesUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){

        this.claimAdjustmentGroupCodes = [];
        response.data.forEach(element => {
          if(this.IsWriteOff)
          {
            if(this.WriteOffGroupCodes.indexOf(element.option_id) == -1)
               this.claimAdjustmentGroupCodes.push(element);
          }
          else
          {
            if(this.OtherTrasnfersGroupCodes.indexOf(element.option_id) == -1)
               this.claimAdjustmentGroupCodes.push(element);
          }
        });
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getReasonCodesUtilities(){

    var paramObj = {params : {cache : true}};
    this.settingService.getClaimAdjustmentReasonCodesUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.claimAdjustmentReasonCodes = [];
        response.data.forEach(element => {
          if(this.IsWriteOff)
          {
            if(this.WriteOffReasonCodes.indexOf(element.option_id) == -1)
               this.claimAdjustmentReasonCodes.push(element);
          }
          else
          {
            if(this.OtherTrasnfersReasonCodes.indexOf(element.option_id) == -1)
               this.claimAdjustmentReasonCodes.push(element);
          }
        });

      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  addTransferControl()
  {
    var ctr = this.fb.group({
      id : ['',[]],
      group_code : [null,[Validators.required]],
      reason_code : [null,[Validators.required]],
      amount: [null,[Validators.required]],
      IsNew: [true,[]]
    });
    this.TransferControlsArr.push(ctr);
  }

  addTransferControls(length) {
    
    for(let i = 1;i<length;i++){
       this.addTransferControl();
    }
    return this.TransferControlsArr.length - 1;
  }

  removeTransferControl(index) {
    
    this.TransferControlsArr.removeAt(index);
    return this.TransferControlsArr.length - 1;
  }

  setIsNew(value)
  {
    this.otherTransfersForm.controls.ClaimAdjustments['controls'].forEach(element => {
         element.controls.IsNew.value = value;
    });
  }
  private get TransferControlsArr(): FormArray {
    return this.otherTransfersForm.get('ClaimAdjustments') as FormArray;
  };

  private get controlName()
  {
    return this.IsWriteOff ? "other_writeOffsArray" : "other_transfersArray";
  }

  private chargeProcedureItemValue(id,ctr,value:string = '',canSetEmpty:boolean = false) : any {

    var re_value='';
    for(var i=0; i < this.PaymentProcedureControlsArr.length;i++){
      if(this.PaymentProcedureControlsArr.at(i).get('id').value == id)
      {
        re_value = this.PaymentProcedureControlsArr.at(i).get(ctr).value;
        if(canSetEmpty || value) // set control value if it's not empty
           this.PaymentProcedureControlsArr.at(i).get(ctr).patchValue(value)
        break;
      }
    }
    return re_value;
  };

  saveOtherTransfers()
  {
    this.setIsNew(false);
    this.otherTransfersformSubmitted=true;
    if(this.otherTransfersForm.valid)
    {
      var otherTransfers = Object.assign({},this.otherTransfersForm.getRawValue());
      this.PaymentProcedureControlsArr.controls.forEach(element => {
        if(element.get("id").value == otherTransfers.id)
        {
          element.get(this.controlName).patchValue(otherTransfers.ClaimAdjustments);

          var sum_ = this.OtherTrasnferAdjustementsControlsArr.controls.map(
            p=>p.get('amount').value ? parseFloat(p.get('amount').value) : 0
            ).reduce((sum, current) => sum + current);

          element.get(this.controlName+"_sum").patchValue(sum_.toFixed(2));
          return;
        }
        
      });
      
      this.otherTransfersModalRef.close();
    }
  }

  //#endregion ' Other Transfer Popup '
  

  //#region ' Comments Popup '

  savePaymentComments()
  {
    this.commentsformSubmitted=true;
    if(this.paymentCommentsForm.valid)
    {
      this.chargeProcedureItemValue(this.paymentCommentsForm.get('id').value,'comments',this.paymentCommentsForm.get('comments').value,true );
      this.commentsModalRef.close();
    }
  }

  paymentComments(popupRef, comments,id){

    this.paymentCommentsForm.get('comments').patchValue(comments);
    this.paymentCommentsForm.get('id').patchValue(id);
    this.paymentCommentTitle = comments!='' ? 'Edit' : 'Add' ;
    this.commentsModalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.commentsModalRef.result.then(() => { 
      //on close
      this.resetCommentsForm();
    },()=>{
       //on dismiss
       this.resetCommentsForm();
    });
  }

  resetCommentsForm()
  {
    this.paymentCommentsForm.reset();
    this.commentsformSubmitted=false;
  }

  //#endregion ' Comments Popup '


}
