import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { environment, pagination_setting } from 'src/environments/environment';
import { ShareDataService, api_params, AdvanceSearchTemplateService, PatientService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from '../../billing.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { FormBuilder, Validators } from '@angular/forms';
import { Practice } from 'src/app/shared/models/Practice';

@Component({
  selector: 'app-clean-claims',
  templateUrl: './clean-claims.component.html',
  styleUrls: ['./clean-claims.component.css'],

})
export class CleanClaimsComponent implements OnInit,OnDestroy {
  currentPracticeID = localStorage.getItem('current_practice_id');
  btnQuickLinksStatus : boolean = false;
  isSelectAll : boolean = false;
  isRestCache:any;
  isDentalEnabled : boolean = false;
  pagination:any = {
    page:1,
    limit:pagination_setting.limit30,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0
  }

  advancedSearchParams:any = {
    page:1,
    limit:this.pagination.limit,
    response: 'detailed',
    is_clean_claim :'1',
    not_self_pay : "true",
    is_incomplete: "false",
  };
  chargeProcedures = {
    total_charge_amount:'',
    Procedures:[]
  };
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  searchType : string = 'all'
  electronicClaimList = [];
  selectedClaimsList = [];
  claimsListType = 'Clean';
  selectedIndex = -1;
  keywordPagination = false;
  electronicClaimSearchField = '';
  searchForm:any;
  selected_limit=100;
  chargeStatusFormSubmitted = false;
  modalRef: NgbModalRef;
  providerListing=[];
  updateBillingChargeStatusesForm = this.fb.group({
    biling_charges : ['',[]],
    assigned_user_id  : [null,[Validators.required]],
    billing_claim_status : [null,[]],
    reason : ['',[Validators.required]],
  });

  claimStatusList = [{
    title: "Hold Claim",
    option_id: "5"
  }];
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_CHARGE_LISTING_URL,
    fields: [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch'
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
        label:'Rendering Provider',
        name:'provider',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        provider_type:'rendering',
        isMultiple:true
      },
      { 
        label:'Billing Provider',
        name:'billing_provider',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        provider_type:'billing'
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
        },
        labelCheckBox: [{
          title: 'Exclude',
          ctrlName: 'isExcludeLocation',
          value: false,
          displayCheckbox: true
        }],
      },
      // { 
      //   label:'Plan',
      //   name:'plan_id',
      //   value:'',
      //   type:'template',
      //   template_name:'planSearch',
      //   isDental: this.router.url.indexOf('billing/electronic-claims/dental')>-1 ? true : false,
      //   isDentalCheckboxDisabled: true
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
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL'
      },
      { 
        label:'Claim Amount',
        name:'claim_amount',
        value:'',
        type:'number',
      },
      { 
        label:'Billing Provider Type',
        name:'is_billing_provider_individual',
        value:'',
        type:'select',
        options:[
          {label:'Individual',value:true},
          {label:'Group',value:false}
        ]
      },
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
{
      type:'lookup',
      name:'category',
      label:this.currentPracticeID == '165'? 'Financial Class' : 'Category',
      options: [],
      lookupUrl:'GET_UTILITIES_CATEGORIES_URL',
      model : 'id',
      api : {
        excluded_items : this.currentPracticeID == '165'? this.shareData.SMC_Excluded_Plan_Categories() : '',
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
      type:'lookup',
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
  },
  {
      type:'lookup',
      name:'billing_claim_status',
      label:'Claim Status',
      options: [],
      lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
      api : {
        multiple : true,
      }
  },
  { 
    label:'Submitted By',
    name:'created_by',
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
  {
    type:'select',
    name:'DOB_year',
    label:'DOB (Year)',
    value:null,
    options: this.shareData.generateYearsArray()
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
  {
    type:'select',
    name:'level_of_care',
    label:'Level of Care',
    value: null,
    options:[
      {label:'Short Term',value:1},
      {label:'Long Term',value:0}
    ]
  },
  ]};
  templateSubscription;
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
  cleanClaimParamObj = {
    params : {
      page : this.pagination.page,
      start : '0',
      limit : this.pagination.limit,
      response: 'detailed',
      is_clean_claim :'1',
      not_self_pay : "true",
      is_incomplete: "false",
      cache : false,
   
    }
  }
  isCcmClaims: boolean = false;
  /*******************************************/
  constructor(
    private billingService : BillingService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private router : Router,
    private fb : FormBuilder,
    private patientService : PatientService,
  ) { }

  ngOnInit() {
    if(this.router.url.indexOf('ccm-claims')>-1){
      this.isCcmClaims=true;
      this.cleanClaimParamObj.params['encounter_reason'] = 'ccm,ccm_bill';
      this.advancedSearchParams['encounter_reason'] = 'ccm,ccm_bill';
      delete this.cleanClaimParamObj.params['exclude_ccm'];
      delete this.advancedSearchParams['exclude_ccm'];
      delete this.cleanClaimParamObj.params['appointment_type_id'];
      delete this.advancedSearchParams['appointment_type_id'];
    }else{
      if(this.currentPracticeID=='165' || this.currentPracticeID=='102'){
        this.cleanClaimParamObj.params['exclude_ccm'] = true;
        this.advancedSearchParams['exclude_ccm'] = true;
      }
      delete this.cleanClaimParamObj.params['encounter_reason'];
      delete this.advancedSearchParams['encounter_reason'];
      this.isCcmClaims=false;
    }
    
    this.shareData.showHideLoader('show');
    this.billingService.getDentalSettings({}).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        if(response.data){
          this.setDentalSettings();
          if(response.data['is_dental']=='enable'){
            this.isDentalEnabled = true;
            // this.setDentalSettings();
          }else{
            this.isDentalEnabled = false;
          }
        }
        
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
      this.shareData.showHideLoader('hide');
      this.initListSettings();
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  // this.isRestCache = this.shareData.getLocalData('electronic-claims-cache');
  // if(this.isRestCache && this.isRestCache["clean"])
  // {
  //   this.shareData.resetServiceCache(api_params.GET_CHARGE_LISTING_URL,this.cleanClaimParamObj.params);
  //   this.isRestCache["clean"] = false;
  //   this.shareData.setLocalData('electronic-claims-cache',this.isRestCache);
  // }
    this.subscribeHoldClaimSubscribtion();
    this.subscribeFinancialClassStatus();
    this.setTemplateRefs();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('clean-list-setting')?this.shareData.getLocalData('clean-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && limit){
      this.pagination.limit = limit;
    }
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.electronicClaimSearchField = this.listSetting['keyword'];
      this.searchkeywordElectronicClaim(false,page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchElectronicClaim(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.electronicClaimSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('clean-list-setting',this.listSetting);
  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('clean-list-setting');
    }
    if(this.isholdClaimEnabledSubscription){
      this.isholdClaimEnabledSubscription.unsubscribe();
    }
  }

  searchElectronicClaim(currPage = 1,params=null){
    this.pagination.page = currPage;
    this.cleanClaimParamObj.params.page = currPage;
    if(params){
      for(let p in params){
        this.cleanClaimParamObj.params[p] = params[p];
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(this.cleanClaimParamObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.electronicClaimList = response.data;
          this.electronicClaimList.map(x =>x.selected = false);
          this.electronicClaimList.map(x =>x.is_active = false);
          this.electronicClaimList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }

  checkKeywordSearch(event){
    if(this.electronicClaimSearchField=="" && event.key!="Enter"){
       this.searchkeywordElectronicClaim();
    }
  }
  clearKeywordSearch(){
    this.electronicClaimSearchField="";
     this.searchkeywordElectronicClaim();
  }
  searchkeywordElectronicClaim(reset:boolean = false,pageNo=1){
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      // this.resetPagination();
    }
    
    var paramObj = {
      params : this.advancedSearchParams 
    }
    this.pagination.currentPage = pageNo;
    this.pagination.page = pageNo;
    paramObj.params.page = pageNo;
    paramObj.params.limit = this.pagination.limit;
    paramObj.params['keyword'] = this.electronicClaimSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.electronicClaimSearchField)) : '';

    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');

      this.electronicClaimList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count']
        if(response.data){
          this.electronicClaimList = response.data;
          this.electronicClaimList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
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

  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchElectronicClaim();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
          
        }
        
        this.pagination.collectionSize = res['meta']['count'];
        this.electronicClaimList = res.data;
        this.electronicClaimList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
        this.pagination.page = res['meta']['page'];
        this.pagination.currentPage = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadElectronicClaimListing(pageNo){
    this.isSelectAll = false;
    this.selectedClaimsList = [];
    if(this.searchType=='all'){
      this.cleanClaimParamObj.params.cache = false;
      this.searchElectronicClaim(pageNo);
    }else if(this.searchType=='keyword'){
       this.searchkeywordElectronicClaim(false,pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  selectAll(){
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus=this.isSelectAll;
    var selected_count = 0;
      this.electronicClaimList.filter(p=>p.location_name && p.billing_provider).forEach(x => {
        if(this.isSelectAll && selected_count >= this.selected_limit){
          return false;
        }else{
          x.selected = this.isSelectAll;
        }
        selected_count++;
      });
      if(this.isSelectAll && selected_count >= this.selected_limit)
        this.toasterService.info("You can only select "+ this.selected_limit+ " claims at once.");
     this.getSelectedClaims();  
}
selectClaims(Claims,$event){
  if($event.target.checked && this.electronicClaimList.filter(x => x.selected == true).length>=this.selected_limit)
  {
      this.toasterService.info("You can only select "+ this.selected_limit+ " claims at once.");
      $event.target.checked = false;
      return false;
  }
  Claims.selected=!Claims.selected;
  // if(Claims.selected && (Claims["submit_insurance_id"] <= 0 || Claims["cob_claims"] == false ))
  // {
  //   this.showEDISubmitInsuranceAlert(); 
  //   Claims.selected = false;
  //   $event.currentTarget.checked=false;
  //   return false;
  // }

  
  if(this.electronicClaimList.length == this.electronicClaimList.filter(x =>  x.selected == true).length)
    this.isSelectAll=true;
  else
    this.isSelectAll=false;

    if(this.electronicClaimList.filter(x => x.selected == true).length > 0) {
  
      this.btnQuickLinksStatus=true;
    }
    else {
      this.btnQuickLinksStatus=false;
    }

  this.getSelectedClaims();
}

getSelectedClaims()
{
  // get selected Claims.
  this.selectedClaimsList = this.electronicClaimList.filter(x=>x.selected == true);
  console.log('lenght',this.selectedClaimsList.length);
}

reLoadSearch(event)
{
  this.isSelectAll = false;
  this.selectedClaimsList = [];
  if(event['IsReload']){
    if(this.searchType=='keyword'){
      this.searchkeywordElectronicClaim(false,this.pagination.page);
    }else{
        this.searchElectronicClaim(this.pagination.page,this.listSetting['search-params']);
    }
  }
}

showEDISubmitInsuranceAlert(isMultiple=false)
{
  if(isMultiple)
     this.toasterService.info('EDI Submit Insurance is not selected for some of the selected claim Plans.');
  else
     this.toasterService.info('EDI Submit Insurance is not selected for this Plan.');
}

editCharge(charge_id,appointment_type_id)
{
  this.setListSettings();
  if(!this.isCcmClaims){
    if(appointment_type_id == '4'){
      this.shareData.setLocalData('charge-open-from','clean-claims-institutional');
    }
    else{
      this.shareData.setLocalData('charge-open-from','clean-claims');
    }
  }else{
      this.shareData.setLocalData('charge-open-from','ccm-clean-claims');
  } 

  if(appointment_type_id == '2')
    this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,isDental : true } });
  else if(appointment_type_id == '4')
    this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id} });
  else
    this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id } });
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
setDentalSettings(){
  if(this.router.url.indexOf('professional')>-1){
    this.cleanClaimParamObj.params['appointment_type_id'] = 1;
    this.advancedSearchParams['appointment_type_id'] = 1;
  }else if(this.router.url.indexOf('dental')>-1){
    this.cleanClaimParamObj.params['appointment_type_id'] = 2;
    this.advancedSearchParams['appointment_type_id'] = 2;

  }else if(this.router.url.indexOf('institutional')>-1){
    this.cleanClaimParamObj.params['appointment_type_id'] = 4;
    this.advancedSearchParams['appointment_type_id'] = 4;

  }
}

