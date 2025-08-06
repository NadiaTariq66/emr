import { Component, OnInit, ViewChild, ComponentFactoryResolver, ViewContainerRef } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService, api_params } from 'src/app/shared';
import { pagination_setting, environment } from 'src/environments/environment';
import { FormBuilder, Validators } from '@angular/forms';
import { BillingService } from '../../billing.service';
import { AdvanceSearchTemplateService } from 'src/app/shared';
import { Subscription } from 'rxjs';
import { Practice } from 'src/app/shared/models/Practice';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';
import { DatePipe, formatDate, TitleCasePipe } from '@angular/common';
import { WraperDate } from 'src/app/shared/pipes/date.pipe';

@Component({
  selector: 'app-esuper-bill-listing',
  templateUrl: './esuper-bill-listing.component.html',
  styleUrls: ['./esuper-bill-listing.component.css'],
  providers : [WraperDate]
})
export class ESuperBillListingComponent implements OnInit {

//#region " Private Properties "
  current_practice_id = localStorage.getItem('current_practice_id');

  searchType : string = 'all';
  superBillList = [];
  eSuperBillIds:any;
  searchForm:any;
  btnQuickLinksStatus : boolean = false; 
  isSelectAll : boolean = false;
  updatedLocation:any = {};
  templateRef: Array<any> = [];
  eSuperBillSearchField: string='';
  IsformSubmitted:boolean = false;
  modalRef: NgbModalRef;
  alertModalRef: NgbModalRef;
  templateSubscription;
  chargesAlreadyCreated = [];
  chargesDOSAlreadyCreated = [];
  chargesCreated = [];
  chargesErrored = [];
  alertSelectedCharges = [];
  isDental = false;
  enableBulkProfessionalChargeForSMC = false;
  IsAllDraftSelected = false;
  IsAllSignSelected = false;
  IsAllSignOrApprovedSelected = false;
  IsAllApprovedSelected = false;
  IsAnyChangeToSelect: boolean = false;
  IsAnyRecordSelected : boolean = false; 
  CheckBoxAllowedStatus = ['signed','draft','review','approved'];
  paramSubscription;
  @ViewChild('shareESuperBillTemplate')shareESuperBillTemplate;
  @ViewChild('chargeAlertPopup')chargeAlertPopup;
  patient_status = "Active";
  patient_dob = null;
  notePreviewContent = "";
  popupSettings:any = {view:'popup'};
  selected_limit=100;
  isInstitutional : boolean = false;
  primary_insurance_missing = [];
  date_out_of_range = [];
  bulkChargeCreateErrorTypeSection = '';
  hideCreateProfessionalCharge: boolean = false;
  hideCreateInstitutionalCharge: boolean = false;
  pagination:any = {
    page:1,
    limit:100,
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
    response :'detailed',
    search_list : true
  };

  remove_eSuperBillForm = this.fb.group({
    delete_reason : ['',[Validators.required]],
    id : ['',[Validators.required]]
  });
  current_tab = 'pending'
  sub_tab = 'signed'
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_ESUPERBILL_LISTING_URL + "?type=e_super_bill",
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
        label:'Location',
        name:'location',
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
      // { 
      //   label:'Billing Provider',
      //   name:'billing_provider',
      //   value:'',
      //   type:'template',
      //   template_name:'providerTemplate',
      //   provider_type:'billing'
      // },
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
          sortByAdd : true,
          excluded_items:''
        }
      },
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
        type:'combo',
        name:'dates',
        label:'Encounter Dates',
        fields:{
                from_date:{name:'encounters_from',label:'Encounter From Date', type:'datepicker'},
                to_date:{name:'encounters_to',label:'Encounter To Date', type:'datepicker',disabled : true}
              }
      },
      {
        type:'combo',
        name:'dates',
        label:'Created Dates',
        fields:{
          from_date:{name:'created_from',label:'Created From', type:'datepicker'},
          to_date:{name:'created_to',label:'Created To', type:'datepicker',disabled : true}
        }
      },
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},   
      {
        type:'lookup',
        name:'responsible_party',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        api : {
          excluded_items : '',
        },
      },
      {
        type:'lookup',
        name:'encounter_visit_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Encounter Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL',
        api : {
          multiple : true,
          displayMoreTag : true,
          chooseAll : true,
        },
        labelCheckBox: [{
          title: 'Exclude',
          ctrlName: 'isExcludeEncounterType',
          value: false,
          displayCheckbox: true
        }],
      },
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
      },
      {label:'Billing NPI',name:'billing_provider_npi',value:'',type:'text'},
      {label:'Billing Tax ID',name:'billing_tax_id',value:'',type:'text'},
      {label:'CPT Code',name:'cpt',value:'',type:'text'},
  ]};

//#endregion

//#region " Constructor and Component Hooks "

  constructor(
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private fb : FormBuilder,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private route : ActivatedRoute ,
    private datePipe: WraperDate
    ) { }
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
  defaultOptions : any = {};
  defaultSearch = false;
  selectedIndex = -1;
  pid : string;
  setting_storage_key = "esuperbill-listing-setting";
  enable_esuperbill_review = false;
  FilterSwitch = true;
  current_user_id = localStorage.getItem('user_id');
  isAllCurrentUserAssignedBillSelected = false;
  isPracticeAdmin = localStorage.getItem('is_practice_admin');
  isOpenFromPatient = false;
  ngOnInit() {
    if(this.isPracticeAdmin){
      this.isPracticeAdmin = JSON.parse(this.isPracticeAdmin);
    }
    if(this.router.url.indexOf('/patient/')>-1)
    {
      this.isOpenFromPatient = true;
      //this.pid = localStorage.getItem('pid');
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
        this.setting_storage_key = `patient-esuperbill-listing-setting-${this.pid}`;
  
      });

      /*1-Remove Patient Control from Advance Search Options when 
          eSuperBill is opened from Patient Screen.
        2-Only Selected Patient's eSuperBills will.*/
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0)
        ,1);
        this.searchOptions.url+= '&pid=' + this.pid;
    }
    this.subscribeCurrentPractice();
  }
  initListSettings(){
    this.current_tab=this.enable_esuperbill_review?'pending':(!this.enable_esuperbill_review && (this.current_practice_id=='165')?'signed':'all');
    if(!this.enable_esuperbill_review && (this.current_practice_id=='165')){
      this.sub_tab='self_pay';
    }else{
      this.sub_tab='signed';
    }
    this.listSetting = this.shareData.getLocalData(this.setting_storage_key)?this.shareData.getLocalData(this.setting_storage_key) : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    this.pagination.currentPage = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.currentPage):this.pagination.currentPage;
    this.pagination.page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.enable_esuperbill_review){
      if(this.listSetting && Object.keys(this.listSetting).indexOf('FilterSwitch')>-1){
        this.FilterSwitch = this.listSetting['FilterSwitch'];
      }
      if(this.listSetting && this.listSetting['current_tab']){
        this.current_tab = this.listSetting['current_tab'];
      }
      if(this.listSetting && this.listSetting['sub_tab']){
        this.sub_tab = this.listSetting['sub_tab'];
      }
      if(this.current_tab == 'pending'){
        this.advancedSearchParams['is_pending'] = 1;
        this.advancedSearchParams['status'] = this.sub_tab;
        this.advancedSearchParams['encounter_type'] = 'other';

        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['is_review'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];

      }else if(this.current_tab == 'in_progress'){
        this.advancedSearchParams['is_in_progress'] = 1;
        this.advancedSearchParams['encounter_type'] = 'other';
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['is_review'];
        delete this.advancedSearchParams['status'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];

      }else if(this.current_tab == 'review'){
        this.advancedSearchParams['is_review'] = 1;
        this.advancedSearchParams['encounter_type'] = 'other';
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['status'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];

      }else if(this.current_tab == 'resolved'){
        this.advancedSearchParams['is_approved'] = 1;
        if(this.sub_tab == 'to_be_charged'){
          this.advancedSearchParams['to_be_charged'] = true;
        }else{
          this.advancedSearchParams['to_be_charged'] = false;
        }
        delete this.advancedSearchParams['encounter_type'];
        delete this.advancedSearchParams['is_review'];
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['status'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];
      }else if(this.current_tab == 'charged'){
        this.advancedSearchParams['is_charged'] = 1;
        delete this.advancedSearchParams['encounter_type'];
        delete this.advancedSearchParams['is_review'];
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['status'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];

      }else if(this.current_tab == 'ccm'){
        this.advancedSearchParams['encounter_type'] = 'ccm';
        this.advancedSearchParams['status'] = this.sub_tab;
        delete this.advancedSearchParams['is_review'];
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];

      }else if(this.current_tab == 'rpm'){
        this.advancedSearchParams['encounter_type'] = 'rpm';
        this.advancedSearchParams['status'] = this.sub_tab;
        delete this.advancedSearchParams['is_review'];
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];

      }else if(this.current_tab == 'tcm'){
        this.advancedSearchParams['is_tcm'] = true;
        this.advancedSearchParams['status'] = this.sub_tab;
        delete this.advancedSearchParams['is_review'];
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['encounter_type'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];

      }else if(this.current_tab == 'fast_track'){
        this.advancedSearchParams['encounter_billing_type'] = "Fast Track";
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['status'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];
      }else if(this.current_tab == 'non_billable'){
        this.advancedSearchParams['encounter_billing_type'] = "Non Billable,Non-Billable";
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['status'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['is_all_records'];
        delete this.advancedSearchParams['is_cog'];
      }else if(this.current_tab == 'cog'){
        this.advancedSearchParams['is_cog'] = true;
        this.advancedSearchParams['status'] = this.sub_tab;
        delete this.advancedSearchParams['is_review'];
        delete this.advancedSearchParams['is_pending'];
        delete this.advancedSearchParams['is_in_progress'];
        delete this.advancedSearchParams['is_approved'];
        delete this.advancedSearchParams['is_charged'];
        delete this.advancedSearchParams['to_be_charged'];
        delete this.advancedSearchParams['is_tcm'];
        delete this.advancedSearchParams['encounter_type'];
        delete this.advancedSearchParams['encounter_billing_type'];
        delete this.advancedSearchParams['is_all_records'];
      }
      this.advancedSearchParams['is_assigned_user'] = (this.current_tab == 'pending' || this.current_tab == 'resolved' || this.current_tab == 'charged')? false : this.FilterSwitch;
    }else if(!this.enable_esuperbill_review){
      if(this.listSetting && this.listSetting['sub_tab']){
        this.sub_tab = this.listSetting['sub_tab'];
      }
      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['status'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['is_assigned_user'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

      if(this.listSetting && this.listSetting['current_tab']){
        this.current_tab = this.listSetting['current_tab'];
      }
      if(this.current_tab == 'ccm'){
        delete this.advancedSearchParams['self_pay']
      }else if(this.current_tab == 'rpm'){
        delete this.advancedSearchParams['self_pay']
      }else if(this.current_tab == 'tcm'){
        this.advancedSearchParams['is_tcm'] = true;
        this.advancedSearchParams['status'] = this.sub_tab;
      }else if(this.current_tab == 'signed'){
        this.advancedSearchParams['status'] = this.current_tab;
        if (this.sub_tab !== 'errored') {
          this.advancedSearchParams['self_pay'] = this.sub_tab == 'self_pay' ? 1 : 0;
          this.advancedSearchParams['to_be_charged'] = true;
          this.advancedSearchParams['encounter_type'] = 'other';
        } else {
          this.advancedSearchParams['to_be_charged'] = false;
          delete this.advancedSearchParams['self_pay'];
          delete this.advancedSearchParams['encounter_type'];
        }     
      }else if(this.current_tab == 'draft'){
        this.advancedSearchParams['status'] = this.current_tab;
        if(this.sub_tab == 'self_pay'){
          this.advancedSearchParams['self_pay'] = 1;
        }else{
          this.advancedSearchParams['self_pay'] = 0;
        }
        this.advancedSearchParams['encounter_type'] = 'other';
      }else if(this.current_tab == 'charged'){
        this.advancedSearchParams['is_charged'] = 1;
        delete this.advancedSearchParams['status'];
        delete this.advancedSearchParams['self_pay'];
        delete this.advancedSearchParams['encounter_type'];
      }else if(this.current_tab == 'fast_track'){
        this.advancedSearchParams['encounter_billing_type'] = "Fast Track";
      }else if(this.current_tab == 'non_billable'){
        this.advancedSearchParams['encounter_billing_type'] = "Non Billable,Non-Billable";
      }else if(this.current_tab == 'all'){
        this.advancedSearchParams['is_all_records'] = true;
      }else if(this.current_tab == 'in_progress'){
        this.advancedSearchParams['is_in_progress'] = 1;
        this.advancedSearchParams['encounter_type'] = 'other';

      }else if(this.current_tab == 'cog'){
        this.advancedSearchParams['is_cog'] = true;
        this.advancedSearchParams['status'] = this.sub_tab;
      }else{
        delete this.advancedSearchParams['encounter_type'];
      }
    }
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.eSuperBillSearchField = this.listSetting['keyword'];
      this.searchkeywordESuperBill();

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = this.pagination.currentPage;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchESuperBills();
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
    this.SMCExcludedItems();
  }
  setListSettings(id=null){
    this.listSettingFlag = true;
    this.listSetting.id = id ? id : this.listSetting.id;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.eSuperBillSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination;
    if(this.enable_esuperbill_review){
      this.listSetting['current_tab'] = this.current_tab;
      this.listSetting['sub_tab'] = this.sub_tab;
      this.listSetting['FilterSwitch'] = this.FilterSwitch;
    }else if(!this.enable_esuperbill_review && (this.current_practice_id=='165')){
      this.listSetting['sub_tab'] = this.sub_tab;
      this.listSetting['current_tab'] = this.current_tab;
    }else if(!this.enable_esuperbill_review && (this.current_practice_id!='165')){
      this.listSetting['current_tab'] = this.current_tab;
      this.listSetting['sub_tab'] = this.sub_tab;
    }
    this.shareData.setLocalData(this.setting_storage_key,this.listSetting);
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
      this.listSettingFlag = false;
    }
    if(this.currentPracticeSubscription){
      this.currentPracticeSubscription.unsubscribe();
    }
  }

