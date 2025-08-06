import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { ShareDataService, api_params, AdvanceSearchTemplateService, PatientService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from '../../billing.service';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { IncompleteClaimDetailComponent } from '../incomplete-claim-detail/incomplete-claim-detail.component';
import { FormBuilder, Validators } from '@angular/forms';
import { Practice } from 'src/app/shared/models/Practice';
import { Subscription } from 'rxjs';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';

@Component({
  selector: 'app-incomplete-claims',
  templateUrl: './incomplete-claims.component.html',
  styleUrls: ['./incomplete-claims.component.css']
})
export class IncompleteClaimsComponent implements OnInit,OnDestroy {

  currentPracticeID = localStorage.getItem('current_practice_id');
  isRestCache:any;
  charge_id = "";
  model:any;
  pagination:any = {
    page:1,
    limit:this.shareData.isPaginationCounterEnabled()?100:pagination_setting.limit50,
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
    response: 'detailed',
    is_clean_claim :'1',
    not_self_pay : "true",
    is_incomplete: "true",
  };
  chargeProcedures = {
    total_charge_amount:'',
    Procedures:[]
  };
  searchType : string = 'all'
  electronicClaimList = [];
  incompleteChecked=[];
  selectedIndex = -1;
  keywordPagination = false;
  electronicClaimSearchField = '';
  searchForm:any;
  defaultOptions : any = {};
  defaultSearch = false;
  current_tab='other_errors';
  btnQuickLinksStatus : boolean = false;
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
  isSelectAll : boolean = false;
  selectedClaimsList = [];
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
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
      {label:'Missing Elements',name:'invalid_element_errors',value:'',type:'text'},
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
  
  /*******************************************/
  constructor(
    private billingService : BillingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private router : Router,
    private modalService : NgbModal,
    private fb : FormBuilder,
    private patientService : PatientService,
  ) { }


  cleanClaimParamObj = {
    params : {
      page : this.pagination.page,
      start : '0',
      limit : this.pagination.limit,
      response: 'detailed',
      is_clean_claim :'1',
      not_self_pay : "true",
      is_incomplete: "true",
      cache : false
   }
  }

  isDentalEnabled : boolean = false;
  isDentalCharge: boolean = false;
  isCcmClaims: boolean = false;
  isPaginationCounterEnabled:boolean=false;
  ngOnInit() {
    this.isPaginationCounterEnabled=this.shareData.isPaginationCounterEnabled();
    if(this.router.url.indexOf('ccm-claims')>-1){
        this.isCcmClaims=true;
        this.cleanClaimParamObj.params['encounter_reason'] = 'ccm,ccm_bill';
        this.advancedSearchParams['encounter_reason'] = 'ccm,ccm_bill';
        delete this.cleanClaimParamObj.params['exclude_ccm'];
        delete this.advancedSearchParams['exclude_ccm'];
        delete this.cleanClaimParamObj.params['appointment_type_id'];
        delete this.advancedSearchParams['appointment_type_id'];
    }else{
        this.isCcmClaims=false;
        if(this.currentPracticeID=='165' || this.currentPracticeID=='102'){
          this.cleanClaimParamObj.params['exclude_ccm'] = true;
          this.advancedSearchParams['exclude_ccm'] = true;
        }
        delete this.cleanClaimParamObj.params['encounter_reason'];
        delete this.advancedSearchParams['encounter_reason'];
    }

    this.checkDentalCharge().then(()=>{
       this.initListSettings();
      if(this.IS_TABS_ENABLED()){
        if(this.current_tab == 'coding_errors'){
          this.advancedSearchParams['is_coding_error'] = '1';
        }else if(this.current_tab == 'other_errors'){
          this.advancedSearchParams['is_coding_error'] = '0';
        }
      }
        this.setTemplateRefs();
    })
    // this.isRestCache = this.shareData.getLocalData('electronic-claims-cache');
    // if(this.isRestCache && this.isRestCache["incomplete"]) {
    //    this.shareData.resetServiceCache(api_params.GET_CHARGE_LISTING_URL,this.cleanClaimParamObj.params);
    //    this.isRestCache["incomplete"] = false;
    //    this.shareData.setLocalData('electronic-claims-cache',this.isRestCache);
    // }
    this.subscribeHoldClaimSubscribtion();
  }
   public get PracticeIDs(): typeof PRACTICEIDs {
    return PRACTICEIDs; 
  }
  checkDentalCharge(){
    return new Promise((resolve, reject) => {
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
        // this.searchElectronicClaim();
        resolve(response);
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
        resolve(err);
      });
    })
  }
  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('incomplete-list-setting');
      this.listSettingFlag=false;
    }
    if(this.isholdClaimEnabledSubscription){
      this.isholdClaimEnabledSubscription.unsubscribe();
    }
  }
  setDentalSettings(){
    if(this.router.url.indexOf('professional')>-1){
      this.isDentalCharge = false;
      this.cleanClaimParamObj.params['appointment_type_id'] = 1;
      this.advancedSearchParams['appointment_type_id'] = 1;
    }else if(this.router.url.indexOf('dental')>-1){
      this.isDentalCharge = true;
      this.cleanClaimParamObj.params['appointment_type_id'] = 2;
      this.advancedSearchParams['appointment_type_id'] = 2;
  
    }else if(this.router.url.indexOf('institutional')>-1){
      this.isDentalCharge = false;
      this.cleanClaimParamObj.params['appointment_type_id'] = 4;
      this.advancedSearchParams['appointment_type_id'] = 4;
  
    }
  }
  searchElectronicClaim(currPage = 1,params=null){
    this.pagination.page = currPage;
    this.shareData.showHideLoader('show');
    this.cleanClaimParamObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response: 'detailed',
        is_clean_claim :'1',
        not_self_pay : "true",
        is_incomplete: "true",
        cache : false
     }
    }
    if(params){
      for(let p in params){
        this.cleanClaimParamObj.params[p] = params[p];
      }
    }
    if(!this.isCcmClaims){
       this.cleanClaimParamObj.params['appointment_type_id']=this.advancedSearchParams['appointment_type_id']?this.advancedSearchParams['appointment_type_id']:'';
       if(this.currentPracticeID=='102' || this.currentPracticeID=='165'){
         this.cleanClaimParamObj.params['exclude_ccm']=true;
       }
    }else{
      this.cleanClaimParamObj.params['encounter_reason']='ccm,ccm_bill';
    }
    if(this.IS_TABS_ENABLED()){
      if(this.current_tab == 'coding_errors'){
        this.cleanClaimParamObj.params['is_coding_error'] = '1';
      }else if(this.current_tab == 'other_errors'){
        this.cleanClaimParamObj.params['is_coding_error'] = '0';
      }
    }
    // if(this.listSetting && this.listSetting['search-params'] && this.searchForm  &&  this.searchForm.selectedOptions.length>0){
    //   Object.keys(this.listSetting['search-params']).forEach(key => {
    //     if (!this.cleanClaimParamObj.params.hasOwnProperty(key)  && this.searchForm.selectedOptions.find(ele=>ele.name==key)) {
    //       this.cleanClaimParamObj.params[key] = this.listSetting['search-params'][key];
    //     }
    //   });
    // }
    this.billingService.getChargeListing(this.cleanClaimParamObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.electronicClaimList = response.data;
          this.electronicClaimList.map(x =>x.selected = false);
          console.log('testting',this.electronicClaimList);
          this.electronicClaimList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
          this.ParseErrorMessage();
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
    }
    

    var paramObj = {
      params : this.advancedSearchParams 
    }
    this.pagination.page = pageNo;
    this.pagination.currentPage = pageNo;
    paramObj.params.start = '0';
    paramObj.params.page = pageNo;
    paramObj.params.limit = this.pagination.limit;
    if(this.IS_TABS_ENABLED()){
      if(this.current_tab == 'coding_errors'){
        paramObj.params['is_coding_error'] = '1';
      }else if(this.current_tab == 'other_errors'){
        paramObj.params['is_coding_error'] = '0';
      }
    }
    paramObj.params['keyword'] = this.electronicClaimSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.electronicClaimSearchField)) : '';
    // var paramObj = {
    //   params : {
    //     page : this.pagination.currentPage,
    //     start : '0',
    //     limit : this.pagination.limit,
    //     is_clean_claim :'1',
    //     not_self_pay : "true",
    //     is_incomplete: "true",
    //     keyword : this.electronicClaimSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.electronicClaimSearchField)) : '',
    //     response :'detailed',
   
    //   }
    // }
    if(this.isDentalEnabled){

    }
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
          this.ParseErrorMessage();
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
        this.ParseErrorMessage();
        this.electronicClaimList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadElectronicClaimListing(pageNo){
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

  viewClaimDetail(charge_id,popupRef)
  {
    this.charge_id = charge_id;
    this.model = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
  }

  reloadList(event)
  {
    if(event)
    {
      if(this.searchType=='keyword'){
        this.searchkeywordElectronicClaim(false,this.pagination.page);
      }else{
          this.searchElectronicClaim(this.pagination.page,this.listSetting['search-params']);
      }
    }
  }

  editCharge(charge_id,appointment_type_id)
  {
    this.setListSettings();
    if(!this.isCcmClaims){
      if(appointment_type_id == '4'){
        this.shareData.setLocalData('charge-open-from','incomplete-claims-institutional');
      }
      else{
        this.shareData.setLocalData('charge-open-from','incomplete-claims');
      }
    }else{
        this.shareData.setLocalData('charge-open-from','ccm-incomplete-claims');
    } 

    if(appointment_type_id == '2')
      this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,isDental : true,scrub_charge:1 } });
    else if(appointment_type_id == '4')
      this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id,scrub_charge:1} });
    else
      this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,scrub_charge:1 } });

  }
  listSetting : any = {};
  listSettingFlag : boolean = false;
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('incomplete-list-setting')?this.shareData.getLocalData('incomplete-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    this.pagination.page = page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && this.listSetting['currentTab']){
      this.current_tab = this.listSetting['currentTab'];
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
    this.listSetting['pagination'] = this.pagination;
    this.listSetting['currentTab'] = this.current_tab;
    this.shareData.setLocalData('incomplete-list-setting',this.listSetting);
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

/******************************  INCOMPLETE CLAIMS EXCEL  **************************/

     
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
    if(this.IS_TABS_ENABLED()){
      if(this.current_tab == 'coding_errors'){
        paramObj.params['is_coding_error'] = '1';
      }else if(this.current_tab == 'other_errors'){
        paramObj.params['is_coding_error'] = '0';
      }
    }
    paramObj.params['isformatedResponse']=true;
    this.shareData.showHideLoader('show');
    this.billingService.exportIncompleteClaims(paramObj).subscribe(res=>{
    this.shareData.showHideLoader('hide');
    if(res['response']){
        this.toasterService.error(res['response']['msg']);
        return;
    }
    this.shareData.downloadFile(res,'Incomplete-Claims');
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
    }
/**************************************************/
  
 
ParseErrorMessage() {
    this.electronicClaimList.forEach(element => {
            
      var erros_list =[];
      if(element.missing_element_errors){
        Object.keys(element.missing_element_errors).forEach((val,key) => {
          if(val!='errors')
          {
            var claim_detail = new IncompleteClaimDetailComponent(
               this.router,
               this.shareData ,
               this.billingService,
               this.toasterService,
               this.modalService,
               );
            var res = claim_detail.getResponse(element.missing_element_errors[val]);
            if(res && res.length>0){
              res.forEach(element => {
                erros_list.push({
                  message : element.message,
                  component:element.component.component_name
                });
              });
              
            }
          }
        });
      }
      

      element['error_messages'] = erros_list;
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
            this.searchElectronicClaim(1,this.listSetting['search-params']);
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

  selectAll(){
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus=this.isSelectAll;
    var selected_count = 0;
    this.electronicClaimList.forEach(x => {
      if(this.isSelectAll && selected_count >= this.pagination.limit){
        return false;
      }else{
        x.selected = this.isSelectAll;
      }
      selected_count++;
    });
    if(this.isSelectAll && selected_count >= this.pagination.limit)
      this.toasterService.info("You can only select "+ this.pagination.limit+ " claims at once.");
    this.getSelectedClaims();  
}
selectClaim(Claims,$event){
  if($event.target.checked && this.electronicClaimList.filter(x => x.selected == true).length>=this.pagination.limit)
  {
      this.toasterService.info("You can only select "+ this.pagination.limit+ " claims at once.");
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
  openTab(screen)
  {
    this.current_tab = screen;
    if(this.current_tab == 'coding_errors'){
      this.advancedSearchParams['is_coding_error'] = '1';
    }else if(this.current_tab == 'other_errors'){
      this.advancedSearchParams['is_coding_error'] = '0';
    }
    this.searchElectronicClaim(1,this.listSetting['search-params']);
  }
  IS_TABS_ENABLED(){
    if(this.currentPracticeID == this.PracticeIDs.HELICASE_LLC || this.currentPracticeID == this.PracticeIDs.D_AND_G_MEDICAL || this.currentPracticeID == this.PracticeIDs.BANGALI_HEALTH_CARE){
      return false;
    }else{
      return true;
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
