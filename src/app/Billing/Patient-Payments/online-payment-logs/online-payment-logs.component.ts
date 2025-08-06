import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { api_params, ShareDataService, AdvanceSearchTemplateService, SettingService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { PaymentLedgers } from 'src/app/shared/models/PatientPayments/PaymentLedgers';
import {  NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OnlinePaymentService } from 'src/app/shared/components/online-payment/online-pay.service';

@Component({
  selector: 'app-online-payment-logs',
  templateUrl: './online-payment-logs.component.html',
  styleUrls: ['./online-payment-logs.component.css']
})
export class OnlinePaymentLogsComponent implements OnInit,OnDestroy {

  //#region " Private Properties "

  onlinePaymentLogList=[];
  templateSubscription;
  searchType : string = 'all';
  searchField: string='';
  collapsible : Array<any> = [false];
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
  };

  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PAYMENT_LOGS_URL,
    fields: [
      {
        type:'combo',
        name:'dates',
        label:'Transaction Dates',
        fields:{
          from_date:{name:'transaction_start_date',label:'Transaction Date From', type:'datepicker'},
          to_date:{name:'transaction_end_date',label:'Transaction Date To', type:'datepicker',disabled : true}
        }
      },
      {label:'Transaction ID',name:'transaction_id',value:'',type:'text'},
      { 
        label:'Payment By',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        template_label:'Payment By'
      },
      {
        type:'select',
        name:'payment_method',
        label:'Payment Method',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Card',value:'card'},
          {label:'Bank',value:'bank'},
          {label:'Cash',value:'cash'},
          {label:'Gift Card',value:'giftcard'},
        ]
      },
      {label:'Card Holder Name',name:'customer_name',value:'',type:'text'},
      {
        name:'user_id',
        label:'User',
        type:'template',
        isUser:true,
        template_name:'providerTemplate',
        // isMultiple : true
      },
      
      {label:'Amount',name:'total',value:'',type:'number'},
      {
        type:'select',
        name:'transaction_type',
        label:'Transaction Type',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Charge',value:'charge'},
          {label:'Void',value:'void'},
          {label:'Refund',value:'refund'},
          // {label:'Credit',value:'credit'},
          // {label:'Pre Auth',value:'pre_auth'},
          // {label:'Capture',value:'capture'}
        ]
      },
      {
        type:'select',
        name:'payment_type',
        label:'Payment Type',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Copay',value:'copay'},
          {label:'Advance',value:'advance'},
          {label:'Patient Pay',value:'patientpay'},
        ]
      },
      {
        type:'select',
        name:'card_type',
        label:'Card Type',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Visa',value:'visa'},
          {label:'Master Card',value:'mastercard'},
          {label:'Discover',value:'discover'},
          {label:'Other',value:'other'},
        ]
      },
      {label:'Routing Number',name:'routing_number',value:'',type:'text'},
      
      {
        type:'select',
        name:'success',
        label:'Transaction Status',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Approved',value:'true'},
          {label:'Failed',value:'false'}
        ]
      },
      {
        label:'Plan Name',
        name:'plan_name',
        value:null,
        type:'text',
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        provider_type:'rendering'
      },
      {
        type:'checkbox',
        name:'is_manual',
        label:'Swipe card Payments',
        value:false,
      },
      {
        type:'checkbox',
        name:'is_external_payment',
        label:'External Payments',
        value:false,
      }
  ]};
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  selectedIndex = -1
  pid = "";
  paramSubscription;
  /*******************************************
        Sorting Implementation
   ******************************************/
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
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
  /*******************************************/
  constructor(
    private router : Router,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    private onlinePaymentService : OnlinePaymentService,
    private route : ActivatedRoute ,
  ) { }

  ngOnInit() {

    if(this.router.url.indexOf('/patient/')>-1)
    {
      //this.pid = localStorage.getItem('pid');
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
        this.advancedSearchParams['pid'] = this.pid;
      });

      /*1-Remove Patient Control from Advance Search Options when 
          Charges is opened from Patient Screen.
        2-Only Selected Patient's Charges will.*/
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0)
        ,1);
        // this.searchOptions.url+= '&pid=' + this.pid;
    }

    this.getOnlinePaymentLogsList();
    this.setTemplateRefs();
  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(this.paramSubscription) {
      this.paramSubscription.unsubscribe();
    }
    
  }
  getOnlinePaymentLogsList(currPage = 1,search_by_keyword=false){
    this.collapsible = [false];
    this.shareData.showHideLoader('show');
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(search_by_keyword){
      paramObj.params['keyword'] = this.searchField;
    }

    if(this.pid)
       paramObj.params['pid'] = this.pid;

    this.onlinePaymentLogList = [];
    this.onlinePaymentService.getPaymentLogsListing(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){
        this.onlinePaymentLogList = response.data;
        if(response['meta']){
          this.pagination.collectionSize = response['meta']['total']
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msgs);
      }
    },err=>{
      this.toasterService.error(err['message']);
      this.shareData.showHideLoader('hide');
    });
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
  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }
  checkKeywordSearch(event){
    if(this.searchField=="" && event.key!="Enter"){
      this.getOnlinePaymentLogsList(1,true);
    }
  }
  
  clearKeywordSearch(){
    this.searchField="";
    this.getOnlinePaymentLogsList(1,true);
  }

  searchkeywordPatientPayments(reset:boolean = false){
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      this.resetPagination();
    }
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.getOnlinePaymentLogsList();

      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        this.pagination.collectionSize = res['meta']['total'];
        this.onlinePaymentLogList = res.data;
        this.pagination.page = res['meta']['page'];
      }
    }    
  }
  loadPaymentLogsList(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.getOnlinePaymentLogsList(pageNo);
    }else if(this.searchType=='keyword'){
      this.getOnlinePaymentLogsList(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  transactionReverted(evt){
    if(this.searchType=='keyword'){
      this.getOnlinePaymentLogsList(this.pagination.page,true);
    }else{
      this.getOnlinePaymentLogsList(this.pagination.page,false);
    }
  }
  checkPopupType(payment){
    if(payment.payment_type=='advance'){
      return 'advances';
    }else if(payment.payment_type){
      return payment.payment_type;
    }else if(!payment.appointment_id && !payment.billing_charge_id && !payment.charge_id){
      if(payment.patient_advance_payment_id){
        return 'advances';
      }else if(payment.copay_and_advance_id){
        return 'copay';
      }
    }
  }
}