//#endregion " Constructor and Component Hooks "

//#region " Private Methods "

  searchESuperBills(){
    // this.pagination.page = currPage;
    var paramObj = {
      params : {
        page :  this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        type:'e_super_bill',
        search_list : true
      }
    }
    if(this.pid)
       paramObj.params['pid'] = this.pid;
    
    
    if(this.enable_esuperbill_review){
      if(this.current_tab == 'pending'){
        paramObj.params['is_pending'] = true;
        paramObj.params['status'] = this.sub_tab;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'in_progress'){
        paramObj.params['is_in_progress'] = true;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'review'){
        paramObj.params['is_review'] = true;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'resolved'){
        paramObj.params['is_approved'] = true;
        paramObj.params['to_be_charged'] = this.sub_tab == 'to_be_charged'?true : false;
      }else if(this.current_tab == 'charged'){
        paramObj.params['is_charged'] = true;
      }else if(this.current_tab == 'ccm'){
        paramObj.params['encounter_type'] = 'ccm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'rpm'){
        paramObj.params['encounter_type'] = 'rpm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'tcm'){
        paramObj.params['is_tcm'] = true;
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'fast_track'){
        paramObj.params['encounter_billing_type'] = "Fast Track";
      }else if(this.current_tab == 'non_billable'){
        paramObj.params['encounter_billing_type'] = "Non Billable,Non-Billable";
      }else if(this.current_tab == 'cog'){
        paramObj.params['is_cog'] = true;
        paramObj.params['status'] = this.sub_tab;
      }
      paramObj.params['is_assigned_user'] = (this.current_tab == 'pending' || this.current_tab == 'resolved' || this.current_tab == 'charged')? false : this.FilterSwitch;
      delete paramObj.params['self_pay'];
    }else{
      delete paramObj.params['is_assigned_user'];
      delete paramObj.params['is_pending'];
      if(this.current_tab == 'ccm'){
        paramObj.params['encounter_type'] = 'ccm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'rpm'){
        paramObj.params['encounter_type'] = 'rpm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'tcm'){
        paramObj.params['is_tcm'] = true;
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'signed'){
        paramObj.params['status'] = this.current_tab;
        if (this.sub_tab !== 'errored') {
          paramObj.params['self_pay'] = this.sub_tab == 'self_pay' ? 1 : 0;
          paramObj.params['to_be_charged'] = true;
          paramObj.params['encounter_type'] = 'other';
        } else {
          paramObj.params['to_be_charged'] = false;
          delete paramObj.params['self_pay'];
          delete paramObj.params['encounter_type'];
        }
      }else if(this.current_tab == 'draft'){
        paramObj.params['status'] = this.current_tab;
         paramObj.params['self_pay'] = this.sub_tab == 'self_pay'?1 : 0;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'charged'){
        paramObj.params['is_charged'] = true;
      }else if(this.current_tab == 'fast_track'){
        paramObj.params['encounter_billing_type'] = "Fast Track";
      }else if(this.current_tab == 'non_billable'){
        paramObj.params['encounter_billing_type'] = "Non Billable,Non-Billable";
      }else if(this.current_tab == 'all'){
        paramObj.params['is_all_records'] = true;
      }else if(this.current_tab == 'in_progress'){
        paramObj.params['is_in_progress'] = true;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'cog'){
        paramObj.params['is_cog'] = true;
        paramObj.params['status'] = this.sub_tab;
      }else{
        delete paramObj.params['encounter_type'];
      }
    }
    

    this.shareData.showHideLoader('show');
    this.billingService.getESuperBillListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    this.superBillList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.superBillList = response.data;
          this.formateSuperbillList();
          console.log('test data',this.superBillList);
          if(Object.keys(this.advanceSearchFilters).length > 0 && this.advanceSearchFilters['category'] && this.advanceSearchFilters['category']=='3980' && this.superBillList.every(item => item.plan.category_title == 'Medicare')) {
            this.isEnabledCreateBulkEsuperbills=true;
          }else{
            this.isEnabledCreateBulkEsuperbills=false;
          }  
          this.setSelectedESuperBill();
        }
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
  }

//#endregion

