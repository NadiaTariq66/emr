import { Component, OnInit, ViewContainerRef, ComponentFactoryResolver, OnDestroy, Input } from '@angular/core';
import { api_params, ShareDataService, AdvanceSearchTemplateService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-missing-claims',
  templateUrl: './missing-claims.component.html',
  styleUrls: ['./missing-claims.component.css']
})
export class MissingClaimsComponent implements OnInit {

  
  //#region " Private Properties "
  currentPracticeID = localStorage.getItem('current_practice_id');

  @Input('type') ClaimType = 'professional';
  @Input('isDentalEnabled') isDentalEnabled = null;
  
  searchForm:any;
  KeywordSearchField: string='';
  defaultSearch = false;
  searchType : string = 'all';
  defaultOptions : any = {};
  selectedIndex = -1;
  claimsList = [];
  selectedClaimsList = [];
  btnQuickLinksStatus : boolean = false; 
  isSelectAll : boolean = false;
  send_status = '1,3';
  submit_type = 'E,PE';
  listSetting : any = {};
  listSettingFlag : boolean = false;
  chargeID : string='';
  selected_limit=30;
  isPaginationCounterEnabled:boolean=false;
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
    page:this.pagination.page,
    limit:this.pagination.limit,
    response :'detailed'
  };

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_BILLING_CLAIMS_URL+"?list_type=missing_acknowledgement&send_status="+ this.send_status + "&submit_type=" + this.submit_type ,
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
      // { 
      //   label:'Plan',
      //   name:'plan_id',
      //   value:'',
      //   type:'template',
      //   template_name:'planSearch',
      //   isDental: this.router.url.indexOf('billing/missing-responses-claims/dental')>-1 ? true : false,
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
      { label:'Claim Amount',name:'claim_amount',value:'',type:'number' },
      {
        type:'combo',
        name:'dates',
        label:'Last Billed Date(s)',
        fields:{
          from_date:{name:'billed_from',label:'Last Billed From', type:'datepicker'},
          to_date:{name:'billed_to',label:'Last Billed To', type:'datepicker',disabled : true}
        },
      },
      {label:'Claim No',name:'claim_no',value:'',type:'text'},
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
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
  ],is_multiple_dates:true};

  templateSubscription;
  //#endregion 

  //#region " Hook Ups "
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
    private toasterService : ToastrService,
    private advanceTemplateService: AdvanceSearchTemplateService ,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private router : Router,
    private modalService : NgbModal,
    private fb : FormBuilder,
    private shareData : ShareDataService,
    private billingService : BillingService,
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
    if(this.isDentalEnabled)
    {
      this.searchOptions.url = this.searchOptions.url + "&appointment_type_id=" + (this.ClaimType == 'dental' ? 2 : this.ClaimType == 'institutional' ? 4 : 1)+"";
    }
    else{
      this.searchOptions.url = this.searchOptions.url + "&appointment_type_id=1";
    }

    this.initListSettings();
    this.setTemplateRefs();

  }

  //#endregion 

  //#region " Private Methods Ups "
   initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    this.pagination.currentPage = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.currentPage):this.pagination.currentPage;
    this.pagination.page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && limit){
      this.pagination.limit = limit;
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
      this.searchClaims();
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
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

  searchClaims()
  {
    var paramObj = {
      params : {
        page :  this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response:'detailed',
        send_status : this.send_status,
        submit_type : this.submit_type,
        list_type:'missing_acknowledgement',
        appointment_type_id :  this.ClaimType == 'dental' ? 2 : this.ClaimType == 'institutional' ? 4 : 1,
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    this.claimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.claimsList = response.data;
          this.claimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
          this.setSelectedClaims();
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

  editCharge(id,charge_id,appointment_type_id)
  {
    this.setListSettings(id);
    //this.searchClaims();
    // if(this.isDentalEnabled){

      if(appointment_type_id == '2') {
        this.shareData.setLocalData('charge-open-from','missing-dental-claims');
        this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,isDental : true } });
      }else if(appointment_type_id == '4') {
        this.shareData.setLocalData('charge-open-from','missing-institutional-claims');
        this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id } });
      }
      else {
        this.shareData.setLocalData('charge-open-from','missing-professional-claims');
        this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id } });
      }

  //  }
  //  else{
  //     this.shareData.setLocalData('charge-open-from','missing-responses-claims');
  //     this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id } });
  //  }

  }

  selectAll()
   {
      this.isSelectAll = !this.isSelectAll;
      this.btnQuickLinksStatus=this.isSelectAll;
      if(this.isSelectAll)
        this.setClaimsStatus(true);
      else
        this.setClaimsStatus(false);

      this.getSelectedClaims();
   }
   selectClaim(claim, $event)
   {
    if($event.target.checked && this.claimsList.filter(x => x.selected == true).length>=this.selected_limit)
    {
        this.toasterService.info("You can only select "+ this.selected_limit+ " missing claims at once.");
        $event.target.checked = false;
        return false;
    }
    claim.selected = !claim.selected;
    
    if(this.claimsList.length == this.claimsList.filter(x => x.selected == true).length)
      this.isSelectAll=true;
    else
      this.isSelectAll=false;

    if(this.claimsList.filter(x => x.selected == false).length > 0 )
      this.btnQuickLinksStatus=true;
      else
      this.btnQuickLinksStatus=false;

    this.getSelectedClaims();
  }
  setClaimsStatus(selected) {
    var selected_count = 0;
    this.claimsList.forEach(x => {
      if(selected && selected_count >= this.selected_limit){
        return false;
      }else{
        x.selected = selected;
      }
      selected_count++;
    });
    this.getSelectedClaims();
    if(selected && selected_count >= this.selected_limit)
     this.toasterService.info(this.selected_limit + " missing claims are selected.");
  }
  setSelectedClaims()
  {
    this.isSelectAll=false;
    this.claimsList.map(x =>x.selected = false);
  }

  reLoadSearch(event)
  {
    if(event['IsReload'])
      this.searchClaims();
  }

  getSelectedClaims()
   {
     // get selected Claims.
     this.selectedClaimsList = this.claimsList.filter(x=>x.selected == true);
     this.selectedClaimsList.map(x=>x["billing_claim_id"] = x["id"]);
     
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
        send_status: this.send_status,
        submit_type : this.submit_type,
        list_type:'missing_acknowledgement',
        appointment_type_id :  this.ClaimType == 'dental' ? 2 : this.ClaimType == 'institutional' ? 4 : 1,
        keyword : this.KeywordSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.KeywordSearchField)) : '',
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      this.claimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.claimsList = response.data;
          this.claimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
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

  getAdvancedSearchResults(res){

    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchClaims();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
        }
        this.pagination.collectionSize = res['meta']['total']
        this.claimsList = res.data;
        this.claimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
        this.setSelectedClaims();
        this.pagination.page = res['meta']['page'];
      }else if(res.code == -1){
        this.claimsList = [];
        this.toasterService.error(res.msg);
      }
    }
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

  claimsListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    if(this.searchType == 'all'){
      this.searchClaims();
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchByKeyWord();
    }
  }

  //#endregion 
  ngOnDestroy(){
    
  }
  setDentalSettings(){
    this.searchOptions.fields.push({
      type:'lookup',
      name:'appointment_type_id',
      label:'Type',
      options: [],
      lookupUrl:'GET_UTILITIES_APPOINTMENT_TYPES_URL',
      params:{
        cache : true
      }
    },)
  }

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
    let url = api_params.GET_BILLING_CLAIMS_URL+"?list_type=missing_acknowledgement&send_status="+ this.send_status + "&submit_type=" + this.submit_type;
    if(this.searchType == 'keyword' && this.KeywordSearchField){
      this.advanceSearchFilters['keyword'] = this.KeywordSearchField;
    }
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob',
    }
    paramObj.params['isformatedResponse'] = true;
    paramObj.params['appointment_type_id'] = this.ClaimType == 'dental' ? 2 : this.ClaimType == 'institutional' ? 4 : 1;
    paramObj.params['is_excel'] = 1;
    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj,url).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Missing-Responses-Claims');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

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
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('list-setting',this.listSetting);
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
      this.searchClaims();
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
}
