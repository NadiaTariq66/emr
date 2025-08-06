import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbDateParserFormatter, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from 'src/app/Billing/billing.service';
import { SettingService, ShareDataService } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-bulk-payments-template',
  templateUrl: './bulk-payments-template.component.html',
  styleUrls: ['./bulk-payments-template.component.css']
})
export class BulkPaymentsTemplateComponent implements OnInit {

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private toasterService: ToastrService,
    private modalService: NgbModal,
    private fb: FormBuilder,
    private shareData: ShareDataService,
    private dateParser: NgbDateParserFormatter,
    private billingService: BillingService,
    private settingService: SettingService,
  ) { }

  formSubmitted=false;
  selectedPayment: string = '';
  today: number = Date.now();
  getCreditCardTypeList = [];
  paymentMethodArray = [];
  current_practice = "";
  showInputLoader=false;
  modalRef: NgbModalRef;
  field_max_length : Array <number> = [15];
  alphaNumericPatterns = alphaNumericSpaceMask();
  default_payment_method = '2';
  @Input('popupSettings') popupSettings: any = {
    view: 'popup'
  }

  paymentForm = this.fb.group({
    id: ['', []],
    payment_date: [this.getToday(), [Validators.required]],
    payment_type_id: [null, [Validators.required]],
    method: ['', []],
    bank: ['', []],
    check_number: ['', []],
    batch_number: [{value:'', disabled:true}, []],
    payment_batch_id: ['', []],
    check_amount: ['', []],
    batch_paid_amount : ['',[]],
    check_date: [null, []],
    card_number: ['', []],
    card_type_id: [null, []],
    card_type: ['', []],
    card_expiry_date: [null, []],
  });
  public get form() {
    return this.paymentForm.controls;
  }

  ngOnInit() {

    this.current_practice = localStorage.getItem('current_practice_id');
    this.getPaymentMethodUtilities();
    this.getCreditCardTypeUtilities();
    this.getPaymentDefaults();
    
  }


  getPaymentDefaults()
  {
    var paramObj = {
      params : {
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getPatientPaymentsDefaults(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0)
          this.fillPaymentDefaults(response);
        else{
          this.setDefaultPaymentMethod();
          this.toasterService.error(response.msg);
        }
          

    },err=>{
        this.shareData.showHideLoader('hide');
        this.setDefaultPaymentMethod();
        this.toasterService.error(err.message);
    });
  }

  fillPaymentDefaults(data_obj){
  
    if(data_obj && data_obj.data && data_obj.data.length>0)
    {
      var data = data_obj.data[0];
      this.paymentForm.patchValue(data);
      if(data['check_date']){
        var chk_date = this.dateParser.parse(data['check_date']);
        this.form.check_date.setValue(chk_date);
      }
      
      if(data['payment_date']){
        var payment_date = this.dateParser.parse(data['payment_date']);
        this.form.payment_date.setValue(payment_date);
      }

      if(data['payment_batch_number']){
        this.form.batch_number.setValue(data['payment_batch_number']);
      }

      

      this.selectedPaymentMethod(data.payment_type_id);
      
    }
    else{
      this.setDefaultPaymentMethod();
    }
    
  }


  savePaymentDefaults(){
    this.formSubmitted = true;
    if(this.paymentForm.valid){
      this.formSubmitted = true;
      var PaymentObj = Object.assign({}, this.paymentForm.getRawValue());
      this.beforeSave(PaymentObj);
      this.shareData.showHideLoader('show');
      this.settingService.savePatientPaymentsDefaults(PaymentObj).subscribe(res => {
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if (response.code == 0) {
          this.toasterService.success(response.msg);
          this.close();
        }
        else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
    });

    }
  }

  beforeSave(PaymentObj){

    if (PaymentObj.payment_date) {
      PaymentObj.payment_date = this.dateParser.format(PaymentObj.payment_date);
      PaymentObj.payment_date = convertDate(PaymentObj.payment_date);
    }

    PaymentObj.check_date = PaymentObj.check_date ? PaymentObj.check_date : '';
    PaymentObj.card_expiry_date = PaymentObj.card_expiry_date ? PaymentObj.card_expiry_date : '';
    PaymentObj.card_type_id = PaymentObj.card_type_id ? PaymentObj.card_type_id : '';

  }

  selectedPaymentMethod(event: any) {
    this.selectedPayment = event;
    var method = this.getPaymentMethodTitle(this.selectedPayment);
    this.paymentForm.get('method').setValue(method);

    if(this.current_practice!='320') //CC-28906
    {
      if (this.selectedPayment == "2" || this.selectedPayment == "3") {
        this.paymentForm.get('check_number').setValidators([Validators.required]);
        this.paymentForm.get('check_number').setErrors({ required: true });
        this.paymentForm.get('check_number').updateValueAndValidity();
        this.paymentForm.get('check_date').setValidators([Validators.required]);
        this.paymentForm.get('check_date').setErrors({ required: true });
        this.paymentForm.get('check_date').updateValueAndValidity();
      }
      else {
        this.paymentForm.get('check_number').clearValidators();
        this.paymentForm.get('check_number').updateValueAndValidity();
        this.paymentForm.get('check_date').clearValidators();
        this.paymentForm.get('check_date').updateValueAndValidity();
      }
    }
    

    if (this.selectedPayment == "4") {
      this.paymentForm.get('card_expiry_date').setValidators([Validators.required]);
      this.paymentForm.get('card_expiry_date').setErrors({ required: true });
      this.paymentForm.get('card_expiry_date').updateValueAndValidity();
      if(this.current_practice!='320') //CC-28906
      {
        this.paymentForm.get('card_number').setValidators([Validators.required]);
        this.paymentForm.get('card_number').setErrors({ required: true });
        this.paymentForm.get('card_number').updateValueAndValidity();
      }
      this.paymentForm.get('card_type_id').setValidators([Validators.required]);
      this.paymentForm.get('card_type_id').setErrors({ required: true });
      this.paymentForm.get('card_type_id').updateValueAndValidity();
    }
    else {
      this.paymentForm.get('card_expiry_date').clearValidators();
      this.paymentForm.get('card_expiry_date').updateValueAndValidity();
      this.paymentForm.get('card_number').clearValidators();
      this.paymentForm.get('card_number').updateValueAndValidity();
      this.paymentForm.get('card_type_id').clearValidators();
      this.paymentForm.get('card_type_id').updateValueAndValidity();
    }

  }

  setDefaultPaymentMethod(){
    this.form.payment_type_id.setValue(this.default_payment_method);
    this.selectedPaymentMethod(this.default_payment_method);
  }
  getPaymentBatch(check_number,payment_batch_id = null){
    if((check_number && this.selectedPayment == '2' || this.selectedPayment == '3') || (payment_batch_id && payment_batch_id!="0")){

      var paramObj = {params : {}};

      if(payment_batch_id){
        paramObj.params['id'] = payment_batch_id;
      }
      else{
        paramObj.params['check_number'] = check_number;
      }
      this.showInputLoader=true;
      this.billingService.SearchPaymentBatch(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.showInputLoader=false;
            var data = response.data[0];
            if(data){
              this.form.payment_batch_id.setValue(data.id);
              this.form.batch_number.setValue(data.payment_batch_number);
              this.form.check_number.setValue(data.check_number);
              this.form.check_date.setValue(this.dateParser.parse(data.check_date));
              this.form.check_amount.setValue(parseFloat(data.check_amount).toFixed(2));
              this.form.check_amount.disable();

              this.form.batch_paid_amount.setValue(parseFloat(data.batch_paid_amount).toFixed(2));
              this.form.batch_paid_amount.disable();
              this.form.payment_date.setValue(this.getToday());
            }
            else{
              this.paymentForm.controls['check_number'].setErrors({ invalidCheckNumber: true });
              this.resetFieldsForCheck();
            }
          }
        
        }else{
          this.showInputLoader=false;
          this.toasterService.error(response.msg);
    
        }
      },err=>{
        this.showInputLoader=false;
        this.toasterService.error(err.message);
      });
    }
    else{
      this.resetFieldsForCheck();
    }

  }

  openAddBatch(popupRef){

    this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
    this.modalRef.result.then(() => { 
      //on close
    },()=>{
       //on dismiss
    });
  
  }

