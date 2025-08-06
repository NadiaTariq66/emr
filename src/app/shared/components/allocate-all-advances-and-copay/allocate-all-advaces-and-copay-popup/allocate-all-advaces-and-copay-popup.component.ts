import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { api_params, ShareDataService, AdvanceSearchTemplateService, SettingService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { PaymentLedgers } from 'src/app/shared/models/PatientPayments/PaymentLedgers';
import {  NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { of, Subscription } from 'rxjs';
import { BillingService } from 'src/app/Billing/billing.service';
import { FormBuilder, Validators } from '@angular/forms';
import { ClaimAdjustments } from 'src/app/shared/models/PatientPayments/ClaimAdjustments';
import { PaymentDetails } from 'src/app/shared/models/PatientPayments/PaymentDetails';
import { AdvancePayments } from 'src/app/shared/models/PatientPayments/AdvancePayments';
@Component({
  selector: 'app-allocate-all-advaces-and-copay-popup',
  templateUrl: './allocate-all-advaces-and-copay-popup.component.html',
  styleUrls: ['./allocate-all-advaces-and-copay-popup.component.css']
})
export class AllocateAllAdvacesAndCopayPopupComponent implements OnInit,OnDestroy {

  //#region " Private Properties "
  @Input('selectedPatient') selectedPatient: {};
  @Input('isPlanBalance') is_plan_balance : '-1';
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
    limit:15,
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
        provider_type:'rendering'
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
        type:'template',
        template_name:'planSearch'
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
  isAnyPaymentToSelect: boolean = false;
  isSelectAll : boolean = false;
  selectedAllocatedPayment = new Map();
  UnappliedPayments = [];
  current_practice_id = localStorage.getItem('current_practice_id');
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
    private fb : FormBuilder,
    private dateParser: NgbDateParserFormatter,
  ) { }

  ngOnInit() {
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
         var paid = parseFloat(element.BillingChargePaymentsDetails.map(p=> p.ledger_account_name == PaymentLedgers.InsurancePayment 
                                                                         || p.ledger_account_name == PaymentLedgers.PatientPayment
                                                                         || p.ledger_account_name == PaymentLedgers.FinanceCharges
                                                                          ? p.paid_amount_debit : 0)
                                                                   .reduce((sum, current)=>parseFloat(sum)+parseFloat(current)));

         var transfers = 0.00;
         paidRows.filter((item,i) => {
          
          if(item.other_transfers)
          {
            var other_transfers = JSON.parse(item.other_transfers);
            other_transfers.forEach(elm => {
                transfers += parseFloat(elm.amount);
            });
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
                  other_transfers.forEach(elm => {
                      transfers += parseFloat(elm.amount);
                  });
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
         var copay = copayRows.map(p=> p.ledger_account_name == PaymentLedgers.Copay ? p.paid_amount_debit : 0)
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
         var copay = copayVoidRows.map(p=> p.ledger_account_name == PaymentLedgers.CopayVoid ? p.paid_amount_credit : 0)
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
         var copay = copayRefundRows.map(p=> p.ledger_account_name == PaymentLedgers.CopayRefund ? p.paid_amount_credit : 0)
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
                                                                          ? p.paid_amount_debit : 0)
                                                                   .reduce((sum, current)=>parseFloat(sum)+parseFloat(current)));

         var transfers = 0.00;
         slidingDiscountRows.filter((item,i) => {
          
          if(item.other_transfers)
          {
            var other_transfers = JSON.parse(item.other_transfers);
            other_transfers.forEach(elm => {
                transfers += parseFloat(elm.amount);
            });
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
          this.initListSettings();
        }
      });
    }






     /******************************************************************************************************* */

  paymentForm = this.fb.group({
    id: ['', []],
    pid: ['', []],
    appointment_id: ['', []],
    encounter_id: ['', []],
    billing_charge_id: ['', []],
    cross_over: [false, []],
    payment_date: [this.getToday(), [Validators.required]],
    created: [this.getToday(), [Validators.required]],
    payment_by: ['', [Validators.required]],
    payment_by_name: ['', []],
    created_by_name: ['', []],
    next_responsibility_id: [null, []],
    claim_control_number: ['', [Validators.maxLength(50)]],
    interest_amount: ['', []],
    billing_claim_id: [null, []],
    era_claim_id: [null, []],
    payment_type_id: [null, [Validators.required]],
    method: ['', []],
    comments: ['', []],
    bank: ['', []],
    check_number: ['', []],
    batch_number: [{value:'', disabled:true}, []],
    payment_batch_id: ['', []],
    check_unpaid_amount: [0.00, []],
    check_amount: ['', []],
    batch_paid_amount: ['', []],
    check_date: [null, []],
    card_number: ['', []],
    card_type_id: [null, []],
    card_type: ['', []],
    card_expiry_date: [null, []],
    is_active: [true, []],
    unapplied_amount: [0.00, []],
    allocated_amount: [0.00, []],
    responsible_party: ['', []],
    ProcedurePayment: this.fb.array([
      this.fb.group({
        id: ['', []],
        billing_charge_procedure_id: ['', []],
        patient_advance_payment_id: ['', []],
        copay_and_advance_id:['', []],
        appointment_id: ['', []],
        charge_id: ['', []],
        patient_payment_id: [null, []],
        next_responsibility_id: [null, []],
        allowed: ['', []],
        co_insurance: ['', []],
        copay: ['', []],
        deductables: ['', []],
        balance: [null, []],
        remaining_balance: ['', []],
        comments: ['', []],
        payment_type: ['', []],
        ledger_account_id: [null, []],
        ledger_account_name: [null, []],
        paid_amount_debit: [null, []],
        paid_amount_credit: [null, []],
        other_transfers: ['', []],
        other_transfersArray_sum: [null, []],
        other_writeOffsArray_sum: [null, []],
        remit_code_id: ['', []],
        is_active: [true, []],
        group_code: ['', []],
        reason_code: ['', []],
        created: ['', []],
        patient_balance: ['', []],
        plan_balance: ['', []],
        next_responsible_party: ['', []],
        is_denied: [false, []],
        other_wo_amount: ['', []],
        other_pr_amount: ['', []],
        transaction_type: ['', []],
        is_other_wo_adjustment: [false, []],
        is_reversal: [false, []],
        is_era_posted: [false, []],



        payment_by_name: ['', []],
        payment_by: ['', []],
        created_by_name: ['', []],
        Is_edit: ['', []],
        otherTransfers_codes: ['', []],
        otherWriteOff_codes: ['', []],
        ids_to_remove: ['', []],
        is_show_denial: [false, []],
        is_other_pr_adjustment: [false, []],
        is_refund: [false, []],
        is_sliding_discount: [false, []],
        is_show_reversal: [false, []],
        expected_fee: ['', []],
        cpt_code: ['', []],
        dos_start: ['', []],
        charge_amount: [null, []],
        paid: ['', []],
        write_off_co45_amount: ['', []],
        write_off_co45_id: ['', []],
        other_transfersArray: [Array<ClaimAdjustments>(), []],
        other_writeOffsArray: [Array<ClaimAdjustments>(), []],
        Payments: [Array<PaymentDetails>(), []],
      })
    ]),
  });
  public get form() {
    return this.paymentForm.controls;
  }
  formSubmitted = false;
  selectedPayment: string = '';
  paymentMethodArray = [];
  getPaymentMethodUtilities() {
    var paramObj = { params: {cache : true} };
    this.paymentMethodArray = [];
    this.settingService.getPaymentMethodUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.paymentMethodArray = Object.assign([],response.data);
        let i=0;
        while(i<this.paymentMethodArray.length){
          if(this.paymentMethodArray[i]['option_id']!= '7' && this.paymentMethodArray[i]['option_id']!= '8'){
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
  selectedPaymentMethod(event: any) {
    this.selectedPayment = event;
    this.isAnyPaymentToSelect = false;
    var method = this.getPaymentMethodTitle(this.selectedPayment);
    if (method && method.toLocaleLowerCase() == "allocate_from_advance") {
      this.getPatientAdvancePaments();
    }
    if (method && method.toLocaleLowerCase() == "allocate_from_copay") {
      this.getPatientCopayments();
    }
  }
  getToday() {
    var d = new Date();
    var newDate = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    return this.dateParser.parse(newDate);
  }
  modal;
  openAllocateAllAdvancesAndCopayPopup(popupRef){
    if(this.selectedPatient && this.selectedPatient["pid"]){
      this.resetPopup();
      this.modal= this.modalService.open(popupRef,{ariaLabelledBy: "modal-basic-title",backdrop: "static",keyboard: false,size: "lg"});
      this.pid = this.selectedPatient["pid"];
      this.setting_storage_key = "patient-payments-list-setting";
      this.searchOptions.fields.splice(
      this.searchOptions.fields.indexOf(
      this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0),1);
      this.searchOptions.url+= '&pid=' + this.pid;
      this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
        this.currentPatient = res;
      });
      this.subscribeFinancialClassStatus();
      this.initListSettings();
      this.setTemplateRefs();
      this.getPaymentMethodUtilities();
    }else{
      this.toasterService.error("Patient is required.");
    }
  }
  resetPopup(){
    this.formSubmitted = false;
    this.form.unapplied_amount.setValue(0.00);
    this.form.allocated_amount.setValue(0.00);
    this.form.payment_type_id.setValue(null);
    this.isAnyPaymentToSelect = false;
    this.selectedAllocatedPayment = new Map();
  }
  //Getting Total UnApplied Amount for a patient
  getPatientAdvancePaments() {
    var paramObj = {
      params: {
        cache: false,
        pid: this.pid,
        use_latest: true
      }
    };
    this.shareData.showHideLoader('show');
    this.isAnyPaymentToSelect = false;
    this.UnappliedPayments = [];
    this.settingService.getAdvancePaymentListing(paramObj).subscribe(res => {
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if (response.code == 0) {

        let unapplied_amount = 0;
        response.data.forEach(element => {
          if(parseFloat(element.balance) > 0){
            unapplied_amount += parseFloat(element.balance);
            this.UnappliedPayments.push({
              id: element.id,
              amount: parseFloat(element.balance).toFixed(2),
              remaining_amount: parseFloat(element.balance).toFixed(2),
              is_copay: false,
              appointment_id: element.appointment_id ? element.appointment_id : '',
              charge_id: element.charge_id,
            });
          }
         
        });
        if(unapplied_amount > 0){
          this.isAnyPaymentToSelect = true;
        }
        this.paymentForm.controls.unapplied_amount.setValue(unapplied_amount.toFixed(2));
        this.paymentForm.controls.allocated_amount.setValue(unapplied_amount.toFixed(2));
      }else{
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getPatientCopayments() {

    var paramObj = {
      params: {
        cache: false,
        pid: this.pid,
        paid:1
      }
    };
    this.shareData.showHideLoader('show');
    this.isAnyPaymentToSelect = false;
    this.UnappliedPayments = [];
    this.billingService.getPatientLedger(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        let unapplied_amount = 0;
        response.data.forEach(element => {
            if(parseFloat(element.balance) > 0){
              unapplied_amount += parseFloat(element.balance);
              this.UnappliedPayments.push({
                id: element.id,
                amount: parseFloat(element.balance).toFixed(2),
                remaining_amount: parseFloat(element.balance).toFixed(2),
                is_copay: true,
                appointment_id: element.appointment_id ? element.appointment_id : '',
                charge_id: element.charge_id,
              });
            }
        });
        if(unapplied_amount > 0){
          this.isAnyPaymentToSelect = true;
        }

        this.paymentForm.controls.unapplied_amount.setValue(unapplied_amount.toFixed(2));
        this.paymentForm.controls.allocated_amount.setValue(unapplied_amount.toFixed(2));
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  
  createPaymentHeader(){
    return {
        id: "",
        pid: this.pid,
        appointment_id: "",
        encounter_id: "",
        billing_charge_id: "",
        cross_over: false,
        payment_date: this.shareData.getToday('Y-M-D'),
        payment_by: -1,
        next_responsibility_id: -1,
        claim_control_number: "",
        interest_amount: "",
        billing_claim_id: null,
        era_claim_id: null,
        payment_type_id: this.form.payment_type_id.value,
        method: this.getPaymentMethodTitle(this.form.payment_type_id.value),
        comments: "",
        bank: "",
        check_number: "",
        batch_number: "",
        payment_batch_id: "",
        check_amount: "",
        batch_paid_amount: "",
        check_date: "",
        card_number: "",
        card_type_id: "",
        card_type: null,
        card_expiry_date: "",
        is_active: true,
        responsible_party: "PA",
        payment_by_plan_id: "-1",
        charge_responsible_party: "",
        next_responsibility: "patient",
        next_responsible_type: "PA",
        payment_detail : []
    }
  }
  createPaymentDetail(){
    return {
      id: null,
      billing_charge_procedure_id: "", //Will be saved
      patient_advance_payment_id: "",  //Will be saved
      copay_and_advance_id: "",       
      appointment_id: "",
      charge_id: "",
      patient_payment_id: "",
      next_responsibility_id: -1,
      allowed: "",
      co_insurance: "",
      copay: "",
      deductables: "",
      balance: "",
      remaining_balance: "",
      comments: "",
      payment_type: "patient_payment",
      ledger_account_id: "",
      ledger_account_name: "",
      paid_amount_debit: "",
      paid_amount_credit: "",
      other_transfers: "",
      remit_code_id: "",
      is_active: true,
      group_code: "",
      reason_code: "",
      patient_balance: "",
      plan_balance: "",
      next_responsible_party: "PA",
      is_denied: false,
      other_wo_amount: "",
      other_pr_amount: "",
      paid : 0,
      transaction_type: "",
      is_other_wo_adjustment: false,
      is_reversal: false,
      is_era_posted: false,
    }
  }
  
  
 
  createPaidPaymentRow(item) {
    let rows: Array<PaymentDetails> = [];
    //  Allocate From Advance Payments
    var method = this.getPaymentMethodTitle(this.form.payment_type_id.value);
    if ((method.toLocaleLowerCase() == "allocate_from_advance" || method.toLocaleLowerCase() == "allocate_from_copay" ) && this.UnappliedPayments.length > 0){
      rows = this.getPaidRowForAdvanceAndCopay(item);
    }
    return rows;
  }

  getPaidRow(item: PaymentDetails) {
    if(item.paid<0 || item.co_insurance<0 || item.copay<0 || item.deductables<0){
      item.paid_amount_credit = item.paid<0 ? -(item.paid) : item.paid; // save as positive amount
      item.paid_amount_debit = 0;
      item.transaction_type = 'refund';
      item.ledger_account_id='0'; // set this to 0 to set ledger account again incase of edit.
    }else{
      item.paid_amount_debit = item.paid;
    }
    item.patient_payment_id = item.patient_payment_id;
    return item;
  }

  getPaidRowForAdvanceAndCopay(payment_detail: PaymentDetails) {
    let rows: Array<PaymentDetails> = [];
    var paid_amount = parseFloat(payment_detail.paid);
    var amounts = this.allocatedAmount(paid_amount);
    //console.log(amounts);
    amounts.forEach(element => {

      for (let i = 0; i < this.UnappliedPayments.length; i++) {
        let item = this.UnappliedPayments[i];

        var payment = Object.assign({}, payment_detail);

        if (element['id'] == item['id'] && paid_amount != 0) {
          var remaining_amount = parseFloat(parseFloat(item['remaining_amount']).toFixed(2));
          if (paid_amount <= remaining_amount) {
            this.UnappliedPayments[i]['remaining_amount'] = remaining_amount - paid_amount;
            payment.paid = paid_amount;
            paid_amount = 0;
          }
          else {
            payment.paid = remaining_amount;
            paid_amount = paid_amount - remaining_amount;
            this.UnappliedPayments[i]['remaining_amount'] = 0;
          }

          if(item.is_copay){
            payment.copay_and_advance_id = item['id']?item['id']:"";
            payment.appointment_id = item['appointment_id'];
            payment.charge_id = item['charge_id']? item['charge_id']: "";
          }
          else
             payment.patient_advance_payment_id = item['id'];

          rows.push(this.getPaidRow(payment));
        }
      }
    });

    //console.log(rows);
    return rows;
  }
  allocatedAmount(amount, index = 0) {
    let result = [];
    for (let i = index; i < this.UnappliedPayments.length; i++) {
      let element = this.UnappliedPayments[i];
      let remaining_amount = parseFloat(parseFloat(element["remaining_amount"]).toFixed(2));
      if (remaining_amount > 0) {
        if (amount <= remaining_amount) {
          result.push(element);
          return result;
        }
        else {
          let amount_ = 0;
          for (let j = 0; j < i + 1; j++) {
            let item = this.UnappliedPayments[j];
            if (item) {
              amount_ += parseFloat(parseFloat(item["remaining_amount"]).toFixed(2));
              result.push(item);
            }
          }

          if (amount <= amount_)
            return result;
          else
            return this.allocatedAmount(amount, i + 1);
        }
      }
    }

    return result;
  }
  validatePaidAmount() {
    let remaining = this.getRemaningUnAllocatedAmount(); 
    this.form.allocated_amount.setValue(remaining.allocated, { emitEvent: false });
  }
 
  getRemaningUnAllocatedAmount() {
    var  total_allocated = this.paymentForm.controls.unapplied_amount.value;
    var applied_amount = this.getAppliedAmount();
    this.restUnappliedPayments();
    return {
      allocated: (total_allocated - applied_amount).toFixed(2),
      total_allocated: total_allocated,
      applied_amount:applied_amount
    }
    
  }

  getAppliedAmount(){

    let applied_amount = 0;
    this.selectedAllocatedPayment.forEach((element, index) => {
      for(let i=0;i<element.payment_detail.length;i++){
        applied_amount += parseFloat(element.payment_detail[i]['paid'] ? element.payment_detail[i]['paid'] : 0);
      }
    });

    return applied_amount;

  }
  restUnappliedPayments() {
    for (let index = 0; index < this.UnappliedPayments.length; index++) {
      this.UnappliedPayments[index]["remaining_amount"] = this.UnappliedPayments[index]["amount"];
    }
  }
  calculateRemainingBalance(element){
    var paid = element.paid_amount_debit ? element.paid_amount_debit : 0.0;
    var co_insurance = element.co_insurance ? element.co_insurance : 0.0;
    var copay = element.copay ? element.copay : 0.0;
    var deductables = element.deductables ? element.deductables : 0.0;
    var WriteOff = element.write_off_co45_amount ? element.write_off_co45_amount : 0.0;
    var WriteOff_Sum = element.other_writeOffsArray_sum ? element.other_writeOffsArray_sum : 0.0;
    var OtherTrasnfers_Sum = element.other_transfersArray_sum ? element.other_transfersArray_sum : 0.0;
    var remaining_balance = (parseFloat(element.balance)) -
    (parseFloat(paid) + parseFloat(WriteOff) + parseFloat(WriteOff_Sum)
      + parseFloat(co_insurance) + parseFloat(copay) + parseFloat(deductables)
      + parseFloat(OtherTrasnfers_Sum)
    );
    remaining_balance = isNaN(remaining_balance) ? 0.00 : remaining_balance;
    remaining_balance = remaining_balance.toFixed(2) == '-0.00' ? 0 : remaining_balance;
    element["remaining_balance"] = remaining_balance.toFixed(2);
  }
  removeExtraKeys(PaymentObj) {

    delete PaymentObj.payment_by_name;
    delete PaymentObj.created_by_name;
    delete PaymentObj.ProcedurePayment;
    delete PaymentObj.unapplied_amount;
    delete PaymentObj.allocated_amount;
    delete PaymentObj.check_unpaid_amount;
    PaymentObj.payment_detail.forEach((element, i) => {

      delete PaymentObj.payment_detail[i].cpt_code;
      delete PaymentObj.payment_detail[i].dos_start;
      delete PaymentObj.payment_detail[i].charge_amount;
      //delete PaymentObj.payment_detail[i].balance;
      delete PaymentObj.payment_detail[i].other_transfersArray_sum;
      delete PaymentObj.payment_detail[i].other_writeOffsArray_sum;
      delete PaymentObj.payment_detail[i].other_transfersArray;
      delete PaymentObj.payment_detail[i].other_writeOffsArray;
      delete PaymentObj.payment_detail[i].Payments;
      delete PaymentObj.payment_detail[i].paid;
      delete PaymentObj.payment_detail[i].write_off_co45_amount;
      delete PaymentObj.payment_detail[i].created_by_name;
      // delete PaymentObj.payment_detail[i].created;
      delete PaymentObj.payment_detail[i].payment_by_name;
      delete PaymentObj.payment_detail[i].payment_by;
      delete PaymentObj.payment_detail[i].write_off_co45_id;
      delete PaymentObj.payment_detail[i].Is_edit;
      delete PaymentObj.payment_detail[i].otherTransfers_codes;
      delete PaymentObj.payment_detail[i].otherWriteOff_codes;
      delete PaymentObj.payment_detail[i].ids_to_remove;
      delete PaymentObj.payment_detail[i].is_show_denial;
      delete PaymentObj.payment_detail[i].is_other_pr_adjustment;
      delete PaymentObj.payment_detail[i].is_refund;
      delete PaymentObj.payment_detail[i].is_sliding_discount;
      delete PaymentObj.payment_detail[i].is_show_reversal;
      delete PaymentObj.payment_detail[i].expected_fee;
    });
  }
  selectPayment(billingCharge,evt,isSelectAll=false){
    if((evt && evt.target.checked) || isSelectAll){
      let allocated_amount = this.form.allocated_amount.value;
      if(allocated_amount<=0){
        if(!isSelectAll){
          evt.target.checked = false;
          this.toasterService.error("Unapplied amount is fully allocated.");
          return 0;
        }else{
          return -1;
        }
      }
      if(billingCharge.patient_balance<0){
        if(!isSelectAll){
          evt.target.checked = false;
          this.toasterService.error("Patient balance is invalid.");
        }
        return 0;
      }

      let paymentHeader = this.createPaymentHeader();
      paymentHeader['billing_charge_id'] = billingCharge['id'];
      paymentHeader['charge_responsible_party'] = billingCharge['responsible_party'];
      billingCharge.BillingChargeProcedure.forEach(element => {

        let newPaymentDetail = this.createPaymentDetail();
        this.validatePaidAmount();
        let allocated_amount = parseFloat(this.form.allocated_amount.value);
        element.patient_balance = parseFloat(element.patient_balance);
        newPaymentDetail.billing_charge_procedure_id = element.id;
        if(element.patient_balance<=allocated_amount){
          newPaymentDetail.paid = element.patient_balance;
        }else{
          newPaymentDetail.paid = allocated_amount;
        }
        if (newPaymentDetail.paid != 0 ) {
          this.createPaidPaymentRow(newPaymentDetail).forEach(item => {
            paymentHeader.payment_detail.push(item);
          });
          this.selectedAllocatedPayment.set(billingCharge['id'],paymentHeader);
        }
      });
      this.validatePaidAmount();
    }else{
      this.selectedAllocatedPayment.delete(billingCharge['id']);
      this.validatePaidAmount();
    }
  }
  
  selectAll(evt){
    if(evt && evt.target.checked){
      for(let i=0;i<this.patientPaymentsList.length;i++){
        let pay_status = this.selectPayment(this.patientPaymentsList[i],null,true);
        if(pay_status == -1){
          break;
        }
      }
    }else{
      this.selectedAllocatedPayment.clear();
      this.validatePaidAmount();
    }
  }
  allocateCopayAndAdvancesData(){
    this.formSubmitted = true;
    let formObj = [];
    let selected_billing_charge_ids = [];
    if(this.form.payment_type_id.value && this.selectedAllocatedPayment.size>0){
      this.selectedAllocatedPayment.forEach((payment, billing_charge_id) => {
        if(payment && payment['payment_detail'] && payment['payment_detail'].length>0){
          this.removeExtraKeys(payment);
          formObj.push(payment);
          selected_billing_charge_ids.push(billing_charge_id);
        }
      });
      if(formObj.length>0){
        var paramObj = {
          params: {
            payment_by_id: -1,
            billing_charge_id:selected_billing_charge_ids.join(","),
            patient_payment_id: null,
            is_edit_mode: false
          }
        };
        this.shareData.showHideLoader('show');
        this.settingService.getMultipleChargeProceduresBalances(paramObj).subscribe(res=>{
          let response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code == 0){
            let procedureBalanceList = response.data && response.data['final_procedures_balances']? response.data['final_procedures_balances'] : [];
            for(let i=0;i<formObj.length;i++){
              for(let j=0;j<formObj[i]['payment_detail'].length;j++){
                for(let k=0;k<procedureBalanceList.length;k++){
                  if(formObj[i]['payment_detail'][j]['billing_charge_procedure_id'] == procedureBalanceList[k]['billing_charge_procedure_id'] && formObj[i]['billing_charge_id'] == procedureBalanceList[k]['billing_charge_id']){
                    formObj[i]['payment_detail'][j]['balance'] = procedureBalanceList[k]['balance'];
                    this.calculateRemainingBalance(formObj[i]['payment_detail'][j]);
                    break;
                  }
                }
              }
            }
            this.saveMultiplePatientPayments(formObj);
          }else{  
            this.shareData.showHideLoader('hide');
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.error.message?err.error.message : err.message);
        });
      }
    }else{
      if(!this.form.payment_type_id.value){
        this.toasterService.error("Payment method is required.");
      }else if(!this.isAnyPaymentToSelect){
        var method = this.getPaymentMethodTitle(this.selectedPayment);
        if (method && method.toLocaleLowerCase() == "allocate_from_advance") {
          this.toasterService.error("Balance must be greater than zero.");
        }else if (method && method.toLocaleLowerCase() == "allocate_from_copay") {
          this.toasterService.error("Balance must be greater than zero.");
        }
      }else if(this.selectedAllocatedPayment.size<=0){
        this.toasterService.error("Please select any record.");
      }
    }
  }
  saveMultiplePatientPayments(PaymentObj){
    this.shareData.showHideLoader('show');
    this.settingService.saveMultiplePatientPayments(PaymentObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.shareData.showHideLoader('hide');
        this.toasterService.success(response.msg);
        this.formSubmitted = false;
        this.selectedAllocatedPayment.clear();
        this.isSelectAll = false;
        this.searchChargesForPayments();
        this.selectedPaymentMethod(this.form.payment_type_id.value);
        this.shareData.setUpdatedPatientPID(this.pid);
      } else {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  
}
