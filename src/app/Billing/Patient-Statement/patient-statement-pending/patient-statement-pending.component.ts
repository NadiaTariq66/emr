import { Component, OnInit, ViewChild, OnDestroy, ComponentFactoryResolver, ViewContainerRef, Input, TemplateRef } from '@angular/core';
import { SettingService, ShareDataService, api_params, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbCalendar, NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { BillingService } from '../../billing.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { isArray } from 'util';

@Component({
  selector: 'app-patient-statement-pending',
  templateUrl: './patient-statement-pending.component.html',
  styleUrls: ['./patient-statement-pending.component.css']
})
export class PatientStatementPendingComponent implements OnInit,OnDestroy {
  current_practice_id = localStorage.getItem('current_practice_id');
  @ViewChild('sendEmailStatusAlert') sendEmailStatusAlert;
  @Input('component') component = '';
  clearing_house_id = '';
  searchType : string = 'all';
  advanceSearchFilters={};
  patientStatementNavigration: boolean = false;  
  isPrintAll: boolean = false; 
  split_by_tax_id: boolean = false; 
  pagination:any = {
    page:1,
    limit:50,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0,
    pages : 0

  }
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit
  };

  
  selectedIndex = -1;
  keywordPagination = false;
  searchField = '';
  pid = "";
  templateSubscription;
  searchForm:any;
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  upload_errors_list = [];
  send_email_errors_list = [];
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PATIENT_STATEMENT_LIST_URL,
    fields: [
      { 
        label:'Provider',
        name:'rendering_provider_id',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        isMultiple:true
      },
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
          ...(this.current_practice_id === '165' ? { active: 1 } : {})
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
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch'
      },
      { 
        label:'MRN',
        name:'mrn',
        value:'',
        type:'text',
        mask : '0*'
      },
      {
        type:'combo',
        name:'print_condition',
        label:'Print Count',
        fields:{
          print_condition:{
            label:'Print Count',
            name:'print_condition',
            value:null,
            type:'select',
            options:[
              {value:"equal",label:"Equal to"},
              {value:"less_then",label:"Less than"},
              {value:"greater_then",label:"Greater than"},
              {value:"range",label:"Range"},
            ]
          },
          print_count:{name:"print_count",value:"",label:"Test",type:"text",},
          min_print_count:{name:"min_print_count",value:"",label:"Min. Print Count",type:"number",},
          max_print_count:{name:"max_print_count",value:"",label:"Max. Print Count",type:"number",},
        }
      },
      {
        type:'lookup',
        name:'aging',
        label:'Aging (Days)',
        options: [],
        lookupUrl:'GET_UTILITIES_AGING_TYPES_URL'
      },
      {label:'DOB',name:'dob',value:null,type:'datepicker'},
      {
        type:'combo',
        name:'dates',
        label:'DOS(s)',
        fields:{
          from_date:{name:'dos_date_start',label:'DOS From', type:'datepicker'},
          to_date:{name:'dos_date_end',label:'DOS To', type:'datepicker',disabled : true}
        }
      },
      {
        type:'combo',
        name:'dates',
        label:'Last Statement Date',
        fields:{
          from_date:{name:'last_statement_date_from',value : this.getCurrentMonthStart(),label:'Last Statement Date From', type:'datepicker'},
          to_date:{name:'last_statement_date_to',value : this.shareData.getCurrentMonthEnd(),label:'Last Statement Date To', type:'datepicker',disabled : true}
        }
      },
      {
        type:'combo',
        name:'balance',
        label:'Patient Balance',
        fields:{
          min_balance:{name:'min_balance',label:'Min. Patient Balance', type:'balance'},
          max_balance:{name:'max_balance',label:'Max. Patient Balance', type:'balance',disabled : true}
        }
      },
      {
        type:'select',
        name:'is_data_import',
        label:'Imported Data',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Yes',value:1},
          {label:'No',value:0}
        ]
      }
  ],is_multiple_dates:true};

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
  defaultOptions : any = {pid : null,rendering_provider_id : null, location_id : null, dos_date_start: null,dos_date_end: null,last_statement_date_from:this.getCurrentMonthStart(),last_statement_date_to:this.shareData.getCurrentMonthEnd(),print_condition:null,is_previous_statement : true};
  defaultSearch = false;
  popupRef;
  statementList = [];
  collapsible = [false];
  headerChecked = [];
  checkAllFlag : boolean = false;
  billingChargeChecked = [];
  btnQuickLinksStatus : boolean = false;
  is_preview : boolean = false;
  is_aging : boolean = true;
  is_dunning_message : boolean = localStorage.getItem('current_practice_id') == '204'? true : false;
  dunning_message : string = '';
  patientStatement = [];
  patientAllStatements =[];
  SelectedObject = {
    patient_statement_id : 0,
    billing_charge_id : 0
  };
  currStatementIndex = 0;
  totalStatements = 0;
  paramSubscription;
  @ViewChild('patientAlertPopupRef') patientAlertPopupRef : TemplateRef<any>;
  @ViewChild('balanceAlertPopupRef') balanceAlertPopupRef : TemplateRef<any>;
  @ViewChild('paymentAlertPopupRef') paymentAlertPopupRef : TemplateRef<any>;
  patient_alerts=[];
  statement_balance_alerts=[];
  pendingEraPayments = [];
  selectedOnlyPendingEraPayments = false;
  is_previous_statement = true;
  selectAllPatientAlerts: boolean = false;
  only_required_alert_exist = false;
  constructor(    
    private billingService : BillingService,
    private toasterService : ToastrService,
    private router : Router,  
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private route : ActivatedRoute ,
    public calenderService : NgbCalendar
    ) { }

  ngOnInit() {

    if(this.router.url.indexOf('/patient/')>-1)
    {
      //this.pid = localStorage.getItem('pid');
      this.paramSubscription = this.route.parent.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
  
      });
    
      this.advancedSearchParams['pid'] = this.pid;
      /*1-Remove Patient Control from Advance Search Options when 
          Charges is opened from Patient Screen.
        2-Only Selected Patient's Statements will.*/
        delete this.defaultOptions['pid'];
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0)
        ,1);
        this.searchOptions.url+= '&pid=' + this.pid;
      
        if(this.searchOptions.fields.filter(x=>x.label=="Last Statement Date").length > 0) {
            this.searchOptions.fields.filter(x=>x.label=="Last Statement Date")[0].fields.from_date.value = null;
            this.searchOptions.fields.filter(x=>x.label=="Last Statement Date")[0].fields.to_date.value = null;
            this.defaultOptions['last_statement_date_from'] = null;
            this.defaultOptions['last_statement_date_to'] = null;
        }
        
    }

    this.dunning_message = localStorage.getItem('patient_statement_dunning_message');
    this.split_by_tax_id = JSON.parse(localStorage.getItem('is_split_by_tax_id'));
    this.clearing_house_id = localStorage.getItem('patient_statement_clearing_house_id');
    if(this.component=='submitted' || this.component=='upload'){
      this.searchOptions['url'] = api_params.GET_PATIENT_STATEMENT_SUBMITTED_URL;
      this.searchOptions['fields'].push({ 
        label:'Batch Print Number',
        name:'batch_id',
        value:'',
        type:'template',
        template_name:'batchPrintNumberSearch'
      },
      { 
        label:'Statement Reference Number',
        name:'statement_reference_number',
        value:'',
        type:'text'
      });

      var value = null;
      if(this.component=='submitted'){
        value = 'all';
        if(this.clearing_house_id){
          value = '1';
          this.searchOptions['fields'].push({ 
            label:'Clearing House Status',
            name:'is_generated',
            value: value,
            type: 'select',
            options: [
              { label: 'All', value: 'all' },
              { label: 'Uploaded', value: '1' },
              { label: 'Not Uploaded', value: '0' },
            ]
          });
    
          this.defaultOptions['is_generated'] =  value;
        }
        else{
          this.searchOptions['url'] = api_params.GET_PATIENT_STATEMENT_SUBMITTED_URL+"?is_generated=" + value;
        }
      }
      else{
        // in case of Upload Tabe need to display only statements those are not uploaded.
        this.searchOptions['url'] = api_params.GET_PATIENT_STATEMENT_SUBMITTED_URL+"?is_generated=0";
      }

      // this.searchPatientStatementSubmittedList(1,false,value);
      this.defaultSearch = true;

    }else{
      this.defaultOptions['last_statement_date_from'] = null;
      this.defaultOptions['last_statement_date_to'] = null;
      this.searchOptions['url']=api_params.GET_PATIENT_STATEMENT_LIST_URL;
      // this.searchOptions['fields'].push({
      //   type:'checkbox',
      //   name:'insurance_response_received',
      //   label:'Insurance Response Received',
      //   value:false,
      // })
      if(!this.component && (this.current_practice_id == '102' || this.current_practice_id == '204' || this.current_practice_id == '449')){
        this.searchOptions['fields'].push({
          type:'checkbox',
          name:'is_previous_statement',
          label:'Include previous statement',
          value:true,
        });
      }
      this.searchOptions['fields'].push({
        type:'checkbox',
        name:'discontinue_statement',
        label:'Discontinued',
        value:false,
      });
      if(!this.dunning_message)
         this.searchStatementSettings();
      this.searchPatientStatement();
    }
    this.setTemplateRefs();
    console.log('component Name:',this.component);
    // this.defaultOptions = Object.assign({},{dos_date_start: "2019-01-29",dos_date_end: "2019-01-29"});
    if(this.split_by_tax_id){
      this.searchOptions['fields'].push(
        { 
          label:'Billing Provider Group',
          name:'billing_provider_group_id',
          model:'id',
          value:null,
          type:'lookup',
          options: [],
          lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
          any_date_required:false,
          params:{
            provider_group_type : 'billing',
            all : true,
            sort : 'asc',
          },
        }
      );
      this.searchOptions['fields'].push({label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'});
      this.searchOptions['fields'].push({label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'});
    }
  }
  searchPatientStatement(currPage = 1,searchKeyword = false,resetCheckBoxes = true){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed'
      }
    }
    if(!this.component && (this.current_practice_id == '102' || this.current_practice_id == '204' || this.current_practice_id == '449')){
      paramObj.params['is_previous_statement'] = this.is_previous_statement
    }
    if(searchKeyword==true){
      paramObj.params['keyword'] = this.searchField;
    }
    if(this.pid){
      paramObj.params['pid'] = this.pid;
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchPatientStatement(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.statementList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        this.pagination.pages = Math.ceil(this.pagination.collectionSize / this.pagination.limit);
        if(response.data){
          // this.statementList = this.filterStatementsWithBalanceCheck(response.data);
          this.statementList = response.data;
          if(resetCheckBoxes){
            this.resetPendingCheckBoxes();
          }
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }
  resetSubmittedCheckBoxes(){
    this.checkAllFlag = false;
    this.headerChecked = [];
    for(let i=0;i<this.statementList.length;i++){
      this.headerChecked[i] = false;
    }
  }
  resetPendingCheckBoxes(){
    this.checkAllFlag = false;
    this.billingChargeChecked = [];
    for(let i=0;i<this.statementList.length;i++){
      this.headerChecked[i] = false;
      for(let j=0;j<this.statementList[i]['BillingCharge'].length;j++){
        if(this.billingChargeChecked[i]){
          this.billingChargeChecked[i][j] = false;
        }else{
          let arr = [];
          this.billingChargeChecked[i] = arr;
          this.billingChargeChecked[i][j] = false;

        }

      }
    }
  }
  searchPatientStatementSubmittedList(currPage = 1,searchKeyword = false,is_generated=null){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed'
      }
    }

    if(searchKeyword==true){
      paramObj.params['keyword'] = this.searchField;
    }

    if(is_generated){
      paramObj.params['is_generated'] = is_generated;
    }

    if(this.component == 'upload'){
      paramObj.params['is_generated'] = '0';
    }

    if(this.pid){
      paramObj.params['pid'] = this.pid;
    }

    this.shareData.showHideLoader('show');
    this.billingService.getPatientStatementSubmittedList(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.statementList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        this.pagination.pages = Math.ceil(this.pagination.collectionSize / this.pagination.maxSize);
        if(response.data){
          this.statementList = response.data;
          this.resetSubmittedCheckBoxes();
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }

  openPatientStatementSetting(popupRef){
    this.popupRef = this.modalService.open(popupRef,{size:'lg',windowClass:"mid-modal-window"})
  }
  statementUpdated(evt){
    if(evt && evt.status){
      this.popupRef.close();
      if(evt.dunning_message){
        this.dunning_message = evt.dunning_message;
      }
    }
  }
  // initListSettings(){
  //   this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
  //   this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
  //   var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
  //   var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
  //   if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
  //     this.unchargedAppointmentsSearchField = this.listSetting['keyword'];
  //     // this.searchkeywordUnchargedAppointments(page);

  //   }else if(this.listSetting && this.listSetting['search-params']){
  //     this.defaultOptions = Object.assign({},this.listSetting['search-params']);
  //     this.advancedSearchParams.page = page;
  //     this.advancedSearchParams.limit = limit;
  //     this.defaultSearch = true;

  //   }else{
  //     // this.searchUnchargedAppointments(page);
  //   }
  //   if(this.listSetting && this.listSetting['orderBy']){
  //     var order = this.listSetting['orderBy'];
  //     this.sortTable(order.property,order.order);

  //   }
  // }
  // setListSettings(){
  //   this.listSettingFlag = true;
  //   if(this.searchType=='keyword'){
  //     this.listSetting['keyword'] = this.unchargedAppointmentsSearchField;
  //   }else{
  //     delete  this.listSetting['keyword'];
  //   }
  //   // console.log('pag:',this.advancedSearchParams);
  //   if(this.path.length>0){
  //     let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
  //     this.listSetting['orderBy'] = orderBy;

  //   }
  //   this.listSetting['pagination'] = this.pagination
  //   this.shareData.setLocalData('list-setting',this.listSetting);
  // }

  checkKeywordSearch(event){
    if(this.searchField=="" && event.key!="Enter"){
      if(this.component=='submitted' || this.component=='upload'){
        this.searchPatientStatementSubmittedList(1,true);
      }else{
        this.searchPatientStatement(1,true);
      }
    }
  }
  clearKeywordSearch(){
    this.searchField="";
    if(this.component=='submitted' || this.component=='upload'){
      this.searchPatientStatementSubmittedList(1,true);
    }else{
      this.searchPatientStatement(1,true);
    }
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    // this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        if(this.component=='submitted' || this.component=='upload'){
          this.searchPatientStatementSubmittedList(1,true);
        }else{
          this.searchPatientStatement(1,true);
        }
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.pagination.pages = Math.ceil(this.pagination.collectionSize / this.pagination.maxSize);
        this.pagination.page = res['meta']['page'];
        if(this.component=='submitted' || this.component=='upload'){
          this.statementList = res.data;
          this.resetSubmittedCheckBoxes();
        }else{
          // this.statementList = this.filterStatementsWithBalanceCheck(res.data);
          this.statementList = res.data;
          this.resetPendingCheckBoxes();
        }
        // this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.statementList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }
  loadPatientStatementListing(pageNo){
    if(this.searchType=='all'){
      if(this.component=='submitted' || this.component=='upload'){
        this.searchPatientStatementSubmittedList(pageNo,false,'all');
      }else{
        this.searchPatientStatement(pageNo);
      }
    }else if(this.searchType=='keyword'){
      if(this.component=='submitted' || this.component=='upload'){
        this.searchPatientStatementSubmittedList(pageNo,true,'all');
      }else{
        this.searchPatientStatement(pageNo,true);
      }
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  /***************************************** 
 Popups implementation for Advace Search
*****************************************/
// searchPopupsForm Formgroup created above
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

/**************************************************/

  ngOnDestroy(){
    if(this.paramSubscription) {
      this.paramSubscription.unsubscribe();
    }
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  checkHeader(evt,index){
    this.btnQuickLinksStatus = true;
    if(this.component!='submitted' && this.component!='upload'){
      if(evt && evt.target.checked){
        for(let i=0;i<this.statementList[index]['BillingCharge'].length;i++){
          this.billingChargeChecked[index][i] = true;
        }
      }else{
        for(let i=0;i<this.statementList[index]['BillingCharge'].length;i++){
          this.billingChargeChecked[index][i] = false;
        }
      }
    }
    
  }
  checkBillingCharge(evt){
    this.btnQuickLinksStatus = true;
  }
  checkAll(evt){
    // if(this.component!='submitted'){
    for(let i=0;i<this.statementList.length;i++){
      if(evt && evt.target.checked){
        this.headerChecked[i] = true;
      }else{
        this.headerChecked[i] = false;
      }
      this.checkHeader(evt,i);
    }
    // }else{
      
      
    // }
  }
  
  openPatientStatementInvoice(popupRef,is_PrintAll=false){ 
    let selfObj = this;
    this.isPrintAll = is_PrintAll;
    let selectedBillingCharges = [];
    let selectedStatementsViewLogs = [];
    this.patient_alerts = [];
    this.statement_balance_alerts = [];
    let statementChecked : boolean = false;
    this.selectedOnlyPendingEraPayments = false;
    this.selectAllPatientAlerts = false;
    this.only_required_alert_exist = false;
    if(this.component!='submitted' &&  this.component!='upload'){
      for(let i=0;i<this.billingChargeChecked.length;i++){
        let balance = 0;
        statementChecked = false;
        for(let j=0;j<this.billingChargeChecked[i].length;j++){
         console.log(this.billingChargeChecked[i])
         
         
          if(this.billingChargeChecked[i][j]){
            statementChecked = true;
            selectedBillingCharges.push({
              billing_charge_id:this.statementList[i]['BillingCharge'][j]['billing_charge_id'],
              pid:this.statementList[i]['pid'],
              patient_name:this.statementList[i]['patient_name'],
              dos:this.statementList[i]['BillingCharge'][j]['dos'],
              pending_era:this.statementList[i]['BillingCharge'][j]['pending_era'],
            });
            if(!selfObj.statementList[i]['street'] || !selfObj.statementList[i]['city'] || !selfObj.statementList[i]['state'] || !selfObj.statementList[i]['postal_code']){
              this.statementList[i]['is_patient_alert'] = true;
              this.statementList[i]['patient_alert'] = "Patient address is missing.";
              this.statementList[i]['is_required'] = true;
            }else if(selfObj.statementList[i]['street'] && selfObj.statementList[i]['default_address1'] && selfObj.statementList[i]['street'].toLowerCase() == selfObj.statementList[i]['default_address1'].toLowerCase()){
              this.statementList[i]['is_patient_alert'] = true;
              this.statementList[i]['patient_alert'] = "Patient address matched with default location address, Please Review.";
              this.statementList[i]['is_required'] = false;
            }
            if(this.patient_alerts.filter(p=>p.pid == this.statementList[i]['pid']).length<=0 && (this.statementList[i]['is_patient_alert'] && this.statementList[i]['patient_alert']) ){
              this.patient_alerts.push({
                pid:this.statementList[i]['pid'],
                mrn:this.statementList[i]['mrn'],
                patient_name:this.statementList[i]['patient_name'],
                is_patient_alert:this.statementList[i]['is_patient_alert'],
                patient_alert:this.statementList[i]['patient_alert'],
                is_selected:false,
                is_required :  this.statementList[i]['is_required']? this.statementList[i]['is_required'] : false
              });
            }
            if(typeof this.statementList[i]['BillingCharge'][j]['patient_balance'] == 'string'){
              let numBalance = Number(this.statementList[i]['BillingCharge'][j]['patient_balance']);
              if(!isNaN(numBalance)){
                balance = balance + numBalance;
              }
            }else if(typeof this.statementList[i]['BillingCharge'][j]['patient_balance'] == 'number'){
              balance = balance + this.statementList[i]['BillingCharge'][j]['patient_balance'];
            }
          }
        }
        if(statementChecked && ((this.current_practice_id == '120' && balance<3) || (this.current_practice_id != '120' && this.current_practice_id != '387' && balance<=5) || (this.current_practice_id == '387' && balance<=10)  )){
          let m = 0;
          while(m<selectedBillingCharges.length){
            if(selectedBillingCharges[m]['pid'] == this.statementList[i]['pid']){
              selectedBillingCharges.splice(m,1);
              m = 0;
            }else{
              m++;
            }
          }
          m = 0;
          while(m<this.patient_alerts.length){
            if(this.patient_alerts[m]['pid'] == this.statementList[i]['pid']){
              this.patient_alerts.splice(m,1);
              m = 0;
            }else{
              m++;
            }
          }
          this.statement_balance_alerts.push({
            pid:this.statementList[i]['pid'],
            mrn:this.statementList[i]['mrn'],
            patient_name:this.statementList[i]['patient_name'],
          })
        }
      }
      let check_non_required_alert_count = 0;
      for(let i=0;i<this.patient_alerts.length;i++){
        if(!this.patient_alerts[i]['is_required']){
          check_non_required_alert_count++;
          break;
        }
      }
      if(this.patient_alerts.length>0 && check_non_required_alert_count == 0){
        this.only_required_alert_exist = true;
      }
      if(selectedBillingCharges.length>0){
        this.pendingEraPayments = selectedBillingCharges.filter(obj => obj.pending_era);
        if(this.pendingEraPayments.length == selectedBillingCharges.length){
          this.selectedOnlyPendingEraPayments = true;
        }
        if(this.patient_alerts.length>0){
          if(this.pendingEraPayments.length>0){
              //show alert
            this.modalService.open(this.paymentAlertPopupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false}).result.then(res=>{
              if(res=='yes'){
                //show alert
                this.modalService.open(this.patientAlertPopupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false}).result.then(res=>{
                  if(res=='yes'){
                    // filter not selected patient ids.
                    var not_selected = this.patient_alerts.filter(p=>p.is_selected==false).map(p=>p.pid);
                    var ids =  selectedBillingCharges.filter(p=> not_selected.indexOf(p.pid)<0 && !p.pending_era).map(p=>p.billing_charge_id);
                    this.generatePatientStatementContinue(popupRef, ids);
                  }
                });
              }
            });
          }
          else{
            //show alert
            this.modalService.open(this.patientAlertPopupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false}).result.then(res=>{
              if(res=='yes'){
                // filter not selected patient ids.
                var not_selected = this.patient_alerts.filter(p=>p.is_selected==false).map(p=>p.pid);
                var ids =  selectedBillingCharges.filter(p=> not_selected.indexOf(p.pid)<0).map(p=>p.billing_charge_id);
                this.generatePatientStatementContinue(popupRef, ids);
              }
            });
          }
        }
        else{
          if(this.pendingEraPayments.length>0){
            //show alert
            this.modalService.open(this.paymentAlertPopupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false}).result.then(res=>{
              if(res=='yes'){
                var ids =  selectedBillingCharges.filter(obj => !obj.pending_era).map(p=>p.billing_charge_id);
                this.generatePatientStatementContinue(popupRef, ids);
              }
            });
          }
          else{
            var ids =  selectedBillingCharges.map(p=>p.billing_charge_id);
            this.generatePatientStatementContinue(popupRef, ids);
          }
        }
        if(this.statement_balance_alerts.length>0){
          this.modalService.open(this.balanceAlertPopupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false});
        }
      }else{
        if(this.statement_balance_alerts.length>0){
          this.modalService.open(this.balanceAlertPopupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false});
        }else{
          this.toasterService.error('Please select statement first.');
        }
      }
    }else{
      if(this.headerChecked.length>0){
        for(let i=0;i<this.headerChecked.length;i++){
          if(this.headerChecked[i]){
            selectedBillingCharges.push(this.statementList[i]['patient_statement_id']);
            selectedStatementsViewLogs.push({
              action:"view",
              patient_statement_id:this.statementList[i]['patient_statement_id'],
              practice_id:this.current_practice_id
            })
          }
        }
        if(selectedBillingCharges.length>0){
          let statement_ids = selectedBillingCharges.join(',');
          this.shareData.showHideLoader('show');
          this.billingService.getPatientStatementSubmittedList( {params : {patient_statement_id : statement_ids, is_generated : 'all'}}).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
            if(response.code==0){
              // this.pagination.collectionSize = response['meta']['total'];
              if(response.data){
                this.patientStatementNavigration = this.isPrintAll ? false : true;
                this.patientStatement = response.data;
                if(this.isPrintAll){
                  this.patientAllStatements = this.patientStatement;
                }else{
                  this.patientAllStatements = [this.patientStatement[0]];
                }
                this.currStatementIndex = 1;
                this.totalStatements =  this.patientStatement.length;
                this.modalService.open(popupRef,{size:'lg',windowClass:"mid-modal-window"}).result.then(res=>{
                 
                  if(res=='close'){
                    this.patientStatementNavigration = false; 
                    this.isPrintAll=false;
                  }
                });
                this.saveStatementsLogs(selectedStatementsViewLogs);
              }
            }else{
            this.toasterService.error(response.msg);
            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
          });
        }else{
          this.isPrintAll = false;
          this.toasterService.error('Please select statement first.');
        }
      }else{
        this.toasterService.error('Select atleast one patient.');
      }
    }
    
   

  }

  generatePatientStatementContinue(popupRef, selectedBillingCharges){

    if(selectedBillingCharges.length>0){
      let billing_charge_ids = selectedBillingCharges.join(',');
      let paramObj = {
          billing_charge_id : billing_charge_ids,
          is_preview : this.is_preview,
          is_aging : this.is_aging,
          is_generated : 'all',
          is_dunning_message : this.is_dunning_message,
          dunning_message : this.dunning_message,
          org_code : localStorage.getItem("practice_code")
      }
      this.shareData.showHideLoader('show');
      this.billingService.getPatientStatement(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
  
          if(response.data){
            
            this.patientStatement = response.data['PatientStatementBatch']['PatientStatement'];
            // Refresh Grid after generation.
            if(!this.is_preview){
  
              this.toasterService.success("Patient Statements are Generated Successfully.");
  
              if(this.component=='submitted' || this.component=='upload'){
                this.searchPatientStatementSubmittedList(1,false);
              }else{
  
                this.shareData.discardRoutes('patient-statements/upload');
                this.shareData.discardRoutes('statements/upload');
                this.shareData.discardRoutes('patient-statements/submitted');
                this.shareData.discardRoutes('statements/submitted');
                this.searchPatientStatement(1,false);
              }
            }
            else{
  
               // Show Only when user wants to preview.
              // this.updatePrintCount(selectedBillingCharges);
              this.patientStatementNavigration =  true; 
              this.patientAllStatements = [this.patientStatement[0]];
              this.patientAllStatements[0]['dunning_message']= this.dunning_message;
              this.currStatementIndex = 1;
              this.totalStatements =  this.patientStatement.length;
  
              this.modalService.open(popupRef,{size:'lg',windowClass:"mid-modal-window"}).result.then(res=>{
                if(res=='close'){
                  this.patientStatementNavigration = false; 
                  this.isPrintAll=false;
                }
              });
            }
          }
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
        
      },err=>{
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
  
      });
    }
    else{
      this.toasterService.error('Please select statement first.');
    }
  }

  updatePrintCount(selectedBillingCharges){

    if(selectedBillingCharges.length>0)
    {
      this.statementList.forEach(element => {
        element.BillingCharge.forEach(charge => {
          if(selectedBillingCharges.indexOf(charge.billing_charge_id)>=0)
             charge.print_count = charge.print_count ? (parseFloat(charge.print_count) + 1) : charge.print_count;
        });
      });
    }
  }

  openPatientStatementHistory(print_count,billing_charge_id,patient_statement_id,popupRef)
  {
    if(print_count>0)
    {
      this.SelectedObject.billing_charge_id = billing_charge_id ? billing_charge_id : 0 ;
      this.SelectedObject.patient_statement_id = patient_statement_id ? patient_statement_id : 0; 
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='close'){
        }
      });
    }
  }
  
  getPrevStatement(){
    this.currStatementIndex--;
    if(this.patientStatement[this.currStatementIndex-1]){
      this.patientAllStatements = [this.patientStatement[this.currStatementIndex-1]];
    }
  }
  getNextStatement(){
    if(this.patientStatement[this.currStatementIndex]){
      this.patientAllStatements = [this.patientStatement[this.currStatementIndex]];
      this.currStatementIndex++;
    }
  }
  searchStatement(){
    
    this.searchType = 'keyword';
    if(this.component=='submitted' || this.component=='upload'){
      this.searchPatientStatementSubmittedList(1,true);
    }else{
      this.searchPatientStatement(1,true);
    }
  }

  uploadStatements(statusAlertPopup,statement_obj){

    var selectedBillingCharges = [];
    var message = 'Select atleast one patient.';

    if(statement_obj){
      if(statement_obj.is_generated == false){
        selectedBillingCharges.push(statement_obj.patient_statement_id)
      }
      else{
        message = 'Patient statement is already uploaded.';
      }
      
    }
    else if(this.headerChecked.length>0){
      for(let i=0;i<this.headerChecked.length;i++){
        if(this.headerChecked[i]){
          var statement = this.statementList[i];
          if(statement['is_generated'] == false)
             selectedBillingCharges.push(statement['patient_statement_id']);
          
             message = 'Patient '+ (this.headerChecked.length > 1 ? 'statements are' : 'statement is') +' alread uploaded.';
        }
      }
    }

    if(selectedBillingCharges.length>0){

      if(this.clearing_house_id){

        let statement_ids = selectedBillingCharges.join(',');
        this.shareData.showHideLoader('show');
        this.billingService.generateAndUploadPatientStatement({params : {patient_statement_id : statement_ids, clearing_house_id:this.clearing_house_id}}).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){
            if(response.data){
              this.upload_errors_list = [];
              if(response.data['pdf_files_info']){
                let errorInfo=[];      
                if(!isArray(response.data['pdf_files_info'])){
                  errorInfo = response.data['pdf_files_info']['errors'];
                }else{
                  errorInfo = response.data['pdf_files_info'];
                }
                errorInfo.forEach(element => {
                  this.statementList.forEach(statement => {
                    if(statement.patient_statement_id == element.patient_statement_id)
                    {
                      statement.is_generated = element.is_generated;
  
                      if(!element.is_generated && element.message){
                        this.upload_errors_list.push(element);
                      }
                    }
  
                    if(this.component == 'submitted'){
                      this.shareData.discardRoutes('patient-statements/upload');
                      this.shareData.discardRoutes('statements/upload');
                    }
                    else if (this.component=='upload'){
                      this.shareData.discardRoutes('patient-statements/submitted');
                      this.shareData.discardRoutes('statements/submitted');
                    }
                    else{
                      this.shareData.discardRoutes('patient-statements/submitted');
                      this.shareData.discardRoutes('statements/submitted');
                    }
  
                  });
                });
              }
              

              this.searchPatientStatementSubmittedList(1,false);

              if(this.upload_errors_list.length>0){
                this.modalService.open(statusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false});
              }
              this.toasterService.success(response.msg);
            }
          }else{
          this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });

      }
      else{
        this.toasterService.error("Clearing House is not configured for patient statement.");
      }
    }
    else{
      this.toasterService.error(message);
    }
  }

  //This function is only used to get dunning message value
  //From statement setting
  searchStatementSettings(){
    this.billingService.getPatientStatementSettingList({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          if(response.data[0]){
            this.dunning_message = response.data[0]['dunning_message'] ? response.data[0]['dunning_message'] : '';
            this.split_by_tax_id = response.data[0]['split_by_tax_id'];
            localStorage.setItem('is_split_by_tax_id',JSON.stringify(this.split_by_tax_id));
            if(this.split_by_tax_id && !this.searchOptions['fields'].some(field => field.name == 'billing_tax_id')){
              this.searchOptions['fields'].push(
              { 
                label:'Billing Provider Group',
                name:'billing_provider_group_id',
                model:'id',
                value:null,
                type:'lookup',
                options: [],
                lookupUrl:'SEARCH_PROVIDER_GROUP_LOOKUP',
                any_date_required:false,
                params:{
                  provider_group_type : 'billing',
                  all : true,
                  sort : 'asc'
                },
              }
            );
            this.searchOptions['fields'].push({label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'});
            this.searchOptions['fields'].push({label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'});
          }
          }
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  openPatientPayment(chargeId)
  {
    var returnTo = '';
    var screen = this.component? this.component : 'pending';
    if(this.pid){
      returnTo = 'statements-'+ screen;
      this.router.navigate(['/patient/'+ this.pid +'/billing/patient-payment'], { queryParams: { id: chargeId ,returnTo:returnTo } });
    }
    else{
      returnTo = 'patient-statements-'+ screen;
      this.router.navigate(['/billing/patient-payment'], { queryParams: { id: chargeId ,returnTo:returnTo } });
    }

    
  }
  sendPatientStatementEmail(){
      let selectedBillingCharges = [];
      if(this.headerChecked.length>0){
        for(let i=0;i<this.headerChecked.length;i++){
          if(this.headerChecked[i]){
            selectedBillingCharges.push(this.statementList[i]['patient_statement_id']);
          }
        }
        if(selectedBillingCharges.length>0){
          let statement_ids = selectedBillingCharges.join(',');
          this.shareData.showHideLoader('show');
          let payload = {
            statement_ids : statement_ids,
            org_code : localStorage.getItem("practice_code")
          }
          this.billingService.sendPatientStatementInEmail(payload).subscribe(res=>{
            this.shareData.showHideLoader('hide');
            let response = res['response'];
            if(response.code == 0){
              this.toasterService.success(response.msg);
            }else{
              var message = "Email not sent due to some issues.";
              if(response.data && response.data.length>0){
                
                var not_exist = response.data.filter(p => 
                  p.error_type === 'email_not_exist' || 
                  (p.error && p.error.toLowerCase().indexOf('email not exist') > -1)
                );
                var not_sent = response.data.filter(p => 
                  p.error_type === 'email_not_sent' || 
                  (p.error && p.error.toLowerCase().indexOf('email is not sent') > -1)
                );
                if(response.data.length==1 && selectedBillingCharges.length==1){
                  var info = response.data[0];
                  // Toaster alert.
                  if(not_exist.length>0)
                  {
                    this.toasterService.error("Email address not exists for patient "+ info.patient_name +".");
                  }
                  else if(not_sent.length>0){
                    this.toasterService.error("Email sending failed for patient "+ info.patient_name +".");
                  }
                }
                else if(response.data.length>0){
                  var sent_successfully = selectedBillingCharges.length - response.data.length;

                  if(sent_successfully>0)
                          this.toasterService.success(sent_successfully +' Email(s) sent successfully.');

                  this.send_email_errors_list = response.data;
                  this.modalService.open(this.sendEmailStatusAlert, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static', keyboard : false});
                }

              }
              else{
                this.toasterService.error(message);
              }
             
            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
          });
         
        }else{
          this.toasterService.error('Please select statement first.');
        }
      }else{
        this.toasterService.error('Select at least one patient.');
      }
  }
  exportAsCSV(){

      let paramObj = {
        params : this.advanceSearchFilters,
        responseType:'blob',
      }
      if(this.component=='submitted'){
        if(!this.clearing_house_id){
          paramObj.params['is_generated'] = 'all';
        }
        this.shareData.showHideLoader('show');
        this.billingService.exportSubmittedStatements(paramObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          if(res['response']){
              this.toasterService.error(res['response']['msg']);
              return;
          }
          this.shareData.downloadFile(res,'Patient submitted statement');
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }else{
        paramObj.params['is_excel'] = true; 
        this.shareData.showHideLoader('show');
        this.billingService.searchPatientStatement(paramObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          if(res['response']){
              this.toasterService.error(res['response']['msg']);
              return;
          }
          this.shareData.downloadFile(res,'Patient pending statement');
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }

      
  }

  getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    this.advanceSearchFilters = formValue;
    this.advanceSearchFilters['isformatedResponse']  =  true;
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
    if(!this.component && (this.current_practice_id == '102' || this.current_practice_id == '204' || this.current_practice_id == '449')){
     this.is_previous_statement = val['is_previous_statement']? val['is_previous_statement'] : false;
    }  
  }

  

  getCurrentMonthStart(){
    return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',0));
  }

  filterStatementsWithBalanceCheck(data = []){
    let list : Array<any> = Object.assign([],data);
    for(let i=0;i<list.length;i++){
      let balance = 0;
      for(let j=0;j<list[i]['BillingCharge'].length;j++){
        if(typeof list[i]['BillingCharge'][j]['patient_balance'] == 'string'){
          let numBalance = Number(list[i]['BillingCharge'][j]['patient_balance']);
          if(!isNaN(numBalance)){
            balance = balance + numBalance;
          }
        }else if(typeof list[i]['BillingCharge'][j]['patient_balance'] == 'number'){
          balance = balance + list[i]['BillingCharge'][j]['patient_balance'];
        }
      }
      if(this.current_practice_id == '120'){
        if(balance<3){
          list.splice(i,1);   
          i--;            
        }
      }else{
        if(balance<=5){
          list.splice(i,1);   
          i--;            
        }
      }
     
    }
    return list;  
    
  }
  FILTER_PAG_REGEX = /[^0-9]/g;
  formatPaginationInput(input: HTMLInputElement) {
    input.value = input.value.replace(this.FILTER_PAG_REGEX, '');
  }
  manualPageChange(evt,inpRef){
    let page_no = evt.target.value;
    if(page_no){
      page_no = parseInt(page_no);
    }else{
      page_no = 1;
    }
    if(page_no>this.pagination.pages){
      page_no = this.pagination.pages;
    }else if(page_no<=0){
      page_no = 1;
    }
    inpRef.value = page_no;
    this.loadPatientStatementListing(page_no);
  }
  getTestData(){
    return [
      {
        "id": "43110",
        "pid": "934608",
        "patient_statement_batch_id": "5715",
        "patient_name": "Rita Arnhoelter",
        "patient_address1": "220 Achievement Dr",
        "patient_address2": "",
        "patient_city": "Brillion",
        "patient_state": "WI",
        "patient_zip": "541101267",
        "patient_mrn": "935607",
        "patient_dob": "1929-10-22",
        "practice_name": "Synergy Medical Services, LLC",
        "practice_address1": "1964 Anita Ct.",
        "practice_address2": "",
        "practice_city": "Appleton",
        "practice_state": "WI",
        "practice_zip": "54913",
        "payable_name": "SYNERGY MEDICAL SERVICES, LLC",
        "payable_address1": "P.O. BOX 1194",
        "payable_address2": "",
        "payable_city": "APPLETON",
        "payable_state": "WI",
        "payable_zip": "54912",
        "guaranter_name": "Rita Arnhoelter",
        "guaranter_address1": "220 Achievement Dr",
        "guaranter_address2": "",
        "guaranter_city": "Brillion",
        "guaranter_state": "WI",
        "guaranter_zip": "541101267",
        "is_print_support_contact": true,
        "phone": "8552693009",
        "ext": "",
        "office_start_hours": "08",
        "office_start_minutes": "00",
        "office_start_meridiem": "AM",
        "office_end_hours": "04",
        "office_end_minutes": "00",
        "office_end_meridiem": "PM",
        "support_contact_email": "",
        "is_payment_due": false,
        "due_date": "0000-00-00 00:00:00",
        "due_date_string": "Payment is due Immediately after receiving this statement",
        "amount_to_pay": "577.43",
        "current": "368.88",
        "days_31_to_60": "37.25",
        "days_61_to_90": "171.30",
        "days_91_to_120": "0.00",
        "days_over_120": "0.00",
        "is_deleted": false,
        "is_active": true,
        "practice_id": "0",
        "created_by": "6600",
        "updated_by": "6600",
        "created": "2021-10-12 15:53:21",
        "updated": "2021-10-12 17:24:50",
        "is_aging":true,
        "is_dunning_message": true,
        "dunning_message": "Please take a look in above visits, Patient balance is due at patient end, we need to dispatch this statement to patient for collection so that we can settle accounts, make sure patient address information is correctly entered in patient demographics. we are sure about all the services have been billed correctly. ",
        "is_display_credit_card": true,
        "is_generated": true,
        "zip_file_name": "Patient_6165c4d737629_6600_120_statements_archive.zip",
        "pdf_file_name": "Rita_Arnhoelter_935607_43110_473856235.pdf",
        "paid_by_email": false,
        "qr_code_url": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAABkAQMAAABKLAcXAAAABlBMVEX///8AAABVwtN+AAAACXBIWXMAAA7EAAAOxAGVKw4bAAACj0lEQVQ4jWXUMWvbQBQH8CcOpEWgQBdrsTNlPtDSgogKXQ39Cg4BeQk00EWBYMkY5MUQgxcZSvQV8gEMvSLIJNCcxbEIWEuHAy0SHHq9tkt0Hn9w8O7uvf8DbCkZlaLQlgvkEA0wnw1N9xe+AVWUbos8xcLbB9feiZKCwlQU5+HmVFviDkMkz+HiRNGA42FmsUO4AFXYOo7vj/OX7UberC/QBL87ms5+tAZQFQizTAVcGrVDodMdtwMPXquUMEWHoMaqfMjaJCSgqJoLEo84XIQPgiuaNsQCe0dfmg8uKJppHl+Wq/zZ+M2oou6uznVtl19ObhymCOeFgNETZRCiqjgQdBgu8KMmalVVJEQZefV+unIpaG0ttO6evC7XuarYF1mIu8yLbkyuCLsCfeMnHcJNTRUl8s/KclW3iPLP+ioTZs70r2SgPaCqacxzDXnelm/y7X3N0cu1FIX9GHJVOGf86FvswlhTrqjaUjgMx+w1+e4BlHOnftQt8QnXHleUInGCUDCMw1qVPjVzo/GK5+mPGhTFAyCB7xZHu5bz2Vfjoyi7W7OVneaKoru8WB4/QzexCqaoMzI3bRkxtm9yevraIrCrRwJ2BLJ6X21l8as5yy8G90JWHwrrMPlCLmfXsmN9BZOaBBMH9XDDmaIlgtWWvG4GEwqKwsqp5w3Qo/5NpqqvZIQiMXbefgKEKjLizIlkwvfhClVVmLna9sl9iYjDFQXgZXa7crXmVjBFuu1kV6kQrQyvvJpG5C4wvSpdyxT0hQ1lsT8W58ZGTkFfkZ3T0dFCLTlzmaI08fJkivB3zuBEPFsmt97eWCA7ESXB8J7b0fW/k+8ldxaLgrGzB+v/PnsnbCyC7U7m8wyhrz9ubKVNjyUKvgAAAABJRU5ErkJggg==",
        "finance_charges": "0.00",
        "patient_statement_id": "43110",
        "statement_date": "2021-10-12 15:53:21",
        "batch_id": "5715",
        "BillingCharge": [
          {
            "id": "67773",
            "dos_date": "2021-09-15 12:00:00",
            "balance": "7.25",
            "location_id": "777",
            "provider_id": "1416",
            "aging": "1",
            "patient_statement_id": "43110",
            "billing_charge_id": "287943",
            "practice_id": "120",
            "is_deleted": false,
            "is_active": true,
            "created_by": "6600",
            "updated_by": "6600",
            "created": "2021-10-12 15:53:21",
            "updated": "2021-10-12 15:53:21",
            "location_name": "Brillion West Haven",
            "provider_name": "James Williams",
            "print_count": "1",
            "last_generated_statement": "2021-10-12 17:24:50",
            "statement_provider_id": "473856235",
            "patient_balance" : 100,
            "BillingChargeProcedure": [
              {
                "id": "111402",
                "dos_date": "2021-09-15 00:00:00",
                "patient_statement_billing_charge_id": "67773",
                "cpt_code": "99457",
                "cpt_code_description": "Remote physiologic monitoring 1st 20 min month",
                "charge_amount": "51.61",
                "insurance_paid": "41.07",
                "patient_paid": "0.00",
                "patient_adjustment": "0.00",
                "balance": "7.25",
                "practice_id": "0",
                "is_deleted": false,
                "is_active": true,
                "created_by": "6600",
                "updated_by": "6600",
                "created": "2021-10-12 15:53:21",
                "updated": "2021-10-12 15:53:21",
                "insurance_adjustment": "3.29",
                "patient_transfer": "7.25",
                "billing_charge_procedure_id": "797493"
              },          
            ]
          },
  
        ]
      },
    ]
  }
  deleteStatements(deleteAlertPopup,statement_obj,callFromList:boolean=false){
      let selectedBillingCharges=[];
      if(!callFromList){
        if(this.headerChecked.length>0){
          for(let i=0;i<this.headerChecked.length;i++){
            if(this.headerChecked[i]){
              selectedBillingCharges.push(this.statementList[i]['patient_statement_id']);
            }
          }
        }
      }else{
        let selectedCharge = this.statementList.filter(ele=>ele.patient_statement_id==statement_obj.patient_statement_id);
        if(selectedCharge && selectedCharge.length>0){
          selectedBillingCharges.push(statement_obj.patient_statement_id);
        }
      }
      if(selectedBillingCharges.length>0){
      this.modalService.open(deleteAlertPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        let statement_ids = selectedBillingCharges.join(',');
        var paramObj = {patient_statement_id : statement_ids,is_generated:0};
          this.shareData.showHideLoader('show');
          this.billingService.deletePatientStatement(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
            if(response.code==0){
              this.toasterService.success(response.msg);
              this.searchStatement();
            }else{
              this.toasterService.error(response.msg);               
            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
          }); 
         }
        });
      }else{
        this.toasterService.info('Please select at least one statement');
      }
  }
  viewLogList = [];
  selectViewLog = -1;
  viewLogStatements(viewLogPopup,id){
      var paramObj = {
        params : {
          patient_statement_id : id
        }
      }
        this.shareData.showHideLoader('show');
        this.billingService.viewLogStatement(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.viewLogList=response.data;
            this.modalService.open(viewLogPopup,{size:'lg',windowClass:"mid-modal-window"})
          }else{
            this.toasterService.error(response.msg);               
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        }); 
   }
   saveStatementsLogs(viewObj) {
    var paramObj = viewObj;
    this.shareData.showHideLoader('show');
    this.billingService.saveStatementLogs(paramObj).subscribe(res => {
      this.shareData.showHideLoader('hide');
    }, err => {
    });
  }
  createStatementsLogs(){
    let selectedStatementsViewLogs=[];
    console.log(this.patientAllStatements)
    for(let i=0;i<this.patientAllStatements.length;i++){
      selectedStatementsViewLogs.push({
        action:"print",
        patient_statement_id:this.patientAllStatements[i]['patient_statement_id'],
        practice_id:this.current_practice_id
      }) 
    }
    if(selectedStatementsViewLogs.length>0){
      this.saveStatementsLogs(selectedStatementsViewLogs);
    }
  }
  manualPageLimit(evt){
    let page_limit = evt;
    if(page_limit){
      page_limit = parseInt(page_limit);
    }else{
      page_limit = 50;
    }
    this.advancedSearchParams.limit = page_limit,
    this.pagination.limit = page_limit;
    if(this.searchType != 'advanced'){
      if(this.component=='submitted' || this.component=='upload'){
        this.searchPatientStatementSubmittedList(this.pagination.page);
      }else{
        this.searchPatientStatement(this.pagination.page);
      }
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    } 
  }
  paymentPopupRef;
  openOnlinePaymentByReferencePopup(popRef){
    this.shareData.showHideLoader('show');
    this.paymentPopupRef = this.modalService.open(popRef);
    setTimeout(() => {
      this.shareData.showHideLoader('hide');
    }, 2000);
  }
  closePopup(){
    if(this.paymentPopupRef){
      this.paymentPopupRef.close();
    }
  }
  checkAllPatientAlerts(){
    for(let i=0;i<this.patient_alerts.length;i++){
      if(!this.patient_alerts[i]['is_required']){
        this.patient_alerts[i]['is_selected'] = this.selectAllPatientAlerts;
      }
    }
  }  
  checkIfAllPatientAlertsSelected() {
    this.selectAllPatientAlerts = this.patient_alerts.every(item => item.is_selected);
  }
  chargeProcedures = {
    total_charge_amount:'',
    Procedures:[]
  };
  openChargeDetail(charge,popupRef)
  {
       var paramObj = {
        params : {
          billing_charge_id : charge.billing_charge_id
        }
      }
    
        this.shareData.showHideLoader('show');
        this.billingService.viewStatementChargeDetail(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
          if(response.code==0){
            let charge = response.data;
            this.chargeProcedures.Procedures=charge;
            let total = 0;
            this.chargeProcedures.Procedures.forEach(element => {
              element['total_amount'] = parseFloat(element['charge_amount']? element['charge_amount']: 0) * parseInt(element['unit']?element['unit']:1);
              element['total_amount'] = parseFloat(element['total_amount']).toFixed(2);
              total += parseFloat(element['total_amount']);
              if (element.cpt_code) {
                element['cpt_code'] = JSON.parse(element.cpt_code);
              }
            });
            this.chargeProcedures.total_charge_amount = total.toFixed(2);
            this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
          }else{
            this.toasterService.error(response.msg);               
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });

  }
  
}


