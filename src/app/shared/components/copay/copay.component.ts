import { Component, OnInit, Input, Output ,EventEmitter, OnDestroy, ViewChild, ElementRef, OnChanges } from '@angular/core';
import { SettingService, ShareDataService } from '../../services';
import { ToastrService } from 'ngx-toastr';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from '../../common/common-lib';
import { Validators } from '@angular/forms';
import { OnlinePaymentService } from '../online-payment/online-pay.service';


@Component({
  selector: 'app-copay',
  templateUrl: './copay.component.html',
  styleUrls: ['./copay.component.css']
})
export class CopayComponent implements OnInit,OnDestroy,OnChanges{
  @Input('copayTypeClass') copayTypeClass;
  @Input('copayAmountClass') copayAmountClass;
  @Input('showCheckBox') showCheckBox = true;
  @Input('showCopayType') showCopayType = true;
  @Input('showPopup') showPopup = false;
  @Input('copayControl') copayControl;
  @Input('isPaidControl') isPaidControl;
  @Input('IsViewOnly') IsViewOnly=false;
  @Input('copayAmountControl') copayAmountControl;
  @Input('componentName') componentName="";
  @Input('copayListControl') copayListControl;
  @Input('advancePopupSettings') advancePopupSettings;
  @Input('allowMultipleCopaySelection') allowMultipleCopaySelection = true;
  @Input('formSubmitted') formSubmitted = false;
  @Input('parentComponentID') parentComponentID : string = ''; //ID will be with billing_charge_id or eSuperbill_id
  @Input('location_id') location_id : string = '';
  @Input('responsibleParty') responsibleParty : string = '';
  @Input('paymentLogList') paymentLogList : Array<any> = [];
  @Input('billID') billID = '';
  @Input('appointment_id') appointment_id = '';
  @Input('enableCopayVoidRefund') enableCopayVoidRefund : boolean = true;
  @Input('isChargeCopay') isChargeCopay : boolean = false;

  @Output() copayPaymentSelected = new EventEmitter<any>();
  @Output() transactionRevertedEvt = new EventEmitter<any>();
  showPatientErrorForCopayPopup : boolean = false;
  copayColorStatus = -1; //0 means fully paid and 1 means partially paid
  copaySubscription;
  getPaymentLogData : boolean = false;
  current_practice_id;
    constructor(
      private settingService : SettingService,
      private toasterService : ToastrService ,
      private dateParser : NgbDateParserFormatter,
      private modalService : NgbModal,
      ){}
     
