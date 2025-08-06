import { Component, OnInit, OnDestroy, ViewContainerRef, ComponentFactoryResolver, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { SettingService, ShareDataService, api_params, BatchesService, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { Subscription } from 'rxjs';


@Component({
  selector: 'app-submitted-log-claim-listing',
  templateUrl: './submitted-log-claim-listing.component.html',
  styleUrls: ['./submitted-log-claim-listing.component.css']
})
export class SubmittedLogClaimListingComponent implements OnInit {
  currentPracticeID = localStorage.getItem('current_practice_id');
  templateSubscription : Subscription; 
  popupSettings:any = {};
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
    limit:this.pagination.limit
  };
  searchType : string = 'all'
  batchList = [];
  send_status = '1,3';
  selectedIndex = -1;
  keywordPagination = false;
  batchSearchField = '';
  searchForm:any;
  isInstitutional = false;
  isInstitutionalEnableSubscription:Subscription = null;
  isPaginationCounterEnabled:boolean=false;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_BATCH_LIST+ '?send_status='+this.send_status,
    fields: [
    {label:'Batch Control Number',name:'batch_control_no',value:'',type:'text'},
    { 
        label:'Location',
        name:'location_id',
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
        },
        labelCheckBox: [{
          title: 'Exclude',
          ctrlName: 'isExcludeLocation',
          value: false,
          displayCheckbox: true
        }],
    },
    { 
      label:'Billing Provider',
      name:'billing_provider_id',
      value:'',
      type:'template',
      template_name:'providerTemplate',
      provider_type:'billing'
    },
    {label:'Number Of Claims',name:'no_of_claims',value:'',type:'number'},
    {label:'Claim Amount',name:'batch_claim_amount',value:'',type:'number'},
    {label:'Claim No',name:'claim_no',value:'',type:'text'},
    { 
        label:'Insurance',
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
        },
        labelCheckBox: [{
          title: 'Exclude',
          ctrlName: 'isExcludePlan',
          value: false,
          displayCheckbox: true
        }],
    },
    {
      type:'combo',
      name:'dates',
      label:'Submitted Date',
      fields:{
        from_date:{name:'submitted_date_from',label:'Submitted From', type:'datepicker'},
        to_date:{name:'submitted_date_to',label:'Submitted To', type:'datepicker',disabled : true}
      }
    },
    { 
        label:'Submitted By',
        name:'submitted_by',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          include_items : [
            {name:'Dr. Ethizo System',id:'7089',option_id:'7089'},
          ]
        }
        
      },
  ]};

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

  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  isDental = false;
  submit_type = 'E,PE';
  constructor(
    private batchService : BatchesService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private router : Router,
    private modalService : NgbModal,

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
    this.setSubmissionLogParms();
    this.setTemplateRefs();
    this.initListSettings();
    this.subscribeDentalPracticeStatus();
    this.subscribeInstitutionalPracticeStatus();
  }

  setSubmissionLogParms(){
    if(this.router.url.indexOf('paper-submission-log')>-1){
      this.submit_type = 'P';
      this.advancedSearchParams['submit_type'] = this.submit_type;
      this.searchOptions.url += '&submit_type='+ this.submit_type;
    }else{
      this.advancedSearchParams['submit_type'] = this.submit_type;
      this.searchOptions.url += '&submit_type='+ this.submit_type;
    }
  }

  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && limit){
      this.pagination.limit = limit;
    }
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.batchSearchField = this.listSetting['keyword'];
      this.searchkeywordBatch(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchBatch(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(id=null){
    this.listSettingFlag = true;
    this.listSetting.id = id ? id : this.listSetting.id;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.batchSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }

    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;
    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
    }
    if(this.isdentalEnableSubscription)
       this.isdentalEnableSubscription.unsubscribe();
    if(this.isInstitutionalEnableSubscription)
       this.isInstitutionalEnableSubscription.unsubscribe();
  }
  searchBatch(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        send_status : this.send_status,
        submit_type : this.submit_type
      }
    }
    if(this.searchType=='keyword'){
      paramObj.params['keyword'] = this.batchSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.batchSearchField)) : ''
    }
   
    this.shareData.showHideLoader('show');
    this.batchService.getBatchList(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.batchList = response.data;

        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);

      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
    // SEARCH BY KEYWORD //
    searchkeywordBatch(currPage = 1){
      this.searchType = 'keyword';
      this.pagination.page = currPage
      this.pagination.currentPage = currPage
      this.searchBatch(currPage);
    }

    checkKeywordSearch(event){
      if(this.batchSearchField=="" && event.key!="Enter"){
        this.searchkeywordBatch();
      }
    }
    clearKeywordSearch(){
      this.batchSearchField="";
      this.searchkeywordBatch();
    }
    getFormObject(formData){
      this.searchForm = formData;
    }
    getAdvancedSearchResults(res){
      this.listSetting['search-params'] = {};
      if(res){
        if(res.searchOptions){
          this.searchOptions = Object.assign({}, res.searchOptions);
          this.searchBatch();
        }else if(res.code == 0){
          if(this.searchType != 'advanced'){
            this.searchType = 'advanced';
            this.pagination.page = 1;
            this.pagination.currentPage = 1;
          }
          
          this.pagination.collectionSize = res['meta']['total'];
          this.batchList = res.data;
          this.pagination.page = res['meta']['page'];
          this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
        }
      }    
    }
    loadBatchListing(pageNo){
      //this.currentPage = pageNo;
      if(this.searchType=='all'){
        this.searchBatch(pageNo);
      }else if(this.searchType=='keyword'){
        this.searchkeywordBatch(pageNo);
  
      }else if(this.searchType=='advanced'){
        this.advancedSearchParams.page = pageNo;
        this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
      }
    }



