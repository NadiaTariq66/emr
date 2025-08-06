import { Component, OnInit, Input, Output, EventEmitter, OnDestroy, ViewChild, TemplateRef, OnChanges } from '@angular/core';
import { Validators, FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { ShareDataService, PatientService, SettingService } from 'src/app/shared/services';
import { NgbModal, NgbDateParserFormatter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { NoWhitespaceValidator } from '../../../validators';
import { ToastrService } from 'ngx-toastr';
import { OnlinePaymentService } from '../../online-pay.service';
import { interval, Subscription } from 'rxjs';
import { convertDate } from 'src/app/shared/common/common-lib';
import { ActivatedRoute } from '@angular/router';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { Practice } from 'src/app/shared/models/Practice';

@Component({
  selector: 'app-online-payment-popup',
  templateUrl: './online-payment-popup.component.html',
  styleUrls: ['./online-payment-popup.component.css']
})
export class OnlinePaymentPopupComponent implements OnInit,OnDestroy,OnChanges {
  popupSettings:any = {
    view:'popup'
  }
  providerSubscription;
  modeParamSubscription;
  @ViewChild('onlinePaymentFormPopup') onlinePaymentFormPopup;
  @ViewChild('alertPopup') alertPopup;
  ProviderTypeList=[{
    title:'Individual',
    value:'individual',
    id:1
  },{
    title:'Group',
    value:'group',
    id:0
  }]
  selectedTerminalRegister = "";
  isDentalEnabled = false;
  constructor(
    private shareData : ShareDataService,
    private fb : FormBuilder,
    private modalService : NgbModal,
    private toaster : ToastrService,
    private onlinePaymentService : OnlinePaymentService,
    private dateParser : NgbDateParserFormatter,
    private patientService : PatientService,
    private settingService : SettingService,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    this.current_practice_id = this.current_practice_id?this.current_practice_id : '0'; 
    this.current_user_id = localStorage.getItem('user_id');
    if(!this.current_user_id){
      let qrCodeUserID = localStorage.getItem('qr_code_user_id');
      if(qrCodeUserID){
        this.current_user_id = qrCodeUserID;
      }
    }
    this.location_id = this.location_id?(this.location_id['id']?this.location_id['id'] : this.location_id) : '0';
    this.initial();
    this.subscribeCurrentPractice();
  }
  ngOnChanges(changes){
    if(changes && changes['location_id'] && changes['location_id']['currentValue']){
      this.location_id = changes['location_id']['currentValue'];
      this.getPaymentGatewayConfiguration();
    }
  }
  initial(){

    if(this.isPaymentFromPublicURL || this.isPatientPaymentFromPublicUrl){
      this.openPaymentPopup(this.onlinePaymentFormPopup);
    }
    else{
      this.getPaymentGatewayConfiguration();
    }

    if(this.parentComponentName == 'providerpayments') {
      this.form.amount.enable();
      this.fattJsForm.get('firstname').clearValidators();
      this.fattJsForm.get('lastname').clearValidators();
      this.addProviderPaymentSpecificFields();
      this.detectProviderChanges();
    }
  }

  addProviderPaymentSpecificFields(){
    
    let fields = [
      {name:'provider_id',validators:[]},
      {name:'provider_name',validators:[Validators.required]},
      {name:'plan_name',validators:[Validators.required]},
      {name:'payment_date',validators:[Validators.required]},
      {name:'is_provider_individual',validators:[Validators.required],value:1},
      {name:'plan_id',validators:[]}
    ];
    fields.forEach(element=>{
      this.fattJsForm.addControl(element.name,new FormControl(element.value?element.value:'',element.validators));
    });
    
  }
  getToday(){
    return this.shareData.getToday();
  }
  ngOnDestroy(){
    if(this.providerSubscription){
      this.providerSubscription.unsubscribe();
    }
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    if(this.currentPracticeSubscription){
      this.currentPracticeSubscription.unsubscribe();
    }
  }
  @ViewChild('paymentInvoicePopup') paymentInvoicePopup : TemplateRef<any>;

  @Input('view') view = '';
  @Input('class') class = '';
  @Input('paymentMethod') paymentMethod : string = '4'; //Default Payment Method will be Card with option_id = 4
  @Input('bankName') bankName : string = '';
  @Input('cardNumber') cardNumber : string = '';
  @Input('card_expiry_date') card_expiry_date;
  @Input('amount') amount = 0;
  @Input('maxAmountToPay') maxAmountToPay = 0;
  @Input('pid') pid : string = '';
  @Input('location_id') location_id : string = '';
  @Input('parentComponentID') parentComponentID : string = ''; // billing_charge_id/eSuperbillID/appointment_id
  @Input('parentComponentName') parentComponentName : string = ''; // charge/eSuperBill
  @Input('payment_type') payment_type : string = ''; // copay/advance/patientpay
  @Input('current_patient') current_patient = {};
  @Input('advance_payment_obj') advance_payment_obj:any = {} ;
  @Input('responsibleParty') responsibleParty : string = ''; 
  @Input('appointment_id') appointment_id : string = ''; 
  @Input('payment_module_type') payment_module_type = 'onlinepayment';
  @Input('isPaymentFromPublicURL') isPaymentFromPublicURL : boolean = false; 
  @Input('patient_statement_id') patient_statement_id : string = '';
  @Input('is_already_paid') is_already_paid : boolean = false;
  @Input('states') states : any = [];
  @Input('paymentGatewayConfigurations') paymentGatewayConfigurations : any = null;
  @Input('isPatientPaymentFromPublicUrl') isPatientPaymentFromPublicUrl = false;

  @Output('paymentStatusEvt') paymentStatusEvt = new EventEmitter();
  @Output('onlinePaidPaymentObject') onlinePaidPaymentObject = new EventEmitter();
  @Output('popupClosed') popupClosed = new EventEmitter();
  /***********************************************
          Online Payment Integration  
   **********************************************/
  FattJs = null;
  alphaNumericPatterns = alphaNumericSpaceMask();
  formSubmitted : boolean = false;
  current_practice_id : string = ''; 
  current_user_id : string = '';
  invoiceURL = '';
  paymentPopupRef;
  credit_card_vilidity : {
    cardType: null
    validCvv: false
    validNumber: false,
    card_type_id : ''
  }
  fattJsForm = this.fb.group({
    firstname : ['',[Validators.required,NoWhitespaceValidator(),Validators.maxLength(50)]],
    lastname : ['',[Validators.required,NoWhitespaceValidator(),Validators.maxLength(50)]],
    email : ['',[Validators.email]],
    phone : ['',[Validators.required]],
    address_1 : ['',[Validators.required,NoWhitespaceValidator(),Validators.maxLength(255)]],
    address_2 : ['',[Validators.maxLength(255)]],
    city : ['', [Validators.required,NoWhitespaceValidator()]],
    state  : [null, [Validators.required,,NoWhitespaceValidator()]],
    zip  : ['',{
      validators: Validators.required,
      updateOn: 'blur'
    }],
    // card_number : ['',[]],
    expiry_date : ['',[]],
    bank_name : ['',[]],
    routing_number : ['',[]],
    account_number : ['',[]],
    payment_method : ['4',[]],
    account_type :['checking',[]],
    bank_holder_type :['personal',[]],
    amount : [{value:'',disabled:true},[]],
  });
  get form(){
    return this.fattJsForm.controls;
  }
  swipeCardState = 'initiate';
    initFatJS(){
      const FattJs = window['FattJs'];
      if(FattJs){
        // tell fattJs to load in the card fields "Doctome-Inc-0861b5c29b3d"
        const fattJs = new FattJs(this.paymentGatewayConfigurations['omni_web_token'], {
          number: {
            id: 'fattjs-number',
            placeholder: 'xxxx xxxx xxxx xxxx',
            style: 'width: 96%; border-radius: 3px; border: 1px solid #ccc; padding: .5em .5em; font-size: 91%;',
          },
          cvv: {
            id: 'fattjs-cvv',
            placeholder: 'xxx',
            style: 'width: 93%; height:34px; border-radius: 3px; border: 1px solid #ccc; padding-left: 11px; font-size: 91%;'
          }
        });
        this.loadCardForm();
        fattJs.on('card_form_complete', (message) => {
          // activate pay button
          console.log("card_form_complete", message);
          this.credit_card_vilidity = message;
          if(message && message['cardType']){
            let selectedCard = this.creditCardTypeList.find(function(card){
              return card.title.toLowerCase() == message['cardType'];
            });
            if(selectedCard){
              this.credit_card_vilidity.card_type_id = selectedCard['option_id'];
              this.credit_card_vilidity.cardType = selectedCard['title']; 
            }
          }
        });
        fattJs.on("card_form_incomplete", message => {
          // deactivate pay button
          console.log("card_form_incomplete", message);
          this.credit_card_vilidity = message;
        });
        this.FattJs = fattJs;

      }else{
        this.toaster.error('Unable to load FattJS.');
      }
    
    }
    loadCardForm(){
      var time = this.isPaymentFromPublicURL? 2000 : 1000;
      this.shareData.showHideLoader('show');
      setTimeout(() => {
        this.shareData.showHideLoader('hide');
        this.FattJs.showCardForm().then(handler => {
          // console.log("form loaded!!!:",handler);
          // handler.setTestPan(this.cardNumber);
        }).catch(err => {
          console.log('error init form ' + err);
        });
      }, time);
      
    }
    terminalRegisterList = [];
    openPaymentPopup(popupRef){
      if(!this.isPatientPaymentFromPublicUrl){
        console.log('current advance payment for online payment is:',this.advance_payment_obj);
        this.selectedTerminalRegister = "";
        this.terminalRegisterList = [];
        if(this.paymentGatewayConfigurations){
          if(this.payment_module_type == 'onlinepayment' && !this.paymentGatewayConfigurations['omni_web_token']){
            this.toaster.error('Online payments are not configured for your practice. Please contact ethizo support to enable this feature.');
            return;
          }else if(this.payment_module_type == 'swipecardpayment'){
            if(this.paymentGatewayConfigurations['terminal_registry_info'] && this.paymentGatewayConfigurations['terminal_registry_info'].length>0){
              for(let i=0;i<this.paymentGatewayConfigurations['terminal_registry_info'].length;i++){
                if(this.paymentGatewayConfigurations['terminal_registry_info'][i]['is_default']){
                  this.selectedTerminalRegister = this.paymentGatewayConfigurations['terminal_registry_info'][i]['register'];
                  this.terminalRegisterList = this.paymentGatewayConfigurations['terminal_registry_info'];
                  break;
                }
              }   
              if(!this.selectedTerminalRegister){
                this.toaster.error('Swipe card payments are not configured for your practice. Please contact ethizo support to enable this feature.');
                return;
              } 
            }else{
              this.toaster.error('Swipe card payments are not configured for your practice. Please contact ethizo support to enable this feature.');
              return;
            }
          }
        }else{
          this.toaster.error((this.payment_module_type == 'onlinepayment'?'Online payments' : 'Swipe card payments') +  ' are not configured for your practice. Please contact ethizo support to enable this feature.');
          return;
        }
        if(!this.amount || this.amount<=0){
          this.toaster.error('Please enter some amount first to continue online payment.');
        }else if(this.parentComponentName != 'providerpayments' && this.advance_payment_obj && parseFloat(this.advance_payment_obj['amount_paid_debit'])>parseFloat(this.advance_payment_obj['amount'])){
          let errMsg = 'Paid Amount should be less than or equals to ' + this.payment_type + ' charge amount.';
          this.toaster.error(errMsg);
        }else{
          this.formSubmitted = false;
          this.getCreditCardTypeUtilities();
          this.resetPaymentForm();
          if(this.parentComponentName != 'providerpayments') {
            this.getPatientData();
          }
          if(this.payment_module_type == 'onlinepayment'){
            this.paymentPopupRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
            this.initFatJS();
          }else if(this.payment_module_type == 'swipecardpayment'){
            this.swipeCardState = 'initiate';
            this.paymentPopupRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,keyboard : false});
          }
        }
        this.isOnlinePaymentInProcess = false;
        if(this.isPaymentFromPublicURL && this.is_already_paid){
            this.openConfirmationAlert();
        }
      }else{
        this.formSubmitted = false;
        this.pFormSubmitted = false;
        this.getCreditCardTypeUtilities();
        // this.getSexUtility()
        this.resetPaymentForm();
        setTimeout(() => {
          this.form.amount.enable();
          this.fattJsForm.get('amount').setValidators([Validators.required,NoWhitespaceValidator(),Validators.min(0.01)]);
          this.paymentPopupRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
        }, 2000);
      }
    }
    changePaymentMethod(evt){
      console.log(evt.target.value);
      if(evt && evt.target.value){
        this.fattJsForm.get('payment_method').setValue(evt.target.value);
        if(evt.target.value=='4'){
          this.loadCardForm();
        }
      }else{
        this.fattJsForm.get('payment_method').setValue('4');
      }
      this.creditCardAndBankValidation();
    }
    resetPaymentForm(){
      this.fattJsForm.reset();
      console.log('Card Expiry:',this.card_expiry_date);
      if(this.card_expiry_date){
        if(this.current_practice_id == '204' || this.current_practice_id == '102' || this.current_practice_id == '449'){
          let expiry_date_arr = this.card_expiry_date.split('/');
          let exp_date = expiry_date_arr[0] + '/' + expiry_date_arr[1].charAt('2') + expiry_date_arr[1].charAt('3'); 
          this.fattJsForm.get('expiry_date').setValue(exp_date);
        }else{
          this.fattJsForm.get('expiry_date').setValue(this.card_expiry_date);
        }
      }
      this.fattJsForm.get('payment_method').setValue(this.paymentMethod);
      this.fattJsForm.get('bank_name').setValue(this.bankName);
      this.fattJsForm.get('address_2').setValue('');
      this.fattJsForm.get('account_type').setValue('checking');
      this.fattJsForm.get('bank_holder_type').setValue('personal');
      this.fattJsForm.get('amount').setValue(this.amount);
      
      
      if(this.parentComponentName != 'providerpayments') {
        this.fattJsForm.get('amount').setValidators([Validators.required,NoWhitespaceValidator(),Validators.max(this.maxAmountToPay)]);
      }
      else {
        this.fattJsForm.get('amount').setValidators([Validators.required,NoWhitespaceValidator(),Validators.min(1)]);
        this.fattJsForm.get('payment_date').setValue(this.getToday());
        this.fattJsForm.get('is_provider_individual').setValue(1);
        this.fattJsForm.get('plan_name').setValue('');
      }
      this.fattJsForm.get('amount').updateValueAndValidity();

      this.creditCardAndBankValidation();

    }
    creditCardAndBankValidation(){
      if(this.fattJsForm.get('payment_method').value=='4'){
        //Credit Card Validation
        // this.fattJsForm.get('card_number').setValidators([Validators.required]);
        // this.fattJsForm.get('card_number').setErrors({required:true});
        if(this.payment_module_type != 'swipecardpayment'){
          this.fattJsForm.get('expiry_date').setValidators([Validators.required]);
          this.fattJsForm.get('expiry_date').setErrors({required:true});
        }
        this.fattJsForm.get('bank_name').clearValidators();
        this.fattJsForm.get('routing_number').clearValidators();
        this.fattJsForm.get('account_number').clearValidators();
      }else if(this.fattJsForm.get('payment_method').value=='3'){
        //Bank Validation
        this.fattJsForm.get('bank_name').setValidators([Validators.required]);
        this.fattJsForm.get('bank_name').setErrors({required:true});
        this.fattJsForm.get('routing_number').setValidators([Validators.required]);
        this.fattJsForm.get('routing_number').setErrors({required:true});
        this.fattJsForm.get('account_number').setValidators([Validators.required]);
        this.fattJsForm.get('account_number').setErrors({required:true});

        // this.fattJsForm.get('card_number').clearValidators();
        this.fattJsForm.get('expiry_date').clearValidators();
      }
      // this.fattJsForm.get('card_number').updateValueAndValidity()
      this.fattJsForm.get('expiry_date').updateValueAndValidity()
      this.fattJsForm.get('bank_name').updateValueAndValidity()
      this.fattJsForm.get('routing_number').updateValueAndValidity()
      this.fattJsForm.get('account_number').updateValueAndValidity()
    }
    checkExpiryDateValidation(){
      let expiry_date = this.fattJsForm.get('expiry_date').value;
      let current_year = new Date().getFullYear();
      if(expiry_date){
        let expiry_date_arr = expiry_date.split('/');
        if(expiry_date_arr.length == 2){
          if((this.current_practice_id == '204' || this.current_practice_id == '102' || this.current_practice_id == '449') && expiry_date_arr[1]){
            expiry_date_arr[1]  = '20' + expiry_date_arr[1]; // For Summit year is 2 digits
          }
          if(expiry_date_arr[0] <= 0 || expiry_date_arr[0] > 12){
            this.fattJsForm.get('expiry_date').setValue('');
          }else if(expiry_date_arr[1] < current_year){
            this.fattJsForm.get('expiry_date').setValue('');
          } 
        }else{
          this.fattJsForm.get('expiry_date').setValue('');
        }
      }
    }
    getPatientData(){

      if(this.isPaymentFromPublicURL)
      {
        this.fillPatientInfo(this.current_patient);
      }
      else{
        this.shareData.showHideLoader('show');
        let paramObj = {params:{pid:this.pid}};
        this.patientService.getDemographicsData(paramObj).subscribe(res=>{
          let response = res['response'];
          if(response.code==0){
            if(response.data && response.data['demographics'] && response.data['demographics']['patient']){
              let patientObj = response.data['demographics']['patient'];
              this.fillPatientInfo(patientObj);
            } 
          }else if(response.code==-1){
            this.toaster.error(response['msg']);
          }
          this.shareData.showHideLoader('hide');
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toaster.error(err['message']);
        });
      }
    }

    fillPatientInfo(patientObj){
      
      let patient_data = {
        firstname :  patientObj['fname'],
        lastname :  patientObj['lname'],
        email :  patientObj['email'],
        phone : patientObj['phone_cell']?patientObj['phone_cell'] : (patientObj['phone_home']?patientObj['phone_home']:(patientObj['phone_biz']?patientObj['phone_biz']:'')),
        address_1 : patientObj['street'],
        address_2 : patientObj['street2'],
        city: patientObj['city'],
        state: patientObj['state'],
        zip: patientObj['postal_code']
      }
      this.fattJsForm.patchValue(patient_data);
    }

    isOnlinePaymentInProcess : boolean = false;
    pay(){
      this.formSubmitted = true;
      if(this.payment_module_type == 'swipecardpayment' && !this.selectedTerminalRegister){
        this.toaster.error('TPN is required.');
        return;
      }

      if(this.parentComponentName == 'providerpayments') {
        this.advance_payment_obj = this.fattJsForm.getRawValue();
      }
      let payment_method = this.form.payment_method.value;
      let extraDetails = {};
      if(payment_method=='3'){
        if(this.fattJsForm.valid){
          extraDetails = {
            person_name: this.fattJsForm.get('firstname').value + ' ' + this.fattJsForm.get('lastname').value,
            method: "bank",
            bank_type: this.form.account_type.value ,
            bank_name: this.form.bank_name.value,
            bank_account: this.form.account_number.value,
            bank_routing: this.form.routing_number.value,
            bank_holder_type: this.form.bank_holder_type.value,
          };
          // Hard coded for a specfic scenario ie if in Advance Payment popup we select bank 
          // But in Online popup we select credit card then payment type also needs to be updated  
          // before online pay
          this.advance_payment_obj['payment_type_id'] = '3' 
          this.advance_payment_obj['method'] = 'ach';
          this.advance_payment_obj['bank'] = extraDetails['bank_name'];
          
        }else{
          console.log('FattJS Form:',this.fattJsForm);
          return;
        }
      }else if(payment_method=='4'){
        if(this.payment_module_type == 'onlinepayment'){
          if(this.fattJsForm.valid && this.credit_card_vilidity.validNumber && this.credit_card_vilidity.validCvv){
          
            let expiry_date =  this.fattJsForm.get('expiry_date').value;
            let expiry_date_arr = expiry_date.split('/');
            if(this.current_practice_id == '204' || this.current_practice_id == '102' || this.current_practice_id == '449'){
              expiry_date_arr[1] = '20' + expiry_date_arr[1]; 
            }
            this.advance_payment_obj['card_expiry_date'] = {year:expiry_date_arr[1],month:expiry_date_arr[0],day:1};
            
            //Hard coded for a specfic scenario ie if in Advance Payment popup we select bank 
            // But in Online popup we select credit card then payment type also needs to be updated  
            // before online pay
            this.advance_payment_obj['payment_type_id'] = '4' 
            this.advance_payment_obj['method'] = 'credit_card';
  
            extraDetails = {
              month: expiry_date_arr[0],
              year: expiry_date_arr[1],
              url: "https://omni.fattmerchant.com/#/bill/",
              method: 'card',
            };
            if(this.credit_card_vilidity.card_type_id){
              this.advance_payment_obj['card_type'] = this.credit_card_vilidity.cardType;
              this.advance_payment_obj['card_type_id'] = this.credit_card_vilidity.card_type_id;
            }
          }else{
            return;
          }
        }
        
      }else{
        console.log('Invalid Payment Method Type');
        return;
      }
      
      if(this.parentComponentName == 'providerpayments') {
        this.advance_payment_obj['is_active'] = true;
        this.advance_payment_obj['amount_paid_debit'] = this.fattJsForm.get('amount').value;
        let providerObj = this.fattJsForm.get('provider_name').value;
        extraDetails['provider_name'] = this.fattJsForm.get('provider_name').value ? 
                                        this.fattJsForm.get('provider_name').value.User ? this.fattJsForm.get('provider_name').value.User.name :
                                        this.fattJsForm.get('provider_name').value.name ? this.fattJsForm.get('provider_name').value.name : '' : '';

        extraDetails['plan_name']  = this.fattJsForm.get('plan_name').value;
        extraDetails['plan_id']  = this.fattJsForm.get('plan_id').value;
        
        if(typeof(this.advance_payment_obj.plan_name) == "object"){
          extraDetails['plan_name'] =  this.advance_payment_obj.plan_name.name;
          this.advance_payment_obj.plan_name = this.advance_payment_obj.plan_name.name;
        }
        extraDetails['firstname'] = extraDetails['plan_name'];
        extraDetails['lastname']  = "INS";
        
        if(payment_method=='3') {
          extraDetails['person_name'] = extraDetails['firstname'] + ' ' + extraDetails['lastname'];
          this.advance_payment_obj['expiry_date'] = this.advance_payment_obj['expiry_date'] ? this.advance_payment_obj['expiry_date'] : '';
        }
      }else {
        extraDetails['firstname'] = this.fattJsForm.get('firstname').value;
        extraDetails['lastname']  = this.fattJsForm.get('lastname').value;
      }
      extraDetails['email'] = this.form.email.value?this.form.email.value : '';
      extraDetails['phone'] = this.fattJsForm.get('phone').value;
      extraDetails['address_1'] = this.fattJsForm.get('address_1').value;
      extraDetails['address_2'] = this.fattJsForm.get('address_2').value;
      extraDetails['address_city'] = this.fattJsForm.get('city').value;
      extraDetails['address_state'] = this.fattJsForm.get('state').value;
      extraDetails['address_zip'] = this.fattJsForm.get('zip').value;
      extraDetails['address_country'] = 'USA';
      extraDetails['validate'] = false;
      extraDetails['total'] = this.form.amount.value;
      this.advance_payment_obj['paid'] = !this.advance_payment_obj['paid']? false :  this.advance_payment_obj['paid'];
      if(this.parentComponentName != 'providerpayments') {
        this.advance_payment_obj['pid'] = this.advance_payment_obj['patient_id']?this.advance_payment_obj['patient_id'] : this.pid;
      }
      if(this.advance_payment_obj['payment_date']){
         this.advance_payment_obj['payment_date'] = this.dateParser.format( this.advance_payment_obj['payment_date']);
         this.advance_payment_obj['payment_date'] = convertDate( this.advance_payment_obj['payment_date']);
      }else{
         let payDate : NgbDateStruct = {year:new Date().getFullYear(),month:new Date().getMonth()+1,day:new Date().getDate()};
         this.advance_payment_obj['payment_date'] = this.dateParser.format(payDate);
         this.advance_payment_obj['payment_date'] = convertDate( this.advance_payment_obj['payment_date']);
      }
      if(this.advance_payment_obj['card_expiry_date']){
         this.advance_payment_obj['card_expiry_date'] = this.dateParser.format( this.advance_payment_obj['card_expiry_date']);
         this.advance_payment_obj['card_expiry_date'] = convertDate( this.advance_payment_obj['card_expiry_date']);
      }else{
         this.advance_payment_obj['card_expiry_date'] = "";
      }
  
      if( this.advance_payment_obj['check_date']){
         this.advance_payment_obj['check_date'] = this.dateParser.format( this.advance_payment_obj['check_date']);
         this.advance_payment_obj['check_date'] = convertDate( this.advance_payment_obj['check_date']);
      }else{
         this.advance_payment_obj['check_date'] = "";
      }
      if(this.parentComponentName == 'eSuperBill' || this.parentComponentName == 'copay-payment' || this.appointment_id){
        this.advance_payment_obj['amount'] =  this.advance_payment_obj['amount_paid_debit'];
      }
      this.advance_payment_obj['location_id'] = this.location_id;
      if(this.isPatientPaymentFromPublicUrl){
        this.amount = this.form.amount.value;
        this.advance_payment_obj['charge'] = {charge_id:'',location_id:this.location_id};
        this.advance_payment_obj['amount'] = this.form.amount.value;
        this.advance_payment_obj['amount_paid_debit'] = this.form.amount.value;
        this.advance_payment_obj['amount_paid_credit'] = 0;
        this.advance_payment_obj['is_active'] = true;
        this.advance_payment_obj['is_paid'] = false;
        this.advance_payment_obj['omni_paid'] = false;
      }
      extraDetails['meta'] = {
        reference: 'invoice-reference-num',// optional - will show up in emailed receipts
        practice_id: this.current_practice_id, // optional - we don't care
        location_id: this.location_id, // optional - we don't care
        ethizo_user_id: this.current_user_id, // ethizo user id
        payment_type: this.payment_type,
        transaction_type: "charge", // charge/ refund / void
        subtotal: this.form.amount.value, // optional - will show up in emailed receipts,
        is_ipms : true
      }
      if(this.isPatientPaymentFromPublicUrl){
        extraDetails['meta']['is_external_payment'] = true;
      }else{
        extraDetails['meta']['is_external_payment'] = false;
      }
      if(this.parentComponentName == 'providerpayments') {
        extraDetails['meta']['provider_id'] = this.advance_payment_obj['provider_id'];
        extraDetails['meta']['is_provider_individual'] = this.advance_payment_obj['is_provider_individual'];
      }
      else {
        extraDetails['meta']['pid'] = this.pid;
      }

      //This case is for create charge from uncharged appointments
      if(this.appointment_id){
        extraDetails['meta']['appointment_id'] = this.appointment_id;
        this.advance_payment_obj['appointment_id'] = this.appointment_id;
      }else if(this.parentComponentName=='eSuperBill'){
        extraDetails['meta']['charge_id'] = this.parentComponentID;
        extraDetails['meta']['charge'] = {};
        extraDetails['meta']['charge']['charge_id'] = this.parentComponentID;
        extraDetails['meta']['charge']['location_id'] = this.location_id;
      }else if(this.parentComponentName=='charge'){
        this.advance_payment_obj['billing_charge_id'] = this.parentComponentID;
        extraDetails['meta']['billing_charge'] = {};
        extraDetails['meta']['billing_charge']['billing_charge_id'] = this.parentComponentID;
        extraDetails['meta']['billing_charge']['location_id'] = this.location_id;
        if(this.payment_type=='copay'){
          if(this.advance_payment_obj && this.advance_payment_obj['payment_detail'] && this.advance_payment_obj['payment_detail'].length>0){
            this.advance_payment_obj['payment_detail'][0]['paid_amount_debit'] = this.advance_payment_obj['amount_paid_debit'];
            this.advance_payment_obj['payment_detail'][0]['amount_paid_debit'] = this.advance_payment_obj['amount_paid_debit'];
          }
          this.advance_payment_obj['responsible_party'] = 'PA';
          this.advance_payment_obj['appointment_id'] = '';
          this.advance_payment_obj['payment_batch_id'] = '';
          this.advance_payment_obj['next_responsibility_id'] = '';
          this.advance_payment_obj['next_responsibility'] = '';
          this.advance_payment_obj['patient_responsibility'] = '';
          this.advance_payment_obj['payment_by'] = '-1';
          this.advance_payment_obj['claim_control_number'] = '';
          this.advance_payment_obj['copay_and_advance_id'] = '';

          
          extraDetails['meta']['billing_charge']['copay'] = this.advance_payment_obj['amount']; //Total copay amount in billing charge;
         
        }
        extraDetails['meta']['billing_charge_id'] = this.parentComponentID;
        

      }

      if(this.patient_statement_id){
        extraDetails['meta']['patient_statement_id'] = this.patient_statement_id;
        this.advance_payment_obj['patient_statement_id'] = this.patient_statement_id;
      }
      delete this.advance_payment_obj['invoice_number'];
      extraDetails['meta']['payment_info'] = this.advance_payment_obj;
      console.log('Extra Details:',extraDetails);
      if(this.appointment_id || this.advance_payment_obj['billing_charge_id'] || extraDetails['meta']['charge_id']){
        let postObj = {
          appointment_id : this.appointment_id,
          billing_charge_id : this.advance_payment_obj['billing_charge_id'],
          charge_id : extraDetails['meta']['charge_id'],
          payment_type : this.payment_type,
          pid : this.pid,
          practice_id : this.current_practice_id,
          location : this.location_id

        }
        this.shareData.showHideLoader('show');
        this.onlinePaymentService.checkDuplicateOnlineTransaction(postObj).subscribe(res=>{
          let response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response && response.code == 0){
              if(response['data'] && response['data']['is_duplicated']){
                this.toaster.error('Online payment is already processed against this ' + this.payment_type);
                return;
              }else{
                this.onlinePay(extraDetails);
              }
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toaster.error(err.error);
        });
      }else{
        this.onlinePay(extraDetails);
      }
  }
  // paymentGatewayConfSubscription : Subscription;
  // subscribePaymentGatewayConfiguration(){
  //   this.paymentGatewayConfSubscription = this.shareData.paymentGatewayConf$.subscribe(res=>{
  //     this.paymentGatewayConfigurations = res;
  //   });
  // }

  

  getPaymentGatewayConfiguration(){
    let paramObj = {
        practice_id : this.current_practice_id,
        location_id : this.location_id
        // location_id : this.location_id?(this.location_id['id']?this.location_id['id'] : this.location_id) : '0'
    }
    this.shareData.showHideLoader('show');
    this.paymentGatewayConfigurations = null;
    if(paramObj['practice_id']){
      this.onlinePaymentService.getPaymentGatewayConfigurations(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');

        if(response.code==0){
          this.paymentGatewayConfigurations = response.data;
        }else if(response.code==-1){
          this.toaster.error(response['msg']);
        }
      },err=>{
        this.toaster.error(err['message']);
        this.shareData.showHideLoader('hide');

      })
    }

  }
   /**********************************************/
   creditCardTypeList = [];
   getCreditCardTypeUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getCreditCardTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.creditCardTypeList = response.data;
      }else{
        this.toaster.error(response.msg);
      }
    },err=>{
      this.toaster.error(err.message);
    });
  }

  /*****************************Rendering Provider Control Functionality*****************************/
  detectProviderChanges(){
    this.providerSubscription = this.fattJsForm.get('provider_name').valueChanges.subscribe(change=>{
      
      this.checkProviderModel(change,'provider_id');
    });
  }
  checkProviderModel(change,type){
    if(!change || change == ''){
      this.fattJsForm.controls[type].reset('');
    }else {
      let id;
      if(change.id){
        id = change.id;
      }else if(change.User){
        id = change.User.id;
      }
      if(id){
        this.fattJsForm.controls[type].setValue(id);
      }
    }
  }
  openEditProvider(content,name){
    let id = this.fattJsForm.controls[name].value;
    this.popupSettings.user = id; 
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  popupUserAdded(event){
    if(event.data.input){
      let input = event.data.input;
      this.fattJsForm.controls[input].setValue(event.data.userObj.id);
      this.fattJsForm.controls['provider_name'].setValue(event.data.userObj.name);
    }
  }
  /*********************************************************************************/
  onlinePay(extraDetails){
    if(extraDetails['meta']['payment_type'] == 'advance' || extraDetails['meta']['payment_type'] == 'copay'){
      if(!extraDetails['meta']['appointment_id'] && !extraDetails['meta']['charge_id'] && !extraDetails['meta']['billing_charge_id']){
        this.toaster.error("Required values are missing, Please contact system administrator.");
        return;
      }
    }
    
    this.shareData.showHideLoader('show');
    this.isOnlinePaymentInProcess = true;
    
    if(this.payment_module_type == 'onlinepayment'){
      this.FattJs.pay(extraDetails).then((completedTransaction) => {
        this.shareData.showHideLoader('hide');
        console.log('pay:',completedTransaction);

        if(this.isPaymentFromPublicURL || this.isPatientPaymentFromPublicUrl){
          this.saveAdvancePaymentFromPublicURL(completedTransaction);
        }
        //In case of Payment by reference Num we will not use this method
        // else if(this.isPatientPaymentFromPublicUrl){
        //   this.saveOnlinePublicPatientPaymentsInSystem(completedTransaction);
        // }
        else{
          this.saveTransactionInSystem(completedTransaction);
        }
      }).catch(err => {
        let msg = "";
        if(err.payment_attempt_message){
          msg = err.payment_attempt_message;
        }else if(err.message){
          msg = err.message;
        }else if(err.email && err.email.length>0){
          msg = err.email[0];
        }
        msg = this.generalPaymentErrors(msg);
        let message = msg? (msg + ', Unable to process the transaction.') : "Unable to process the transaction.";
        console.log('Payment Error:',err)
        this.toaster.error(message);
        this.shareData.showHideLoader('hide');
        this.isOnlinePaymentInProcess = false;
        this.revertDateFormats();
        // this.saveOnlinePublicPatientPaymentsInSystem(err);
      });
    }else if(this.payment_module_type == 'swipecardpayment'){
      extraDetails['register'] = this.selectedTerminalRegister;
      this.swipeCardState = 'processing';
      this.onlinePaymentService.saveSwipeTerminalPayment(extraDetails).subscribe(res=>{
        console.log('Swipe Terminal Response:',res);
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          if(response && response['data']){
            this.subscribeRealTimeTransaction(response['data']['id']);
          }else{
            this.swipeCardState = 'error';
          }
        }else{
          this.swipeCardState = 'error';
          this.toaster.error(response.msg);
        }
      },err=>{
        this.swipeCardState = 'error';
        this.shareData.showHideLoader('hide');
      });
    }

  }
  getRealTimePaymentLogsByTransactionID(transaction_id){
    let postParamObj = {
      location_id : this.location_id,
      practice_id : this.current_practice_id,
      transaction_id : transaction_id
    }
    // this.shareData.showHideLoader('show');
    this.onlinePaymentService.getTransactionStatus(postParamObj).subscribe(res=>{
      // this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){
        if(response.data && (response.data['message'] != 'terminalservice.waiting' && response.data['message'] != '') ){
          this.swipeCardState = 'error';

          let msg = this.generalPaymentErrors(response.data['message']);
          let message = msg + ' Transaction has been declined.';

          this.toaster.error(message);
          this.unsubscribeRealTimeTransaction();
        }else if(response.data && response.data['success'] && response.data['message'] == ''){
          this.unsubscribeRealTimeTransaction();
          this.saveTransactionInSystem(response.data);
        }
      }else if(response.code==-1){
        this.toaster.error(response.msg);
      }
      console.log('Response:',res);

    },err=>{
      // this.shareData.showHideLoader('hide');
      let errMsg = err.message?err.message : err;
      this.toaster.error(errMsg);
    });

  }
  realTimePaymentSubscription : Subscription;
  subscribeRealTimeTransaction(transactionID){
    this.realTimePaymentSubscription = interval(5000).subscribe(()=>{
      this.getRealTimePaymentLogsByTransactionID(transactionID);
    });
  }
  unsubscribeRealTimeTransaction(){
    if(this.realTimePaymentSubscription){
      this.realTimePaymentSubscription.unsubscribe();
    }
  }
  saveTransactionInSystem(completedTransaction){
    if(completedTransaction.id) {
      let omni_transaction_id = completedTransaction.id;
      if(completedTransaction.child_transactions && completedTransaction.child_transactions[0] && completedTransaction.child_transactions[0]['id']){
        omni_transaction_id = completedTransaction.child_transactions[0]['id'];
      }
      this.onlinePaymentService.checkDuplicateOnlineTransactionByTransactionID({transaction_id : omni_transaction_id}).subscribe(res=>{
        let response = res['response'];
        if(response.code == 0){
          if(!response.data){

            var transactionDetails = {
              location_id: this.location_id,
              practice_id: this.current_practice_id,
              ethizo_user_id: this.current_user_id,
              transaction_id: omni_transaction_id,
              payment_type: this.payment_type,
              transaction_type: "charge",
            };
            if(this.parentComponentName == 'providerpayments') {
              transactionDetails['provider_id'] = this.advance_payment_obj['provider_id'];
              transactionDetails['is_provider_individual'] = this.advance_payment_obj['is_provider_individual'];
              
            }
            else {
              transactionDetails['pid'] = this.pid;
            }
            if(this.appointment_id){
              transactionDetails['appointment_id'] = this.appointment_id;
            }else if(this.parentComponentName=='eSuperBill'){
              transactionDetails['charge_id'] = this.parentComponentID;
            }else if(this.parentComponentName=='charge'){
              transactionDetails['billing_charge_id'] = this.parentComponentID;
            }

            if(this.paymentPopupRef && this.payment_module_type == 'onlinepayment'){
              this.closePopup();
            }
            this.shareData.showHideLoader('show');
            console.log('Save Online Payment transaction details:',transactionDetails);
            this.onlinePaymentService.saveOnlinePaymentRecord(transactionDetails).subscribe(res=>{

              this.shareData.showHideLoader('hide');
              let response = res['response'];
              console.log('Save Online payment Record Res:',response);
              if(response.code==0){
                if(this.payment_module_type == 'swipecardpayment'){
                  this.swipeCardState = 'complete';
                }
                this.toaster.success('Amount Paid Successfully');
                if(response.data && response.data['updated_object']){
                  this.onlinePaidPaymentObject.emit(response.data['updated_object']);
                }
                if(response.data['invoice_info'] && response.data['invoice_info']['invoice_hash']){
                  this.invoiceURL = this.onlinePaymentService.getInvoiceBaseURL() + response.data['invoice_info']['invoice_hash'];
                  this.modalService.open(this.paymentInvoicePopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window',size:'lg'});
                } 
              }else if(response.code==-1){
                this.toaster.error(response.msg);
                if(this.payment_module_type == 'swipecardpayment'){
                  this.swipeCardState = 'error';
                }
              }
              this.isOnlinePaymentInProcess = false;
            },err=>{
              this.shareData.showHideLoader('hide');
              this.toaster.error(err['message']);
              this.isOnlinePaymentInProcess = false;
              if(this.payment_module_type == 'swipecardpayment'){
                this.swipeCardState = 'error';
              }
            });
          }else{
           this.closePopup();
          }
        }
      })
    }
  }

  saveAdvancePaymentFromPublicURL(completedTransaction){
    if(completedTransaction.id) {
      let omni_transaction_id = completedTransaction.id;
      if(completedTransaction.child_transactions && completedTransaction.child_transactions[0] && completedTransaction.child_transactions[0]['id']){
        omni_transaction_id = completedTransaction.child_transactions[0]['id'];
      }
      this.onlinePaymentService.checkDuplicateOnlineTransactionByTransactionID({transaction_id : omni_transaction_id}).subscribe(res=>{
        let response = res['response'];
        if(response.code == 0){
          if(!response.data){
            var paymentDetail = {
                location_id: this.location_id,
                practice_id: this.current_practice_id,
                ethizo_user_id: this.current_user_id,
                transaction_id: omni_transaction_id,
                payment_type: this.payment_type,
                transaction_type: "charge",
                amount:this.amount,
                pid:this.pid,
                patient_statement_id:this.patient_statement_id,
                global_params:{
                  tz:'',
                  practice_id:'',
                }
            };

            this.shareData.showHideLoader('show');
            this.onlinePaymentService.savePatientStatementPayments(paymentDetail).subscribe(res=>{
              this.shareData.showHideLoader('hide');
              let response = res['response'];
              this.isOnlinePaymentInProcess = false;
              console.log('Save Online Patient Statement Payment:',response);
              if(response.code==0){
                var message = "$"+ this.amount + ' Paid Successfully';
                this.toaster.success(message);
                this.onlinePaidPaymentObject.emit({
                  status:true,
                  data:response.data,
                  message:message
                });
                this.closePopup();
              }else{
                this.onlinePaidPaymentObject.emit({status:false,message:response.msg});
                this.toaster.error(response.msg);
                this.closePopup();
              }
            },err=>{
              this.shareData.showHideLoader('hide');
              this.toaster.error(err.message);
              this.onlinePaidPaymentObject.emit({status:false,message:err.message});
              this.closePopup();
            });
          }else{
            this.closePopup();
          }
        }
      });

    }

  }
  saveOnlinePublicPatientPaymentsInSystem(completedTransaction){
    if(completedTransaction.id) {
      let omni_transaction_id = completedTransaction.id;
      if(completedTransaction.child_transactions && completedTransaction.child_transactions[0] && completedTransaction.child_transactions[0]['id']){
        omni_transaction_id = completedTransaction.child_transactions[0]['id'];
      }
      this.onlinePaymentService.checkDuplicateOnlineTransactionByTransactionID({transaction_id : omni_transaction_id}).subscribe(res=>{
        let response = res['response'];
        if(response.code == 0){
          if(!response.data){
            var paymentDetail = {
                location_id: this.location_id,
                practice_id: this.current_practice_id,
                ethizo_user_id: this.current_user_id,
                transaction_id: omni_transaction_id,
                payment_type: this.payment_type,
                transaction_type: "charge",
                pid:this.pid,
                global_params:{
                  tz:'',
                  practice_id:'',
                }
            };
            this.shareData.showHideLoader('show');
            this.onlinePaymentService.savePublicOnlinePatientPaymentTransactionsInSystem(paymentDetail).subscribe(res=>{
              this.shareData.showHideLoader('hide');
              let response = res['response'];
              this.isOnlinePaymentInProcess = false;
              console.log('Save Online Patient Statement Payment:',response);
              if(response.code==0){
                var message = "$"+ this.amount + ' Paid Successfully';
                this.toaster.success(message);
                this.onlinePaidPaymentObject.emit({
                  status:true,
                  data:response.data,
                  message:message
                });
                this.closePopup();
              }else{
                this.onlinePaidPaymentObject.emit({status:false,message:response.msg});
                this.toaster.error(response.msg);
                this.closePopup();
              }
            },err=>{
              this.shareData.showHideLoader('hide');
              this.toaster.error(err.message);
              this.onlinePaidPaymentObject.emit({status:false,message:err.message});
              this.closePopup();
            });
          }else{
            this.closePopup();
          }
        }
      });

    }

  }

  openConfirmationAlert(){
    this.modalService.open(this.alertPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='yes'){
        
      }
      else if(res=='no'){
        this.onlinePaidPaymentObject.emit({status:false,message:"For this amount transaction has already been processed.",is_already_paid:true});
        this.closePopup();
        window.close();
      }
      
    });
  }
  openEditPlan(editPlanRef){
    //console.log('openEditPlanPopup:',this.parentForm.value);
    this.popupSettings.plan = this.fattJsForm.get('plan_id').value;
    this.popupSettings.modal = this.modalService.open(editPlanRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.popupSettings.modal.result.then(popupRes=>{
      // console.log('PopupRes:',popupRes);

    });
  }
  onClosingModal(){
      
    // console.log('Plan ID:',this.insuranceForm.get('provider').value);
    var param = {params :{id : this.fattJsForm.get('plan_id').value}}
    //this.getPlanAddressList(this.insuranceForm.get('provider').value);

    this.settingService.getPlanListing(param).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        // console.log('Planning:',response.data);
        if(response.data){
          if(response.data.plan){
            if(response.data.plan.active==false){
              this.fattJsForm.get('plan_name').setValue('');
              this.fattJsForm.get('plan_id').setValue('');

            }
          }
        }
      }
    });
  }
  planSelected(evt){
    if(evt && evt.plan_type){
      this.fattJsForm.get('plan_id').setValue(evt.plan_id);
    }else{
      //this.form.plan_type.reset();

    }

    if(evt) {
      //this.getPlanAddressList(evt);
    }
    
  }

  onChangeProviderType(){
    this.form.provider_id.setValue(null);
    this.form.provider_name.setValue(null);
  }
  generalPaymentErrors(error){
    if(error.indexOf('AVS Failure')>0){
      return "Billing Address does not match";
    }else if(error.indexOf('Insufficient Funds')>0){
      return "Insufficient funds";
    }else{
      return error;
    } 
  }
  revertDateFormats(){
    if(this.advance_payment_obj && this.advance_payment_obj['payment_date']){
      let paymentDate = this.advance_payment_obj['payment_date'];
      if(paymentDate && typeof paymentDate == 'string' && paymentDate.indexOf('-')>-1){
        this.advance_payment_obj['payment_date'] = this.shareData.convertDate(paymentDate,true);
      }
    }
    if(this.advance_payment_obj && this.advance_payment_obj['check_date']){
      let check_date = this.advance_payment_obj['check_date'];
      if(check_date && typeof check_date == 'string' && check_date.indexOf('-')>-1){
        this.advance_payment_obj['check_date'] = this.shareData.convertDate(check_date,true);
      }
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
        console.log("Curr Prac:",this.currentPractice);
        if(this.currentPractice){
          this.isDentalEnabled = this.currentPractice['is_dental'];
        }
      })
    }