    ngOnInit(){
      this.current_practice_id = localStorage.getItem('current_practice_id');
      if(this.current_practice_id=='165'){
        this.showPopup=false;
      }
      if(this.showCopayType)
        this.getCopayTypeUtilities();
        this.subscribeCopayControl();
    }
    ngOnChanges(changes){
      if(changes){
        if(changes['advancePopupSettings']){
          if(changes['advancePopupSettings']['currentValue']){
            if(changes['advancePopupSettings']['currentValue']['payment']){
              this.currCopayPayment = changes['advancePopupSettings']['currentValue']['payment'];
               var info={};
               info = Object.assign(info,this.currCopayPayment['copay_info'] ? this.currCopayPayment['copay_info'] : this.currCopayPayment);
               this.currCopayPayment['copay_info'] = {};
               Object.assign(this.currCopayPayment['copay_info'],info);
               if(this.currCopayPayment['copay_info']){
                 let omni_paid : boolean = false;
                //This check is for online payment of copay in Billing Charge
                if(this.currCopayPayment['PatientPaymentsDetail'] && this.currCopayPayment['PatientPaymentsDetail'].length>0){
                  if(this.currCopayPayment['PatientPaymentsDetail'].length==1 && this.currCopayPayment['PatientPaymentsDetail'][0]['omni_paid']){
                    this.copayAmountControl.disable();
                    this.copayControl.disable();
                    this.advancePopupSettings['isReadOnly'] = true;
                    omni_paid = true;
                  }else if(this.currCopayPayment['PatientPaymentsDetail'].length>1){
                    //If there are more entries then we will get the recent 
                    //payment entry for void/refund and check its omni status
                    //we will start with 1 index because 0 index will always 
                    //be for COPAY ledger.
                    let recent_payment_detail_id = this.currCopayPayment['PatientPaymentsDetail'][1]['id'];
                    let recent_payment_detail_id_idx = [];
                    recent_payment_detail_id_idx[this.currCopayPayment['PatientPaymentsDetail'][1]['id']] = 1;
                    for(let i=1;i<this.currCopayPayment['PatientPaymentsDetail'].length;i++){
                      if(this.currCopayPayment['PatientPaymentsDetail'][i]['id']>recent_payment_detail_id){
                        recent_payment_detail_id = this.currCopayPayment['PatientPaymentsDetail'][i]['id'];
                        recent_payment_detail_id_idx[recent_payment_detail_id] = i;
                      }
                    }
                    if(this.currCopayPayment['PatientPaymentsDetail'][recent_payment_detail_id_idx[recent_payment_detail_id]]['omni_paid']){
                      this.copayAmountControl.disable();
                      this.copayControl.disable();
                      this.advancePopupSettings['isReadOnly'] = true;
                      omni_paid = true;
                    }
                  }
                  if(omni_paid){
                    this.isPaidControl.setValue(true);
                  }
                }else if(this.currCopayPayment['copay_info']['omni_paid']){  //This check is for online payment of copay in eSuperbill
                  this.copayAmountControl.disable();
                  this.copayControl.disable();
                  this.advancePopupSettings['isReadOnly'] = true;
                  omni_paid = true;
                }
                
                if((this.componentName=='charge' && this.currCopayPayment['copay_info']['is_paid'] == true) || ((this.componentName=='eSuperBill' || this.isChargeCopay) && this.currCopayPayment['copay_info']['paid']=='1')){
                  this.copayAmountControl.disable();
                  this.copayControl.disable();
                  this.isPaidControl.setValue(true);
                  this.advancePopupSettings['isReadOnly'] = true;
                  if(this.componentName=='eSuperBill' && (parseFloat(this.currCopayPayment['balance']) < parseFloat(this.currCopayPayment['amount'])))
                  {
                    this.isPaidControl.disable();
                  }

                }else if(!this.currCopayPayment['copay_info']['is_paid'] && (this.currCopayPayment['copay_info']['paid']=='0' || !this.currCopayPayment['copay_info']['paid']) && !omni_paid){
                  this.isPaidControl.setValue(false);
                  this.advancePopupSettings['isReadOnly'] = false;

                  if(this.IsViewOnly)
                  {
                    this.advancePopupSettings['isReadOnly'] = true;
                    this.copayAmountControl.disable();
                    this.copayControl.disable();
                  }
                  else
                  {
                    this.copayAmountControl.enable();
                    this.copayControl.enable();
                  }
                }

              }
              this.currCopayPayment.balance = this.currCopayPayment['copay_info']['balance']?this.currCopayPayment['copay_info']['balance']:this.currCopayPayment['balance']?this.currCopayPayment['balance']:0;
              // this.currCopayPayment.amount = this.currCopayPayment['copay_info']['amount'];
              this.currCopayPayment.amount_paid_credit = this.currCopayPayment.paid_amount_credit;
              this.currCopayPayment.amount_paid_debit = this.currCopayPayment.paid_amount_debit;
            }

          }

        }
        if(changes['IsViewOnly'] && changes['IsViewOnly']['currentValue']){
          this.copayAmountControl.disable();
          this.copayControl.disable();
          this.advancePopupSettings['isReadOnly'] = true;
        }

      }
    }
    subscribeCopayControl(){
      this.copaySubscription = this.copayAmountControl.valueChanges.subscribe(copay=>{
      this.copayColorStatus = -1;
      let copayAmount = this.copayAmountControl.value
      if(this.copayAmountControl.value && this.copayAmountControl.value!=''){
        this.checkCopayAmountValidation();
      }
      console.log(this.currCopayPayment);
      if(this.componentName=='eSuperBill' && !copayAmount && !this.IsViewOnly){
        this.isPaidControl.disable();
        this.isPaidControl.setValue(false);
        this.changeCopayPaid({target:{checked:false}})
      }else if(this.componentName=='eSuperBill' && copayAmount && !this.IsViewOnly){
        // this.isPaidControl.enable();
        if(this.copayAmountControl.status=='INVALID'){
          this.isPaidControl.disable();
        }else if(this.currCopayPayment && this.currCopayPayment['omni_paid']){
          this.isPaidControl.disable();
        }else{
          this.isPaidControl.enable();
        }
      }
      if(this.copayControl.value){
        if(this.copayControl.value!=''){
          
          let id = this.copayControl.value;
          let val = "";
          // copayName = copayName.split(' ').join('_');
          // console.log('COPAYAMOUN:',copayAmount);
          if(id=='1'){
            val = "Primary_Care";
          }else if(id=='2'){
            val = "Urgent_Care";
    
          }else if(id=='3'){
            val = "Specialist";
    
          }else if(id=='4'){
            val = "Emergency_Room";
    
          }else if(id=='5'){
            val = "Procedure";
    
          }else if(id=='6'){
            val = "Other";
    
          }
          this.currCopay = val;
          if(copayAmount==''||copayAmount==null){
          // this.insuranceForm.get('copay_values').get(copayName).setValue('0');
            this.copayListControl.get(val).setValue('0');

    
          }else{
            this.copayListControl.get(val).setValue(copayAmount);
    
          }
          // console.log('COPAY:',this.insuranceForm.get('copay').value);
          // console.log('COPAYName:',copayName);
    
    
    
        }
      }
      });
    }
    copay_options = []
    currCopay = "";
    changeCopay(event){
      if(event && event.copay!=""){
        var currVal = this.copayListControl.get(event.copay).value;
        if(currVal && currVal!=''){
          this.copayAmountControl.setValue(currVal);
        }else{
          this.copayAmountControl.setValue('');
        }
  
      }
      
  
    }

