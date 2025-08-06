import { Component, OnInit, Input, ViewChild, OnDestroy, ComponentFactoryResolver, ViewContainerRef  } from '@angular/core';
import { SettingService, ShareDataService, api_params, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { FormBuilder } from '@angular/forms';


@Component({
  selector: 'app-advance-payment-listing',
  templateUrl: './advance-payment-listing.component.html',
  styleUrls: ['./advance-payment-listing.component.css']
})
export class AdvancePaymentListingComponent implements OnInit,OnDestroy { 
  
  @Input('view') view:string = 'template';
  @Input('selectedPatient') selectedPatient: {};
  @ViewChild('patientAdvanceSearch') patientAdvanceSearch;
  popupSettings:any = {};
  isEdit:boolean = false;
  collapsible : Array<any> = [false];
  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0
  }
  cache:any = {
    advancePayment: true
  }

  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit
  };
  searchType : string = 'all'
  advancePaymentList = [];
  selectedIndex = -1;
  keywordPagination = false;
  advancePaymentSearchField = '';
  searchForm:any;
  AdvancePaymentEditState : boolean = false;
  advance_listing_storage_key = "advacne-payment-list-setting";
  updatedPatient = null;
  advancePaymentListForm = this.fb.group({
    pid_name : [null,[]],  
    pid : [null,[]],  
  }); 
  templateSubscription;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_ADVANCE_PAYMENT_LISTING_URL,
    fields: [
    { label:'Patient',
      name:'pid',
      value:'',
      type:'template', 
      template_name:'patientSearch',
    },
    { 
      label:'Location',
      name:'location_id',
      value:'',
      type:'lookup',
      options: [],
      lookupUrl:'LOCATION_LISTING_URL',
      any_date_required:true,
      params:{
        response : 'detailed',
        all : true
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        displayMoreTag : false,
        chooseAll : false,
        clearSearchOnAdd : true,
        sortByAdd : true
      }
      
    },
    {
      name:'created_by',
      label:'User',
      type:'template',
      isUser:true,
      template_name:'providerTemplate',
      isMultiple : true
    },
    {
      label:'Amount',
      name:'amount_paid_debit',
      value:null,
      type:'text',
    },
    {
      label:'Check Number',
      name:'check_number',
      value:null,
      type:'text',
    },
    {
      label:'Bank Name',
      name:'bank',
      value:null,
      type:'text',
    },
    {
      type:'lookup',
      name:'payment_type_id',
      label:'Payment Method',
      placeholder:"Choose Payment Method..",
      options: [],
      model:'',
      lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
      api : {
        excluded_items : '5,7,8,9',
        multiple : true,
      },
      params : {
        cache : true
      }
    },
    {
      type:'lookup',
      name:'card_type_id',
      label:'Card Type',
      placeholder:"Choose Card Type..",
      options: [],
      model:'',
      lookupUrl:'GET_UTILITIES_CREDIT_CARD_TYPE',
      api : {
        multiple : true
      },
      params : {
        cache : true
      }
    },
    {
      label:'Card Number (Last 4)',
      name:'card_number',
      value:null,
      type:'text',
    },
    {
      label:'Expiry Date',
      name:'card_expiry_date',
      value:null,
      type:'datepicker',
    },
    // {
    //   name:'payment_date',
    //   value:null,
    //   type:'datepicker',
    //   label:'Payment Date',
    // },
    {
      type:'combo',
      name:'dates',
      label:'Payment Date',
      fields:{
        from_date:{name:'payment_date_from',value : this.getCurrentMonthStart(),label:'Payment Date From', type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment Date To',value : this.shareData.getCurrentMonthEnd(), type:'datepicker',disabled : true}
      }
    },
    {
      label:'Check Date',
      name:'check_date',
      value:null,
      type:'datepicker',
    },
    {
      label:'Invoice Number',
      name:'invoice_number',
      value:null,
      type:'text',
    },
    {
      type:'checkbox',
      name:'omni_paid',
      label:'Online Payments',
      value:false,
    },
    {
      type:'checkbox',
      name:'is_manual',
      label:'Swipe card Payments',
      value:false,
    }
    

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
  /*******************************************/
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {
      payment_date_from : this.getCurrentMonthStart(),
      payment_date_to : this.shareData.getCurrentMonthEnd(),
  };
  defaultSearch = true;
  current_practice_id;
  current_tab='credits';
  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private settingService : SettingService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private calenderService : NgbCalendar
  ) { }

  ngOnInit() {
    if(this.view == 'popup'){
      this.defaultOptions = {};
    }
    this.current_practice_id = localStorage.getItem('current_practice_id');
    if(this.current_practice_id=='387' || this.current_practice_id=='102'){ 
      this.current_tab = 'unapplied';
    }
    this.advancePaymentListForm.controls["pid_name"].patchValue(this.selectedPatient && this.selectedPatient["name"] ? this.selectedPatient["name"]:null);
    this.advancePaymentListForm.controls["pid"].patchValue(this.selectedPatient && this.selectedPatient["pid"] ? this.selectedPatient["pid"]:'');
    if(this.advancePaymentListForm.get('pid').value)
    {
      /*1-Remove Patient Control from Advance Search Options when 
          Advance Payment is opened from Patient Screen.
        2-Only Selected Patient's Payments will load.*/
       this.searchOptions.fields.splice(
         this.searchOptions.fields.indexOf(
           this.searchOptions.fields.filter(x=>x.name=="pid")[0]
           , 0),1);
          this.searchOptions.url+= '?pid=' + this.selectedPatient["pid"];
    }

    // this.searchAdvancePayment();
    this.initListSettings();
    this.setTemplateRefs();
    if(this.current_tab == 'credits'){
      this.advancedSearchParams['balance'] =(this.current_practice_id=='387' || this.current_practice_id=='102')?'credit':'credit_all';
    }else if(this.current_tab == 'applied'){
      this.advancedSearchParams['balance'] = 'applied'
    }else if(this.current_tab == 'unapplied'){
      this.advancedSearchParams['balance'] = 'unapplied'
    }
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData(this.advance_listing_storage_key)?this.shareData.getLocalData(this.advance_listing_storage_key) : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && this.listSetting['currentTab']){
      this.current_tab = this.listSetting['currentTab'];
    }
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.advancePaymentSearchField = this.listSetting['keyword'];
      this.searchkeywordAdvancePayment(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      //this.searchAdvancePayment(page);
      //In order to apply default payment date filters
      //commenting this
      // this.defaultSearch = true;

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
      this.listSetting['keyword'] = this.advancePaymentSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination;
    this.listSetting['currentTab'] = this.current_tab;
    this.listSetting['componentName'] = 'advance-payment';
    this.shareData.setLocalData(this.advance_listing_storage_key,this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData(this.advance_listing_storage_key);
      this.listSettingFlag = false;
    }
  }
  searchAdvancePayment(currPage=1,is_keyword=false,params=null){ 
    if(this.searchType != 'all'){
      this.searchType = 'all';
      // this.resetPagination();
    }
    this.pagination.currentPage = currPage;
    this.pagination.page = currPage;
    var paramObj = {
      params : { 
        'page' : this.pagination.currentPage,
        'limit': this.pagination.limit,
        'use_latest': true
      }
    }
    if(params){
      for(let p in params){
         paramObj.params[p] = params[p];
      }
    }
    if(this.selectedPatient && this.selectedPatient["pid"]){
      paramObj.params['pid']=this.selectedPatient["pid"]
    }
    if(is_keyword)
       paramObj.params['keyword'] =  this.advancePaymentSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.advancePaymentSearchField)) : '';
    
    if(this.current_tab == 'credits'){
      paramObj.params['balance'] =(this.current_practice_id=='387' || this.current_practice_id=='102') ?'credit':'credit_all';
    }else if(this.current_tab == 'applied'){
      paramObj.params['balance'] = 'applied'
    }else if(this.current_tab == 'unapplied'){
      paramObj.params['balance'] = 'unapplied'
    }

    console.log('test',this.advanceSearchFilters);
    this.shareData.showHideLoader('show');
    this.settingService.getAdvancePaymentListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.advancePaymentList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  addAdvancePayment(action,popupRef,advancePayment){
    this.isEdit = action =='edit' ? true : false;
    let paymentRoute = this.current_practice_id=='165'?'patient-payment':'advance-payment';
    if(this.view == 'template'){
      this.setListSettings(); 
      if(action == 'edit'){
        this.router.navigate([`batch/edit-${paymentRoute}`], { queryParams: { id: advancePayment.id } });
      }else{
        this.router.navigate([`batch/add-${paymentRoute}`]);
      }
    }else{
      if(action == 'edit'){
        this.AdvancePaymentEditState = true;
        this.popupSettings.id = advancePayment.id;
        this.popupSettings.patient = this.selectedPatient;
        this.popupSettings.modal = this.modalService.open(popupRef,{size: 'lg' ,windowClass: 'md-modal-window'});
      }else{
        this.AdvancePaymentEditState = false;
        this.popupSettings.id = null;
        this.popupSettings.patient = this.selectedPatient;
        this.popupSettings.modal = this.modalService.open(popupRef, {size: 'lg',windowClass: 'md-modal-window'});
      }
    }
  }
  changeAdvancePaymentStatus(advancePayment){
    var paramObj = {params : {}}
    if(advancePayment.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = advancePayment.id
    this.shareData.showHideLoader('show');
    this.settingService.updateAdvancePaymentStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchAdvancePayment();

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }

  deleteAdvancePayment(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeAdvancePayment(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchAdvancePayment();
          }else{
            this.toasterService.error(response.msg);
            
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);


        });
      }
    });
    
  }
  searchkeywordAdvancePayment(currPage=1){

    this.searchAdvancePayment(currPage,true);

    // this.pagination.currentPage = currPage;
    // this.pagination.page = currPage;
    // if(this.searchType != 'keyword'){
    //   this.searchType = 'keyword';
    //   // this.resetPagination();
    // }
    // var paramObj = {
    //   params : {
    //     page : this.pagination.currentPage,
    //     start : '0',
    //     limit : this.pagination.limit,
    //     keyword : this.advancePaymentSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.advancePaymentSearchField)) : '',
    //     pid : this.selectedPatient && this.selectedPatient["pid"] ? this.selectedPatient["pid"]:''
    //   }
    // }
    // this.shareData.showHideLoader('show');
    // this.settingService.getAdvancePaymentListingByKeyword(paramObj).subscribe(res=>{
    //   var response = res['response'];
    // this.shareData.showHideLoader('hide');

    //   this.advancePaymentList = [];
    //   if(response.code==0){
    //     this.pagination.collectionSize = response['meta']['total']
    //     if(response.data){
    //       this.advancePaymentList = response.data;

    //     }
    //   }
    // },err=>{
    //   this.shareData.showHideLoader('hide');
    //   this.toasterService.error(err.message);
    // });

  }
  checkKeywordSearch(event){
    if(this.advancePaymentSearchField=="" && event.key!="Enter"){
      this.searchkeywordAdvancePayment();
    }
  }
  clearKeywordSearch(){
    this.advancePaymentSearchField="";
    this.searchkeywordAdvancePayment();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchAdvancePayment();
      }else if(res.code == 0){
        if(res.resetPagination || this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.resetPagination();  
        }
        this.pagination.collectionSize = res.meta.total;
        this.advancePaymentList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    } 
  }

  advancePaymentAdded(){
    this.searchAdvancePayment();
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

  // ---------------------------------- pagination -----------------------------
  changeListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    this.pagination.page = pageNo;
    if(this.searchType == 'all'){
      this.searchAdvancePayment(pageNo);
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchkeywordAdvancePayment(pageNo);
    }
  }

  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }
  transactionReverted(evt){
    this.initListSettings();
  }
  transferPayment(evt){
    this.searchAdvancePayment();
  }

  openViewComments(popupRef,comments) {

    this.popupSettings.Title = 'Comments';
    this.popupSettings.EDIString = comments;
    this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });

    
  }
  btnQuickLinksStatus : boolean = false;
  advanceSearchFilters = {};
  exportAsCSV(){
    // if(Object.keys(this.advanceSearchFilters).findIndex(ele=>ele == 'payment_date_from') == -1){
    // }
    const allowedKeys = ['balance', 'isFormValid'];
    const objectKeys = Object.keys(this.advanceSearchFilters);

    const hasOnlyAllowedKeys = objectKeys.length == allowedKeys.length && objectKeys.every(key => allowedKeys.includes(key));

    const isEmpty = objectKeys.length === 0;
    let params = Object.assign({},this.advanceSearchFilters);
    if(hasOnlyAllowedKeys || isEmpty){
      // params['payment_date_from'] = this.getCurrentMonthStart();
      // params['payment_date_to'] = this.getCurrentMonthEnd();
      //this.toasterService.error('Payment date is required. Apply payment date in search filters.');
      this.toasterService.error('Please apply atleast one filter.');
      return;
    }

    let paramObj = {
      params : params,
      responseType:'blob',
    }
   paramObj.params['isformatedResponse'] = true;
   if(this.selectedPatient && this.selectedPatient["pid"]) {
    paramObj.params['pid'] = this.selectedPatient["pid"];
   }
   if(this.current_tab == 'credits'){
    paramObj.params['balance'] =(this.current_practice_id=='387' || this.current_practice_id=='102')?'credit':'credit_all';
    }else if(this.current_tab == 'applied'){
      paramObj.params['balance'] = 'applied'
    }else if(this.current_tab == 'unapplied'){
      paramObj.params['balance'] = 'unapplied'
    }
    this.shareData.showHideLoader('show');
    this.settingService.exportAdvancePaymentsInExcel(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      let name =this.current_practice_id=='165'?'Patient Payments':'Advance Payments';
      this.shareData.downloadFile(res,name);
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

    
  }

  getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
    console.log(this.advanceSearchFilters);
  }
  getCurrentMonthStart(){
    return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',0));
  }

  openTab(screen)
  {
    this.current_tab = screen;
    if(this.current_tab == 'credits'){
      this.advancedSearchParams['balance'] =(this.current_practice_id=='387' || this.current_practice_id=='102')?'credit':'credit_all';
    }else if(this.current_tab == 'applied'){
      this.advancedSearchParams['balance'] = 'applied'
    }else if(this.current_tab == 'unapplied'){
      this.advancedSearchParams['balance'] = 'unapplied'
    }
    this.searchAdvancePayment(this.pagination.page,false,this.listSetting['search-params']);
  }
  getTooltipTitle(){
    return this.current_practice_id=='165'?'Add Patient Payment':'Add Advance Payment';
  }
  getAdvanceLabel(){
    let name='';
    if(this.current_practice_id=='165'){
       name = this.isEdit?'Edit Patient Payment':'Add Patient Payment';
    }else{
       name = this.isEdit?'Edit Advance Payment':'Add Advance Payment';
    }
    return name;
  }
  transactionmanuallyRefunded(evt){
    this.searchAdvancePayment(this.pagination.page)
  }
}