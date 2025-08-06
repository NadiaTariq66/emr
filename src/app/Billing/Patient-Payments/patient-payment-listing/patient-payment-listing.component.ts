import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy, Input, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { api_params, ShareDataService, AdvanceSearchTemplateService, SettingService } from 'src/app/shared';
import { environment, pagination_setting } from 'src/environments/environment';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { PaymentLedgers } from 'src/app/shared/models/PatientPayments/PaymentLedgers';
import {  NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-patient-payment-listing',
  templateUrl: './patient-payment-listing.component.html',
  styleUrls: ['./patient-payment-listing.component.css']
})
export class PatientPaymentListingComponent implements OnInit,OnDestroy {

  //#region " Private Properties "
  currentPracticeID = localStorage.getItem('current_practice_id');
  loggedInUserID = localStorage.getItem('user_id');
  @Input('isPlanBalance') is_plan_balance : '';
  @Input('pid') pid : '';
  @ViewChild('PaymentPopup') PaymentPopup;
  btnQuickLinksStatus = false;
  patientPaymentsList=[];
  templateSubscription;
  searchType : string = 'all';
  patientPaymentSearchField: string='';
  paymentCollapsible : Array<any> = [false];
  searchForm:any;
  ChargeId=0;
  patient_id="";
  isDental=false;
  paramSubscription;
  popupSettings:any = {
    view:'popup'
  };
  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }
  
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit,
    response :'detailed'
  };
  chargeProcedures = {
    total_charge_amount:'',
    Procedures:[]
  };
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_CHARGE_LISTING_URL + '?is_payments_info_required=1',
    fields: [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch'
      },
      { 
        label:'Rendering Provider',
        name:'provider',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        provider_type:'rendering',
        isMultiple:true
      },
      {
        type:'multiselect',
        name:'payment_status',
        label:'Status',
        value:'',
        lookupUrl:'GET_UTILITIES_PAYMENT_STATUSES_URL'
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        params:{
        response:'detailed',
        self_pay_required: true,
        ipms:true,
        plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      { 
        label:'Payment By',
        name:'payment_by',
        value:'',
        type:'template',
        template_name:'planSearch'
      },
      
      {
        type:'lookup',
        name:'priority',
        label:'Priority',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL'
      },
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
                from_date:{name:'dos_from',label:'DOS From', type:'datepicker'},
                to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true}
              }
      },
      {
        type:'combo',
        name:'balance',
        label:'Plan Balance',
        fields:{
          min_balance:{name:'min_balance',label:'Min. Plan Balance', type:'balance'},
          max_balance:{name:'max_balance',label:'Max. Plan Balance', type:'balance',disabled : true}
        }
      },
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
 {
      type:'lookup',
      name:'category',
      label:localStorage.getItem('current_practice_id') == '165'? 'Financial Class' : 'Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      model : 'id',
      api : {
        excluded_items : localStorage.getItem('current_practice_id') == '165'? this.shareData.SMC_Excluded_Plan_Categories() : '',
      }
    },
   {
      type:'lookup',
      name:'sub_category',
      label:'Managed Care Plan Type',
      options: [],
      lookupUrl: 'GET_MCR_PLAN_TYPE_URL',
      model : 'option_id'
    },
       { 
        label:'Location',
        name:'location',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        params:{
          response : 'detailed',
          all : true,
          ...(this.currentPracticeID === '165' ? { active: 1 } : {})
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
  ]};
  WriteOffReasonCodes = ["1","2","3"];
  WriteOffGroupCodes = ["PR"];
  OtherTrasnfersReasonCodes = ["1","2","3"];
  OtherTrasnfersGroupCodes = ["CO","OA","PI","OTH"];

  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  selectedIndex = -1
  setting_storage_key = "payments-list-setting";
  patientSubscription;
  currentPatient = null;
  isPaginationCounterEnabled:boolean=false;
  //#endregion " Private Properties "

  //#region " Constructor and Component Hooks "

  constructor(
    private router : Router,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private settingService : SettingService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    private route : ActivatedRoute ,
  ) { }

  ngOnInit() {
    this.isPaginationCounterEnabled=this.shareData.isPaginationCounterEnabled();
    if(this.isPaginationCounterEnabled){
      this.pagination.limit = 100;
      this.advancedSearchParams.limit = 100;
    }else{
      this.pagination.limit = this.pagination.limit;
      this.advancedSearchParams.limit = this.pagination.limit;
    }
    if(this.router.url.indexOf('/patient/')>-1)
    {
      //this.pid = localStorage.getItem('pid');
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id ? param.id : this.pid;
      });

      this.setting_storage_key = `patient-payments-list-setting-${this.pid}`;
      /*1-Remove Patient Control from Advance Search Options when 
          Charges is opened from Patient Screen.
        2-Only Selected Patient's Charges will.*/
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0)
        ,1);
        this.searchOptions.url+= '&pid=' + this.pid;
        this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
          this.currentPatient = res;
        });
    }
    this.subscribeFinancialClassStatus();
    this.setTemplateRefs();
  }

  ngOnDestroy(){
    if(this.paramSubscription) {
      this.paramSubscription.unsubscribe();
    }
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData(this.setting_storage_key);
    }
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
  }

  //#endregion " Constructor and Component Hooks "

  //#region " Private Methods "

  initListSettings(){
    this.listSetting = this.shareData.getLocalData(this.setting_storage_key)?this.shareData.getLocalData(this.setting_storage_key) : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && limit){
      this.pagination.limit = limit;
    }
    if(this.is_plan_balance){
      this.searchOptions.url+= '&is_plan_balance=' + this.is_plan_balance;
    }

    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.searchType = 'keyword';
      this.patientPaymentSearchField = this.listSetting['keyword'];
      this.searchChargesForPayments(page,true);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchChargesForPayments(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }

  searchChargesForPayments(currPage = 1,searchKeyword = false){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        is_payments_info_required : '1'
      }
    }
    if(searchKeyword && this.patientPaymentSearchField)
      paramObj.params['keyword'] = this.patientPaymentSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.patientPaymentSearchField)) : '';
    
    if(this.pid)
       paramObj.params['pid'] = this.pid;
    
    if(this.is_plan_balance){
      paramObj.params['is_plan_balance'] = this.is_plan_balance; 
    }
   
    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.patientPaymentsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.patientPaymentsList = response.data;
          this.setPaymentHeaders();
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  setPaymentHeaders()
  {
    this.patientPaymentsList.forEach(charge => {

      charge["PaymentHeaders"] = [];
      if(charge["BillingChargePayments"]){
      charge["BillingChargePayments"].forEach(element => {
        
        var paidRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.InsurancePayment || p.ledger_account_name == PaymentLedgers.PatientPayment || p.ledger_account_name == PaymentLedgers.FinanceCharges);
        var copayRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.Copay);
        var copayVoidRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.CopayVoid);
        var copayRefundRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.CopayRefund);
        var paidRefundRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.InsurancePaymentRefund || p.ledger_account_name == PaymentLedgers.PatientPaymentRefund);
        var slidingDiscountRows = element.BillingChargePaymentsDetails.filter(p=> p.ledger_account_name == PaymentLedgers.PatientSlidingDiscount);

       if(paidRows.length>0)
       {
        
        var paid = parseFloat(element.BillingChargePaymentsDetails.map(p => p.ledger_account_name == PaymentLedgers.InsurancePayment ||
                                                                            p.ledger_account_name == PaymentLedgers.PatientPayment ||
                                                                            p.ledger_account_name == PaymentLedgers.FinanceCharges
                                                                            ? (p.paid_amount_debit ? parseFloat(p.paid_amount_debit) : 0): 0)
                                                                            .reduce((sum, current) => parseFloat(sum) + parseFloat(current), 0));
      

         var transfers = 0.00;
         paidRows.filter((item,i) => {
          
          if(item.other_transfers)
          {
            var other_transfers = JSON.parse(item.other_transfers);
            if(Array.isArray(other_transfers)){
              other_transfers.forEach(elm => {
                transfers += parseFloat(elm.amount);
              });
            }
          } 
          if(item.co_insurance){
            transfers += parseFloat(item.co_insurance);
          }
          if(item.copay){
            transfers += parseFloat(item.copay);
          }
          if(item.deductables){
            transfers += parseFloat(item.deductables);
          }
         });

         var writeOffs = 0.00;
         element.BillingChargePaymentsDetails.filter(item => {
            if(item.group_code && item.reason_code
              && item.ledger_account_name != PaymentLedgers.Copay
              && this.WriteOffGroupCodes.indexOf(item.group_code) == -1 
              && this.WriteOffReasonCodes.indexOf(item.reason_code) == -1 )
            {
              writeOffs += this.getAmount(item.paid_amount_debit,item.paid_amount_credit);
            }
         });

         var prWriteOffs = 0.00;
         element.BillingChargePaymentsDetails.filter(item => {
            if(item.group_code && item.reason_code && item.ledger_account_name == PaymentLedgers.PR45)
            {
              prWriteOffs += this.getAmount(item.paid_amount_debit,item.paid_amount_credit);
            }
         });

         var payment_by_name =  element.payment_by == "-1" ? "Patient" : element.payment_by_name ;
         var IsAdvance = element.BillingChargePaymentsDetails.find(p=>p.patient_advance_payment_id && p.patient_advance_payment_id > 0);
         var IsFinancialCharge = element.BillingChargePaymentsDetails.find(p=>p.ledger_account_name == PaymentLedgers.FinanceCharges);

         charge["PaymentHeaders"].push({
               id : element.id,
               payment_date : element.payment_date,
               payment_by : payment_by_name,
               paid : paid ? paid.toFixed(2) : '0.00',
               transfers : transfers ? transfers.toFixed(2) : '0.00',
               writeOffs : writeOffs ? writeOffs.toFixed(2) : '0.00',
               prWriteOffs : prWriteOffs ? prWriteOffs.toFixed(2) : '0.00',
               user_name : element.created_by_name,
               billing_charge_id: element.billing_charge_id,
               payment_id : element.id,
               IsAdvance : IsAdvance ? true : false,
               IsCopay:false,
               is_refund: false,
               is_sliding_discount : false,
               created: element.created,
               IsFinancialCharge : IsFinancialCharge? true : false,
         });
       }
      
       if(paidRefundRows.length>0){

          var paid = parseFloat(element.BillingChargePaymentsDetails.map(p=> p.ledger_account_name == PaymentLedgers.InsurancePaymentRefund 
                      || p.ledger_account_name == PaymentLedgers.PatientPaymentRefund
                      ? -(p.paid_amount_credit) : 0)
                .reduce((sum, current)=>parseFloat(sum)+parseFloat(current)));

            var transfers = 0.00;
            paidRefundRows.filter((item,i) => {

                if(item.other_transfers)
                {
                  var other_transfers = JSON.parse(item.other_transfers);
                  if(Array.isArray(other_transfers)){
                    other_transfers.forEach(elm => {
                      transfers += parseFloat(elm.amount);
                    });
                  }
                } 
                if(item.co_insurance){
                  transfers += parseFloat(item.co_insurance);
                }

                if(item.copay){
                  transfers += parseFloat(item.copay);
                }
                
                if(item.deductables){
                  transfers += parseFloat(item.deductables);
                }
            });

            var writeOffs = 0.00;
            element.BillingChargePaymentsDetails.filter(item => {
                if(item.group_code && item.reason_code
                    && item.ledger_account_name != PaymentLedgers.Copay
                    && this.WriteOffGroupCodes.indexOf(item.group_code) == -1 
                    && this.WriteOffReasonCodes.indexOf(item.reason_code) == -1 )
                {
                  writeOffs += this.getAmount(item.paid_amount_debit,item.paid_amount_credit);
                }
            });

            var payment_by_name =  element.payment_by == "-1" ? "Patient" : element.payment_by_name ;
            var IsAdvance = element.BillingChargePaymentsDetails.find(p=>p.patient_advance_payment_id && p.patient_advance_payment_id > 0);
            charge["PaymentHeaders"].push({
                    id : element.id,
                    payment_date : element.payment_date,
                    payment_by : payment_by_name,
                    paid : paid ? paid.toFixed(2) : '0.00',
                    transfers : transfers ? transfers.toFixed(2) : '0.00',
                    writeOffs : writeOffs ? writeOffs.toFixed(2) : '0.00',
                    prWriteOffs : '0.00',
                    user_name : element.created_by_name,
                    billing_charge_id: element.billing_charge_id,
                    payment_id : element.id,
                    IsAdvance : IsAdvance ? true : false,
                    IsCopay:false,
                    is_refund: true,
                    is_sliding_discount:false,
                    created: element.created,
                });

       }

       if(copayRows.length>0)
       {
         var copay = copayRows.map(p=> p.ledger_account_name == PaymentLedgers.Copay ? (p.paid_amount_debit !== null ? parseFloat(p.paid_amount_debit) : 0) : 0)
         .reduce((sum, current) =>   parseFloat(sum) + parseFloat(current));

         charge["PaymentHeaders"].push({
           payment_date : element.payment_date,
           payment_by : "Copay",
           paid : copay ? parseFloat(copay).toFixed(2) : '0.00',
           transfers : '0.00',
           writeOffs : '0.00',
           prWriteOffs : '0.00',
           user_name : element.created_by_name,
           billing_charge_id: element.billing_charge_id,
           payment_id : element.id,
           IsAdvance : false,
           IsCopay:true,
           is_refund: false,
           is_sliding_discount:false,
           created: element.created,
         });
       }
       if(copayVoidRows && copayVoidRows.length>0)
       {
         var copay = copayVoidRows.map(p=> p.ledger_account_name == PaymentLedgers.CopayVoid ? (p.paid_amount_credit?p.paid_amount_credit : 0) : 0)
         .reduce((sum, current) =>   parseFloat(sum) + parseFloat(current));

         charge["PaymentHeaders"].push({
           payment_date : element.payment_date,
           payment_by : "Copay Void",
           paid : copay ? ('-' + parseFloat(copay).toFixed(2)) : '-0.00',
           transfers : '0.00',
           writeOffs : '0.00',
           prWriteOffs : '0.00',
           user_name : element.created_by_name,
           billing_charge_id: element.billing_charge_id,
           payment_id : element.id,
           IsAdvance : false,
           IsCopay:true,
           payment_type_label : 'Credit',
           is_refund: false,
           is_sliding_discount:false,
           created: element.created,
         });
       }
       if(copayRefundRows && copayRefundRows.length>0)
       {
         var copay = copayRefundRows.map(p=> p.ledger_account_name == PaymentLedgers.CopayRefund ? (p.paid_amount_credit?p.paid_amount_credit : 0) : 0)
         .reduce((sum, current) =>   parseFloat(sum) + parseFloat(current));

         charge["PaymentHeaders"].push({
           payment_date : element.payment_date,
           payment_by : "Copay Refund",
           paid : copay ? ('-' + parseFloat(copay).toFixed(2)) : '-0.00',
           transfers : '0.00',
           writeOffs : '0.00',
           prWriteOffs : '0.00',
           user_name : element.created_by_name,
           billing_charge_id: element.billing_charge_id,
           payment_id : element.id,
           IsAdvance : false,
           IsCopay:true,
           payment_type_label : 'Credit',
           is_refund: false,
           is_sliding_discount:false,
           created: element.created,
         });
       }

       if(slidingDiscountRows && slidingDiscountRows.length>0)
       {

         var paid = parseFloat(element.BillingChargePaymentsDetails.map(p=> p.ledger_account_name == PaymentLedgers.PatientSlidingDiscount
                                                                          ? (p.paid_amount_debit?parseFloat(p.paid_amount_debit) : 0) : 0)
                                                                   .reduce((sum, current)=>parseFloat(sum)+parseFloat(current)));

         var transfers = 0.00;
         slidingDiscountRows.filter((item,i) => {
          
          if(item.other_transfers)
          {
            var other_transfers = JSON.parse(item.other_transfers);
            if(Array.isArray(other_transfers)){
              other_transfers.forEach(elm => {
                transfers += parseFloat(elm.amount);
              });
            }
          } 
          if(item.co_insurance){
            transfers += parseFloat(item.co_insurance);
          }
          if(item.copay){
            transfers += parseFloat(item.copay);
          }
          if(item.deductables){
            transfers += parseFloat(item.deductables);
          }
         });

         var writeOffs = 0.00;
         element.BillingChargePaymentsDetails.filter(item => {
            if(item.group_code && item.reason_code
              && item.ledger_account_name != PaymentLedgers.Copay
              && this.WriteOffGroupCodes.indexOf(item.group_code) == -1 
              && this.WriteOffReasonCodes.indexOf(item.reason_code) == -1 )
            {
              writeOffs += this.getAmount(item.paid_amount_debit,item.paid_amount_credit);
            }
         });

         var payment_by_name =  element.payment_by == "-1" ? "Patient" : element.payment_by_name ;
         var IsAdvance = element.BillingChargePaymentsDetails.find(p=>p.patient_advance_payment_id && p.patient_advance_payment_id > 0);

         charge["PaymentHeaders"].push({
               id : element.id,
               payment_date : element.payment_date,
               payment_by : payment_by_name,
               paid : paid ? paid.toFixed(2) : '0.00',
               transfers : transfers ? transfers.toFixed(2) : '0.00',
               writeOffs : writeOffs ? writeOffs.toFixed(2) : '0.00',
               prWriteOffs : '0.00',
               user_name : element.created_by_name,
               billing_charge_id: element.billing_charge_id,
               payment_id : element.id,
               IsAdvance : IsAdvance ? true : false,
               IsCopay:false,
               is_refund: false,
               payment_type_label : 'SC Discount',
               is_sliding_discount : true,
               created: element.created,
         });
       }

      });
      }
   });
  }

  getAmount(debit,credit){
    debit = Number(debit)>0 ? debit : 0;
    credit = Number(credit)>0 ? credit : 0;
    return parseFloat(debit) - parseFloat(credit);
  }

  // searchPatientPayments()
  // {
  //   var paramObj = {
  //     params : {
  //       page : this.pagination.currentPage,
  //       start : '0',
  //       limit : this.pagination.limit,
  //       //response : 'detailed',
  //     }
  //   }
  //   this.shareData.showHideLoader('show');
  //   this.settingService.getPatientPaymentsListing(paramObj).subscribe(res=>{
  //   var response = res['response'];
  //   this.shareData.showHideLoader('hide');
  //   this.patientPaymentsList = [];
  //     if(response.code==0){
  //       this.pagination.collectionSize = response['meta']['count'];
  //       if(response.data){
  //         this.patientPaymentsList = response.data;
  //       }
  //     }else{
  //     this.toasterService.error(response.msg);
  //     }
  //   },err=>{
  //   this.shareData.showHideLoader('hide');
  //   this.toasterService.error(err.message);
  //   });
  // }

  //#endregion " Private Methods "

  //#region " Helper Methods "

   /**************************
        Sorting
   *************************/


  openCharge(popupRef,chargeId,appointment_type_id)
  {
    this.ChargeId = chargeId;
    this.isDental = appointment_type_id == '2' ? true : false;
    this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    this.popupSettings.modal = this.popupSettings.modalAdd;
  }

  openFollowUpNotes(popupRef,chargeId,pid)
  {
    this.ChargeId = chargeId;
    this.patient_id = pid;
    this.popupSettings.PopUpmodal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }
  onFollowUpUpdate(event)
  {
      if(event.status && event.is_note_added && this.ChargeId)
      {
        this.patientPaymentsList.filter(p=>p.id==this.ChargeId).map(p=>p.is_follow_up_notes=1);
      }
  }
  sortTable(prop: string,currOrder) {
    this.order = [];
    if(currOrder){
      this.order[prop] = currOrder;

    }else{
      this.order[prop] = -1;
    }
    this.path = prop.split('.')
    this.order[prop] = this.order[prop] * (-1); // change order
    return false; // do not reload
  }
  /****************************************/

  setListSettings(id=null){
    this.listSetting.id = id ? id : this.listSetting.id;
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.patientPaymentSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData(this.setting_storage_key,this.listSetting);
  }

  addPayment(payment){

    if(this.is_plan_balance){
      this.ChargeId = payment.id;
      this.popupSettings.modalAdd = this.modalService.open(this.PaymentPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
      this.popupSettings.modal = this.popupSettings.modalAdd;
    }
    else{
      this.setListSettings(payment.id);
      if(this.pid){
        this.router.navigate(['/patient/'+ this.pid +'/billing/patient-payment'], { queryParams: { id:  payment.id ,returnTo:'patient-payments' } });
      }
      else{
        this.router.navigate(['/billing/patient-payment'], { queryParams: { id: payment.id } });
      }
    }
    
  }

  editPayment(item){

    this.setListSettings(item.payment_id);
    this.shareData.setLocalData("current-patient-payment", { payment_id : item.payment_id });

    if(this.is_plan_balance){
      this.ChargeId = item.billing_charge_id;
      this.popupSettings.modalAdd = this.modalService.open(this.PaymentPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
      this.popupSettings.modal = this.popupSettings.modalAdd;
    }
    else{
      if(this.pid){
        this.router.navigate(['/patient/'+ this.pid +'/billing/patient-payment'], { queryParams: { id: item.billing_charge_id ,returnTo:'patient-payments' } });
      }
      else{
        this.router.navigate(['/billing/patient-payment'], { queryParams: { id: item.billing_charge_id } });
      }
    }
  }

  getFormObject(formData){
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchChargesForPayments();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.pagination.collectionSize = res['meta']['count']
        this.patientPaymentsList = res.data;
        this.setPaymentHeaders();
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}

      }else if(res.code == -1){
        this.patientPaymentsList = [];
        this.toasterService.error(res.msg);
      }
    }
  }

  setTemplateRefs(){

    this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
      this.searchOptions,
      this.resolver,
      this.containerRef)
      .subscribe(res=>{
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }

  removePatientPaymentAlert(payment,item , popupRef){

    var paramObj = { billing_charge_id : item.billing_charge_id , id : item.id };
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.removePayment(payment,item , paramObj);
      }
    });
    
  }

  removePayment(payment,item , paramObj){
    this.shareData.showHideLoader('show');
    this.settingService.removePatientPayment(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
      if(response.code==0){

        // var index = payment.PaymentHeaders.indexOf(item);
        // if(index > -1 )
        //   payment.PaymentHeaders.splice(index,1);
        this.loadChargeListing(this.pagination.page);

        this.toasterService.success(response.msg);
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  openChargeDetail(charge,popupRef)
  {

    this.chargeProcedures.Procedures = charge['BillingChargeProcedure'];
    this.chargeProcedures.total_charge_amount = parseFloat(charge['total_charge_amount']? charge['total_charge_amount'] : '0.00').toFixed(2);

    this.chargeProcedures.Procedures.forEach(element => {
      element['total_amount'] = parseFloat(element['charge_amount']? element['charge_amount']: 0) * parseInt(element['unit']?element['unit']:1);
      element['total_amount'] = parseFloat(element['total_amount']).toFixed(2);
    });
    

    this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  }
  
  openBulkPayments(popupRef){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
  }

  //#endregion " Helper Methods "

  //#region " Pagination Methods "

  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }

  loadChargeListing(pageNo){
    if(this.searchType=='all'){
      this.searchChargesForPayments(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchChargesForPayments(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  //#endregion " Pagination Methods "

  //#region " KeyWords Search Methods "

  checkKeywordSearch(event){
    if(this.patientPaymentSearchField=="" && event.key!="Enter"){
      this.searchChargesForPayments(1,true);
    }
  }
  
  clearKeywordSearch(){
    this.patientPaymentSearchField="";
    this.searchChargesForPayments(1,true);
  }

  searchkeywordPatientPayments(reset:boolean = false){

    
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      this.resetPagination();
    }

    this.searchChargesForPayments(1,true);

    // var paramObj = {
    //   params : {
    //     page : this.pagination.currentPage,
    //     start : '0',
    //     limit : this.pagination.limit,
    //     keyword : this.shareData.convertDate(this.shareData.parseIfDate(this.patientPaymentSearchField)),
    //     response :'detailed'
    //   }
    // }
    // this.shareData.showHideLoader('show');
    // this.settingService.getPatientPaymentListingByKeyword(paramObj).subscribe(res=>{
    //   var response = res['response'];
    // this.shareData.showHideLoader('hide');

    //   this.patientPaymentsList = [];
    //   if(response.code==0){
    //     this.pagination.collectionSize = response['meta']['count']
    //     if(response.data){
    //       this.patientPaymentsList = response.data;

    //     }
    //   }
    //   else
    //   {
    //     this.pagination.collectionSize = 0;
    //   }
    // },err=>{
    //   this.shareData.showHideLoader('hide');
    //   this.toasterService.error(err.message);
    // });
  }

  //#endregion " KeyWords Search Methods "

    financialClassSubscription : Subscription;
    isFinancialClassEnabled : boolean = false;
    subscribeFinancialClassStatus(){
      this.financialClassSubscription = this.shareData.financialClassStatusObs.subscribe(status=>{
        this.isFinancialClassEnabled = status;
        console.log('isFinancialClassEnabled:',this.isFinancialClassEnabled);
        if(this.isFinancialClassEnabled){
          this.searchOptions.fields.push({
            type:'lookup',
            name:'financial_clause',
            model : 'title',
            label:localStorage.getItem('current_practice_id') == '165'? 'Category' : 'Financial Class',
            options: [],
            lookupUrl:'GET_FINANCIAL_CLASS_TEXT_UTILITIES',
            any_date_required:false,
            params:{
              cache:true,
            },
            api : {
              multiple : false,
              closeOnSelect : true,
              clearSearchOnAdd : true,
            }
          });
        }
        this.initListSettings();
      });
    }
    manualPageLimit(evt){
      let page_limit = evt;
      if(page_limit){
        page_limit = parseInt(page_limit);
      }else{
        page_limit = 100;
      }
      this.advancedSearchParams.limit = page_limit,
      this.pagination.limit = page_limit;
      if(this.searchType != 'advanced'){
        this.searchChargesForPayments(this.pagination.page);
      }else{
        this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
      } 
    }
    get IS_DESTINY_PRACTICE(){
      if(((environment.name == 'local' || environment.name == 'production') && this.currentPracticeID=='1242')){
        return true;
      }else{
        return false;
      }
    }
}
