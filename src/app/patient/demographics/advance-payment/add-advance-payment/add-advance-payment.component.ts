import { Component, OnInit, EventEmitter, Output, Input, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, NoWhitespaceValidator, CommonService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { OnlinePaymentService } from 'src/app/shared/components/online-payment/online-pay.service';
import { CopayAndAdvanceInvoicePopupComponent } from 'src/app/shared/components/copay_and_advance_invoice/copay-and-advance-invoice-popup/copay-and-advance-invoice-popup.component';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-add-advance-payment', 
  templateUrl: './add-advance-payment.component.html',
  styleUrls: ['./add-advance-payment.component.css']
})
export class AddAdvancePaymentComponent implements OnInit,OnDestroy {

  @Input('popupSettings') popupSettings:any = {};
  @Input('view') view:string = 'template';
  @Input('componentName') componentName="";
  @Input('isCopay') isCopay = false;
  @Input('parentComponentID') parentComponentID : string = ''; //ID will be with billing_charge_id or eSuperbill_id
  @Input('location_id') location_id : string = '';
  @Input('responsibleParty') responsibleParty : string = '';
  @Input('appointment_id') appointment_id : string = '';
  @Input('paymentLogList') paymentLogList : Array<any> = [];
  @Input('paymentComponentType') paymentComponentType="advance";
  @Input('invoiceHash') invoiceHash : string = '';
  @Input('isChargeCopay') isChargeCopay : boolean = false;
  payment_type = '';
  editFormState : boolean = false;
  patientPopupSettings:any = {};
  CopayPaymentData:any;
  invoice_number='';
  @Output() advancePaymentAdded = new EventEmitter<any>();
  @Output() advanceCopayAdded = new EventEmitter<any>();
  @ViewChild(CopayAndAdvanceInvoicePopupComponent ) copay_advance_invoice_popup: CopayAndAdvanceInvoicePopupComponent ;

