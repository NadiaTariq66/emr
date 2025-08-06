import { Component, OnInit, Input, ViewChild, OnDestroy, ComponentFactoryResolver, ViewContainerRef  } from '@angular/core';
import { SettingService, ShareDataService, api_params, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbCalendar, NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-copay-payment-listing',
  templateUrl: './copay-payment-listing.component.html',
  styleUrls: ['./copay-payment-listing.component.css']
})
export class CopayPaymentListingComponent implements OnInit,OnDestroy {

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
  

  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit
  };
  searchType : string = 'all'
  copayPaymentList = [];
  selectedIndex = -1;
  keywordPagination = false;
  CopayPaymentSearchField = '';
  searchForm:any;
  CopayPaymentEditState : boolean = false;
  patient_payment_id:string = null;
  updatedPatient = null;
  copayPaymentListForm = this.fb.group({
    pid_name : [null,[]],  
    pid : [null,[]],  
  }); 

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_COPAY_PAYMENT_LISTING_URL,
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
      name:'amount',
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
      name:'payment_method',
      label:'Payment Method',
      placeholder:"Choose Payment Method..",
      options: [],
      model:'',
      lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
      api : {
        excluded_items : '5,7,8,9',
        multiple : true,
      },
      params:{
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
    },
    {
      label:'Card Number (Last 4)',
      name:'card_number',
      value:null,
      type:'text',
    },
    // {
    //   type:'select',
    //   name:'paid',
    //   label:'Paid',
    //   value:'',
    //   options:[
    //     {label:'All',value:null},
    //     {label:'Yes',value:1},
    //     {label:'No',value:0},
    //   ]
    // },
    {
      label:'Expiry Date',
      name:'expiry_date',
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
        from_date:{name:'payment_date_from',label:'Payment Date From', type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment Date To', type:'datepicker',disabled : true}
      }
    },
    {
      label:'Check Date',
      name:'check_date',
      value:null,
      type:'datepicker',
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
      name:'dates',
      label:'Appointment Date(s)',
      fields:{
        from_date:{name:'appointment_from',label:'Appointment From', type:'datepicker'},
        to_date:{name:'appointment_to',label:'Appointment To', type:'datepicker',disabled : true}
      }
    },
    {
      type:'combo',
      name:'dates',
      label:'Encounter Date(s)',
      fields:{
        from_date:{name:'encounter_from',label:'Encounter From', type:'datepicker'},
        to_date:{name:'encounter_to',label:'Encounter To', type:'datepicker',disabled : true}
      }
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
    
  ],is_multiple_dates:true};
  currCopayPayment;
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
    // payment_date_from : this.getCurrentMonthStart(),
    // payment_date_to : this.getCurrentMonthEnd(),
  };
  defaultSearch = false;
  componentName:string = '';
  current_practice_id;
  current_tab='credits';
  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private settingService : SettingService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private calenderService : NgbCalendar
  ) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    if(this.current_practice_id=='387' || this.current_practice_id=='102'){ 
      this.current_tab = 'unapplied';
    }
    this.copayPaymentListForm.controls["pid_name"].patchValue(this.selectedPatient && this.selectedPatient["name"] ? this.selectedPatient["name"]:null);
    this.copayPaymentListForm.controls["pid"].patchValue(this.selectedPatient && this.selectedPatient["pid"] ? this.selectedPatient["pid"]:'');
    if(this.copayPaymentListForm.get('pid').value)
    {
      /*1-Remove Patient Control from Advance Search Options when 
          Copay Payment is opened from Patient Screen.
        2-Only Selected Patient's Payments will load.*/
       this.searchOptions.fields.splice(
         this.searchOptions.fields.indexOf(
           this.searchOptions.fields.filter(x=>x.name=="pid")[0]
           , 0),1);
          this.searchOptions.url+= '?pid=' + this.selectedPatient["pid"];
    }

    // this.searchCopayPayment();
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
    this.listSetting = this.shareData.getLocalData('copay-payment-list-setting')?this.shareData.getLocalData('copay-payment-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && this.listSetting['currentTab']){
      this.current_tab = this.listSetting['currentTab'];
    }
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.CopayPaymentSearchField = this.listSetting['keyword'];
      this.searchCopayPayment(page,true);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchCopayPayment(page);
      //In order to apply default payment date filters
      //commenting this
      // this.defaultSearch = true;
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(isEdit:boolean=false){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.CopayPaymentSearchField;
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
    this.listSetting['componentName'] = this.componentName;//'copay-payment';
    this.listSetting['isEdit'] = isEdit;
    this.shareData.setLocalData('copay-payment-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('copay-payment-list-setting');
      this.listSettingFlag = false;
    }
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
  }
  searchCopayPayment(currPage=1,searchKeyword = false,params=null){
   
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
        'pid': this.selectedPatient && this.selectedPatient["pid"] ? this.selectedPatient["pid"]:''
      }
    }
    if(searchKeyword==true){
      paramObj.params['keyword'] = this.CopayPaymentSearchField;
    }
    if(params){
      for(let p in params){
         paramObj.params[p] = params[p];
      }
    }
    if(this.current_tab == 'credits'){
      paramObj.params['balance'] =(this.current_practice_id=='387' || this.current_practice_id=='102')?'credit':'credit_all';
    }else if(this.current_tab == 'applied'){
      paramObj.params['balance'] = 'applied'
    }else if(this.current_tab == 'unapplied'){
      paramObj.params['balance'] = 'unapplied'
    }
    this.shareData.showHideLoader('show');
    this.copayPaymentList = [];
    this.settingService.getCopayPaymentListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data && response.data.length > 0){
          this.pagination.collectionSize = response['meta']['total'];
          this.copayPaymentList = response.data;
        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }
  addCopayPayment(action,popupRef,copayPayment){
    this.isEdit = action =='edit' ? true : false;
    this.patient_payment_id = copayPayment ? copayPayment.patient_payment_id : null;
    this.componentName = this.patient_payment_id && this.patient_payment_id != null ? 'charge' : 'eSuperBill';
    this.defaultSearch = false;
    this.setListSettings(this.isEdit);
    if(this.view == 'template'){
      if(action == 'edit'){
        if(this.patient_payment_id && this.patient_payment_id != null){
          this.router.navigate(['batch/edit-copay-payment'], { queryParams: {patient_payment_id:this.patient_payment_id } });
        }
        else {
          this.router.navigate(['batch/edit-copay-payment'], { queryParams: { id: copayPayment.id} });
        }
      }else{
        this.router.navigate(['batch/add-copay-payment']);
      }
    }else{
      if(action == 'edit'){
        
        // if(this.patient_payment_id && this.patient_payment_id != null) {
        //   this.getPatientPaymentData(this.patient_payment_id,popupRef);
        // }
        // else {
        //   this.getCopayPaymentData(copayPayment.id,popupRef);
        // }
        this.CopayPaymentEditState = true;
        this.popupSettings['popup_type'] = "copay";
        this.popupSettings['label'] = "Copay Payment";
        this.popupSettings.payment = {};
        this.popupSettings.patient = this.selectedPatient;
        if(this.patient_payment_id && this.patient_payment_id != null) {
          this.popupSettings['payment']['patient_payment_id'] = this.patient_payment_id;
        }else{
          this.popupSettings.id = copayPayment.id;
        }
        this.popupSettings.modal = this.modalService.open(popupRef,{size: 'lg' ,windowClass: 'md-modal-window'});
      }else{
        this.CopayPaymentEditState = false;
        this.popupSettings.id = null;
        this.popupSettings.patient = this.selectedPatient;
        this.popupSettings.payment = {};
        this.popupSettings.modal = this.modalService.open(popupRef, {size: 'lg',windowClass: 'md-modal-window'});
      }
    }
  }
  getCopayPaymentData(id,popupRef){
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
          this.currCopayPayment = response.data;
          this.currCopayPayment['card_type_id'] = this.currCopayPayment['card_type_id'] == "0"? null : this.currCopayPayment['card_type_id'];
          if(this.currCopayPayment['card_type_id'] == undefined) {
            this.currCopayPayment['card_type_id'] = null;
          }
          this.currCopayPayment.amount_paid_debit = this.currCopayPayment.amount;
          this.currCopayPayment.patient_payment_id = this.patient_payment_id;
          this.openPopup(popupRef);
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  getPatientPaymentData(id,popupRef){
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
        if(response.data && response.data[0]){
          var data = response.data[0];
         
          this.currCopayPayment = this.extractPatientPaymentObject(data);
          this.currCopayPayment.patient_payment_id = this.patient_payment_id;
          this.openPopup(popupRef);
        }else{
          this.toasterService.error('No data exist.');
        }
         
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
 openPopup(popupRef) {
    this.CopayPaymentEditState = true;
    this.popupSettings['popup_type'] = "copay";
    this.popupSettings['label'] = "Copay Payment";
    
    this.popupSettings.payment = this.currCopayPayment;
    this.popupSettings.patient = this.selectedPatient;
    this.popupSettings.modal = this.modalService.open(popupRef,{size: 'lg' ,windowClass: 'md-modal-window'});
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
    data.patient_name = data.patient_name;
    data.pid = data.pid;
    data.payment_date = data.payment_date;
    data.payment_type_id = data.payment_type_id;

    data.PatientPaymentsDetail.forEach(element => {
      if(element.ledger_account_name == 'copay') {
        data.balance = element.balance;
        data.amount_paid_debit = element.paid_amount_debit;
        data.paid_amount_debit = element.paid_amount_debit;
        data.charge_id = element.charge_id;
      }
    });
    return data;
  }
  // deleteCopayPayment(id , popupRef){

  //   var paramObj = {params:{id : id}};
  //   this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
  //     if(res=='delete'){
  //       this.shareData.showHideLoader('show');

  //       this.settingService.removeAdvancePayment(paramObj).subscribe(res=>{
  //       var response = res['response'];
  //       this.shareData.showHideLoader('hide');

  //         if(response.code==0){
  //           this.toasterService.success(response.msg);
  //           this.searchCopayPayment();
  //         }else{
  //           this.toasterService.error(response.msg);
            
  //         }
  //       },err=>{
  //         this.shareData.showHideLoader('hide');
  //         this.toasterService.error(err.message);


  //       });
  //     }
  //   });
    
  // }
  searchkeywordCopayPayment(){
    this.searchType= "keyword";
    this.searchCopayPayment(1,true);
  }
  checkKeywordSearch(event){
    if(this.CopayPaymentSearchField=="" && event.key!="Enter"){
      this.searchCopayPayment(1,true);
    }
  }
  clearKeywordSearch(){
    this.CopayPaymentSearchField="";
    this.searchCopayPayment(1,true);
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchCopayPayment();
      }else if(res.code == 0){
        if(res.resetPagination || this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.resetPagination();  
        }
        this.pagination.collectionSize = res.meta && res.meta.total ? res.meta.total : 0;
        this.copayPaymentList = res.data;
        if(res['meta'] && res['meta']['page']) {
          this.pagination.page = res['meta']['page'];
        }
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    } 
  }

  advanceCopayAdded(){
    this.initListSettings();
  }

  // setTemplateRefs(){
  //   for (let index = 0; index < this.searchOptions.fields.length; index++) {
  //     var element = this.searchOptions.fields[index];
  //     if(element["type"] == "template")
  //     {
  //       switch (element["label"]) {
  //         case "Patient":
  //            this.searchOptions.fields[index]["template"] = this.patientAdvanceSearch;
  //         break;
  //       }  
  //     }
  //   }

  // }

  // ---------------------------------- pagination -----------------------------
  changeListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    this.pagination.page = pageNo;
    if(this.searchType == 'all'){
      this.searchCopayPayment(pageNo,true);
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchCopayPayment(pageNo,true);
    }
  }

  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }
  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  transactionReverted(evt){
    this.initListSettings();
  }
  voidRefundPopupOpenEvt(evt){
    if(evt){
      this.defaultSearch = false;
      this.setListSettings();
      this.listSettingFlag = false
    }
  }
  templateSubscription;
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
  btnQuickLinksStatus : boolean = false;
  advanceSearchFilters = {};
  exportAsCSV(){

    // if(Object.keys(this.advanceSearchFilters).findIndex(ele=>ele == 'payment_date_from') == -1){
    //   return this.toasterService.error('Payment date is required. Apply payment date in search filters.');
    // }
    if(Object.keys(this.advanceSearchFilters).length<=0){
      this.advanceSearchFilters['payment_date_from'] = this.shareData.convertDate(this.shareData.getToday());
      this.advanceSearchFilters['payment_date_to'] = this.shareData.convertDate(this.shareData.getToday());
    }
    
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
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
    this.settingService.exportCopayPaymentsInExcel(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Copay Payments');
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
}
  getCurrentMonthStart(){
    return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',0));
  }
  getCurrentMonthEnd(){
    return this.shareData.convertDate(this.shareData.parseIfDate(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toLocaleDateString()));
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
    this.searchCopayPayment(this.pagination.page,false,this.listSetting['search-params']);
  }
  openViewComments(popupRef,comments) {
    this.popupSettings.Title = 'Comments';
    this.popupSettings.EDIString = comments;
    this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });   
  }
  transactionmanuallyRefunded(evt){
    this.initListSettings();
  }
}
