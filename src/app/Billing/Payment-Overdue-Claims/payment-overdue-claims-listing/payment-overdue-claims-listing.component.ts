import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy } from '@angular/core';
import { environment, pagination_setting } from 'src/environments/environment';
import { api_params, AdvanceSearchTemplateService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder } from '@angular/forms';
import { BillingService } from '../../billing.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-payment-overdue-claims-listing',
  templateUrl: './payment-overdue-claims-listing.component.html',
  styleUrls: ['./payment-overdue-claims-listing.component.css']
})
export class PaymentOverdueClaimsListingComponent implements OnInit,OnDestroy {

    //#region " Private Properties "
    currentPracticeID = localStorage.getItem('current_practice_id');
    searchForm:any;
    KeywordSearchField: string='';
    defaultSearch = false;
    defaultOptions : any = {};
    listSetting : any = {};
    listSettingFlag : boolean = false;
    selectedIndex = -1;
    searchType : string = 'all';
    send_status_ids = '1,3';
    submit_type = 'E,PE';
    overdueClaimsList = [];
    chargeID : string='';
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
      response :'detailed'
    };
  
    searchOptions:any = {
      clearForm:0,
      url:api_params.GET_BILLING_CLAIMS_URL+"?list_type=overdue&send_status="+ this.send_status_ids + "&submit_type=" + this.submit_type, // Only overdue claims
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
          }
        },
        {
          type:'combo',
          name:'dates',
          label:'Last Response Date(s)',
          fields:{
            from_date:{name:'response_date_from',label:'Last Response Date From', type:'datepicker'},
            to_date:{name:'response_date_to',label:'Last Response Date To', type:'datepicker',disabled : true}
          }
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
    path: string[] = [];
    order : Array<any> =[]; //Asc on first click
  
    //#endregion 
  
    //#region " Hook Ups "
    btnQuickLinksStatus = false;
    isPaginationCounterEnabled:boolean=false;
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
      this.initListSettings();
      this.setTemplateRefs();
    }
  
    ngOnDestroy(){
      if(this.templateSubscription){
        this.templateSubscription.unsubscribe();
      }
      if(!this.listSettingFlag){
        this.shareData.clearLocalData('list-setting');
        this.listSettingFlag = false;
      }
      if(this.isdentalEnableSubscription){
        this.isdentalEnableSubscription.unsubscribe();
      }
      if(this.isInstitutionalEnableSubscription){
        this.isInstitutionalEnableSubscription.unsubscribe();
      }
    }
  
    //#endregion 
  
    //#region " Private Methods Ups "
  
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
        this.searchOverdueClaims();
      }
      if(this.listSetting && this.listSetting['orderBy']){
        var order = this.listSetting['orderBy'];
        this.sortTable(order.property,order.order);
  
      }
      this.subscribeDentalPracticeStatus();
      this.subscribeInstitutionalPracticeStatus();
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
  
    searchOverdueClaims()
    {
      var paramObj = {
        params : {
          page :  this.pagination.currentPage,
          start : '0',
          limit : this.pagination.limit,
          list_type:'overdue',
          response:'detailed',
          submit_type : this.submit_type,
          send_status: this.send_status_ids,// Only Overdue claims
        }
      }
      this.shareData.showHideLoader('show');
      this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      this.overdueClaimsList = [];
        if(response.code==0){
          this.pagination.collectionSize = response['meta']['total'];
          if(response.data){
            this.overdueClaimsList = response.data;
            this.overdueClaimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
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
       this.shareData.setLocalData('charge-open-from','payment-overdue-claims');
       if(appointment_type_id == '2')
          this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id ,isDental : true } });
       else if(appointment_type_id == '4')
          this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id  } });
       else
          this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id } });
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
    
    setSelectedClaims()
    {
      this.overdueClaimsList.map(x =>x.selected = false);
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
          list_type:'overdue',
          submit_type : this.submit_type,
          send_status: this.send_status_ids,// Only Overdue claims
          keyword : this.KeywordSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.KeywordSearchField)) : '',
        }
      }
      this.shareData.showHideLoader('show');
      this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
        var response = res['response'];
      this.shareData.showHideLoader('hide');
        this.overdueClaimsList = [];
        if(response.code==0){
          this.pagination.collectionSize = response['meta']['total']
          if(response.data){
            this.overdueClaimsList = response.data;
            this.overdueClaimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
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
          this.searchOverdueClaims();
        }else if(res.code == 0){
          if(this.searchType != 'advanced'){
            this.searchType = 'advanced';
            this.pagination.page = 1
            this.pagination.currentPage = 1
  
          }
          this.pagination.collectionSize = res['meta']['total'];
          this.overdueClaimsList = res.data;
          this.overdueClaimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
          this.setSelectedClaims();
          this.pagination.page = res['meta']['page'];
          this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
        }else if(res.code == -1){
          this.overdueClaimsList = [];
          this.toasterService.error(res.msg);
        }
      }
    }
  
    overdueClaimsListingPage(pageNo){
      this.pagination.currentPage = pageNo;
      if(this.searchType == 'all'){
        this.searchOverdueClaims();
      }else if(this.searchType == 'advanced'){
        this.advancedSearchParams.page = pageNo;
        this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
      }else if(this.searchType == 'keyword'){
        this.searchByKeyWord();
      }
    }
  
     //#endregion
     setDental_Institutional_Settings(){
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
    /**************************************************
              DENTAL MODULDE STATUS SUBSCRIPTION
       **************************************************/
      isdentalEnableSubscription:Subscription = null;
      isDentalEnabled : boolean = false;
      subscribeDentalPracticeStatus(){
        this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
          this.isDentalEnabled = dentalStatus;
          if(dentalStatus && this.searchOptions.fields.filter(x=>x.name=="appointment_type_id").length == 0){
            this.setDental_Institutional_Settings();
          }
        });
      }
      /******************************************************/

      /**************************************************
            Institutional MODULDE STATUS SUBSCRIPTION
     **************************************************/
            isInstitutionalEnableSubscription:Subscription = null;
            isInstitutionalEnabled : boolean = false;
            subscribeInstitutionalPracticeStatus(){
              this.isInstitutionalEnableSubscription = this.shareData.institutionalModuleStatusObs.subscribe(institutionalStatus=>{
                this.isInstitutionalEnabled = institutionalStatus;
                if(institutionalStatus && this.searchOptions.fields.filter(x=>x.name=="appointment_type_id").length == 0){
                  this.setDental_Institutional_Settings();
                }
              });
            }
            /******************************************************/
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
    let url = api_params.GET_BILLING_CLAIMS_URL+"?list_type=overdue&send_status="+ this.send_status_ids + "&submit_type=" + this.submit_type;
    if(this.searchType == 'keyword' && this.KeywordSearchField){
      this.advanceSearchFilters['keyword'] = this.KeywordSearchField;
    }
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob',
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
      this.shareData.downloadFile(res,'Payment-Overdue-Claims');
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
    if(this.searchType != 'advanced'){
      this.searchOverdueClaims();
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  popupSettings : any = {};
  pid = "";
  openFollowUpNotes(popupRef,chargeId,pid)
  {
    this.chargeID = chargeId;
    this.pid = pid;
    this.popupSettings.PopUpmodal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }

  onFollowUpUpdate(event)
  {
    this.searchOverdueClaims();
  }
  get IS_DESTINY_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && this.currentPracticeID=='1242')){
      return true;
    }else{
      return false;
    }
  }
}