resetFieldsForCheck(){
    
  this.form.payment_batch_id.setValue('');
  this.form.batch_number.setValue('');
  this.form.check_amount.setValue('');
  this.form.check_amount.enable();

  this.form.batch_paid_amount.setValue('');
  this.form.payment_date.setValue(null);
  this.form.check_date.setValue(null);
  this.form.bank.setValue('');
  this.form.batch_paid_amount.enable();

}


batchUpdated(event){

  if(event && event['data']){

    this.form.payment_batch_id.setValue(event['data'].id);
    this.form.batch_number.setValue(event['data'].payment_batch_number);
    this.form.check_number.setValue(event['data'].check_number);
    this.form.check_date.setValue(event['data'].check_date ? this.shareData.convertDate(event['data'].check_date,true) : this.form.check_date.value);
    this.form.check_amount.setValue(parseFloat(event['data'].check_amount).toFixed(2));
    this.form.check_amount.disable();

    this.form.batch_paid_amount.setValue(parseFloat(event['data'].batch_paid_amount).toFixed(2));
    this.form.batch_paid_amount.disable();

    this.modalRef.close();

  }
  else{
    this.resetFieldsForCheck();
  }
  

}


setFieldMaxLength(name, event)
{
  let val : String = this.form[name].value;
  val = val.toString();
  if(val){
    if(event && event.key=='.'){
      this.field_max_length[name] = 18;
      this.form[name].setValue(val+'.');
    }else if(val.indexOf('.')>-1){
      this.field_max_length[name] = 18;
    }else{
      this.field_max_length[name] = 15;
    }
  }else{
    this.field_max_length[name] = 15;
  }
}

