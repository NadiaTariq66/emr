import { Component, OnInit, Input, ComponentFactoryResolver, ViewContainerRef } from '@angular/core';
import { api_params, AdvanceSearchTemplateService, ShareDataService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder } from '@angular/forms';
import { BillingService } from '../../billing.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-accepted-claims-listing',
  templateUrl: './accepted-claims-listing.component.html',
  styleUrls: ['./accepted-claims-listing.component.css']
})
export class AcceptedClaimsListingComponent implements OnInit {

  currentPracticeID = localStorage.getItem('current_practice_id');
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
  selectedIndex = -1;
  searchType : string = 'all';
  send_status = '1,3';
  submit_type = 'E,PE';
  acceptedClaimsList = [];
  isInstitutional = false;
  isInstitutionalEnableSubscription:Subscription = null;
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  btnQuickLinksStatus = false;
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
    response :'detailed',
    send_status : this.send_status,
    submit_type : this.submit_type,
    list_type : 'accepted'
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
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL'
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
      { 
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
      },
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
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
    this.subscribeInstitutionalPracticeStatus();
  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
    if(this.isInstitutionalEnableSubscription)
      this.isInstitutionalEnableSubscription.unsubscribe();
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
      this.searchAcceptedClaims();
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
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('list-setting',this.listSetting);
  }

  searchAcceptedClaims()
  {
    var paramObj = {
      params : {
        page :  this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response:'detailed',
        send_status : this.send_status,
        submit_type : this.submit_type,
        list_type : 'accepted'
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    this.acceptedClaimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta'] ? response['meta']['total'] : 0;
        if(response.data){
          this.acceptedClaimsList = response.data;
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

  editCharge(id,claim_id,appointment_type_id)
  {
    this.setListSettings(id);
    this.shareData.setLocalData('charge-open-from','accepted-claims');
    if(appointment_type_id == '2')
       this.router.navigate(['/billing/edit-charge'], { queryParams: { id: claim_id,isDental : true  } });
    else if(appointment_type_id == '4')
       this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: claim_id  } });
    else
       this.router.navigate(['/billing/edit-charge'], { queryParams: { id: claim_id  } });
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
        keyword : this.KeywordSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.KeywordSearchField)) : '',
        list_type : 'accepted'
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchBillingClaims(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      this.acceptedClaimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta'] ? response['meta']['total'] : 0;
        if(response.data){
          this.acceptedClaimsList = response.data;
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
        this.searchAcceptedClaims();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.pagination.collectionSize = res['meta']['total'];
        this.acceptedClaimsList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.acceptedClaimsList = [];
        this.toasterService.error(res.msg);
      }
    }
  }
  
  acceptedClaimsListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    if(this.searchType == 'all'){
      this.searchAcceptedClaims();
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchByKeyWord();
    }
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
   //#endregion
    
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
    let url = this.IsFirstLoad ? api_params.BILLING_CLAIM_EXCEL_URL+"?list_type=accepted&send_status="+ this.send_status + "&submit_type=" + this.submit_type : api_params.BILLING_CLAIM_EXCEL_URL;
     if(this.searchType == 'keyword'){
       this.advanceSearchFilters['keyword'] = this.KeywordSearchField;
     }else{
       delete this.advanceSearchFilters['keyword'];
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
       this.shareData.downloadFile(res,'Accepted-Claims');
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
      this.searchAcceptedClaims();
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    } 
  }
}
