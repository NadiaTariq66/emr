import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, Input } from '@angular/core';
import { api_params, AdvanceSearchTemplateService, ShareDataService, PatientService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, Validators } from '@angular/forms';
import { BillingService } from '../../billing.service';
import { Subscription } from 'rxjs';
import { IncompleteClaimDetailComponent } from '../../Electronic-Claims/incomplete-claim-detail/incomplete-claim-detail.component';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';

@Component({
  selector: 'app-rejected-claims-listing',
  templateUrl: './rejected-claims-listing.component.html',
  styleUrls: ['./rejected-claims-listing.component.css']
})
export class RejectedClaimsListingComponent implements OnInit {

  currentPracticeID= localStorage.getItem('current_practice_id');

  //#region " Private Properties "
  claim_id = "";
  model:any;
  searchForm:any;
  KeywordSearchField: string='';
  defaultSearch = false;
  defaultOptions : any = {};
  listSetting : any = {};
  listSettingFlag : boolean = false;
  showRestoreBtn : boolean = false;
  isDentalClaim = false;
  selectedIndex = -1;
  searchType : string = 'all';
  rejected_claim_status_ids = '7,8,9,26';
  send_status = '1,3,4';
  submit_type = 'E,PE';
  rejectedClaimsList = [];
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  btnQuickLinksStatus: boolean = false;
  isSelectAll: boolean = false;
  selectedClaimsList = [];
  selectMessage = "Please select a record first."; 
  infoMessage = ""; 
  appointment_type_id:string = '';
  isInstitutional = false;
  isInstitutionalEnableSubscription:Subscription = null;
  current_tab='other_rejections';
  chargeID : string='';
  selected_limit=10; 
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
    response :'detailed',
    list_type : 'rejected',
    billing_claim_status : this.rejected_claim_status_ids,
    send_status : this.send_status,
    submit_type : this.submit_type
  };
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_BILLING_CLAIMS_URL,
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
        label:'Claim Number',
        name:'claim_no',
        value:'',
        type:'text',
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
        name:'responsible_party',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL'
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
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
      {label:'Invalid Elements',name:'invalid_element_errors',value:'',type:'text'},
  ]};

  templateSubscription;
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  isPaginationCounterEnabled:boolean=false;
  //#endregion 

  //#region " Hook Ups "

  constructor(
    private toasterService : ToastrService,
    private advanceTemplateService: AdvanceSearchTemplateService ,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private router : Router,
    private modalService : NgbModal,
    private fb : FormBuilder,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private patientService : PatientService,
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
    this.subscribeDentalPracticeStatus();
    this.subscribeHoldClaimSubscribtion();
    this.initListSettings();
    this.setTemplateRefs();
    this.subscribeInstitutionalPracticeStatus();
    if(this.IS_TABS_ENABLED()){
      if(this.current_tab == 'coding_rejections'){
        this.advancedSearchParams['rejection'] = 'cpt';
      }else{
        delete this.advancedSearchParams['rejection'];
      }
    }
  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('rejected-claim-list-setting');
      this.listSettingFlag = false;
    }
    if(this.isdentalEnableSubscription){
      this.isdentalEnableSubscription.unsubscribe();
    }
    if(this.isInstitutionalEnableSubscription)
      this.isInstitutionalEnableSubscription.unsubscribe();
    if(this.isholdClaimEnabledSubscription){
      this.isholdClaimEnabledSubscription.unsubscribe();
    }
  }

  //#endregion 

  //#region " Private Methods Ups "
  isholdClaimEnabledSubscription : Subscription;
  isHoldClaimEnabled:boolean = false;
  subscribeHoldClaimSubscribtion(){
    this.isholdClaimEnabledSubscription = this.shareData.adminBillingSetting$.subscribe(obj=>{
      if(obj){
        this.isHoldClaimEnabled = obj['is_hold_claim_assignment']?obj['is_hold_claim_assignment']:false;
      }
    })
  }
  private setTemplateRefs(){

    this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
      this.searchOptions,
      this.resolver,
      this.containerRef)
      .subscribe(res=>{
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }

  initListSettings(){
    
    this.listSetting = this.shareData.getLocalData('rejected-claim-list-setting')?this.shareData.getLocalData('rejected-claim-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    this.pagination.currentPage = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.currentPage):this.pagination.currentPage;
    this.pagination.page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && limit){
      this.pagination.limit = limit;
    }
    if(this.listSetting && this.listSetting['currentTab']){
      this.current_tab = this.listSetting['currentTab'];
    }
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.KeywordSearchField = this.listSetting['keyword'];
      this.searchByKeyWord();

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = this.pagination.currentPage;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchRejectedClaims();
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
      this.listSetting['keyword'] = this.KeywordSearchField;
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
    this.shareData.setLocalData('rejected-claim-list-setting',this.listSetting);
  }
  public get PracticeIDs(): typeof PRACTICEIDs {
    return PRACTICEIDs; 
  }
  searchRejectedClaims(params=null)
  {
    var paramObj = {
      params : {
        page :  this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response:'detailed',
        send_status : this.send_status,
        submit_type : this.submit_type,
        billing_claim_status: this.rejected_claim_status_ids, // Only rejected claims
        list_type : 'rejected'
      }
    }
    if(params){
      for(let p in params){
         paramObj.params[p] = params[p];
      }
    }
    if(this.IS_TABS_ENABLED()){
      if(this.current_tab == 'coding_rejections'){
        paramObj.params['rejection'] = 'cpt';
      }else{
        delete paramObj.params['rejection'];
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    this.rejectedClaimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.rejectedClaimsList = response.data;
          this.ParseErrorMessage();
          this.setClaimsStatus(false);
        }
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
  }

  ParseErrorMessage () {

    this.rejectedClaimsList.forEach(element => {
            
      var erros_list =[];
      if(element.invalid_element_errors){
        element.invalid_element_errors = JSON.parse(element.invalid_element_errors);
        Object.keys(element.invalid_element_errors).forEach((val,key) => {
          if(val!='errors')
          {
            var claim_detail = new IncompleteClaimDetailComponent(
               this.router,
               this.shareData ,
               this.billingService,
               this.toasterService,
               this.modalService,
               );
            var res = claim_detail.getResponse(element.invalid_element_errors[val]);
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
   //#endregion 

   //#region " Helper Methods "

  editCharge(id,charge_id,appointment_type_id)
  {
    this.setListSettings(id);
    this.shareData.setLocalData('charge-open-from','rejected-claims');
    if(appointment_type_id == '2')
       this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,isDental : true  } });
    else if(appointment_type_id == '4')
       this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id  } });
    else
       this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id  } });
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


  viewClaimDetail(appointment_type_id,claim_id,popupRef){
    this.defaultSearch = false;
    this.setListSettings(claim_id);
    this.claim_id = claim_id;
    this.isDentalClaim = appointment_type_id == '2' ? true : false;
    this.appointment_type_id = appointment_type_id;
    this.model = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
  
  }

   //#endregion

  //#region " Keyword, Advance Search and Pagination"

  searchByKeyWord(reset:boolean = false)
  {
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      // this.resetPagination();
    }
    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response:'detailed',
        send_status : this.send_status,
        submit_type : this.submit_type,
        billing_claim_status: this.rejected_claim_status_ids,// Only rejected claims
        keyword : this.KeywordSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.KeywordSearchField)) : '',
        list_type : 'rejected'
      }
    }
    if(this.IS_TABS_ENABLED()){
      if(this.current_tab == 'coding_rejections'){
        paramObj.params['rejection'] = 'cpt';
      }else{
        delete paramObj.params['rejection'];
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      this.rejectedClaimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.rejectedClaimsList = response.data;
          this.ParseErrorMessage();
          this.setClaimsStatus(false);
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

  checkKeywordSearch(event)
  {
    if(this.KeywordSearchField=="" && event.key!="Enter"){
      this.searchByKeyWord();
    }
  }

  clearKeywordSearch(){
    this.KeywordSearchField="";
    this.searchByKeyWord();
  }

  getFormObject(formData){
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};

    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchRejectedClaims();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.pagination.collectionSize = res['meta']['total'];
        this.rejectedClaimsList = res.data;
        this.ParseErrorMessage();
        this.setClaimsStatus(false);
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.rejectedClaimsList = [];
        this.setClaimsStatus(false);
        this.toasterService.error(res.msg);
      }
    }
  }
  
  markedAsRebilled(claim_id){
    var paramObj = {
      params : {
        claim_id:  claim_id
      }
    }
    this.billingService.markAsIsRebilled(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code == 0) {
        this.toasterService.success(response.msg);
        if(response.data){
          if(this.model){
            this.model.close();
          }
        }
      }
      else if (response.code == -1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });  
  }
  rejectedClaimsListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    if(this.searchType == 'all'){
      this.searchRejectedClaims();
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchByKeyWord();
    }
  }

   //#endregion
   setComponentSettings(){
    this.searchOptions.fields.push({
      type:'lookup',
      name:'appointment_type_id',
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
      this.setComponentSettings();
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDentalEnabled = dentalStatus;
        if(dentalStatus){
          // this.setComponentSettings();
        }
      });
    }
    /******************************************************/


   reloadList(event)
   {
     if(event)
     {
      //  this.searchRejectedClaims();

      //In Order to Maintain Last Applied Search filters
      this.initListSettings();

     }
   }
   showErrorBtnOnPopup(evt){
    this.showRestoreBtn = evt;
   }

   markResolve(claim_id,popupRef){

    this.infoMessage = "Are you sure you want to mark this claim resolved?";
    var claim_ids=null;
    if(claim_id){
      claim_ids = claim_id;
    }
    else if(this.selectedClaimsList.length>0){
      claim_ids = this.selectedClaimsList.map(p=>p.id).join(',');
      if(this.selectedClaimsList.length>1)
      this.infoMessage = "Are you sure you want to mark these claims resolved?";
    }
    
    if(claim_ids){

      var paramObj = {
        claim_id:  claim_ids
      }

      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='yes'){
          this.shareData.showHideLoader('show');
          this.billingService.markAsResolved(paramObj).subscribe(res=>{
            this.shareData.showHideLoader('hide');
            var response = res['response'];
            if(response.code == 0) {
              this.toasterService.success(response.msg);
              // this.rejectedClaimsList = this.rejectedClaimsList.filter(p=> claim_ids.split(',').indexOf(p.id)<0);
              // this.setClaimsStatus(false);
              this.initListSettings();
            }
            else if (response.code == -1){
              this.toasterService.error(response.msg);
            }
          },err=>{
            this.toasterService.error(err.message);
          });  
        }
      });

    }
    else{
      this.toasterService.info(this.selectMessage);
    }
    
   }

   
  selectAll() {
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus = this.isSelectAll;
    if (this.isSelectAll)
      this.setClaimsStatus(true);
    else
      this.setClaimsStatus(false);

  }

  selectClaim(Claim, $event) {
    if($event.target.checked && this.rejectedClaimsList.filter(x => x.selected == true).length>=this.selected_limit)
    {
       this.toasterService.info("You can only select "+ this.selected_limit+ " claims at once.");
       $event.target.checked = false;
       return false;
    }
    Claim.selected = !Claim.selected;
    
    if (this.rejectedClaimsList.length == this.getClaimsByStatus(true).length)
      this.isSelectAll = true;
    else
      this.isSelectAll = false;

    if (this.getClaimsByStatus(true).length > 0) {

      this.btnQuickLinksStatus = true;
    }
    else {
      this.btnQuickLinksStatus = false;
    }

    this.getSelectedClaims();
  }

  setClaimsStatus(selected) {
    var selected_count = 0;
    this.rejectedClaimsList.forEach(x => {
      if(selected && selected_count >= this.selected_limit){
        return false;
      }else{
        x.selected = selected;
      }
      selected_count++;
    });
    this.getSelectedClaims();
    if(selected && selected_count >= this.selected_limit)
     this.toasterService.info(this.selected_limit + " claims are selected.");
  }


  getSelectedClaims() {
    // get selected Claims.
    this.selectedClaimsList = this.getClaimsByStatus(true);
  }

  getClaimsByStatus(selected) {
    var result = [];
    this.rejectedClaimsList.forEach(element => {
        if (element.selected == selected) {
          result.push(element);
        }
    });

    return result;
  }
      /**************************************************
          Institutional MODULDE STATUS SUBSCRIPTION
      **************************************************/
      subscribeInstitutionalPracticeStatus(){
        this.isInstitutionalEnableSubscription = this.shareData.institutionalModuleStatusObs.subscribe(institutionalStatus=>{
          this.isInstitutional = institutionalStatus;

          this.searchOptions.fields.filter(x=>x.name=="appointment_type_id")[0].api.excluded_items = this.isInstitutional ? '' : '4';
        });
      }
      /******************************************************/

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
    let url = this.IsFirstLoad ? api_params.GET_BILLING_CLAIMS_URL+"?list_type=rejected&send_status="+ this.send_status + "&submit_type=" + this.submit_type + "&billing_claim_status=" + this.rejected_claim_status_ids : api_params.GET_BILLING_CLAIMS_URL;
    if(this.searchType == 'keyword' && this.KeywordSearchField){
      this.advanceSearchFilters['keyword'] = this.KeywordSearchField;
    }
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob',
    }
    if(this.IS_TABS_ENABLED()){
      if(this.current_tab == 'coding_rejections'){
        paramObj.params['rejection'] = 'cpt';
      }else{
        delete paramObj.params['rejection'];
      }
    }
    paramObj.params['isformatedResponse'] = true;
    paramObj.params['is_excel'] = 1;
    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj,url).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Rejected-Claims');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }

  openChargeDetail(item, popupRef)
  {
    this.chargeID = item.billing_charge_id;
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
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
    if(this.searchType != 'advanced'){
      this.searchRejectedClaims();
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
   openTab(screen)
  {
    this.current_tab = screen;
    if(this.current_tab == 'coding_rejections'){
      this.advancedSearchParams['rejection'] = 'cpt';
    }else{
      delete this.advancedSearchParams['rejection'];
    }
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
    if(this.listSetting['search-params']){
      this.listSetting['search-params']['page'] = 1;
    }
    this.searchRejectedClaims(this.listSetting['search-params']);
  }
  IS_TABS_ENABLED(){
    if(this.currentPracticeID == this.PracticeIDs.HELICASE_LLC || this.currentPracticeID == this.PracticeIDs.D_AND_G_MEDICAL || this.currentPracticeID == this.PracticeIDs.BANGALI_HEALTH_CARE){
      return false;
    }else{
      return true;
    }
  }
  modalRef: NgbModalRef;
  claimStatusFormSubmitted = false;
  providerListing=[];
  updateClaimStatusForm = this.fb.group({
    biling_charges : ['',[]],
    assigned_user_id  : [null,[Validators.required]],
    billing_claim_status : [null,[]],
    reason : ['',[Validators.required]],
  });
  holdClaimStatusList = [{
    title: "Hold Claim",
    option_id: "5"
  }];
  openBulkClaimStatusPopup(popupRef){
    let charges = [];
    this.selectedClaimsList.forEach(element => {
      if(element['selected'] && element['id']){ 
        charges.push({
          billing_charge_id : element['billing_charge_id'],
          pid : element['pid']
        });
      }
    });
    if(charges.length>0){
      this.getFollowUpActionsUtility();
      this.updateClaimStatusForm.get('billing_claim_status').setValue('5');
      this.updateClaimStatusForm.get('billing_claim_status').disable();
      this.claimStatusFormSubmitted = false;
      this.updateClaimStatusForm.get('biling_charges').setValue(charges);
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    }else{
      this.toasterService.error("Atleast one claim must be selected");
    }
  }

  updateClaimStatus(){
    this.claimStatusFormSubmitted = true;
    if(this.updateClaimStatusForm.valid){
      var obj = Object.assign({}, this.updateClaimStatusForm.getRawValue());
      this.shareData.showHideLoader('show');
      this.billingService.updateClaimStatusesInBulk(obj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          this.toasterService.success("Claim statuses updated successfully.");
          if(this.modalRef){
            this.modalRef.close();
            this.updateClaimStatusForm.get('reason').reset();
            this.updateClaimStatusForm.get('assigned_user_id').reset(null);
            this.searchRejectedClaims(this.listSetting['search-params']);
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