//#region " Helper Methods "

  setSelectedESuperBill(){
    this.superBillList.map(x =>x.selected = false);
    if(this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0).length > 0)
      this.IsAnyChangeToSelect = true; 
    else
      this.IsAnyChangeToSelect = false;

    this.SelecteStatusForCharges();
  }

  addESuperBill(isdental=false){
    this.setListSettings();

    if(isdental){

      if(this.pid)
         this.router.navigate(['/patient/'+ this.pid +'/billing/add-esuperbill'], { queryParams: { isDental: true } });
      else
      this.router.navigate(['billing/add-esuperbill'], { queryParams: { isDental: true } });
    }
    else{
   
      if(this.pid){
        this.router.navigate(['/patient/'+ this.pid +'/billing/add-esuperbill']);
      }
      else{
        this.router.navigate(['billing/add-esuperbill']);
      }

    }

  }

  editESuperBill(bill){
    this.setListSettings();
    this.shareData.setData({ "bill": bill });
    if(bill['appointment_type_id'] == '2'){

      if(this.pid)
         this.router.navigate(['patient/'+this.pid+'/billing/edit-esuperbill'], { queryParams: { id: bill.id, isDental: true  } });
      else
         this.router.navigate(['/billing/edit-esuperbill'], { queryParams: { id: bill.id, isDental: true } });
    }
    else{

      if(this.pid)
        this.router.navigate(['patient/'+this.pid+'/billing/edit-esuperbill'], { queryParams: { id: bill.id } });
      else
        this.router.navigate(['billing/edit-esuperbill'], { queryParams: { id: bill.id } });
    }
  }

  copyESuperBill(bill){
    bill.id = "";
    this.setListSettings();
    this.shareData.setData({ "bill": bill });
    if(bill['appointment_type_id'] == '2'){

      if(this.pid)
         this.router.navigate(['patient/'+this.pid+'/billing/add-esuperbill'], { queryParams: { action: "Copy", isDental: true  } });
      else
         this.router.navigate(['billing/add-esuperbill'], { queryParams: { action: "Copy", isDental: true  } });
    }
    else{
      
      if(this.pid)
       this.router.navigate(['patient/'+this.pid+'/billing/add-esuperbill'], { queryParams: { action: "Copy" } });
    else
       this.router.navigate(['billing/add-esuperbill'], { queryParams: { action: "Copy" } });
       
    }
    
  }

  viewESuperBill(bill){
    this.setListSettings();
    this.shareData.setData({ "bill": bill });
    if(bill['appointment_type_id'] == '2'){

      if(this.pid)
        this.router.navigate(['patient/'+this.pid+'/billing/view-esuperbill'], { queryParams: { id: bill.id , isDental: true  } });
      else
        this.router.navigate(['billing/view-esuperbill'], { queryParams: { id: bill.id , isDental: true  } });

    }
    else{

      if(this.pid)
        this.router.navigate(['patient/'+this.pid+'/billing/view-esuperbill'], { queryParams: { id: bill.id  } });
      else
        this.router.navigate(['billing/view-esuperbill'], { queryParams: { id: bill.id  } });
    }
    
  }

  signESuperBill(bill,ids:Array<string>=[]){

   
    var paramObj = {params : {}}
    
    if(ids.length>0){
      paramObj.params['id[]'] = ids;
    }
    else if(bill){
       paramObj.params['id'] = bill.id
    }

    this.shareData.showHideLoader('show');
    this.billingService.signESuperBill(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.toasterService.success(response.msg);
        if(!this.enable_esuperbill_review){
          if(bill){
            bill.status='signed';
            bill.selected = false;
          }
          else{
            this.superBillList.forEach(element => {
              if(ids.indexOf(element.id)>=0){
                element.status='signed';
                element.selected = false;
              }
            });
          }
          this.setSelectedESuperBill();
        }
        this.searchESuperBills();
      }else if(response.code==-1){
      this.toasterService.error(response.msg);

      }else if(response.code==1){
        this.toasterService.info(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
  }

  printESuperBill(ids:Array<string>){

    this.shareData.showHideLoader('show');
    this.billingService.preViewESuperBill({"superbills":ids}).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
       var base_url = this.shareData.getOrganizationBaseURL().slice(0,-1);
       var win = window.open(base_url + response.data.html.share_link , response.data.html.title,"menubar=1,resizable=1,width=1000,height=1000");
       win.moveTo(200, 10);

        //this.toasterService.success(response.msg);
      }else if(response.code==-1){
      this.toasterService.error(response.msg);

      }else if(response.code==1){
        this.toasterService.info(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');

    });
  }

  shareESuperBill(ids:Array<string>)
  {
     this.eSuperBillIds = ids;
     this.modalRef = this.modalService.open(this.shareESuperBillTemplate, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'md-modal-window'  , keyboard : false});
     this.modalRef.result.then(() => { 
        //on close
      },()=>{
        //on dismiss
      });
  }

  eSuperBillShared(obj)
  {
    if(obj && !obj["IsCancel"])
    {
      this.selectAll();
    }
  }

  updateESuperBillStatus(ids:Array<string>,status:string)
  {
    //mark charged or no charged
    if(status=='mark charged' || status=='no charged' || status == 'approved')
    {
      var Obj = {
          chargeIds : ids.join(),
          status : status
      }

      this.shareData.showHideLoader('show');
      this.billingService.updateESuperBillStatus(Obj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.toasterService.success(response.msg);
          if(this.enable_esuperbill_review){
            if(status == 'approved'){
              let isMultiple = ids.length>1? true : false;
              let chargeIDs = isMultiple?ids : {id : ids[0]};
              this.restoreORApprovedESuperbill(chargeIDs,isMultiple,true);
            }else{
              this.searchESuperBills();
            }

          }else{
            ids.forEach(element => {
              this.superBillList.filter(function(x,index){
                if(x.id == element){
                  x.status = status;
                  x.selected = false;
                }
                  
              });
            });
          }
          

        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }else if(response.code==1){
            this.toasterService.info(response.msg);
        }
      },err=>{
        console.log('Error:'+ err);
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
      });
    }
  }

  createChargesFromESuperBill(Ids,IsCheckForCharge="1",checkEffectiveDate="1",isInstitutional:boolean=false)
  {
    this.shareData.showHideLoader('show');
    this.billingService.createChargesFromESuperBill({chargeIds : Ids.join(","),checkChargeCreated:IsCheckForCharge,checkEffectiveDate:checkEffectiveDate},isInstitutional).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.chargesAlreadyCreated = response.data.filter(p=>p.status == "already_created");
        this.chargesDOSAlreadyCreated = response.data.filter(p=>p.status == "already_dos_created");
        this.primary_insurance_missing = response.data.filter(p=>p.status == "primary_insurance_missing");
        this.date_out_of_range = response.data.filter(p=>p.status == "date_out_of_range");
        
        this.chargesCreated = response.data.filter(p=>p.status == "created");
        this.chargesErrored = response.data.filter(p=>p.status == "errored");
        if(Ids.length == this.chargesCreated.length)
        {
          this.toasterService.success("Charges created successfully.");
        }
        else if(this.chargesCreated.length > 0)
        {
          this.toasterService.success( this.chargesCreated.length +" of "+ Ids.length +" Charges created successfully.");
        }
        else if(Ids.length == this.chargesErrored.length)
        {
          this.toasterService.error("Unknown error occurred while creating Charges.");
          console.log(this.chargesErrored[0]["message"]);
        }

        if(this.chargesAlreadyCreated.length > 0 || this.chargesDOSAlreadyCreated.length > 0 || this.primary_insurance_missing.length > 0 || this.date_out_of_range.length > 0)
        {
          this.alertModalRef = this.modalService.open(this.chargeAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
          this.alertModalRef.result.then((res) => { 
            //on close
            if(res=="yes")
            {
              if(this.alertSelectedCharges.length > 0){
                let IsCheckForCharge = this.bulkChargeCreateErrorTypeSection=='already_dos_created'? "0" : "1";
                let checkEffectiveDate = this.bulkChargeCreateErrorTypeSection=='date_out_of_range'? "0" : this.date_out_of_range.length>0?"1":"0";
                this.createChargesFromESuperBill(this.alertSelectedCharges,IsCheckForCharge,checkEffectiveDate);
                this.alertSelectedCharges=[];
              }
              else
                this.toasterService.info("No eSuperBill is selected.");
            }
            else
            {
              this.alertSelectedCharges=[];
            }
            this.bulkChargeCreateErrorTypeSection = '';
          },()=>{
            //on dismiss
          });
        }

        this.searchESuperBills();

      }else{
         this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
  }

  selectESuperBill(event,item,errorTypeSection='')
  {
    this.bulkChargeCreateErrorTypeSection = errorTypeSection;
    if(event.currentTarget.checked){
      this.alertSelectedCharges.push(item.charge_id);
    }
    else{
      this.alertSelectedCharges.splice(this.alertSelectedCharges.findIndex(p=>p == item.charge_id),1);
      if(this.alertSelectedCharges.length==0)
        this.bulkChargeCreateErrorTypeSection = '';
    }
  }

  createCharge(ids:Array<string>,isInstitutional:boolean = false)
  {
    this.setListSettings();
    let validIds = ids;
    if (this.IS_TRUEMEN_PRACTICE) {
      const cutoffDate = new Date('2025-07-01');
      validIds = ids.filter(id => {
        const bill = this.superBillList.find(x => x.id == id);
        if (bill) {
          let encounterDate = bill.encounter_date ? new Date(bill.encounter_date) : null;
          if (encounterDate && formatDate(encounterDate,'yyyy-MM-dd','en_US') < formatDate(cutoffDate,'yyyy-MM-dd','en_US')) {
            return false;
          }
        }
        return true;
      });
    }
    if(validIds.length > 1)
    {
      // filter only Uniq Ids.
      validIds = validIds.filter((v, i, a) => a.indexOf(v) === i);
      // call API to create multiple charges
      this.createChargesFromESuperBill(validIds,'1','1',isInstitutional);
    }
    else if(validIds.length === 1)
    {
      // load create charge screen with filled data. 
      var bill = this.superBillList.filter(x=>x.id== validIds[0]);
      if(bill.length>0){

      bill[0]["claim_status"] = "6"; // set status to New Charge

      //We will not empty Copay&Advances ids because we need it to get online
      //payment logs. Instead of here we will reset ids in beforeSave()
      // if(bill[0]['Copay'])
      //    bill[0]['Copay'].id = ""; // To add copay not to update
      // if(bill[0]['Advances'])
      //    bill[0]['Advances'].id = ""; // To add Advance not to update

      bill[0]["claim_status"] = "6";
      this.shareData.setData({ "bill": bill[0] });
      if(bill[0]['appointment_type_id'] == '2')
      {
        if(this.pid)
           this.router.navigate(['patient/'+this.pid+'/billing/add-charge'], { queryParams: { bill_id: bill[0]["id"] , isDental: true }});
        else
           this.router.navigate(['billing/add-charge'], { queryParams: { bill_id: bill[0]["id"], isDental: true  }});
      }
      else if(bill[0]['appointment_type_id'] == '1' && isInstitutional){

        if(this.pid)
          this.router.navigate(['patient/'+this.pid+'/billing/add-institutional-charge'], { queryParams: { bill_id: bill[0]["id"] }});
        else
          this.router.navigate(['billing/add-institutional-charge'], { queryParams: { bill_id: bill[0]["id"] }});
      }  
      else{

        if(this.pid)
          this.router.navigate(['patient/'+this.pid+'/billing/add-charge'], { queryParams: { bill_id: bill[0]["id"] }});
        else
          this.router.navigate(['billing/add-charge'], { queryParams: { bill_id: bill[0]["id"] }});
      }

      }
    }
  }

  eSuperBillAction(action,status:string = ''){
    var selectedItems = this.superBillList.filter(x => x.selected == true);
    if(selectedItems.length>0)
    {
      if(action == "share"){
        if(!this.enable_esuperbill_review && this.IsAllSignOrApprovedSelected){
          this.shareESuperBill(selectedItems.filter(p=>p.status == 'signed' || p.status == 'approved').map(function(item){return item.id}));
        }else if(this.enable_esuperbill_review && this.IsAllApprovedSelected){
          this.shareESuperBill(selectedItems.filter(p=>p.status == 'approved').map(function(item){return item.id}));
        }
      }else if(action == "print")
        this.printESuperBill(selectedItems.filter(p=> this.CheckBoxAllowedStatus.indexOf(p.status) >= 0).map(function(item){return item.id}));
      else if ((action == "markAsCharged")){
        if(!this.enable_esuperbill_review && this.IsAllSignOrApprovedSelected){
          this.updateESuperBillStatus(selectedItems.filter(p=>p.status == 'signed' || p.status == 'approved').map(function(item){return item.id}),status);
        }else if(this.enable_esuperbill_review && this.IsAllApprovedSelected){
          this.updateESuperBillStatus(selectedItems.filter(p=>p.status == 'approved').map(function(item){return item.id}),status);
        }
      }else if(action == 'markAsApproved' && this.IsAllSignOrApprovedSelected){
        this.updateESuperBillStatus(selectedItems.filter(p=>p.status == 'signed' || p.status == 'approved').map(function(item){return item.id}),status);
      }else if (action == "sign" && this.IsAllDraftSelected)
        this.signESuperBill(null,selectedItems.filter(p=>p.status == 'draft').map(function(item){return item.id}));
      else if(action == "create"){
        if(!this.enable_esuperbill_review && this.IsAllSignOrApprovedSelected){
          this.createCharge(selectedItems.filter(p=>p.status == 'signed' || p.status == 'approved').map(function(item){return item.id}),status=='p'?false:true);
        }else if(this.enable_esuperbill_review && this.IsAllApprovedSelected){
          this.createCharge(selectedItems.filter(p=>p.status == 'approved').map(function(item){return item.id}),status=='p'?false:true);
        }
      }else if(action == 'moveBack'){
        this.restoreORApprovedESuperbill(selectedItems.filter(p=>p.status == 'signed' || p.status == 'approved').map(function(item){return item.id}),true);
      }else if(action == 'movetoInProgress'){
        this.restoreORApprovedESuperbill(selectedItems.filter(p=>p.status == 'signed' || p.status == 'draft').map(function(item){return item.id}),true);
      }
    }
    else
    {
      this.toasterService.info("Please select any eSuperBill"); 
    }
  }

  selectAll(){
      this.isSelectAll = !this.isSelectAll;
      this.btnQuickLinksStatus=this.isSelectAll;
      var selected_count = 0;
      if(this.isSelectAll){
        this.superBillList.forEach(element => {
          if(this.CheckBoxAllowedStatus.indexOf(element.status)>=0){
            if(selected_count >= this.selected_limit){
              return false;
            }
            else{
              element.selected = true
            }
            selected_count++;
          }
         
          // this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0).map(x =>x.selected = true);
        });
      }
      else
        this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0).map(x =>x.selected = false);
      
    this.SelecteStatusForCharges();
    this.updateHideCreateChargeButtons();
    if(this.isSelectAll && selected_count >= this.selected_limit)
       this.toasterService.info(this.selected_limit + " eSuperbills are selected.");

  }

  selectBill(bill,event){

      if(event.target.checked && this.superBillList.filter(x => x.selected == true).length>=this.selected_limit)
      {
        this.toasterService.info("You can only select "+ this.selected_limit+ " esuperbills at once.");
        event.target.checked = false;
        return false;
      }

      bill.selected=!bill.selected;
      
      if(this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0).length == this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0  && x.selected == true).length)
        this.isSelectAll=true;
      else
        this.isSelectAll=false;

      if(this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0).length == this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0  && x.selected == false).length)
        this.btnQuickLinksStatus=false;
      else
        this.btnQuickLinksStatus=true;

    this.SelecteStatusForCharges();
    this.updateHideCreateChargeButtons();
  }

  SelecteStatusForCharges()
  {
    if(this.superBillList.filter(p=>p.status == 'draft' && p.selected==true).length == this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0  && x.selected == true).length )
       this.IsAllDraftSelected=true;
    else
       this.IsAllDraftSelected=false;

    if(this.superBillList.filter(p=>p.status == 'signed' && p.selected==true).length == this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0  && x.selected == true).length )
       this.IsAllSignSelected=true;
    else
       this.IsAllSignSelected=false;
    
    if(this.superBillList.filter(p=>p.status == 'approved' && p.selected==true).length == this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0  && x.selected == true).length )
       this.IsAllApprovedSelected=true;
    else
       this.IsAllApprovedSelected=false;
    
    if(this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0  && x.selected == true).length)
       this.IsAnyRecordSelected=true;
    else
       this.IsAnyRecordSelected=false;
    if(this.superBillList.filter(x => (x.coder_review_assigned_user_id == this.current_user_id) && x.selected == true).length == this.superBillList.filter(x => x.selected == true).length){
      this.isAllCurrentUserAssignedBillSelected = true;
    }else{
      this.isAllCurrentUserAssignedBillSelected = false;
    }
    if(this.superBillList.filter(p=>(p.status == 'signed' || p.status == 'approved') && p.selected==true).length == this.superBillList.filter(x => this.CheckBoxAllowedStatus.indexOf(x.status)>=0  && x.selected == true).length )
      this.IsAllSignOrApprovedSelected=true;
    else
      this.IsAllSignOrApprovedSelected=false;

    if(environment.name == 'production' && (this.current_practice_id=='165' || this.current_practice_id=='111') && this.superBillList.filter(x => (x.plan && x.plan['category_title'] && x.plan['category_title'].toLowerCase() == "medicare" && (x.plan && x.plan['financial_class'] && x.plan['financial_class'].toLowerCase().indexOf('medicare managed care')>-1 || x.plan['financial_class'].toLowerCase().indexOf('traditional medicare')>-1)) && x.selected == true).length >= 1){
      this.enableBulkProfessionalChargeForSMC = false;
    }else{
      this.enableBulkProfessionalChargeForSMC = true;
    }
  }


  getFormObject(formData){
    this.searchForm = formData;
  }
  isEnabledCreateBulkEsuperbills:boolean=false;
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};

    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchESuperBills();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.pagination.collectionSize = res['meta']['count']
        this.superBillList = res.data;
        this.formateSuperbillList();
        this.setSelectedESuperBill();
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.superBillList = [];
        this.setSelectedESuperBill();
        this.toasterService.error(res.msg);
      }
    }
    if(Object.keys(this.advanceSearchFilters).length > 0 && this.advanceSearchFilters['category'] && this.advanceSearchFilters['category']=='3980' && this.superBillList.every(item => item.plan.category_title == 'Medicare')) {
     this.isEnabledCreateBulkEsuperbills=true;
    }else{
      this.isEnabledCreateBulkEsuperbills=false;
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
  
  openESuperBillAlert(id,popupRef)
  {
    this.remove_eSuperBillForm.controls.id.patchValue(id);
    this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.modalRef.result.then(() => { 
      //on close
      this.resetAlertForm();
    },()=>{
       //on dismiss
       this.resetAlertForm();
    });
    
  }

  resetAlertForm()
  {
    this.remove_eSuperBillForm.get('delete_reason').setValue('');
    this.remove_eSuperBillForm.get('id').setValue('');
    this.IsformSubmitted=false;
  }
  deleteESuperBill()
  {
    this.IsformSubmitted=true;
    if(this.remove_eSuperBillForm.valid){
      var Obj = Object.assign({},this.remove_eSuperBillForm.getRawValue());
      this.IsformSubmitted=false;
      this.shareData.showHideLoader('show');
      this.billingService.deleteESuperBill(Obj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.superBillList.splice(this.superBillList.findIndex(p=>p.id == Obj['id']) ,1);
          this.modalRef.close();
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }else if(response.code==1){
            this.toasterService.info(response.msg);
        }
      },err=>{
        console.log('Error:'+ err);
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
      });
    }
  }

  openBulkESuperbill(popupRef) {
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
  }