    //Not used anymore
    changeCopayAmount(){
      let copayAmount = this.copayAmountControl.value
      console.log(this.currCopayPayment);
      if(this.copayControl.value){
        if(this.copayControl.value!=''){
          if(this.currCopayPayment){
            if(this.currCopayPayment.paid_amount_debit>this.copayControl.value){
            }

          }
          let id = this.copayControl.value;
          let val = "";
          if(id=='1'){
            val = "Primary_Care";
          }else if(id=='2'){
            val = "Urgent_Care";
    
          }else if(id=='3'){
            val = "Specialist";
    
          }else if(id=='4'){
            val = "Emergency_Room";
    
          }else if(id=='5'){
            val = "Procedure";
    
          }else if(id=='6'){
            val = "Other";
    
          }
          this.currCopay = val;
          if(copayAmount==''||copayAmount==null){
            this.copayListControl.get(val).setValue('0');
          }else{
            this.copayListControl.get(val).setValue(copayAmount);
          }
        }
      }
    }
    
  getCopayTypeUtilities(){
    var paramObj = {params : {cache : true}};
    this.settingService.getCopayTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        var data = response.data;
        for(let index in data){
          var item = data[index];
          if(item.option_id=='1'){
            data[index]['copay'] = "Primary_Care";
          }else if(item.option_id=='2'){
            data[index]['copay'] = "Urgent_Care";
    
          }else if(item.option_id=='3'){
            data[index]['copay'] = "Specialist";
    
          }else if(item.option_id=='4'){
            data[index]['copay'] = "Emergency_Room";
    
          }else if(item.option_id=='5'){
            data[index]['copay'] = "Procedure";
    
          }else if(item.option_id=='6'){
            data[index]['copay'] = "Other";
    
          }

        }
        this.copay_options = data;

      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }else if(response.code==1){
        this.toasterService.info(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });

  }
  
  //This obj is used for copay and advances but copay in Charge will
  //not use this object
  currCopayPayment = { 
    id: "",
    ledger_account_id: "",
    amount_paid_credit: "0",
    amount_paid_debit: "",
   
    /*
      paid_amount_debit
      paid_amount_credit
      columns are used for Copay
    */
    paid_amount_debit: "",
    paid_amount_credit: "0",
    amount : "",
    balance: "0",
    bank: "",
    // billing_charge_id: "",
    card_expiry_date:null,
    card_number: "",
    card_type_id: "",
    // charge_id: "0",
    check_date: null,
    check_number: "",
    comments: "",
    expiry_date: "",
    is_active: "true",
    // paid: false,
    paid_payments: "",
    parent_id: "",
    patient_name: "",
    patient_payments: [],
    payment_date: this.getToday(),
    payment_type_id: "1",
    pid: "",
    // totalBalance : -1, //Self created variable to track remaining balance
  }


  //This obj is used for Copay Charges
  getNewCopayObj(){
    return {
    id: "",
    ledger_account_id: "",
    amount_paid_credit: "0",
    amount_paid_debit: "",
   
    /*
      paid_amount_debit
      paid_amount_credit
      columns are used for Copay
    */
    paid_amount_debit: "",
    paid_amount_credit: "0",
    amount : "",
    balance: "0",
    bank: "",
    card_expiry_date:null,
    card_number: "",
    card_type_id: "",
    check_date: null,
    check_number: "",
    comments: "",
    expiry_date: "",
    is_active: "true",
    paid_payments: "",
    parent_id: "",
    patient_name: "",
    patient_payments: [],
    payment_date: this.getToday(),
    payment_type_id: "1",
    pid: "",
    patient_id : "",
    omni_paid:false,
    is_paid : false,
    paid : false,
    responsible_party : 'PA',
    billing_charge_id : '',
    payment_by : -1
    }
  }
  newCopayPayment = {
    id: "",
    bank: "",
    card_expiry_date:null,
    card_number: "",
    card_type_id: "",
    check_date: null,
    check_number: "",
    comments: "",
    expiry_date: "",
    is_active: "true",
    patient_name: "",
    pid: "",
    payment_date: this.getToday(),
    payment_type_id: "1",
    payment_detail : []
  }
 
  openAdvancePaymentPopup(popupRef){
    console.log(this.advancePopupSettings);
    console.log(this.currCopayPayment);
    if(this.advancePopupSettings.patient.pid){
    this.showPatientErrorForCopayPopup = false;
      if(this.copayAmountControl.value){
        this.advancePopupSettings['popup_type'] = "copay";
        this.advancePopupSettings['label'] = "Copay Payment";
        this.advancePopupSettings.payment = {};
        Object.assign(this.advancePopupSettings.payment,this.currCopayPayment);
        if((!this.advancePopupSettings.payment.amount_paid_debit || this.advancePopupSettings.payment.amount_paid_debit=="")
            // || this.isPaidControl.value==false
            // || !this.advancePopupSettings.payment['balance'] //For zero balance this condition will be true which should not
            //&& this.componentName !='eSuperBill'
            )
        {
            this.advancePopupSettings.payment.amount_paid_debit = this.copayAmountControl.value;
          
        }
        if(this.isPaidControl.value==false){
          // this.advancePopupSettings.payment.balance = '0';

        }
        // if(!this.currCopayPayment.id){
        //   this.currCopayPayment.amount = this.copayAmountControl.value;
        // }
        ////this.currCopayPayment.amount = this.copayAmountControl.value;
        this.advancePopupSettings.payment.amount = this.copayAmountControl.value;
        ////this.advancePopupSettings.payment = this.currCopayPayment;
        console.log('copay popup setting:',this.advancePopupSettings);
        this.advancePopupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static',windowClass: 'md-modal-window' , keyboard : false,size:"lg"});
      }else{
        this.copayAmountControl.setValidators([Validators.required]);
        this.copayAmountControl.setErrors({required:true});
        this.copayAmountControl.updateValueAndValidity();
      }
    }else{
      this.showPatientErrorForCopayPopup = true;

    }

  }
 copayPaymentAdded(obj){
    console.log('Copay Payment Added:',obj);
    if(obj.popup_type=="copay"){
      if(this.componentName=='eSuperBill'){
        if(obj['omni_paid']){
          this.copayAmountControl.disable();
          this.copayControl.disable();
          this.isPaidControl.disable();
          this.advancePopupSettings['isReadOnly'] = true;
          if(this.currCopayPayment['id']==obj['id']){
            this.getPaymentLogData = true;
          }
          if(obj["paid"]){
            this.isPaidControl.setValue(true);
          }
        }else{
          //For eSuperbill if copay is taken from popup isPaid checkbox will be checked
          //now
          this.isPaidControl.setValue(true);
          obj['paid'] = true;
          obj['is_paid'] = true;
          this.changeCopayPaid({target:{checked:true}});
        } 
        
      }else if(this.componentName=='charge'){
        if((obj['PatientPaymentsDetail'] && obj['PatientPaymentsDetail'].length>0 && obj['PatientPaymentsDetail'][0]['omni_paid']) ||
         obj['PatientPaymentsDetail'] && obj['PatientPaymentsDetail'].length>0 && obj['copay'].is_paid){
          this.isPaidControl.setValue(true);
          this.copayAmountControl.disable();
          this.copayControl.disable();
          this.advancePopupSettings['isReadOnly'] = true;
          if(this.currCopayPayment['id']==obj['id']){
            this.getPaymentLogData = true;
          }
  
          obj['amount_paid_debit'] = obj['PatientPaymentsDetail'][0]['paid_amount_debit'];
          obj['amount_paid_credit'] = obj['PatientPaymentsDetail'][0]['paid_amount_credit'];
          obj['paid_amount_debit'] = obj['PatientPaymentsDetail'][0]['paid_amount_debit'];
          obj['paid_amount_credit'] = obj['PatientPaymentsDetail'][0]['paid_amount_credit'];
        }
        obj['paid'] = true;
      }
      
      this.currCopayPayment = obj;
      this.currCopayPayment.paid_amount_debit = obj.amount_paid_debit;
      this.currCopayPayment.paid_amount_credit = obj.amount_paid_credit;
      if(this.currCopayPayment.payment_date){

        var date : any = this.currCopayPayment.payment_date;
        date = this.dateParser.parse(date);
        this.currCopayPayment.payment_date = date;
      }
      this.checkCopayAmountValidation();
      this.copayPaymentSelected.emit(this.currCopayPayment);
    }
  }

  get paymentDeatil(){
    return {
      ledger_account_id: "",
      amount_paid_credit: "0", //Temp
      amount_paid_debit: "",   //Temp
      paid_amount_debit: "", //Copay
      paid_amount_credit: "0",//Copay
      amount : "",
      balance: "0",
      comments: "",
      parent_id: "",
    }
  }
  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  ngOnDestroy(){
    if( this.copaySubscription){
      this.copaySubscription.unsubscribe();
    }
  }
  setCopayTypeValidation(){
    this.copayControl.setValidators([Validators.required]);
    this.copayControl.setErrors({required : true});
    this.copayControl.updateValueAndValidity();
  }
  clearCopayTypeValidation(){
    this.copayControl.clearValidators();
    this.copayControl.updateValueAndValidity();
  }

  setCopayAmountValidation(){
    this.copayAmountControl.setValidators([Validators.min(parseFloat(this.currCopayPayment.paid_amount_debit))]);
    this.copayAmountControl.setErrors({min : true});
    this.copayAmountControl.updateValueAndValidity({emitEvent:false});
  }
  clearCopayAmountValidation(){
    this.copayAmountControl.clearValidators();
    this.copayAmountControl.updateValueAndValidity({emitEvent:false});
  }
  checkCopayAmountValidation(){
    if(this.currCopayPayment){

      this.currCopayPayment.paid_amount_debit = this.currCopayPayment.amount && !this.currCopayPayment.paid_amount_debit ? this.currCopayPayment.amount : this.currCopayPayment.paid_amount_debit;
      if(parseFloat(this.currCopayPayment.paid_amount_debit) > parseFloat(this.copayAmountControl.value)){
        this.setCopayAmountValidation();
      }else if(parseFloat(this.currCopayPayment.paid_amount_debit) == parseFloat(this.copayAmountControl.value)){
        this.copayColorStatus = 0;
        this.clearCopayAmountValidation();
        
      }else if(parseFloat(this.currCopayPayment.paid_amount_debit) > 0 && parseFloat(this.currCopayPayment.paid_amount_debit) < parseFloat(this.copayAmountControl.value)){
        this.copayColorStatus = 1;
        this.clearCopayAmountValidation();
      }else{
        this.copayColorStatus = -1;
        this.clearCopayAmountValidation();
      }

    }else{
      this.clearCopayAmountValidation();

    }

  }
  showCopayPaymentStatus(){
    if(this.componentName == 'charge' ){
      if(this.currCopayPayment['omni_paid']){
        return "Omni Paid";
      }else{
        if(this.copayColorStatus==0){
          return "Full Paid"
        }else if(this.copayColorStatus==1){
          return "Partially Paid"
        }else if(this.copayColorStatus==-1){
          return "UnPaid"
        }  
      }
    }else{
      if(this.currCopayPayment['omni_paid']){
        return "Omni Paid";
      }
      return false; 
    }
  }
  transactionReverted(evt){
    if(evt && evt['updated_object']){ 
      this.getPaymentLogData = false; //Initialize the variable again so when next time online payment paid we can trigger this change to get payment log.
      let updatedObj = Object.assign({},evt['updated_object']);
      if(this.componentName=='eSuperBill' || this.billID){
        evt['updated_object']['amount_paid_debit'] = typeof evt['updated_object']['amount'] == 'number'?evt['updated_object']['amount'].toString() : evt['updated_object']['amount'];
        this.currCopayPayment = evt['updated_object'];
        this.advancePopupSettings['payment'] = evt['updated_object'];
        // this.copayAmountControl.setValue(evt['updated_object']['amount']);
        if(!evt['updated_object']['omni_paid']){
          this.copayAmountControl.enable();
          this.copayControl.enable();
          this.advancePopupSettings['isReadOnly'] = false;
        }
        if(!evt['updated_object']['paid']){
          this.isPaidControl.setValue(false);
        }
        this.checkCopayAmountValidation();
        this.transactionRevertedEvt.emit(evt['updated_object']);
      }else if(this.componentName=='charge'){
        if((evt['updated_object']['copay_info'] && evt['updated_object']['copay_info']['balance']==0)){
          //We will create a new Header Here
          updatedObj = Object.assign({},this.getNewCopayObj());
          updatedObj['billing_charge_id'] = evt['updated_object']['billing_charge_id'];
          updatedObj['pid'] = evt['updated_object']['pid'];
          updatedObj['patient_id'] = evt['updated_object']['pid'];
          updatedObj['patient_name'] = evt['updated_object']['patient_name'];
        }
        if(evt['updated_object']['PatientPaymentsDetail'] && evt['updated_object']['PatientPaymentsDetail'].length>0){
          // updatedObj['amount_paid_debit'] = evt['updated_object']['PatientPaymentsDetail'][0]['paid_amount_debit'];
          // updatedObj['amount_paid_credit'] = evt['updated_object']['PatientPaymentsDetail'][0]['paid_amount_credit'];
          // updatedObj['paid_amount_debit'] = evt['updated_object']['PatientPaymentsDetail'][0]['paid_amount_debit'];
          // updatedObj['paid_amount_credit'] = evt['updated_object']['PatientPaymentsDetail'][0]['paid_amount_credit'];
          updatedObj['amount_paid_debit'] = evt['updated_object']['copay_info']['balance'];
          updatedObj['paid_amount_debit'] = evt['updated_object']['copay_info']['balance'];
          this.currCopayPayment = updatedObj;
          this.advancePopupSettings['payment'] = updatedObj;
          if(!evt['updated_object']['PatientPaymentsDetail'][0]['omni_paid'] && (!evt['updated_object']['copay_info'] || (evt['updated_object']['copay_info'] && !evt['updated_object']['copay_info']['is_paid']))){
            this.copayAmountControl.enable();
            this.copayControl.enable();
            this.advancePopupSettings['isReadOnly'] = false;
          }
          if(evt['updated_object']['PatientPaymentsDetail'][0]['omni_paid'] || (evt['updated_object']['copay_info'] && evt['updated_object']['copay_info']['is_paid'])){
            this.isPaidControl.setValue(true);
          }else{
            this.isPaidControl.setValue(false);
          }
        }
        //This below if check related CC-30481.
        if(this.isChargeCopay){
          if(!evt['updated_object']['omni_paid']){
            //Void/Completely Refund
            this.isChargeCopay = false;
            this.IsViewOnly = false;
            updatedObj = Object.assign({},this.getNewCopayObj());
            updatedObj['billing_charge_id'] = evt['updated_object']['billing_charge_id'];
            updatedObj['pid'] = evt['updated_object']['pid'];
            updatedObj['patient_id'] = evt['updated_object']['pid'];
            updatedObj['patient_name'] = evt['updated_object']['patient_name']; 
            
            this.currCopayPayment = updatedObj;
            this.advancePopupSettings['payment'] = updatedObj;
            this.copayAmountControl.enable();
            this.copayControl.enable();
            this.advancePopupSettings['isReadOnly'] = false;
            this.transactionRevertedEvt.emit(updatedObj);
            if(!evt['updated_object']['paid']){
              this.isPaidControl.setValue(false);
            }
          }else{
            //Partial Refund
            evt['updated_object']['amount_paid_debit'] = typeof evt['updated_object']['amount'] == 'number'?evt['updated_object']['amount'].toString() : evt['updated_object']['amount'];
            this.currCopayPayment = evt['updated_object'];
            this.advancePopupSettings['payment'] = evt['updated_object'];
            this.checkCopayAmountValidation();
            this.transactionRevertedEvt.emit(evt['updated_object']);
          }
         
        }
        
      }

      // this.currCopayPayment = obj;
      // this.currCopayPayment.paid_amount_debit = obj.amount_paid_debit;
      // this.currCopayPayment.paid_amount_credit = obj.amount_paid_credit;

    }
  }
  changeCopayPaid(evt){
    if(this.componentName=='eSuperBill' && !this.IsViewOnly){
      if(evt && evt.target.checked){
        this.copayControl.disable();
        this.copayAmountControl.disable({emitEvent:false});
        this.advancePopupSettings['isReadOnly'] = true;
        this.currCopayPayment['paid'] = "true";
      }else{
        this.copayControl.enable();
        this.copayAmountControl.enable({emitEvent:false});
        this.advancePopupSettings['isReadOnly'] = false;
        this.currCopayPayment['paid'] = false;
      }
    }
  }

  invoiceHash = '';
  getPaymentLogsEvt(evt){
    this.invoiceHash = '';
    if(evt && evt['invoice_hash']){
      // this.invoiceHash = evt['invoice_hash'];
    }

  }

  get IsAmount(){
    return this.currCopayPayment['amount'] ? parseFloat(this.currCopayPayment['amount'])>0 :false;
  }
}