getCreditCardTypeUtilities() {
  var paramObj = { params: { cache: true } };
  this.settingService.getCreditCardTypeUtilities(paramObj).subscribe(res => {
    var response = res['response'];
    if (response.code == 0) {
      this.getCreditCardTypeList = response.data;
    } else {
      this.toasterService.error(response.msg);

    }
  }, err => {
    this.toasterService.error(err.message);
  });
}

getPaymentMethodUtilities() {
  var paramObj = { params: {cache : true} };
  this.paymentMethodArray = [];
  this.settingService.getPaymentMethodUtilities(paramObj).subscribe(res => {
    var response = res['response'];
    if (response.code == 0) {
      
      this.paymentMethodArray = Object.assign([],response.data);
      let i=0;
      let hideOptions = ['5','7','8','9'];
      while(i<this.paymentMethodArray.length){
        if(hideOptions.findIndex(ele=>ele == this.paymentMethodArray[i]['option_id'])>-1){
          this.paymentMethodArray.splice(i,1);
          i = 0;
        }else{
          i++;
        }
      }
    } else {
      this.toasterService.error(response.msg);
    }
  }, err => {
    this.toasterService.error(err.message);
  });
}


  getPaymentMethodTitle(selected_method) {
    var method = this.paymentMethodArray.find(x => x.option_id == selected_method);
    method = method && method.title ? method.title.split(' ').join('_') : '';
    return method;
  }
  
  getToday() {
    var d = new Date();
    var newDate = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    return this.dateParser.parse(newDate);
  }

  close(){
    if(this.popupSettings.modelRef){
      this.popupSettings.modelRef.close();
    }
  }
}