//#endregion

//#region " Pagination Methods "

  eSuperBillListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    if(this.searchType == 'all'){
      this.searchESuperBills();
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchkeywordESuperBill();
    }
  }

  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }

//#endregion

//#region " KeyWords Search Methods "

  checkKeywordSearch(event){
    if(this.eSuperBillSearchField=="" && event.key!="Enter"){
      this.searchkeywordESuperBill();
    }
  }

  clearKeywordSearch(){
    this.eSuperBillSearchField="";
    this.searchkeywordESuperBill();
  }

  searchkeywordESuperBill(reset:boolean = false){
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      // this.resetPagination();
    }
    

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.eSuperBillSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.eSuperBillSearchField)) : '',
        response :'detailed',
        search_list : true
      }
    }

    if(this.pid)
       paramObj.params['pid'] = this.pid;
  
    if(this.enable_esuperbill_review){
      if(this.current_tab == 'pending'){
        paramObj.params['is_pending'] = true;
        paramObj.params['status'] = this.sub_tab;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'in_progress'){
        paramObj.params['is_in_progress'] = true;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'review'){
        paramObj.params['is_review'] = true;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'resolved'){
        paramObj.params['is_approved'] = true;
        paramObj.params['to_be_charged'] = this.sub_tab == 'to_be_charged'?true : false;
      }else if(this.current_tab == 'charged'){
        paramObj.params['is_charged'] = true;
      }else if(this.current_tab == 'ccm'){
        paramObj.params['encounter_type'] = 'ccm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'rpm'){
        paramObj.params['encounter_type'] = 'rpm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'tcm'){
        paramObj.params['is_tcm'] = true;
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'fast_track'){
        paramObj.params['encounter_billing_type'] = "Fast Track";
      }else if(this.current_tab == 'non_billable'){
        paramObj.params['encounter_billing_type'] = "Non Billable,Non-Billable";
      }else if(this.current_tab == 'cog'){
        paramObj.params['is_cog'] = true;
        paramObj.params['status'] = this.sub_tab;
      }
      paramObj.params['is_assigned_user'] = (this.current_tab == 'pending' || this.current_tab == 'resolved' || this.current_tab == 'charged')? false : this.FilterSwitch;
      delete paramObj.params['self_pay'];
    }else{
      delete paramObj.params['is_assigned_user'];
      delete paramObj.params['is_pending'];
      if(this.current_tab == 'ccm'){
        paramObj.params['encounter_type'] = 'ccm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'rpm'){
        paramObj.params['encounter_type'] = 'rpm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'tcm'){
        paramObj.params['is_tcm'] = true;
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'signed' ){
        paramObj.params['status'] = this.current_tab;
        if (this.sub_tab !== 'errored') {
          paramObj.params['self_pay'] = this.sub_tab == 'self_pay' ? 1 : 0;
          paramObj.params['to_be_charged'] = true;
          paramObj.params['encounter_type'] = 'other';
        } else {
          paramObj.params['to_be_charged'] = false;
          delete paramObj.params['self_pay'];
          delete paramObj.params['encounter_type'];
        }
      }else if(this.current_tab == 'draft'){
        paramObj.params['status'] = this.current_tab;
        paramObj.params['self_pay'] = this.sub_tab == 'self_pay'?1 : 0;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'charged'){
        paramObj.params['is_charged'] = true;
      }else if(this.current_tab == 'fast_track'){
        paramObj.params['encounter_billing_type'] = "Fast Track";
      }else if(this.current_tab == 'non_billable'){
        paramObj.params['encounter_billing_type'] = "Non Billable,Non-Billable";
      }else if(this.current_tab == 'all'){
        paramObj.params['is_all_records'] = true;
      }else if(this.current_tab == 'in_progress'){
        paramObj.params['is_in_progress'] = true;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'cog'){
        paramObj.params['is_cog'] = true;
        paramObj.params['status'] = this.sub_tab;
      }else{
        delete  paramObj.params['encounter_type'];
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.getESuperBillListing(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');

      this.superBillList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count']
        if(response.data){
          this.superBillList = response.data;
          this.formateSuperbillList();
          this.setSelectedESuperBill();
        }
      }
      else
      {
        this.pagination.collectionSize = 0;
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  mouseenter(patient){
    console.log('test test',patient);
    this.patient_status = patient['is_active'] ? 'Active' : 'Inactive';
    this.patient_dob = this.shareData.convertDate(patient['DOB'],false,'Y-M-D','MM/DD/YYYY');
  }

  viewNote(encounter_id,popupRef){

    var paramObj = {
      params : {
        encounter:encounter_id
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.getNotesPreview(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){

            var preview = response.data['preview'];

            // var re = /'/gi;
            // preview = preview.replace(re, "\"");
            // var re = /#000000/gi;
            // preview = preview.replace(re, "red");

            this.notePreviewContent = preview;
            this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'md-modal-window'  , keyboard : false});
            this.modalRef.result.then(() => { 
                //on close
              },()=>{
                //on dismiss
              });

        }
        else{
          this.toasterService.error(response.msg)
        }
    });


    

  }

  onBlukCreationClose(event){
    if(event && event.status)
       this.initListSettings();
  }
//#endregion
  ledgerPatient = {pid:'',name:'',full_name:''};
  viewPatientLedger(bill,popupRef){
    if(bill && bill['Patient'] && bill['Patient']['pid']){
      this.ledgerPatient.pid = bill['Patient']['pid'];
      this.ledgerPatient.name =bill['Patient']['full_name']?bill['Patient']['full_name']: bill['Patient']['name'];
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    }else{
      this.toasterService.error('Patient not exist.');
    }
  }

  get isSMCPractice(){
    return this.currentPractice && (this.currentPractice.id == this.PracticeIDs.SMC);
  }
  
  advanceSearchFilters = {};
  getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    
    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
    if(Object.keys(this.advanceSearchFilters).length > 0 && this.advanceSearchFilters['category'] && this.advanceSearchFilters['category']=='3980' && this.superBillList.every(item => item.plan.category_title == 'Medicare')) {
     this.isEnabledCreateBulkEsuperbills=true;
    }else{
     this.isEnabledCreateBulkEsuperbills=false;
    }  
  }
  exportESuperbillsAsCSV(){
    delete this.advanceSearchFilters['is_pending'];
    delete this.advanceSearchFilters['encounter_type'];
    delete this.advanceSearchFilters['is_in_progress'];
    delete this.advanceSearchFilters['is_review'];
    delete this.advanceSearchFilters['is_approved'];
    delete this.advanceSearchFilters['to_be_charged'];
    delete this.advanceSearchFilters['is_charged'];
    delete this.advanceSearchFilters['is_assigned_user'];
    delete this.advanceSearchFilters['is_tcm'];
    delete this.advanceSearchFilters['encounter_billing_type'];
    delete this.advanceSearchFilters['is_all_records'];
    delete this.advanceSearchFilters['is_cog'];
    if(this.enable_esuperbill_review){
      delete this.advanceSearchFilters['status'];
      if(this.current_tab == 'pending'){
        this.advanceSearchFilters['is_pending'] = true;
        this.advanceSearchFilters['status'] = this.sub_tab;
        this.advanceSearchFilters['encounter_type'] = 'other';
      }else if(this.current_tab == 'in_progress'){
        this.advanceSearchFilters['is_in_progress'] = true;
        this.advanceSearchFilters['encounter_type'] = 'other';
      }else if(this.current_tab == 'review'){
        this.advanceSearchFilters['is_review'] = true;
        this.advanceSearchFilters['encounter_type'] = 'other';
      }else if(this.current_tab == 'resolved'){
        this.advanceSearchFilters['is_approved'] = true;
        this.advanceSearchFilters['to_be_charged'] = this.sub_tab == 'to_be_charged'?true : false;
      }else if(this.current_tab == 'charged'){
        this.advanceSearchFilters['is_charged'] = true;
      }else if(this.current_tab == 'ccm'){
        this.advanceSearchFilters['encounter_type'] = 'ccm';
        this.advanceSearchFilters['status'] = this.sub_tab;
      }else if(this.current_tab == 'rpm'){
        this.advanceSearchFilters['encounter_type'] = 'rpm';
        this.advanceSearchFilters['status'] = this.sub_tab;
      }else if(this.current_tab == 'tcm'){
        this.advanceSearchFilters['is_tcm'] = true;
        this.advanceSearchFilters['status'] = this.sub_tab;
      }else if(this.current_tab == 'fast_track'){
        this.advanceSearchFilters['encounter_billing_type'] = "Fast Track";
      }else if(this.current_tab == 'non_billable'){
        this.advanceSearchFilters['encounter_billing_type'] = "Non Billable,Non-Billable";
      }else if(this.current_tab == 'cog'){
        this.advanceSearchFilters['is_cog'] = true;
        this.advanceSearchFilters['status'] = this.sub_tab;
      }
      delete this.advanceSearchFilters['self_pay'];
      this.advanceSearchFilters['is_assigned_user'] = (this.current_tab == 'pending' || this.current_tab == 'resolved' || this.current_tab == 'charged')? false : this.FilterSwitch;
    }else{
      if(this.current_tab == 'ccm'){
        this.advanceSearchFilters['encounter_type'] = 'ccm';
        this.advanceSearchFilters['status'] = this.sub_tab;
      }else if(this.current_tab == 'rpm'){
        this.advanceSearchFilters['encounter_type'] = 'rpm';
        this.advanceSearchFilters['status'] = this.sub_tab;
      }else if(this.current_tab == 'tcm'){
        this.advanceSearchFilters['is_tcm'] = true;
        this.advanceSearchFilters['status'] = this.sub_tab;
      }else if(this.current_tab == 'signed' ){
        this.advanceSearchFilters['status'] = this.current_tab;
        if (this.sub_tab !== 'errored') {
          this.advanceSearchFilters['self_pay'] = this.sub_tab == 'self_pay' ? 1 : 0;
          this.advanceSearchFilters['to_be_charged'] = true;
          this.advanceSearchFilters['encounter_type'] = 'other';
        } else {
          this.advanceSearchFilters['to_be_charged'] = false;
          delete this.advanceSearchFilters['self_pay'];
          delete this.advanceSearchFilters['encounter_type'];
        }
        this.advanceSearchFilters['encounter_type'] = 'other';
      }else if(this.current_tab == 'draft'){
        this.advanceSearchFilters['status'] = this.current_tab;
        this.advanceSearchFilters['self_pay'] = this.sub_tab == 'self_pay'?1 : 0;
        this.advanceSearchFilters['encounter_type'] = 'other';
      }else if(this.current_tab == 'charged'){
        this.advanceSearchFilters['is_charged'] = true;
      }else if(this.current_tab == 'fast_track'){
        this.advanceSearchFilters['encounter_billing_type'] = "Fast Track";
      }else if(this.current_tab == 'non_billable'){
        this.advanceSearchFilters['encounter_billing_type'] = "Non Billable,Non-Billable";
      }else if(this.current_tab == 'all'){
        this.advanceSearchFilters['is_all_records'] = true;
      }else if(this.current_tab == 'in_progress'){
        this.advanceSearchFilters['is_in_progress'] = true;
        this.advanceSearchFilters['encounter_type'] = 'other';
      }else if(this.current_tab == 'cog'){
        this.advanceSearchFilters['is_cog'] = true;
        this.advanceSearchFilters['status'] = this.sub_tab;
      }else{
        delete  this.advanceSearchFilters['encounter_type'];
      }
    }
    if(Object.keys(this.advanceSearchFilters).length == 0 && !this.enable_esuperbill_review) {
      this.toasterService.error('Please apply at least one filter');
      return;
    }

    let url = api_params.GET_ESUPERBILL_EXPORT_CSV;
    if(this.searchType == 'keyword' && this.eSuperBillSearchField){
      this.advanceSearchFilters['keyword'] = this.eSuperBillSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.eSuperBillSearchField)) : '';
    }
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob',
    }
    paramObj.params['isformatedResponse'] = true;
    if(this.pid){
      paramObj.params['pid'] = this.pid;
    }
    if(this.enable_esuperbill_review){
      Object.keys(this.advancedSearchParams).forEach((key:any)=>{
        paramObj.params[key] = this.advancedSearchParams[key];
      });
      delete paramObj.params['page'];
      delete paramObj.params['limit'];
    }else{
      if(this.current_tab=='ccm'){
        paramObj.params['encounter_type']='ccm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab=='rpm'){
        paramObj.params['encounter_type']='rpm';
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab=='tcm'){
        paramObj.params['is_tcm']= true;
        paramObj.params['status'] = this.sub_tab;
      }else if(this.current_tab == 'signed' ){
        paramObj.params['status'] = this.current_tab;
        if (this.sub_tab !== 'errored') {
          paramObj.params['self_pay'] = this.sub_tab == 'self_pay' ? 1 : 0;
          paramObj.params['to_be_charged'] = true;
          paramObj.params['encounter_type'] = 'other';
        } else {
          paramObj.params['to_be_charged'] = false;
          delete paramObj.params['self_pay'];
          delete paramObj.params['encounter_type'];
        }     
      }else if(this.current_tab == 'draft'){
        paramObj.params['status'] = this.current_tab;
        paramObj.params['self_pay'] = this.sub_tab == 'self_pay'?1 : 0;
        paramObj.params['encounter_type'] = 'other';
      }else if(this.current_tab == 'charged'){
        paramObj.params['is_charged'] = true;
      }else if(this.current_tab == 'fast_track'){
        paramObj.params['encounter_billing_type'] = "Fast Track";
      }else if(this.current_tab == 'non_billable'){
        paramObj.params['encounter_billing_type'] = "Non Billable,Non-Billable";
      }else if(this.current_tab == 'all'){
        paramObj.params['is_all_records'] = true;
      }else if(this.current_tab=='cog'){
        paramObj.params['is_cog']= true;
        paramObj.params['status'] = this.sub_tab;
      }else{
        delete paramObj.params['encounter_type'];
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.exportESuperbillsAsCSV(url,paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'ESuperBills');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

    
  }
  openTab(tab){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
    this.current_tab = tab;
    this.isSelectAll = false;
    
      if(this.current_tab == 'pending'){
        if(this.sub_tab != 'signed' && this.sub_tab!='draft'){
          this.sub_tab = 'signed';
        }
      this.advancedSearchParams['is_pending'] = true;
      this.advancedSearchParams['status'] = this.sub_tab;
      this.advancedSearchParams['encounter_type'] = 'other';

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];
    }else if(this.current_tab == 'in_progress'){
      
      this.advancedSearchParams['is_in_progress'] = true;
      this.advancedSearchParams['encounter_type'] = 'other';

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['status'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'review'){
      this.advancedSearchParams['is_review'] = true;
      this.advancedSearchParams['encounter_type'] = 'other';
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['status'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'resolved'){
      if(this.sub_tab != 'to_be_charged' && this.sub_tab!='errored'){
        this.sub_tab = 'to_be_charged';
      }
      if(this.sub_tab == 'to_be_charged'){
        this.advancedSearchParams['to_be_charged'] = true;
      }else{
        this.advancedSearchParams['to_be_charged'] = false;
      }
      this.advancedSearchParams['is_approved'] = true;
      delete this.advancedSearchParams['encounter_type'];

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['status'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];
    }else if(this.current_tab == 'charged'){
      this.advancedSearchParams['is_charged'] = true;
      delete this.advancedSearchParams['encounter_type'];

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['status'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'ccm'){
      if(this.sub_tab != 'signed' && this.sub_tab!='draft' && this.sub_tab!='charged'){
        this.sub_tab = 'signed';
      }
      this.advancedSearchParams['encounter_type'] = 'ccm';
      this.advancedSearchParams['status'] = this.sub_tab;
      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'rpm'){
      this.advancedSearchParams['encounter_type'] = 'rpm';
      this.advancedSearchParams['status'] = this.sub_tab;

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'tcm'){
      if(this.sub_tab != 'signed' && this.sub_tab!='draft' && this.sub_tab!='charged'){
        this.sub_tab = 'signed';
      }

      this.advancedSearchParams['is_tcm'] = true;
      this.advancedSearchParams['status'] = this.sub_tab;

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['encounter_type'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'all'){
      this.advancedSearchParams['is_all_records'] = true;

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['status'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['encounter_type'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_cog'];
      
    }else if(this.current_tab == 'signed'){
      if(this.sub_tab != 'self_pay' && this.sub_tab!='insurance' && this.sub_tab!='errored'){
        this.sub_tab = 'self_pay';
      }
      if (this.sub_tab !== 'errored') {
        this.advancedSearchParams['self_pay'] = this.sub_tab == 'self_pay' ? 1 : 0;
        this.advancedSearchParams['to_be_charged'] = true;
        this.advancedSearchParams['encounter_type'] = 'other';
      } else {
        this.advancedSearchParams['to_be_charged'] = false;
        delete this.advancedSearchParams['self_pay'];
        delete this.advancedSearchParams['encounter_type'];
      }
      this.advancedSearchParams['status'] = this.current_tab;

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'draft'){
      if(this.sub_tab != 'self_pay' && this.sub_tab!='insurance'){
        this.sub_tab = 'self_pay';
      }
      if(this.sub_tab == 'self_pay'){
        this.advancedSearchParams['self_pay'] = 1;
      }else{
        this.advancedSearchParams['self_pay'] = 0;
      }
      this.advancedSearchParams['status'] = this.current_tab;
      this.advancedSearchParams['encounter_type'] = 'other';

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'fast_track'){
      
      this.advancedSearchParams['encounter_billing_type'] = 'Fast Track';

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['status'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];

    }else if(this.current_tab == 'non_billable'){
      
      this.advancedSearchParams['encounter_billing_type'] = 'Non Billable,Non-Billable';

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['status'];
      delete this.advancedSearchParams['is_all_records'];
      delete this.advancedSearchParams['is_cog'];
    }else if(this.current_tab == 'cog'){
      if(this.sub_tab != 'signed' && this.sub_tab!='draft' && this.sub_tab!='charged'){
        this.sub_tab = 'signed';
      }

      this.advancedSearchParams['is_cog'] = true;
      this.advancedSearchParams['status'] = this.sub_tab;

      delete this.advancedSearchParams['is_review'];
      delete this.advancedSearchParams['is_pending'];
      delete this.advancedSearchParams['is_in_progress'];
      delete this.advancedSearchParams['is_approved'];
      delete this.advancedSearchParams['is_charged'];
      delete this.advancedSearchParams['to_be_charged'];
      delete this.advancedSearchParams['self_pay'];
      delete this.advancedSearchParams['signed'];
      delete this.advancedSearchParams['draft'];
      delete this.advancedSearchParams['encounter_type'];
      delete this.advancedSearchParams['is_tcm'];
      delete this.advancedSearchParams['encounter_billing_type'];
      delete this.advancedSearchParams['is_all_records'];
    }
    if(!this.enable_esuperbill_review){
      delete this.advancedSearchParams['is_assigned_user']
    }else{
      this.advancedSearchParams['is_assigned_user'] = (this.current_tab == 'pending' || this.current_tab == 'resolved' || this.current_tab == 'charged')? false : this.FilterSwitch;
   }
    if(this.searchOptions && this.searchOptions['fields'] && this.enable_esuperbill_review){
      for(let i=0;i<this.searchOptions['fields'].length;i++){
        if(this.searchOptions['fields'][i]['name'] == 'status'){
          this.searchOptions['fields'][i]['disabled'] = this.current_tab == 'charged'?false : true;
          break;
        }
      }
      this.searchOptions = Object.assign({}, this.searchOptions);
    }else if(this.searchOptions && this.searchOptions['fields'] && !this.enable_esuperbill_review && (this.current_practice_id=='165')){
      for(let i=0;i<this.searchOptions['fields'].length;i++){
        if(this.searchOptions['fields'][i]['name'] == 'status'){
          this.searchOptions['fields'][i]['disabled'] = (this.current_tab == 'charged' || this.current_tab=='all')?false : true;
          break;
        }
      }
      this.searchOptions = Object.assign({}, this.searchOptions);
    }
    this.SMCExcludedItems();  
    this.searchESuperBills();
  }
  currentPracticeSubscription : Subscription;
  currentPractice : Practice = null;
  statusObj = [];
  subscribeCurrentPractice(){
    this.currentPracticeSubscription = this.shareData.currentPractice$.subscribe(currPractice=>{
      if(this.currentPractice && this.currentPractice.id != currPractice.id){
        return;
      }
      this.currentPractice = currPractice;
      console.log("Current Practice:",this.currentPractice);
      if(this.currentPractice){
        this.isDental = this.currentPractice.is_dental;
        this.isInstitutional = this.currentPractice.is_institutional;
        this.enable_esuperbill_review = this.currentPractice.enable_esuperbill_review;
        if(this.isDental)
        {
          this.searchOptions.fields.push({
            type:'lookup',
            name:'appointment_type_id',
            label:'eSuprbill Type',
            options: [],
            lookupUrl:'GET_UTILITIES_APPOINTMENT_TYPES_URL'
          },)
        }
        
        if(!this.enable_esuperbill_review && (this.current_practice_id!='165')){
          delete this.advancedSearchParams['is_assigned_user'];
          this.searchOptions.fields.push(
            {
              type:'lookup',
              name:'status',
              label:'Status',
              options:[],
              any_date_required:false,
              api : {
                multiple : true,
                closeOnSelect : false,
                clearSearchOnAdd : true,
                isManualLookup : true,
                isManualLookupData : {
                  data : [
                    {name:'Draft',option_id:'draft'},
                    {name:'No Charge',option_id:'no charged'},
                    {name:'Mark as Charged',option_id:'mark charged'},
                    {name:'Signed',option_id:'signed'},
                    {name:'Charged',option_id:'charged'},
                    {name:'Approved',option_id:'approved'}
                  ]
                }
              }
            });
        }else if(!this.enable_esuperbill_review && (this.current_practice_id=='165')){
          delete this.advancedSearchParams['is_assigned_user'];
           this.searchOptions.fields.push({
              type:'lookup',
              name:'status',
              label:'Status',
              options:[],
              any_date_required:false,
              disabled : true,
              api : {
                multiple : true,
                closeOnSelect : false,
                clearSearchOnAdd : true,
                isManualLookup : true,
                isManualLookupData : {
                 data : [
                    {name:'Draft',option_id:'draft'},
                    {name:'No Charge',option_id:'no charged'},
                    {name:'Mark as Charged',option_id:'mark charged'},
                    {name:'Signed',option_id:'signed'},
                    {name:'Charged',option_id:'charged'},
                    {name:'Approved',option_id:'approved'}
                  ]
                }
              }
            });
        }else{
          this.searchOptions.fields.push({
              type:'lookup',
              name:'status',
              label:'Status',
              options:[],
              any_date_required:false,
              disabled : true,
              api : {
                multiple : true,
                closeOnSelect : false,
                clearSearchOnAdd : true,
                isManualLookup : true,
                isManualLookupData : {
                  data : [
                    {name:'Draft',option_id:'draft'},
                    {name:'No Charge',option_id:'no charged'},
                    {name:'Mark as Charged',option_id:'mark charged'},
                    {name:'Signed',option_id:'signed'},
                    {name:'Charged',option_id:'charged'},
                    {name:'Approved',option_id:'approved'}
                  ]
                }
              }
            });
        }
        // if(this.isSMCPractice){
        //   if(this.searchOptions.fields.filter(p=>p.name=='status')){
        //     this.searchOptions.fields.filter(p=>p.name=='status')[0].api.isManualLookupData.data = this.searchOptions.fields.filter(p=>p.name=='status')[0].api.isManualLookupData.data.filter(q=>q.option_id!='mark charged' && q.option_id != 'no charged');
        //   }
        // }
        this.statusObj =  this.searchOptions.fields.filter(ele=>ele.name=='status');
        this.initListSettings();
        this.setTemplateRefs();
      }
    })
  }
  public get PracticeIDs(): typeof PRACTICEIDs {
    return PRACTICEIDs; 
  }
  onAssigneUserChange(e){
    this.advancedSearchParams.is_assigned_user = this.FilterSwitch;
    this.searchESuperBills();
  }
  reviewedNotesAdded(evt){
    this.searchESuperBills();
  }
  codeReview(bill){
    let fName = localStorage.getItem('fname');
    let lName = localStorage.getItem('lname');
    let username = fName + " " + lName;
    let obj = {
      id : '',
      charge_id : bill.id,
      assigned_user_id : localStorage.getItem('user_id'),
      comments : ''
    }
    if(this.current_tab == 'pending'){
      obj['coder_review_status'] = '1';
      obj['comments'] = `The signed eSuper Bill has been moved to In Progress and is assigned to ${username}`;
    }else if(this.current_tab == 'in_progress'){
      obj['coder_review_status'] = '2';
      obj['comments'] = `The signed eSuper Bill has been moved to In Review and is assigned to ${username}`;
    }
    this.shareData.showHideLoader('show');
    this.billingService.saveChargeReviewNotes(obj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.editESuperBill(bill);
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err['message']);
    }); 
  }
  openSubTab(tab){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
    this.sub_tab = tab;
    if(this.sub_tab == 'signed'){
      this.advancedSearchParams['status'] = "signed";
    }else if(this.sub_tab == 'draft'){
      this.advancedSearchParams['status'] = "draft";
    }else if(this.sub_tab == 'charged'){
      this.advancedSearchParams['status'] = "charged";
    }else if(this.sub_tab == 'to_be_charged'){
      this.advancedSearchParams['to_be_charged'] = true;
    }else if(this.sub_tab == 'errored'){
      this.advancedSearchParams['to_be_charged'] = false;
    }else if(this.sub_tab == 'self_pay'){
      this.advancedSearchParams['self_pay'] = 1;
    }else if(this.sub_tab == 'insurance'){
      this.advancedSearchParams['self_pay'] = 0;
    }
    this.SMCExcludedItems();
    this.searchESuperBills();
  }
  codeReviewFromDOS(bill){
    this.setListSettings(bill.id)
    if(this.enable_esuperbill_review && this.current_tab == 'pending' && this.sub_tab == 'signed'){
      this.codeReview(bill);
    }else if(this.enable_esuperbill_review && this.current_tab == 'charged'){
      return;
    }else if(this.enable_esuperbill_review && this.current_tab == 'in_progress' && (this.current_user_id != bill.coder_review_assigned_user_id && this.isPracticeAdmin)){
      this.viewESuperBill(bill);
    }else{
      this.editESuperBill(bill);
    }
  }
  restoreORApprovedESuperbill(bill,isMultiple=false,isApproved=false){
    let obj = {
      id : '',
      charge_id : isMultiple?bill.join(',') : bill.id,
      assigned_user_id : '',
      comments : ''
    }
    if(isApproved){
      obj['coder_review_status'] = '4';
      obj['comments'] = `The eSuper Bill has been approved.`;
    }else if(this.enable_esuperbill_review){
      if(this.current_tab == 'resolved'){
        obj['coder_review_status'] = '2';
        obj['comments'] = `The eSuper Bill has been moved back to In Review`;
      }else if(this.current_tab == 'review'){
        obj['coder_review_status'] = '1';
        obj['comments'] = `The eSuper Bill has been moved back to In Progress`;
      }else if(this.current_tab == 'in_progress'){
        obj['coder_review_status'] = '0';
        obj['comments'] = `The signed eSuper Bill has been moved to Pending`;
      }
    }else if(!this.enable_esuperbill_review){
      if(this.current_tab == 'all' && (this.current_practice_id=='102' || this.current_practice_id=='1245')){
        obj['coder_review_status'] = '1';
        obj['comments'] = `The eSuper Bill has been moved to In Progress`;
      }
    }
    
   
    this.shareData.showHideLoader('show');
    this.billingService.saveChargeReviewNotes(obj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        if(isApproved){
          let msg = isMultiple?"eSuperbills" : "eSuperbill";
          this.toasterService.success(`${msg} approved successfully.`);
        }else if(this.enable_esuperbill_review){
          this.toasterService.success("eSuperbill moved back successfully.");
        }else if(!this.enable_esuperbill_review){
          if(this.current_tab == 'all' && (this.current_practice_id=='102' || this.current_practice_id=='1245')){
            this.toasterService.success("eSuperbill has been moved to In Progress successfully.");
          }
        }
        this.searchESuperBills();
      //  this.signESuperBill(bill);
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err['message']);
    }); 
  }
 esuperBillTooltip(bill){
   let Status=bill.status == 'signed'? 'Signed' : (bill.status == 'approved'? 'Approved' : (bill.status == 'charged'? 'Charged' : (bill.status == 'draft'? 'Draft' :(bill.status == 'mark charged'? 'Mark Charged' :(bill.status == 'no charged'? 'No Charged' :'')))))
   let appointmentType=bill.appointment_type_id == 1? '(P)' : (bill.appointment_type_id == 2? '(D)' : (bill.appointment_type_id == 4? '(I)' : ''));
   return Status+' '+appointmentType;
  }
  enableProfessionalCreateCharge(bill){
    if(((environment.name == 'qa' && this.currentPractice.id == '102') || (environment.name == 'production' && (this.currentPractice.id == '165' || this.currentPractice.id == '111'))) && this.isInstitutional && bill.plan && bill.plan['category_title'] && bill.plan['financial_class']){
      if(bill.plan['category_title'].toLowerCase() == "medicare" && (bill.plan['financial_class'].toLowerCase().indexOf('medicare managed care')>-1 || bill.plan['financial_class'].toLowerCase().indexOf('traditional medicare')>-1)){
        return false;
      }else{
        return true;
      }
    }else{
      return true;
    }
  }
  serviceMessageDetail(bill){
    if(bill && bill['service_message'] == 'already_dos_created'){
      if(bill['encounter_id'] && bill['encounter_id']!=0){
        return `Charge is already created for DOS ` + this.datePipe.transform(bill['dos_date'],'MM/dd/yyyy') + ` against Encounter ID: ${bill['encounter_id']}`
      }else{
        return `Charge is already created for DOS ` + this.datePipe.transform(bill['dos_date'],'MM/dd/yyyy');

      }
    }
  }
  SMCExcludedItems(){
    this.AddDefaultSearchOption();
    if(!this.enable_esuperbill_review && (this.current_practice_id=='165')){
      if(this.sub_tab=='insurance' && (this.current_tab=='signed' || this.current_tab=='draft')){ 
        this.SMCStatusResponsibleAdvanceFilters();      
        this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0].api.excluded_items = 'PA';
        this.searchOptions.fields.filter(x=>x.name=="plan_id")[0].api.excluded_items = '-1';
      }else if(this.sub_tab=='self_pay' && (this.current_tab=='signed' || this.current_tab=='draft')){
        this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0].api.excluded_items = '';
        this.searchOptions.fields.filter(x=>x.name=="plan_id")[0].api.excluded_items = '';
        this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0]['disabled']=true;
        this.searchOptions.fields.filter(x=>x.name=="plan_id")[0]['disabled'] = true;
        this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0]['lastSelectedValue']='PA';
        this.searchOptions.fields.filter(x=>x.name=="plan_id")[0]['lastSelectedValue'] = '-1';
        this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0]['defaultSearch']=true;
        this.searchOptions.fields.filter(x=>x.name=="plan_id")[0]['defaultSearch'] = true;
        // this.defaultSearch=true;
      }else{
        this.SMCStatusResponsibleAdvanceFilters();
        this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0].api.excluded_items = '';
        this.searchOptions.fields.filter(x=>x.name=="plan_id")[0].api.excluded_items = '';
      }
    }else{
      this.SMCStatusResponsibleAdvanceFilters();
      this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0].api.excluded_items = '';
      this.searchOptions.fields.filter(x=>x.name=="plan_id")[0].api.excluded_items = '';
    }
     this.SMCStatusAdvanceFilter();
     this.searchOptions.fields = this.searchOptions.fields.filter(field => {
      return !(
        (field.name == "plan_id" && field.disabled) ||
        (field.name == "responsible_party" && field.disabled) ||
        (field.name == "status" && field.disabled)
      );
    });
     this.searchOptions = Object.assign({}, this.searchOptions);

  }
  SMCStatusResponsibleAdvanceFilters(){
    this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0]['lastSelectedValue']='';
    this.searchOptions.fields.filter(x=>x.name=="plan_id")[0]['lastSelectedValue'] = '';
    this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0]['defaultSearch']=false;
    this.searchOptions.fields.filter(x=>x.name=="plan_id")[0]['defaultSearch'] = false;
    this.searchOptions.fields.filter(x=>x.name=="responsible_party")[0]['disabled']=false;
    this.searchOptions.fields.filter(x=>x.name=="plan_id")[0]['disabled'] = false;
  }
  SMCStatusAdvanceFilter(){
      if(this.current_tab=='signed' || this.sub_tab=='signed' && (this.current_tab!='in_progress' && this.current_tab!='ccm' && this.current_tab!='rpm' && this.current_tab!='review' && this.current_tab!='all' && this.current_tab!='tcm' && this.current_tab!='cog')){
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['lastSelectedValue']='signed';
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['defaultSearch'] = true;
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['disabled']=true;
        }else if(this.current_tab=='draft' || this.sub_tab=='draft' && (this.current_tab!='in_progress' && this.current_tab!='ccm' && this.current_tab!='rpm' && this.current_tab!='review' && this.current_tab!='all' && this.current_tab!='tcm' && this.current_tab!='cog')){
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['lastSelectedValue']='draft';
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['defaultSearch'] = true;
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['disabled']=true;
        }else if(this.current_tab=='resolved'){
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['lastSelectedValue']='approved';
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['defaultSearch'] = true;
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['disabled']=true;
        }else if(this.current_tab=='charged'){
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['lastSelectedValue']='charged';
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['defaultSearch'] = true;
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['disabled']=true;
        }else if(this.current_tab=='ccm' && this.current_practice_id == '450'){
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['lastSelectedValue']=this.sub_tab? this.sub_tab : 'draft';
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['defaultSearch'] = true;
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['disabled']=true;
        }else if(this.current_tab == 'rpm' || this.current_tab == 'ccm' || this.current_tab == 'tcm' || this.current_tab == 'cog') {
            this.searchOptions.fields.filter(x=>x.name=="status")[0]['lastSelectedValue'] = '';
            this.searchOptions.fields.filter(x=>x.name=="status")[0]['defaultSearch'] = false;
            this.searchOptions.fields.filter(x=>x.name=="status")[0]['disabled'] = true;
        }else{
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['lastSelectedValue']='';
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['defaultSearch'] = false;
          this.searchOptions.fields.filter(x=>x.name=="status")[0]['disabled']=false;
      }
    }
    enableInstitutionalCreateCharge(bill){
      const isPractice102or165 = (this.currentPractice.id == '102' || this.currentPractice.id == '165')?true:false;
      if(isPractice102or165 && this.isEnabledCreateBulkEsuperbills){
        return true;
      }else{
        if(isPractice102or165 && ((this.isInstitutional && bill.plan && bill.plan['category_title'] && bill.plan['financial_class']))){
          if(bill.plan['category_title'].toLowerCase() == "medicare" && (bill.plan['financial_class'].toLowerCase().indexOf('medicare managed care')>-1 || bill.plan['financial_class'].toLowerCase().indexOf('traditional medicare')>-1)){
            return false;
          }else{
            return true;
          }
        }else{
          return true;
        }
      }
  }
  AddDefaultSearchOption(){
    if(!this.searchOptions.fields.some(ele=>ele.name=='status')){
      this.searchOptions.fields.push(this.statusObj[0]);
    }
    if(!this.searchOptions.fields.some(ele=>ele.name=='plan_id')){
      this.searchOptions.fields.push(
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
            sortByAdd : true,
            excluded_items:''
        }
      }
      );
    }
    if(!this.searchOptions.fields.some(ele=>ele.name=='responsible_party')){
      this.searchOptions.fields.push(
       {
        type:'lookup',
        name:'responsible_party',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL',
        api : {
          excluded_items : '',
        },
       },
      );
    }
  }
  get IS_DnG_PRACTICE(){
    if((environment.name == 'production' && this.current_practice_id=='450')){
      return true;
    }else{
      return false;
    }
  }
  ChargeId = "";
  openFollowUpNotes(popupRef,chargeId)
  {
    this.ChargeId = chargeId;
    this.popupSettings.PopUpmodal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }
  formateSuperbillList() {
    this.superBillList.forEach(obj => {
      obj['full_name'] = obj.Patient.lname + ', ' + obj.Patient.fname;
      obj['icd_10_codes'] = Array.isArray(obj.icd_10_codes) ? obj.icd_10_codes : [];
    });
  }
  updateHideCreateChargeButtons() {
    if (this.IS_TRUEMEN_PRACTICE) {
      const cutoffDate = new Date('2025-07-01');
      const selectedBills = this.superBillList.filter(x => x.selected);
      if (selectedBills.length > 0 && selectedBills.every(bill => {
        let encounterDate = bill.encounter_date ? new Date(bill.encounter_date) : null;
        return encounterDate && formatDate(encounterDate,'yyyy-MM-dd','en_US') < formatDate(cutoffDate,'yyyy-MM-dd','en_US');
      })) {
        this.hideCreateProfessionalCharge = true;
        this.hideCreateInstitutionalCharge = true;
      } else {
        this.hideCreateProfessionalCharge = false;
        this.hideCreateInstitutionalCharge = false;
      }
    } else {
      this.hideCreateProfessionalCharge = false;
      this.hideCreateInstitutionalCharge = false;
    }
  }
  isHideCreateChargeOption(bill) {
    if (this.IS_TRUEMEN_PRACTICE) {
      const cutoffDate = new Date('2025-07-01');
      let encounterDate = bill.encounter_date ? new Date(bill.encounter_date) : null;
      if (encounterDate && formatDate(encounterDate,'yyyy-MM-dd','en_US') < formatDate(cutoffDate,'yyyy-MM-dd','en_US')) {
        return true;
      }
    }
    return false;
  }
  get IS_TRUEMEN_PRACTICE(){
    if((environment.name == 'production' && this.current_practice_id=='1036')){
      return true;
    }else{
      return false;
    }
  }
}