IsFirstLoad=true;
advanceSearchFilters = {};
getAdvanceSearchFormValue(val){
  this.IsFirstLoad = false;
  let formValue = Object.assign({},val);
  delete formValue['page'];
  delete formValue['limit'];
  
  this.advanceSearchFilters = formValue;
  this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
  this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
}
exportAsCSV(){

  if(this.IsFirstLoad){
    this.advanceSearchFilters = Object.assign({},this.advancedSearchParams)
    delete this.advanceSearchFilters['page'];
    delete this.advanceSearchFilters['limit'];
  }
  if(this.searchType == 'keyword'){
    this.advanceSearchFilters['keyword'] = this.electronicClaimSearchField;
  }else{
    delete this.advanceSearchFilters['keyword'];
  }
  let paramObj = {
    params : Object.assign({},this.advanceSearchFilters),
    responseType:'blob',
  }
  paramObj.params['isformatedResponse']=true;
  this.shareData.showHideLoader('show');
  this.billingService.exportCleanClaims(paramObj).subscribe(res=>{
    this.shareData.showHideLoader('hide');
    if(res['response']){
        this.toasterService.error(res['response']['msg']);
        return;
    }
    this.shareData.downloadFile(res,'Clean-Claims');
  },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
  });
}
/**************************************************/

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
      this.selected_limit = page_limit;
      this.cleanClaimParamObj.params['limit'] = page_limit;
      if(this.searchType != 'advanced'){
         this.searchElectronicClaim(this.pagination.page);
      }else{
        this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
      } 
    }
 
    openBulkChargeStatusPopup(popupRef){
      let charges = [];

      this.electronicClaimList.forEach(element => {
        if(element['selected'] && element['id']){ 
          charges.push({
            billing_charge_id : element['id'],
            pid : element['pid']
          });
        }
      });
      if(charges.length>0){
        this.getFollowUpActionsUtility();
        this.updateBillingChargeStatusesForm.get('billing_claim_status').setValue('5');
        this.updateBillingChargeStatusesForm.get('billing_claim_status').disable();
        this.chargeStatusFormSubmitted = false;
        this.updateBillingChargeStatusesForm.get('biling_charges').setValue(charges);
        this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
      }else{
        this.toasterService.error("Atleast one claim must be selected");
      }
    }

    updateChargeStatus(){
      this.chargeStatusFormSubmitted = true;
      if(this.updateBillingChargeStatusesForm.valid){
        var obj = Object.assign({}, this.updateBillingChargeStatusesForm.getRawValue());
        this.shareData.showHideLoader('show');
        this.billingService.updateClaimStatusesInBulk(obj).subscribe(res=>{
          let response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code == 0){
            this.toasterService.success("Claim statuses updated successfully.");
            if(this.modalRef){
              this.modalRef.close();
              this.updateBillingChargeStatusesForm.get('reason').reset();
              this.searchElectronicClaim();
            }
          }else{
            this.toasterService.error(response.msg);
            this.shareData.showHideLoader('hide');
          }
        },err=>{
          this.toasterService.error(err.message);
        })
      }
    }

    getFollowUpActionsUtility(){
      var paramObj = {params : {cache : true}};
      this.patientService.getProviderListing(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          const cleanedData = response.data.map(item => {
            if (item.User && item.User.name) {
              item.User.name = this.removePrefix(item.User.name);
            }
            return item;
          });
          this.providerListing = cleanedData;
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }

     /**************************************************
            HOLD CLAIM STATUS SUBSCRIPTION
      **************************************************/

    isholdClaimEnabledSubscription : Subscription;
    isHoldClaimEnabled:boolean = false;
    subscribeHoldClaimSubscribtion(){
      this.isholdClaimEnabledSubscription = this.shareData.adminBillingSetting$.subscribe(obj=>{
        if(obj){
          this.isHoldClaimEnabled = obj['is_hold_claim_assignment']?obj['is_hold_claim_assignment']:false;
        }
      })
    }
  get IS_ABODE_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && this.currentPracticeID=='1237')){
      return true;
    }else{
      return false;
    }
  }
    removePrefix(name: string): string {
      const prefixes = ['Mr ', 'Mr. ', 'Ms ', 'Ms. ', 'Mrs ', 'Mrs. ', 'Miss ', 'Miss. '];
      for (let prefix of prefixes) {
        if (name.startsWith(prefix)) {
          return name.substring(prefix.length);
        }
      }
      return name;
    }
}