viewSubmittedLogClaim(batch) {
  this.setListSettings(batch.id);
  if(this.submit_type == 'P'){
    this.router.navigate(['/billing/submitted-batch-detail'], { queryParams: { id: batch.id,from:'paper-submission-log' } });
  }else{
    this.router.navigate(['/billing/submitted-batch-detail'], { queryParams: { id: batch.id } });
  }
  
}


    /***************************************** 
 Popups implementation for Advace Search
*****************************************/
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
setDental_Institutional_Settings(){
  this.searchOptions.fields.push({
    type:'lookup',
    name:'batch_type',
    label:'Type',
    options: [],
    lookupUrl:'GET_UTILITIES_APPOINTMENT_TYPES_URL',
    params:{
      cache : true
    },
    api : {
      excluded_items : this.isInstitutional ? '' : '4',
    },
  },)
}
 /**************************************************
            DENTAL MODULDE STATUS SUBSCRIPTION
     **************************************************/
    isdentalEnableSubscription:Subscription = null;
    isDentalEnabled : boolean = false;
    subscribeDentalPracticeStatus(){
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDentalEnabled = dentalStatus;
        if(dentalStatus && this.searchOptions.fields.filter(x=>x.name=="batch_type").length == 0){
          this.setDental_Institutional_Settings();
        }
      });
    }
    /******************************************************/
/****************************************************/
viewFile(submittedLogClaim,popupRef){
  this.setListSettings(submittedLogClaim.id);
  if(submittedLogClaim.edi_837_string){
    this.popupSettings.EDIString = submittedLogClaim.edi_837_string;
    this.popupSettings.Title = 'View EDI File';
    this.popupSettings.modal =  this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  }
  else{
    this.toasterService.info('No EDI file found.');
  }
  
}

  /**************************************************
      Institutional MODULDE STATUS SUBSCRIPTION
  **************************************************/
      subscribeInstitutionalPracticeStatus(){
        this.isInstitutionalEnableSubscription = this.shareData.institutionalModuleStatusObs.subscribe(institutionalStatus=>{
          this.isInstitutional = institutionalStatus;
          if(institutionalStatus && this.searchOptions.fields.filter(x=>x.name=="batch_type").length == 0){
            this.setDental_Institutional_Settings();
          }
          if(this.searchOptions.fields.filter(x=>x.name=="batch_type").length > 0) {
            this.searchOptions.fields.filter(x=>x.name=="batch_type")[0].api.excluded_items = this.isInstitutional ? '' : '4';
          }
        });
      }
      /******************************************************/

/************************
    EXPORT EXCEL
   **********************/
    btnQuickLinksStatus : boolean = false;
    advanceSearchFilters = {};
getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];

    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
  }
  exportAsCSV(){
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob'
    }
    paramObj.params['send_status'] = this.send_status;
    paramObj.params['submit_type '] = this.submit_type;
    paramObj.params['isformatedResponse'] = true;
   if(this.searchType=='keyword'){
      paramObj.params['keyword'] = this.batchSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.batchSearchField)) : ''
    }
    this.shareData.showHideLoader('show');
    this.batchService.exportBatchExcel(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Claim Logs Listing');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  generateReport(reportPopup){
    this.modalService.open(reportPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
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
       this.searchBatch(this.pagination.page);
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    } 
  }
}