  formSubmitted : boolean = false;
  modeParamSubscription;
  advancePaymentID;
  patient_payment_id: string = null;
  selectedPayment: string = '';
  paymentMethodArray =  [];
  getCreditCardTypeList = [];
  advancePaymentSearchField = "";
  drugsID:any;
  alphaNumericPatterns = alphaNumericSpaceMask();
  advanceAmount : any;
  advanceAmountSubscription;
  listSettingFlag = false;
  patientValueChanges : boolean = false; /** This is used to trigger the onChange evt of patient-search control **/
  collapsible : Array<any> = [false];
  state: RouterStateSnapshot;
  btnQuickLinksStatus = true;
  advance_listing_storage_key = "advacne-payment-list-setting";
  current_practice_id;
  advanceTitle;
  constructor(
    private fb : FormBuilder,
    private   settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private modalService : NgbModal,
    private dateParser : NgbDateParserFormatter,
    private onlinePaymentService : OnlinePaymentService,
    private commonService : CommonService

  ) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    this.advanceTitle=this.current_practice_id=='165'?'Patient':'Advance'
    const copayData = this.route.snapshot.data['copayData'];
    if(copayData) {
      this.paymentComponentType = copayData.paymentComponentType;
      this.isCopay = copayData.isCopay;
    }
    if(this.paymentComponentType == 'copay') {
      this.advance_listing_storage_key = 'copay-payment-list-setting';
    }
    let settings = this.shareData.getLocalData(this.advance_listing_storage_key);
    this.componentName = !this.componentName?(settings?settings['componentName']:'') : this.componentName;
    if(this.isCopay){
      if(this.paymentComponentType=='copay'){
        this.payment_type = 'patientcopay';
      }else{
        this.payment_type = 'copay';
      }
    }else if(this.componentName=='advance-payment'){
      this.payment_type = 'patientadvance';
    }else{
      this.payment_type = 'advance';
    }
    console.log('parentComponentID:',this.parentComponentID)
    this.getPaymentMethodUtilities();
    this.getCreditCardTypeUtilities();
    this.getLocationUtility();
    if(this.popupSettings ){
  
      if(this.popupSettings.payment){
        this.patient_payment_id = this.popupSettings.payment.patient_payment_id;
        this.invoice_number = this.popupSettings.payment.invoice_number;
      }
      
      if(!this.patient_payment_id) {
        this.advancePaymentID = this.popupSettings.id?this.popupSettings.id : this.popupSettings.payment ? this.popupSettings.payment.id : '';
      }
      if(this.popupSettings.payment){
        
        this.popupSettings.payment['card_type_id'] = this.popupSettings.payment['card_type_id'] == "0"? null : this.popupSettings.payment['card_type_id'];
        if(this.popupSettings['popup_type']=="copay"){
          // this.advancePaymentForm.get('balance').setValue('0');
          //this.advanceAmountSubscriber();
        }else{
          /***************************************
              For Advance Payment if paid
           ***************************************/
          if(this.popupSettings.payment.paid==true){
            this.form.amount.disable();
          }
          if(this.popupSettings.payment.is_paid==true){
            this.form.payment_type_id.disable();
            this.form.payment_date.disable();
          }
        }
        //This check is for onlinepayment copay in billing charge
        //to check if omni_paid is true or false
        
        if(this.componentName=='charge' && this.popupSettings['popup_type']=="copay" && this.paymentComponentType != 'copay'){
          this.createCopayFieldsForOnlinePaymentInBillingCharge();
          if(this.popupSettings.payment && 
            this.popupSettings.payment['PatientPaymentsDetail'] && 
            this.popupSettings.payment['PatientPaymentsDetail'].length>0
            ){
              if(this.popupSettings.payment['PatientPaymentsDetail'].length==1){
                this.popupSettings.payment['omni_paid']=this.popupSettings.payment['PatientPaymentsDetail'][0]['omni_paid'];
              }else if(this.popupSettings.payment['PatientPaymentsDetail'].length>1){
                //If there are more entries then we will get the recent 
                //payment entry of payment and check its omni status
                //we will start with 1 index because 0 index will always 
                //be for COPAY ledger.
                let recent_payment_detail_id = this.popupSettings.payment['PatientPaymentsDetail'][1]['id'];
                let recent_payment_detail_id_idx = [];
                recent_payment_detail_id_idx[this.popupSettings.payment['PatientPaymentsDetail'][1]['id']] = 1;
                for(let i=1;i<this.popupSettings.payment['PatientPaymentsDetail'].length;i++){
                  if(this.popupSettings.payment['PatientPaymentsDetail'][i]['id']>recent_payment_detail_id){
                    recent_payment_detail_id = this.popupSettings.payment['PatientPaymentsDetail'][i]['id'];
                    recent_payment_detail_id_idx[recent_payment_detail_id] = i;
                  }
                }
                this.popupSettings.payment['omni_paid'] = this.popupSettings.payment['PatientPaymentsDetail'][recent_payment_detail_id_idx[recent_payment_detail_id]]['omni_paid']
              }
              if(this.advancePaymentForm.controls['payment_detail']){
                this.advancePaymentForm.controls['payment_detail'].patchValue(this.popupSettings.payment['PatientPaymentsDetail']);
              }
          }
        }
        console.log('Popup Settings Payment:',this.popupSettings['payment']);
        
        if(this.paymentComponentType != 'copay') {
          this.advanceAmount = this.popupSettings.payment.amount;
        }
        this.popupSettings.payment['card_expiry_date'] = this.shareData.convertDate(this.popupSettings.payment['card_expiry_date'],false,'Y-M-D')
        if(!this.popupSettings.payment['payment_date']){
          this.popupSettings.payment['payment_date'] = this.getToday();
        }
        this.advancePaymentForm.patchValue(this.popupSettings.payment);
        this.convertToMDYDate(this.popupSettings.payment['check_date'],'check_date');
        this.convertToMDYDate(this.popupSettings.payment['payment_date'],'payment_date');
        
        if(this.popupSettings.payment && this.popupSettings.payment['omni_paid']){
          this.advancePaymentForm.disable();
        }
      }
      if(this.paymentComponentType != 'copay') {
        this.advanceAmountSubscriber();
      }
      
      if(!this.popupSettings['popup_type']){
        this.popupSettings['popup_type'] = '';
        this.popupSettings['label'] = 'Advance Payment';

      }
    }
    // && this.view == 'template'
    if(this.view == 'template' && this.popupSettings.type!="charge"){
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.advancePaymentID = this.advancePaymentID ? this.advancePaymentID: this.view=='template'?p.get('id') : '';
        this.patient_payment_id = this.patient_payment_id ? this.patient_payment_id: this.view=='template'?p.get('patient_payment_id') : null;
        
        if(this.advancePaymentID){
          if(this.paymentComponentType == 'copay') {
            this.getCopayPaymentData(this.advancePaymentID);
          }
          else {
            this.getAdvancePaymentData(this.advancePaymentID);
          }
        }
        else if(this.paymentComponentType == 'copay' && this.patient_payment_id) {
          this.advancePaymentForm.disable();
          this.getPatientPaymentData(this.patient_payment_id);
        }     
      });
    }else if(this.view == 'popup' && this.popupSettings.type!="charge"){
      if(this.advancePaymentID){
        if(this.paymentComponentType == 'copay') {
          this.getCopayPaymentData(this.advancePaymentID);
        }
        else {
          this.getAdvancePaymentData(this.advancePaymentID);
        }
      }
      else if(this.paymentComponentType == 'copay' && this.patient_payment_id) {
        this.advancePaymentForm.disable();
        this.getPatientPaymentData(this.patient_payment_id);
      }
    }
    if (this.view == 'popup' && this.popupSettings && this.popupSettings.patient)
    {
      this.setPatient({
        pid:this.popupSettings.patient.pid,
        patient_name:this.popupSettings.patient.full_name?this.popupSettings.patient.full_name:( this.popupSettings.patient.name?this.popupSettings.patient.name : 
          (this.popupSettings.patient.FirstName && this.popupSettings.patient.LastName)?
            this.popupSettings.patient.FirstName + ' ' +this.popupSettings.patient.LastName : 
            (this.popupSettings.patient.fname && this.popupSettings.patient.lname)?
            this.popupSettings.patient.fname + ' ' +this.popupSettings.patient.lname : null),
      });
      this.setPatientLocation(this.popupSettings.patient);
    }
    this.setControlsToDefault();
    if(!this.form.id.value && this.advancePaymentForm.status!='DISABLED' && this.location_id && this.location_id['id']){
      this.location_id = this.location_id['id'];
    }else if(this.form.id.value && this.advancePaymentForm.get('location_id').value){
      this.location_id = this.advancePaymentForm.get('location_id').value;
    }
    if(this.paymentComponentType == 'copay' && settings && settings['currentTab'] && settings['currentTab']=='applied' && settings['isEdit']==true){
      this.advancePaymentForm.disable();
    }
  }
    advanceAmountSubscriber(){
    this.advanceAmountSubscription = this.form.amount_paid_debit.valueChanges.subscribe(val=>{
      if(isNaN(parseFloat(val))){
        val = '';
      }else{
        val =parseFloat(val);
      }
      if((val>this.advanceAmount)){
        this.advancePaymentForm.get('amount_paid_debit').setValidators([Validators.max(this.advanceAmount),Validators.min(0.01),Validators.required]);
        this.advancePaymentForm.get('amount_paid_debit').setErrors({min : true,max : true,required : true});
        this.checkBalance(val,this.advanceAmount);
      }else if(val<=0 && (!isNaN(parseFloat(val)))){
        this.advancePaymentForm.get('amount_paid_debit').setValidators([Validators.min(0.01),Validators.required]);
        this.advancePaymentForm.get('amount_paid_debit').setErrors({min : true,required : true});
        if(this.componentName=="charge" && this.isCopay==true){
          this.checkBalance(val,this.advanceAmount);
        }
        else if(val<0){
          this.checkBalance(val,this.advanceAmount);
        }
      }
      else if(val==""){
        this.advancePaymentForm.get('amount_paid_debit').setValidators([Validators.min(0.01),Validators.required]);
        this.advancePaymentForm.get('amount_paid_debit').setErrors({min : true , required : true});
        this.checkBalance(0,this.advanceAmount);
      }else{
        this.advancePaymentForm.get('amount_paid_debit').clearValidators();
        this.checkBalance(val,this.advanceAmount);
      }
      this.advancePaymentForm.get('amount_paid_debit').updateValueAndValidity({emitEvent : false});
    });

  }
  checkBalance(val,totalAmount){
    if(this.advancePaymentForm.get('amount_paid_debit').status!='DISABLED'){
      if(this.popupSettings.popup_type=="copay"){
     
        var balanceAmount = (totalAmount - val);
        if(isNaN(balanceAmount)){
          this.form.balance.setValue(this.advanceAmount); 
          this.popupSettings.payment.balance = this.advanceAmount;
        }else{
          this.form.balance.setValue(balanceAmount); 
          this.popupSettings.payment.balance = balanceAmount;
  
  
  
        }
      }else {
        if(this.popupSettings.payment && this.popupSettings.payment.paid==true){
          var balanceAmount = (totalAmount - val);
          if(isNaN(balanceAmount)){
            this.form.balance.setValue(this.advanceAmount); 
    
          }else{
            this.form.balance.setValue(balanceAmount); 
    
    
          }
        }
  
      }
    }
    

  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    if(this.advanceAmountSubscription){
      this.advanceAmountSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData(this.advance_listing_storage_key);
      this.listSettingFlag = false;
    }
  }

  setControlsToDefault(){
    if(!this.advancePaymentForm.get('card_type_id').value){
      this.advancePaymentForm.get('card_type_id').setValue('');
    }
    // && this.componentName!='eSuperBill' //We need to disable popup
    //in eSuperBill because paid checkbox is enabled now in eSuperBill
    //That's why the condition is commented
    // && this.isCopay //We need to disbale advance field popup as well
    if(this.popupSettings['isReadOnly'])
    {
      this.advancePaymentForm.disable();
    }

  }

  get form(){
    return this.advancePaymentForm.controls;
  }

  advancePaymentForm = this.fb.group({
    id : ['' , []],
    amount_paid_credit: ['0' , []],
    amount_paid_debit : ['' , [Validators.required,Validators.min(0.01)]],
    payment_type_id : [null,[Validators.required]],
    method : ['',[]],
    payment_date : [this.getToday(),[Validators.required]],
    comments : ['',[]],
    bank: ['',[]],
    check_number : ['',[]],
    check_date : [null,[]],
    card_number : ['',[]],
    card_type_id : ['',[]],
    card_type : ['',[]],
    card_expiry_date : [null,[]],
    is_active : [true , []],
    patient_name : [null,[Validators.required]],
    patient_id : ['',[]],
    amount: ['',[]],
    balance : [{value : '',disabled : true},[]],    
    paid :['',[]],
    is_paid :[false,[]],
    omni_paid : [false,[]],
    location_id : ['',[]],
    // totalBalance :['',[]] //Self created variable to track remaining balance
    invoice_number : [{value : '',disabled : true},[]],
    created_by : ['',[]]
  });

  getPaymentMethodUtilities(){
    var paramObj = {params : {cache : false}};
    this.paymentMethodArray = [];
    let selfObj = this;
    this.settingService.getPaymentMethodUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
       
        this.paymentMethodArray = Object.assign([],response.data);
        let i=0;
        let hideOptions = ['5','7','8','9'];
        if(!selfObj.parentComponentID && selfObj.payment_type!='patientcopay' && (selfObj.componentName=='charge' || selfObj.componentName == 'eSuperBill')){
          hideOptions = ['3','4','5','7','8','9'];
        }
        while(i<this.paymentMethodArray.length){
          if(hideOptions.findIndex(ele=>ele == this.paymentMethodArray[i]['option_id'])>-1){
            this.paymentMethodArray.splice(i,1);
            i = 0;
          }else{
            i++;
          }
        }
        if(this.popupSettings.payment){
          this.setDefaultPaymentType();
        }
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  setDefaultPaymentType(){
    // From eSuperBill Payment Method is saved as an enum so we need to get it's Id for payment_type_id 
    var method_ = this.popupSettings.payment['method'];
    method_ = method_ == "cheque" ? "Check" : method_;

    if(!this.popupSettings.payment['payment_type_id'] && method_)
    {
      var method = this.paymentMethodArray.find(x=>x.title.replace(' ','_').toLowerCase() == method_.toLowerCase());
      this.popupSettings.payment['payment_type_id'] = method && method.option_id ? method.option_id : '' ;
    }

    if(!this.popupSettings.payment['payment_type_id']){
      this.form.payment_type_id.setValue('1');
      this.selectedPaymentMethod(this.form.payment_type_id.value);

    }else{
      this.form.payment_type_id.setValue(this.popupSettings.payment['payment_type_id']);
      this.selectedPaymentMethod(this.form.payment_type_id.value);

    }
  }
  getCreditCardTypeUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getCreditCardTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.getCreditCardTypeList = response.data;

        // From eSuperBill Card Type is saved as an enum so we need to get it's Id for card_type_id 
        if(this.popupSettings.payment && !this.popupSettings.payment['card_type_id'] && this.popupSettings.payment['card_type'])
        {
          var cardtype = this.getCreditCardTypeList.find(x=>x.title.replace(' ','_').toLowerCase() == this.popupSettings.payment['card_type']);
          this.popupSettings.payment['card_type_id'] = cardtype && cardtype.option_id ? cardtype.option_id : '' ;
        }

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
    this.advancePaymentForm.get('card_type').setValue(cardType && cardType.title ? cardType.title.replace(' ','_'):'' );

  }
  selectedPaymentMethod(event:any){
    this.selectedPayment = event;
    var method = this.paymentMethodArray.find(x=>x.option_id==this.selectedPayment);
    let newMethod : string = method && method.title ? method.title.replace(' ','_'):'';
    this.advancePaymentForm.get('method').setValue(newMethod);

    if(this.popupSettings && this.popupSettings['payment'] && !this.popupSettings['payment']['method']){
      this.popupSettings['payment']['method'] = newMethod.toLowerCase();
    } 

    if(this.selectedPayment == "2"|| this.selectedPayment == "3"){

   
      this.advancePaymentForm.get('check_number').setValidators([Validators.required]);
      this.advancePaymentForm.get('check_number').setErrors({required : true}); 
      this.advancePaymentForm.get('check_number').updateValueAndValidity();

      this.advancePaymentForm.get('check_date').setValidators([Validators.required]);
      this.advancePaymentForm.get('check_date').setErrors({required : true}); 
      this.advancePaymentForm.get('check_date').updateValueAndValidity();
}
    else {  
      this.advancePaymentForm.get('check_number').clearValidators();
      this.advancePaymentForm.get('check_number').updateValueAndValidity();
     
      this.advancePaymentForm.get('check_date').clearValidators();
      this.advancePaymentForm.get('check_date').updateValueAndValidity();
     
    }
    if(this.selectedPayment == "4"){

      this.advancePaymentForm.get('card_expiry_date').setValidators([Validators.required]);
      this.advancePaymentForm.get('card_expiry_date').setErrors({required : true}); 
      this.advancePaymentForm.get('card_expiry_date').updateValueAndValidity();

      this.advancePaymentForm.get('card_number').setValidators([Validators.required]);
      this.advancePaymentForm.get('card_number').setErrors({required : true}); 
      this.advancePaymentForm.get('card_number').updateValueAndValidity();

      this.advancePaymentForm.get('card_type_id').setValidators([Validators.required]);
      this.advancePaymentForm.get('card_type_id').setErrors({required : true}); 
      this.advancePaymentForm.get('card_type_id').updateValueAndValidity();

    }
    else {
      this.advancePaymentForm.get('card_expiry_date').clearValidators();
      this.advancePaymentForm.get('card_expiry_date').updateValueAndValidity();
      
      this.advancePaymentForm.get('card_number').clearValidators();
      this.advancePaymentForm.get('card_number').updateValueAndValidity();
     
     
      this.advancePaymentForm.get('card_type_id').clearValidators();
      this.advancePaymentForm.get('card_type_id').updateValueAndValidity();

    }
    if(this.selectedPayment!='4'){
      this.advancePaymentForm.get('card_number').reset('');
      this.advancePaymentForm.get('card_type_id').reset('');
      this.advancePaymentForm.get('card_type').reset('');
      this.advancePaymentForm.get('card_expiry_date').reset('');
    }
    if(this.selectedPayment!='2' && this.selectedPayment!='3'){
      this.advancePaymentForm.get('check_number').reset('');
      this.advancePaymentForm.get('check_date').reset('');
      this.advancePaymentForm.get('bank').reset('');
    }
  }
  beforeSaveAdvancePayment(obj){
    if(this.paymentComponentType == 'copay') {
      if(obj.amount_paid_debit) {
        obj.amount = obj.amount_paid_debit;
      }
      delete obj.amount_paid_credit;
      delete obj.amount_paid_debit;
      delete obj.location_id;
      // delete obj.is_paid;
      obj['is_paid'] = true;
      obj['paid'] = true;
      if(obj.card_type) {
        obj.card_type = obj.card_type.toLowerCase();
      }
      if(obj.method) {
        obj.method = obj.method.toLowerCase();
      }
      if(this.CopayPaymentData && this.CopayPaymentData.charge_id) {
        obj.charge_id = this.CopayPaymentData.charge_id;
      }
      else {
        obj.charge_id = '';
      }
      if(this.CopayPaymentData && this.CopayPaymentData.appointment_id) {
        obj.appointment_id = this.CopayPaymentData.appointment_id;
      }
      else {
        obj.appointment_id = '';
      }
      if(this.CopayPaymentData && this.CopayPaymentData.copay_type) {
        obj.copay_type = this.CopayPaymentData.copay_type;
      }
      else {
        obj.copay_type = '';
      }
      if(this.CopayPaymentData && this.CopayPaymentData.copay_typetype) {
        obj.type = this.CopayPaymentData.type;
      }
      else {
        obj.type = '';
      }

      if(obj.card_type_id == undefined) {
        obj.card_type_id = null;
      }
        
    }
    if(obj.is_active==true){
      obj.is_active = "true"
    }else if(obj.is_active==false){
      obj.is_active = "false"
    }
  
    if(obj.payment_date){
      obj.payment_date = this.dateParser.format(obj.payment_date);
      obj.payment_date = convertDate(obj.payment_date);
    }else{
      obj.payment_date = "";
    }
    if(obj.card_expiry_date){
      obj.card_expiry_date = this.shareData.convertDate(obj.card_expiry_date,false,'M/Y');
    }else{
      obj.card_expiry_date = "";
    }

    if(obj.check_date){
      obj.check_date = this.dateParser.format(obj.check_date);
      obj.check_date = convertDate(obj.check_date);
    }else{
      obj.check_date = "";
    }
  
    if(obj.patient_id){
     
      obj['pid'] = obj.patient_id;
      }
      else{
      obj['pid'] = '';
      }
      if(this.componentName == 'charge'){
        if(!obj['id']){
          obj['location_id'] = (this.location_id && this.location_id['id'])? this.location_id['id'] : this.location_id;
        }
        
      }
      if(this.componentName == 'eSuperBill')
      {
         if(obj['method']=='Check')
            obj['method'] = 'cheque';
          if(!obj['id']){
            obj['location_id'] = (this.location_id && this.location_id['id'])? this.location_id['id'] : this.location_id;
          }
      }
      if(!obj['location_id']){
        obj['location_id'] = (this.location_id && this.location_id['id'])? this.location_id['id'] : this.location_id;
      }
      if(!obj['id'] && !obj['created_by']){
        obj['created_by'] = localStorage.getItem('user_id');
      }else if(obj['id']){
        obj['updated_by'] = localStorage.getItem('user_id');
      }
  }

  saveAdvancePayment(){
    this.formSubmitted = true;
    if(this.advancePaymentForm.valid || (this.advancePaymentForm.disabled && this.advancePaymentForm.get('omni_paid').value)){
      //Get Raw Value is used to get disable value 
      var advancePaymentObj = Object.assign({},this.advancePaymentForm.getRawValue());
      this.beforeSaveAdvancePayment(advancePaymentObj);
      if(this.popupSettings.type!="charge"){
       
        this.shareData.showHideLoader('show');
        this.savePayment(advancePaymentObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.shareData.showHideLoader('hide');
            this.toasterService.success(response.msg);
            this.shareData.setUpdatedPatientPID(this.form.patient_id.value);
            this.closeAdvancePayment(advancePaymentObj);
          }else{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);

        });
      }else{
        var payObj = advancePaymentObj;
        payObj['popup_type'] = this.popupSettings['popup_type'];
        // if(this.popupSettings['popup_type']=="copay"){
        //   if(payObj.balance==0){
        //     this.form.balance.setValue(true);

        //   }


        // }
        this.closeAdvancePayment(payObj);

      }
    }else{
      console.log('Advance Payment:',this.advancePaymentForm);
    }
    
  }
  getCopayPaymentData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getCopayPaymentById(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.shareData.showHideLoader('hide');
          this.CopayPaymentData = response.data;
          this.mapData(this.CopayPaymentData);
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  getAdvancePaymentData(id){
    var paramObj = {
      params : {
        id : id,
        'use_latest': true
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getAdvancePaymentListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.shareData.showHideLoader('hide');
          var data = response.data[0];
          this.mapData(data);
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  getPatientPaymentData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getPatientPaymentData(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.shareData.showHideLoader('hide');
          var data = response.data[0];
          this.extractPatientPaymentObject(data);
          data.card_expiry_date = this.shareData.convertDate(data.card_expiry_date,false,'Y-M-D');
          this.advancePaymentForm.patchValue(data);
          this.convertToMDYDate(data.payment_date,'payment_date');
          this.convertToMDYDate(data.check_date,'check_date');
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  mapData(data) {
          this.location_id = data['location_id'] ? data['location_id'] : '';
          this.invoice_number = data['invoice_number'] ? data['invoice_number'] : '';
          data['card_type_id'] = data['card_type_id'] == "0"? null : data['card_type_id'];
          data.card_expiry_date = this.shareData.convertDate(data.card_expiry_date,false,'Y-M-D')
          this.advancePaymentForm.patchValue(data);
          if(this.paymentComponentType == 'copay') {
            this.advancePaymentForm.get('amount_paid_debit').setValue(data['amount']);
          }
          this.convertToMDYDate(data.payment_date,'payment_date');
          this.convertToMDYDate(data.check_date,'check_date');
          this.setPatient(data);
          this.selectedPaymentMethod(data.payment_type_id);
          this.patientValueChanges = true;
          let settings = this.shareData.getLocalData(this.advance_listing_storage_key);
          this.componentName = !this.componentName?(settings?settings['componentName']:'') : this.componentName;
          if(this.componentName=='advance-payment' || this.paymentComponentType=='copay'){
            if(data['billing_charge_id'] && data['billing_charge_id']!='0'){
              this.componentName = 'charge';
              this.parentComponentID = data['billing_charge_id'];
            }else if(data['charge_id'] && data['charge_id']!='0'){
              this.componentName = 'eSuperBill';
              this.parentComponentID = data['charge_id'];
            }else if(data['appointment_id'] && data['appointment_id']!='0'){
              this.componentName = 'unchargedAppointment';
              this.appointment_id = data['appointment_id'];
            }else{
              this.parentComponentID = data['id'];
              if(this.paymentComponentType=='copay'){
                this.componentName = 'copay-payment';
              }
            }
          }
          if(this.isCopay){
            if(this.paymentComponentType=='copay'){
              this.payment_type = 'patientcopay';
            }else{
              this.payment_type = 'copay';
            }
          }else if(this.componentName=='advance-payment'){
            this.payment_type = 'patientadvance';
          }else{
            this.payment_type = 'advance';
          }
          if(this.popupSettings && !this.popupSettings.patient){
            this.popupSettings.patient = {};
            this.popupSettings.patient['pid'] = data['pid'];
            this.popupSettings.patient['patient_name'] = data['full_name']?data['full_name']:data['patient_name'];
          }
          if(data && (data['omni_paid'] || (data['children'] && data['children'].length>0) || (data['balance'] < this.advancePaymentForm.get('amount_paid_debit').value))){
            this.advancePaymentForm.disable();
          }
  }
  extractPatientPaymentObject(data) {
    data.bank = data.bank;
    data.card_expiry_date = data.card_expiry_date;
    data.card_number = data.card_number;
    data.card_type_id = data.card_type_id;
    data.check_date = data.check_date;
    data.check_number = data.check_number;
    data.comments = data.comments;
    data.id = data.id;
    data.omni_paid = data.omni_paid;
    data.payment_date = data.payment_date;
    data.payment_type_id = data.payment_type_id;
    this.setPatient(data);
    this.selectedPaymentMethod(data.payment_type_id);
    data.balance = 0;
    data.amount_paid_debit = 0;
    if(data['PatientPaymentsDetail'] && data['PatientPaymentsDetail'].length>0){
      //If there are more entries then we will get the recent 
      //payment entry of payment and check its omni status
      //we will start with 1 index because 0 index will always 
      //be for COPAY ledger.
      let recent_payment_detail_id = data['PatientPaymentsDetail'][0]['id'];
      let recent_payment_detail_id_idx = [];
      recent_payment_detail_id_idx[data['PatientPaymentsDetail'][0]['id']] = 0;
      for(let i=0;i<data['PatientPaymentsDetail'].length;i++){
        if(data['PatientPaymentsDetail'][i]['id']>recent_payment_detail_id){
          recent_payment_detail_id = data['PatientPaymentsDetail'][i]['id'];
          recent_payment_detail_id_idx[recent_payment_detail_id] = i;
        }
      }
      let recentPayDetail = data['PatientPaymentsDetail'][recent_payment_detail_id_idx[recent_payment_detail_id]];
      data.balance = recentPayDetail['balance']?recentPayDetail['balance'] : 0;
      data.amount_paid_debit = recentPayDetail['paid_amount_debit']?recentPayDetail['paid_amount_debit'] : 0;
    }
    
  }
  setPatient(data){
    this.form.patient_id.patchValue(data.pid);
    var name=data.full_name?data.full_name:data.patient_name;
    this.form.patient_name.patchValue(name);
    this.form.patient_name.disable();
  }

  deletePayment(id){
    var paramObj = {params : {id : id}}
    this.shareData.showHideLoader('show');
    this.removePayment(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);

    });
  }
  clearKeywordSearch(){
    this.advancePaymentSearchField="";
  }

/*********************************/
  // Wrapper  Methods
/*********************************/
savePayment(PaymentObj,is_save_and_print=false){

  if(!is_save_and_print){
    if(this.paymentComponentType == 'copay') {
      return this.settingService.saveCopayPayment(PaymentObj);
    }
    else if(this.popupSettings["popup_type"] == "copay" && this.paymentComponentType != 'copay')
    {
      PaymentObj["amount"] = PaymentObj["amount_paid_debit"];
      if(this.componentName == "charge" )
      {
        this.createPaymentObject(PaymentObj);
        return this.settingService.savePatientPayments(PaymentObj);
      }
      else{
          // eSuperbill copay
          return this.settingService.saveCopay(PaymentObj);
      }
      
    }
    else
    {
      return this.settingService.saveAdvancePayment(PaymentObj);
    }
  }
  else{
    if(this.componentName == "charge" && this.isCopay)
    {
      PaymentObj["amount"] = PaymentObj["amount_paid_debit"];
      this.createPaymentObject(PaymentObj);
    }
    var paymentParams={
        control_type: this.componentName == 'eSuperBill' ? 'esuperbill' : this.componentName == 'advance-payment' ? 'demographics' :  this.componentName,
        payment_type: this.isCopay ? 'copay' : 'advance',
        object:PaymentObj
    };
    return this.settingService.saveAndPrintCopayAndAdvance(paymentParams);
  }
  


  
}

createPaymentObject(PaymentObj){

  PaymentObj['billing_charge_id'] = this.parentComponentID;
  PaymentObj['payment_by'] = -1;
  PaymentObj['responsible_party'] = "PA";
  PaymentObj['is_active'] = PaymentObj['is_active'] && PaymentObj['is_active'] == "true" ? true:false;
  
  
  if(PaymentObj['payment_detail'] && PaymentObj['payment_detail'].length>0){
    PaymentObj['payment_detail'][0]['patient_payment_id'] = "";
    PaymentObj['payment_detail'][0]['billing_charge_procedure_id'] = this.popupSettings['first_billing_charge_procedure_id'];
    PaymentObj['payment_detail'][0]['payment_type'] = "copay";
    PaymentObj['payment_detail'][0]['paid_amount_debit'] = PaymentObj["amount_paid_debit"];
    
    delete PaymentObj['payment_detail'][0]['balance'];
  }

  // delete PaymentObj["amount_paid_debit"];
  // delete PaymentObj["amount_paid_credit"];
  // delete PaymentObj["payment_type"];
  // delete PaymentObj["amount"];


}

removePayment(paramObj){

  // if(this.popupSettings["popup_type"] == "copay")
  // {
  //   return this.settingService.removePatientPayment(paramObj);
  // }
  // else
  // {
    return this.settingService.removeAdvancePayment(paramObj);
  // }
}
  /*********************************/
    // Patient Popup Search
  /*********************************/
  updatedPatient = null;
  patientAdded(event){
    this.patientPopupSettings.modal.close('patient_added');
    if(event){
      this.updatedPatient = {id :event.pid , name :event.full_name?event.full_name: event.fname +" "+event.lname};
      if(!this.form.id.value){
        this.setPatientLocation(event);
      }
    }
    
  }
  closeAdvancePayment(obj)
  {
    if(this.view == 'popup')
    {
      this.advancePaymentAdded.emit(obj);
      this.popupSettings.modal.close('patient_added');
    }
    else
    {
      this.listSettingFlag = true;
      var data = this.shareData.getLocalData(this.advance_listing_storage_key);
      let listSetting = data?data : {};
      listSetting['id'] = this.advancePaymentID
      this.shareData.setLocalData(this.advance_listing_storage_key,listSetting);
      if(this.paymentComponentType == 'copay') {
        this.router.navigate(['batch/copay-payments']);
      }
      else {
        let paymentRoute = this.current_practice_id=='165'?'patient-payments':'advance-payments';
        this.router.navigate([`batch/${paymentRoute}`]);
      }
      
    }
    
  }

  openPatientPopup(popupRef){
    this.patientPopupSettings = Object.assign({},this.popupSettings);
    this.patientPopupSettings.patient = this.advancePaymentForm.get('patient_id').value;
    this.patientPopupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.patientPopupSettings.modal.result.then(popupRes=>{
      console.log(popupRes);
    });
  }
  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  convertToMDYDate(date,param){
    // payment_date
    if(typeof this.form[param].value=="string"){
      this.form[param].patchValue(this.dateParser.parse(date));
    }
    // this.form.check_date.patchValue(this.dateParser.parse(data.check_date));
    // this.form.card_expiry_date.patchValue(this.dateParser.parse(data.card_expiry_date));

  }
  onlinePaidPaymentObject(evt){
    var advancePaymentObj = Object.assign({},evt);
    advancePaymentObj['is_active'] = advancePaymentObj['is_active']?"true" : "false";
    advancePaymentObj['pid'] = advancePaymentObj['patient_id']?advancePaymentObj['patient_id'] : "";
    if(this.componentName == 'eSuperBill'){
         if(advancePaymentObj['method']=='Check')
            advancePaymentObj['method'] = 'cheque';
    }else if(this.componentName == 'charge' && this.popupSettings['popup_type']=='copay'){
      if(
        advancePaymentObj && 
        advancePaymentObj['PatientPaymentsDetail'] && 
        advancePaymentObj['PatientPaymentsDetail'].length>0 &&
        advancePaymentObj['PatientPaymentsDetail'][0]['omni_paid'] 
        ){
          advancePaymentObj['omni_paid'] = advancePaymentObj['PatientPaymentsDetail'][0]['omni_paid'];
      }
      if(this.advancePaymentForm.controls['payment_detail']){
        this.advancePaymentForm.controls['payment_detail'].patchValue(advancePaymentObj['PatientPaymentsDetail']);
      }

    }
    console.log('Online Paid Payment Object:',advancePaymentObj);
    this.advancePaymentForm.patchValue(advancePaymentObj)
    
    this.advancePaymentForm.disable();
    advancePaymentObj['popup_type'] = this.popupSettings['popup_type'];
    this.closeAdvancePayment(advancePaymentObj);
  }
  createCopayFieldsForOnlinePaymentInBillingCharge(){
    let obj = { allowed: null,balance: "0.00",billing_charge_procedure_id: "",co_insurance: null,comments: "",
      copay: null,deductables: null,group_code: "",id: "",is_active: true,is_deleted: false,is_denied: false,ledger_account_id: "",
      ledger_account_name: "Copay",next_responsibility_id: "0",next_responsible_party: "",omni_paid: false,other_pr_amount: null,other_transfers: null,
      other_wo_amount: null,paid_amount_credit: null,paid_amount_debit: "",parent_id: "",patient_advance_payment_id: "",patient_balance: null,
      patient_payment_id: "",plan_balance: null,reason_code: "",remaining_balance: null,remit_code_id: "",transfer_amount: null
    }
    let controlsArr : Array<any> = [this.fb.group(obj)];
    this.advancePaymentForm.addControl('payment_detail',this.fb.array(controlsArr));
  }
  selectedPatient(evt){
    console.log('Selected Patient:',evt);
    if(evt && evt['pid']){
      this.popupSettings.patient = {};
      this.popupSettings.patient['pid'] = evt['pid'];
      this.popupSettings.patient['name'] = evt['name'];
      this.setPatientLocation(evt);
    }else{
      this.popupSettings.patient = {};
      //On Patient level copay/advance patient's location_id will be used CC-31738
      if(this.payment_type == 'patientadvance' || this.payment_type == 'patientcopay'){
        this.location_id = '';
      }
    }
    
  }

  saveAndPrint(){
    this.formSubmitted = true;
    if(this.advancePaymentForm.valid){
      var advancePaymentObj = Object.assign({},this.advancePaymentForm.getRawValue());
      this.beforeSaveAdvancePayment(advancePaymentObj);
      advancePaymentObj['paid']="1";
      
      if(this.componentName=="eSuperBill" && !advancePaymentObj['charge_id'])
          advancePaymentObj['charge_id'] = this.parentComponentID;
      if(this.componentName=="charge" && !advancePaymentObj['billing_charge_id'])
          advancePaymentObj['billing_charge_id'] = this.parentComponentID;

      this.shareData.showHideLoader('show');
        this.savePayment(advancePaymentObj,true).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toasterService.success(response.msg);
            this.shareData.setUpdatedPatientPID(this.form.patient_id.value);
            var response_object:any;
            if(this.isCopay){
              response_object = response.data.CopayPayment;
            }
            else{
              response_object = response.data.AdvancePayment.patient_advance_payments;
            }
            if(response_object.length>0)
               response_object= response_object[0];

            if(response.data.Invoice){
                this.invoiceHash = response.data.Invoice.invoice_hash;
            }


            if(!response_object['amount']){
              response_object['amount'] = advancePaymentObj['amount'] ? advancePaymentObj['amount'] : advancePaymentObj['amount_paid_debit'];
            }
            if(!response_object['amount_paid_debit']){
              response_object['amount_paid_debit'] = advancePaymentObj['amount_paid_debit'] ? advancePaymentObj['amount_paid_debit'] : advancePaymentObj['amount'];
            }
            if(!response_object['balance']){
              response_object['balance'] = advancePaymentObj['amount_paid_debit'] ? advancePaymentObj['amount_paid_debit'] : advancePaymentObj['amount'];
            }

            response_object['popup_type'] = this.popupSettings['popup_type'];;

            // advancePaymentObj['popup_type'] = this.popupSettings['popup_type'];;
            // advancePaymentObj['balance'] = response_object['balance'] ? response_object['balance'] : this.form.amount_paid_debit.value;

            if(!this.form.id.value)
            {
              this.form.id.setValue(response_object['id']);
              var $this = this;
              setTimeout(() => {
                  $this.copay_advance_invoice_popup.openPaymentInvoicePopup($this.invoiceHash);
                  $this.closeAdvancePayment(response_object);
                }, 200);
            }
            else{
              this.copay_advance_invoice_popup.openPaymentInvoicePopup(this.invoiceHash);
              this.closeAdvancePayment(response_object);
            }

            



            // advancePaymentObj['popup_type'] = this.popupSettings['popup_type'];
            // advancePaymentObj['balance'] = this.form.amount_paid_debit.value;

            // if(!this.form.id.value)
            // {
            //   if(response.data['PatientAdvancePayment'])
            //       this.form.id.setValue(response.data['PatientAdvancePayment'].id);
            //   else
            //       this.form.id.setValue(response.data.id?response.data.id : response.data);

            //   advancePaymentObj['id'] = this.form.id.value;

            //   setTimeout(() => {
            //     this.copay_advance_invoice_popup.openPaymentInvoicePopup();
            //     this.closeAdvancePayment(advancePaymentObj);
            //   }, 200);
            // }
            // else{
            //   this.copay_advance_invoice_popup.openPaymentInvoicePopup();
            //   this.closeAdvancePayment(advancePaymentObj);
            // }
            
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.toasterService.error(err.message);
        });
    }
    else{
      console.log('Advance Payment:',this.advancePaymentForm);
    }
    

  }
  checkExpiryDateValidation(){
    let expiry_date = this.advancePaymentForm.get('card_expiry_date').value;
    let current_year = new Date().getFullYear();
    if(expiry_date){
      let expiry_date_arr = expiry_date.split('/');
      if(expiry_date_arr.length == 2){
        if(expiry_date_arr[0] <= 0 || expiry_date_arr[0] > 12){
         this.advancePaymentForm.get('card_expiry_date').setValue('');
        }else if(expiry_date_arr[1] < current_year){
         this.advancePaymentForm.get('card_expiry_date').setValue('');
        } 
      }else{
       this.advancePaymentForm.get('card_expiry_date').setValue('');
      }
    }
  }
  setPatientLocation(patientData){
    //On Patient level copay/advance patient's location_id will be used CC-31738
    if(this.payment_type == 'patientadvance' || this.payment_type == 'patientcopay'){
      Object.keys(patientData).forEach((key,val) =>{
        if(key == 'default_location'){
          this.location_id = patientData['default_location'];
        }else if(key == 'patient_location_id'){
          this.location_id = patientData['patient_location_id'];
        }
      });
      if(!this.form.id.value && ((environment.name == 'qa' && this.current_practice_id == '108') || (environment.name == 'production' && (this.current_practice_id == '165' || this.current_practice_id == '387')))){
        this.location_id = '';
      }
    }
  }
  locationList = [];
  getLocationUtility() {
    var paramObj = {
      params: {
        response: 'list',
        cache : true
      }
    }
    this.locationList = [];
    this.commonService.getLocationListing(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.locationList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

}