/******************************************************/

/***********************************************************************************************
                            Online Public Payments For Patients
 **********************************************************************************************/
  patientForm = this.fb.group({
    patient_statement_reference_no : ['',Validators.required], //Aaav //0102-00011198-Lpzer
  });
  get pForm(){
    return this.patientForm.controls;
  }
  pFormSubmitted = false;
  patientList = [];
  selectedIndex = -1;
  patient_statement_amount_due = 0;
  statement_balance_amount_type = 'full';
  searchPatient(){
    this.pFormSubmitted = true;
    this.patientList = [];
    console.log(this.patientForm);
    if(this.patientForm.valid){
      var patientObj = Object.assign({},this.patientForm.getRawValue());
      let paramObj = {params : patientObj};
      this.shareData.showHideLoader('show');
      this.onlinePaymentService.getPatientListWithoutToken(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          if(response.data && response.data.length>0){
            this.patientList.push(response.data[0]['Patient']);
            this.selectedIndex = response.data[0]['Patient']['mrn'];
            this.getPatientConfigData(response.data[0]['Patient']);
          }else{

          }
        }else{
          this.toaster.error(response.msg)
        }
      },err=>{
        this.toaster.error(err.error['message']?err.error['message'] : err.error);
        this.shareData.showHideLoader('hide');
      })
    }
  }
  genderList = [];
  getSexUtility(){
    var paramsObj = {params : {'cache' : true}};
    this.genderList = [];
    this.settingService.getSexUtilities(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.genderList = response.data;
      }else{
      this.toaster.error(response.msg);

      }
    },err=>{
      this.toaster.error(err.message);
    });
  }
  getPatientConfigData(patient){
    this.shareData.showHideLoader('show');
    this.onlinePaymentService.getPatientConfigurationData(patient['encrypted_url']).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      this.patient_statement_amount_due = 0;
      this.statement_balance_amount_type = 'full'
      if(response.code==0 && response.data){
        this.states = response.data.states;
        this.paymentGatewayConfigurations = response.data.config;
        this.pid = response.data.Patient.pid;
        this.current_practice_id = response.data.practice_id;
        this.current_user_id = response.data.user_id;
        this.location_id = response.data.Patient.location_id?response.data.Patient.location_id : 0;
        if(response.data['PatientStatement']){
          this.amount = response.data['PatientStatement'].amount_due;
          this.patient_statement_id = response.data['PatientStatement']['id'];
          this.is_already_paid = response.data['PatientStatement']['is_paid'];
          if(this.isPatientPaymentFromPublicUrl && this.is_already_paid){
            this.openConfirmationAlert();
          }
        }
        this.form.amount.setValue(this.amount);
        this.form.amount.disable();
        this.patient_statement_amount_due = response.data['PatientStatement'].amount_due;
        this.current_patient = response.data.Patient;
        this.current_patient['postal_code'] = response.data.Patient.zip;
        if(this.paymentGatewayConfigurations){
          this.initFatJS();
        }else{
          this.toaster.error('Online payments are not configured for your practice. Please contact ethizo support to enable this feature.');
          this.closePopup();
          return;
        }
        this.fillPatientInfo(response.data.Patient);
      }else if(response.code==-1){
        // Data not loaded
        this.toaster.error(response['msg']);
      }
    },err=>{
      this.toaster.error(err['message']);
      this.shareData.showHideLoader('hide');
    });
  }
  onStatementBalanceAmountTypeChange(evt){
    console.log(this.statement_balance_amount_type);
    if(this.statement_balance_amount_type == 'full'){
      this.form.amount.disable();
    }else if(this.statement_balance_amount_type == 'custom'){
      this.form.amount.enable();
    }
  }
  closePopup(){
    if(this.paymentPopupRef){
      this.paymentPopupRef.close();
      this.popupClosed.emit();
    }
  }
}
