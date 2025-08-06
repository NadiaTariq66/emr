import { Component, OnInit, EventEmitter, Output, Input, OnDestroy, ViewChild, ElementRef  } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { convertDate } from 'src/app/shared/common/common-lib';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from 'src/app/Billing/billing.service';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { Subscription } from 'rxjs';
import { Practice } from 'src/app/shared/models/Practice';

@Component({
  selector: 'app-add-provider-payment',
  templateUrl: './add-provider-payment.component.html',
  styleUrls: ['./add-provider-payment.component.css']
})
export class AddProviderPaymentComponent implements OnInit,OnDestroy {
  @Input('invoiceHash') invoiceHash : string = '';
  @Input('view') view:string = 'template';
  @Input('popupSettings') popupSettings:any = {};
  @Output('onPaymentChange') onPaymentChange =  new EventEmitter<any>();
  negativeAmountPatterns = { '0': { pattern: new RegExp('-|[0-9]') }, '9': { pattern: new RegExp('[0-9]') }, };
  alphaNumericPatterns = alphaNumericSpaceMask();
  patternsAllowHyphen = {'L': { pattern: new RegExp('^[A-Za-z0-9_-]*$')}};
  editFormState : boolean = false;
  formSubmitted : boolean = false;
  selectedPayment: string = '';
  modeParamSubscription;
  providerPaymentID;
  listSettingFlag = false;
  btnQuickLinksStatus = true;
  providerSubscription;
  paymentMethodArray =  [];
  getCreditCardTypeList = [];
  AdjustmentCodesList = [];
  isNegativeAmount=false;
  @Input('isPLB') isPLB=false;
  ProviderTypeList=[{
    title:'Individual',
    value:'individual',
    id:1
  },{
    title:'Group',
    value:'group',
    id:0
  }];
  eobParameters: any = {
    era_claim_ids : '',
    screen:'plb',
    trace_no:'',
  };
  selectMessage = "No record found.";
  isDentalEnabled = false;
 constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private modalService : NgbModal,
    private billingService : BillingService
  ) { }

  ngOnInit() {
    if(this.view == 'popup'){
      var data_ = this.shareData.getData();
      if(data_ && data_["provider_payment"] )
      {
        this.fillProviderPayment(data_["provider_payment"]);
      }else if(this.popupSettings && this.popupSettings['provider_payment_id']){
        this.providerPaymentID = this.popupSettings['provider_payment_id']; 
        this.getProviderPaymentData(this.providerPaymentID);
      }

      if(this.popupSettings && this.popupSettings['provider_payment_paid']){
        this.providerPaymentForm.disable();
      }
    }
    else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.providerPaymentID = p.get('id') 
        if(this.providerPaymentID){
          this.getProviderPaymentData(this.providerPaymentID);
        }     
      });
    }
    

   
    this.getProviderAdjustmentCodesUtilities();
    this.getPaymentMethodUtilities();
    this.getCreditCardTypeUtilities();
    this.detectProviderChanges();
    this.subscribeCurrentPractice();    
  }





  


  setPatient(data){
    this.form.patient_id.patchValue(data.pid);
    this.form.patient_name.patchValue(data.patient_name);
    this.form.patient_name.disable();
  }


  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
    if(this.providerSubscription){
      this.providerSubscription.unsubscribe();
    }

    this.shareData.setData({ "provider_payment": null });
    if(this.currentPracticeSubscription){
      this.currentPracticeSubscription.unsubscribe();
    }
  }
 
  providerPaymentForm = this.fb.group({
    id : ['' , []],
    amount_paid_credit: ['0' , []],
    amount_paid_debit : ['' , [Validators.required]],
    payment_type_id : [null,[Validators.required]],
    bank: ['',[]],
    check_number : ['',[]],
    check_date : ['',[]],
    payment_date : [this.getToday(),[Validators.required]],
    comments : ['',[]],
    card_number : ['',[]],
    card_type_id : ['',[]],
    card_type : ['',[]],
    card_expiry_date : ['',[]],
    is_active : [true , []],
    provider_id : ['' ],
    provider_name : ['' ,[Validators.required]],
    plan_name : ['',[Validators.required]],
    paid :[true,[]],
    omni_paid : [false,[]],
    location_id : ['',[]],
    provider_adjustment_code : [null,[Validators.required]],
    is_capitation: [false,[]],
    plan_id : ['', []],
    is_provider_individual: [1,[Validators.required]],
    fiscal_period_date : ['', []],
    transaction_set_id: ['', []],
  });

  get form(){
    return this.providerPaymentForm.controls;
  }
  getPaymentMethodUtilities(){
    var paramObj = {params : {cache : true}};
    this.paymentMethodArray = [];
    this.settingService.getPaymentMethodUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0 && response.data){
        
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
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getProviderAdjustmentCodesUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getProviderAdjustmentCodesUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0 && response.data){
        this.AdjustmentCodesList = response.data;
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  getCreditCardTypeUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getCreditCardTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.getCreditCardTypeList = response.data;

      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  selectedCardType(event:any)
  {
    var cardType = this.getCreditCardTypeList.find(x=>x.option_id == event);
    this.providerPaymentForm.get('card_type').setValue(cardType && cardType.title ? cardType.title.replace(' ','_'):'' );
  }
  saveProviderPayment(){
    console.log(this.providerPaymentForm);
    this.formSubmitted = true;
    if(this.providerPaymentForm.valid || (this.isPLB && this.providerPaymentForm.status == 'DISABLED' )){
      var conditionCodeObj = Object.assign({},this.providerPaymentForm.getRawValue());
      if(typeof(conditionCodeObj.plan_name) == "object"){
      conditionCodeObj.plan_name =  conditionCodeObj.plan_name.name;
      }

      if(conditionCodeObj.card_expiry_date){
        conditionCodeObj.card_expiry_date = this.shareData.convertDate(conditionCodeObj.card_expiry_date,false,'M/Y');
      }else{
        conditionCodeObj.card_expiry_date = "";
      }

      if(this.isNegativeAmount){
        conditionCodeObj.amount_paid_credit = Math.abs(conditionCodeObj.amount_paid_credit);
        conditionCodeObj.amount_paid_debit = '';
      }

      if(conditionCodeObj.is_provider_individual==true || conditionCodeObj.is_provider_individual == 1){
        conditionCodeObj['provider_type'] = 'individual';
      }
      else{
        conditionCodeObj['provider_type'] = 'group';
      }
      conditionCodeObj['paid'] = true;

      this.shareData.showHideLoader('show');
      this.settingService.saveProviderPayment(conditionCodeObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.onPaymentChange.emit({status:true});
          this.closeProviderPayments();
          this.toasterService.success(response.msg);
        }else{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    }
  
  }
  closeProviderPayments(){

    if(this.view == 'popup'){
      if(this.popupSettings && this.popupSettings['modelRef']){
        this.popupSettings['modelRef'].close();
      }
      return;
    }

    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.providerPaymentID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['batch/provider-payments']);
  }

  convertToMDYDate(date,param){
    // payment_date
    if(typeof this.form[param].value=="string"){
      this.form[param].patchValue(this.dateParser.parse(date));
    }
    // this.form.check_date.patchValue(this.dateParser.parse(data.check_date));
    // this.form.card_expiry_date.patchValue(this.dateParser.parse(data.card_expiry_date));

  }

  getProviderPaymentData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getProviderPaymentListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data && response.data[0]){
          var data = response.data[0];
          data.card_expiry_date = this.shareData.convertDate(data.card_expiry_date,false,'Y-M-D');
          this.providerPaymentForm.patchValue(data);
          this.convertToMDYDate(data.payment_date,'payment_date');
          this.convertToMDYDate(data.check_date,'check_date');
          //this.convertToMDYDate(data.card_expiry_date,'card_expiry_date');
          this.form.payment_type_id.setValue(this.form.payment_type_id.value);
          this.selectedPaymentMethod(this.form.payment_type_id.value);
          this.form.is_provider_individual.setValue(data.is_provider_individual==true?1:0);
          var amount  =  this.getAmount(data.amount_paid_debit,data.amount_paid_credit)
          if(amount<0){
            this.isNegativeAmount = true;
            this.form.amount_paid_credit.setValue(amount);
            this.form.amount_paid_debit.setValue('');
            this.form.amount_paid_credit.setValidators([Validators.required]);
            this.form.amount_paid_credit.setErrors({required : true});
            this.form.amount_paid_credit.updateValueAndValidity();
            this.form.amount_paid_debit.clearValidators();
            this.form.amount_paid_debit.updateValueAndValidity();
          }
          else{
            this.isNegativeAmount = false;
            this.form.amount_paid_credit.setValue('');
            this.form.amount_paid_debit.setValue(data.amount_paid_debit);
          }

          if((this.form.omni_paid.value==true || data['paid']) && (this.form.transaction_set_id.value>0))
             this.providerPaymentForm.disable();

          if(this.form.transaction_set_id.value>0){
            this.alphaNumericPatterns = this.patternsAllowHyphen;
          }
          
        }
      
        this.shareData.showHideLoader('hide');


      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  getAmount(debit,credit){
    debit = Number(debit)>0 ? debit : 0;
    credit = Number(credit)>0 ? credit : 0;
    return parseFloat(debit) - parseFloat(credit);
  }


  fillProviderPayment(data){

      data.provider_id = data.provider_id ? data.provider_id :null;
      data.provider_name = data.provider_name ? data.provider_name :null;

      this.providerPaymentForm.patchValue(data.provider_payment);
      this.convertToMDYDate(data.provider_payment.payment_date,'payment_date');
      this.convertToMDYDate(data.provider_payment.check_issue_date,'check_date');
      this.convertToMDYDate(data.provider_payment.card_expiry_date,'card_expiry_date');
      this.form.payment_type_id.setValue(this.form.payment_type_id.value);
      this.selectedPaymentMethod(this.form.payment_type_id.value);
      this.form.check_number.setValue(data.provider_payment['trace_no']);
      this.form.is_provider_individual.setValue(data.provider_payment['is_provider_individual']==true?1:0);
      this.isPLB=true;
      this.form.transaction_set_id.setValue(data.provider_payment['trace_id']);
      this.alphaNumericPatterns = this.patternsAllowHyphen;

      if(data.adjustment_amount>0){
        this.form.amount_paid_debit.setValue(data.adjustment_amount);
      }
      else{
        this.isNegativeAmount = true;
        this.form.amount_paid_credit.setValue(data.adjustment_amount);
        this.form.amount_paid_credit.setValidators([Validators.required]);
        this.form.amount_paid_credit.setErrors({required : true});
        this.form.amount_paid_credit.updateValueAndValidity();
        this.form.amount_paid_debit.clearValidators();
        this.form.amount_paid_debit.updateValueAndValidity();
      }
      
      if(data.fiscal_period_date)
        this.form.fiscal_period_date.setValue(data.fiscal_period_date, { emitEvent: false });
      
      if(data.adjustment_codes)
        this.form.provider_adjustment_code.setValue(data.adjustment_codes, { emitEvent: false });

      if(this.form.provider_id.value && this.form.plan_id.value)
         this.providerPaymentForm.disable();
      if(data['provider_payment'] && data['provider_payment']['provider_payment_id']){
        this.form.id.setValue(data['provider_payment']['provider_payment_id']);
      }

  }
  /*****************************Rendering Provider Control Functionality*****************************/
  detectProviderChanges(){
    this.providerSubscription = this.providerPaymentForm.get('provider_name').valueChanges.subscribe(change=>{
      
      this.checkProviderModel(change,'provider_id');
    });
  }
  checkProviderModel(change,type){
    if(!change || change == ''){
      this.providerPaymentForm.controls[type].reset('');
    }else {
      let id;
      if(change.id){
        id = change.id;
      }else if(change.User){
        id = change.User.id;
      }
      if(id){
        this.providerPaymentForm.controls[type].setValue(id);
      }
    }
  }
  openEditProvider(content,name){
    let id = this.providerPaymentForm.controls[name].value;
    this.popupSettings.user = id; 
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  popupUserAdded(event){
    if(event.data.input){
      let input = event.data.input;
      this.providerPaymentForm.controls[input].setValue(event.data.userObj.id);
      this.providerPaymentForm.controls['provider_name'].setValue(event.data.userObj.name);
    }
  }
  getToday(){
    return this.shareData.getToday();
  }

  selectedPaymentMethod(event:any){
    this.selectedPayment = event;
    if(this.selectedPayment == "2"|| this.selectedPayment == "3"){

   
      this.providerPaymentForm.get('check_number').setValidators([Validators.required]);
      this.providerPaymentForm.get('check_number').setErrors({required : true}); 
      this.providerPaymentForm.get('check_number').updateValueAndValidity();

      this.providerPaymentForm.get('check_date').setValidators([Validators.required]);
      this.providerPaymentForm.get('check_date').setErrors({required : true}); 
      this.providerPaymentForm.get('check_date').updateValueAndValidity();
}
    else {  
      this.providerPaymentForm.get('check_number').clearValidators();
      this.providerPaymentForm.get('check_number').updateValueAndValidity();
     
      this.providerPaymentForm.get('check_date').clearValidators();
      this.providerPaymentForm.get('check_date').updateValueAndValidity();
     
    }
    if(this.selectedPayment == "4"){

      this.providerPaymentForm.get('card_expiry_date').setValidators([Validators.required]);
      this.providerPaymentForm.get('card_expiry_date').setErrors({required : true}); 
      this.providerPaymentForm.get('card_expiry_date').updateValueAndValidity();

      this.providerPaymentForm.get('card_number').setValidators([Validators.required]);
      this.providerPaymentForm.get('card_number').setErrors({required : true}); 
      this.providerPaymentForm.get('card_number').updateValueAndValidity();

      this.providerPaymentForm.get('card_type_id').setValidators([Validators.required]);
      this.providerPaymentForm.get('card_type_id').setErrors({required : true}); 
      this.providerPaymentForm.get('card_type_id').updateValueAndValidity();

    }
    else {
      this.providerPaymentForm.get('card_expiry_date').clearValidators();
      this.providerPaymentForm.get('card_expiry_date').updateValueAndValidity();
      
      this.providerPaymentForm.get('card_number').clearValidators();
      this.providerPaymentForm.get('card_number').updateValueAndValidity();
     
     
      this.providerPaymentForm.get('card_type_id').clearValidators();
      this.providerPaymentForm.get('card_type_id').updateValueAndValidity();

    }
  }

  planSelected(evt){
    if(evt && evt.plan_type){
      this.providerPaymentForm.get('plan_id').setValue(evt.plan_id);
    }else{
      //this.form.plan_type.reset();

    }

    if(evt) {
      //this.getPlanAddressList(evt);
    }
    
  }

  openEditPlan(editPlanRef){
    //console.log('openEditPlanPopup:',this.parentForm.value);
    this.popupSettings.plan = this.providerPaymentForm.get('plan_id').value;
    this.popupSettings.modal = this.modalService.open(editPlanRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.popupSettings.modal.result.then(popupRes=>{
      // console.log('PopupRes:',popupRes);

    });
    }

    onClosingModal(){
      
      // console.log('Plan ID:',this.insuranceForm.get('provider').value);
      var param = {params :{id : this.providerPaymentForm.get('plan_id').value}}
      //this.getPlanAddressList(this.insuranceForm.get('provider').value);

      this.settingService.getPlanListing(param).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          // console.log('Planning:',response.data);
          if(response.data){
            if(response.data.plan){
              if(response.data.plan.active==false){
                this.providerPaymentForm.get('plan_name').setValue('');
                this.providerPaymentForm.get('plan_id').setValue('');

              }
            }
          }
        }
      });
    }

    checkExpiryDateValidation(){
      let expiry_date = this.providerPaymentForm.get('card_expiry_date').value;
      let current_year = new Date().getFullYear();
      if(expiry_date){
        let expiry_date_arr = expiry_date.split('/');
        if(expiry_date_arr.length == 2){
          if(expiry_date_arr[0] <= 0 || expiry_date_arr[0] > 12){
           this.providerPaymentForm.get('card_expiry_date').setValue('');
          }else if(expiry_date_arr[1] < current_year){
           this.providerPaymentForm.get('card_expiry_date').setValue('');
          } 
        }else{
         this.providerPaymentForm.get('card_expiry_date').setValue('');
        }
      }
    }

    onChangeProviderType(){
      this.form.provider_id.setValue(null);
      this.form.provider_name.setValue(null);
    }

    compareWithFnMissing = (item, selected) => {
      if(item.option_id==selected.option_id || selected['isSelected'] == true ){
        return true;
      }
      return false;
    };

    viewEOBDetail(popupRef) {

      if(this.form.transaction_set_id.value){
        this.eobParameters.trace_id = this.form.transaction_set_id.value;
        this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
      }
      else{
        this.toasterService.info(this.selectMessage);
      }
        
    }
  
/**************************************************
            CURRENT PRACTICE STATUS SUBSCRIPTION
  **************************************************/
        currentPracticeSubscription : Subscription;
        currentPractice : Practice = null;
        subscribeCurrentPractice(){
          this.currentPracticeSubscription = this.shareData.currentPractice$.subscribe(currPractice=>{
            if(this.currentPractice && this.currentPractice.id != currPractice.id){
              return;
            }
            this.currentPractice = currPractice;
    
            if(this.currentPractice){
              this.isDentalEnabled = this.currentPractice['is_dental'];
            }
          })
        }
  /******************************************************/
}
