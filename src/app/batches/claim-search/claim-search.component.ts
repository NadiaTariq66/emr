import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, Input, TemplateRef, ViewChild } from '@angular/core';
import { api_params, AdvanceSearchTemplateService, ShareDataService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { BillingService } from 'src/app/Billing/billing.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';
import { Practice } from 'src/app/shared/models/Practice';

@Component({
  selector: 'app-claim-search',
  templateUrl: './claim-search.component.html',
  styleUrls: ['./claim-search.component.css']
})
export class ClaimSearchComponent implements OnInit {
  current_practice_id = localStorage.getItem('current_practice_id');
  //#region " Private Properties "
  searchForm:any;
  KeywordSearchField: string='';
  defaultSearch = false;
  defaultOptions : any = {};
  listSetting : any = {};
  listSettingFlag : boolean = false;
  selectedIndex = -1;
  searchType : string = 'all';
  claimsList = [];
  isInstitutional = false;
  isDental = false;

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
        type:'combo',
        name:'dates',
        label:'Submission Date(s)',
        fields:{
          from_date:{name:'last_billed_from',label:'Submission Date From', type:'datepicker'},
          to_date:{name:'last_billed_to',label:'Submission Date To', type:'datepicker',disabled : true}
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
        type:'lookup',
        name:'billing_claim_status',
        label:'Claim Status',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
        api : {
          multiple : true,
        }
      },
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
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
      type:'lookup',
      name:'sub_category',
      label:'Managed Care Plan Type',
      options: [],
      lookupUrl: 'GET_MCR_PLAN_TYPE_URL',
      model : 'option_id'
    },
    {
      type:'lookup',
      name:'appointment_type_id',
      label:'Charge Type',
      options: [],
      lookupUrl:'GET_UTILITIES_APPOINTMENT_TYPES_URL',
      api : {
        excluded_items : '',
        multiple : true,
      },
    },
  ]};

  templateSubscription;
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  eobParameters: any = {
    era_claim_ids : '',
    screen:'era_listing',
    trace_no:'',
    era_status: '',
    is_denied : '',
    // era_status: this.eraSettings.era_status,
    // is_denied : this.eraSettings.is_denied,
  };
  @ViewChild('hcfaPopup') hcfaPopup : TemplateRef<any>;
  @ViewChild('hcfaStatusAlertPopup') hcfaStatusAlertPopup : TemplateRef<any>;
  hcfa_errors_list = [];
  hcfa_pdf_url = '';
  is_preview = 1;
  hcfa_pdf_uuid = '';
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  claim_id = 0;
  urlSubscription : Subscription;
  pid = '';

  isAnyClaimToSelect : boolean = false;
  PopUpTitle="HCFA 1500";
  isInstitutionalEnableSubscription:Subscription = null;
  isSelectAll : boolean = false;
  ViewHCFAOptionTitle="View HCFA";
  isAllProfessionalClaimSelected = false;
  isAllInstitutionalClaimSelected = false;
  //#endregion 

  //#region " Hook Ups "

  constructor(
    private toasterService : ToastrService,
    private advanceTemplateService: AdvanceSearchTemplateService ,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private router : Router,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private modalService : NgbModal,
    private shareAPI : ShareAPIService,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    if(this.router.url.indexOf('/patient/')>-1 && this.router.url.indexOf('/batch/')>-1) {
      
      // this.pid = localStorage.getItem('pid');
      this.urlSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
      });
      const pidField = this.searchOptions.fields.find(x => x.name === 'pid');
      if (pidField) {
        const pidIndex = this.searchOptions.fields.indexOf(pidField);
        this.searchOptions.fields.splice(pidIndex, 1);

        this.advancedSearchParams['pid'] = this.pid;
        this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
      }
      
    }


    this.subscribeCurrentPractice();
    this.subscribeFinancialClassStatus();
    this.initListSettings();
    this.setTemplateRefs();
  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('claim-list-setting');
      this.listSettingFlag = false;
    }
    if(this.currentPracticeSubscription){
      this.currentPracticeSubscription.unsubscribe();
    }
    if(this.urlSubscription){
      this.urlSubscription.unsubscribe();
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
    
    this.listSetting = this.shareData.getLocalData('claim-list-setting')?this.shareData.getLocalData('claim-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.currentPage):this.pagination.currentPage;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.KeywordSearchField = this.listSetting['keyword'];
      this.searchByKeyWord(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchClaims(page);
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
    this.shareData.setLocalData('claim-list-setting',this.listSetting);
  }

  searchClaims(currPage = 1)
  {
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page :  this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response:'detailed',
        is_edi_required:true,
      }
    }
    if(this.pid){
      paramObj.params['pid'] = this.pid;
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
          if(this.claimsList.length>0){
            this.isAnyClaimToSelect = true;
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

   //#endregion 

   //#region " Helper Methods "

  editCharge(id,charge_id,appointment_type_id)
  {
    this.setListSettings(id);
    if(this.pid){
      this.shareData.setLocalData('charge-open-from','patient-batches-claims-search');
    }else{
      this.shareData.setLocalData('charge-open-from','claims-search');
    }
    if(appointment_type_id == '2'){
      if(this.pid){
        this.router.navigate(['/patient/'+ this.pid +'/billing/edit-charge'], { queryParams: { id: charge_id, isDental: true } });
      }else{
       this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,isDental : true  } });
      }
    }else if(appointment_type_id == '4'){
      if(this.pid){
        this.router.navigate(['/patient/'+ this.pid +'/billing/edit-institutional-charge'], { queryParams: { id: charge_id } });
      }else{
        this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id  } });
      }
    }else{
      if(this.pid){
         this.router.navigate(['/patient/'+ this.pid +'/billing/edit-charge'], { queryParams: { id: charge_id } });
      }else{ 
        this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id  } });
      }  
    }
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

  searchByKeyWord(currPage = 1)
  {
    this.pagination.page = currPage;
    this.pagination.currentPage = currPage;
    if(this.searchType != 'keyword'){
      this.searchType = 'keyword';
      // this.resetPagination();
    }
    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response:'detailed',
        is_edi_required:true,
        keyword : this.KeywordSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.KeywordSearchField)) : '',
      }
    }
    if(this.pid){
      paramObj.params['pid'] = this.pid;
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
          if(this.claimsList.length>0){
            this.isAnyClaimToSelect = true;
          }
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
        this.searchClaims();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.claimsList = res.data;
        if(this.claimsList.length>0){
          this.isAnyClaimToSelect = true;
        }
        if(res.data) {
          this.pagination.collectionSize = res['meta']['total'];
          this.pagination.page = res['meta']['page'];
        }
        
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.claimsList = [];
        this.toasterService.error(res.msg);
        this.isAnyClaimToSelect = false;
      }
    }
  }
  
  claimsListingPage(pageNo){
    //this.pagination.currentPage = pageNo;
    if(this.searchType == 'all'){
      this.searchClaims(pageNo);
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchByKeyWord(pageNo);
    }
  }

  viewEOBDetail(popupRef, era_claim_id) {

    if(era_claim_id && era_claim_id.length>0){
      this.eobParameters.era_claim_ids = era_claim_id.join(",");

      if (this.eobParameters.era_claim_ids && this.eobParameters.era_claim_ids.split(',').length > 0)
        this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
      else
        this.toasterService.info("No EOB attached with this Claim");
    }else{
      this.toasterService.info("No EOB attached with this Claim");
    }
    
  }


  current_appointment_type_id = '';
  HCFASelectedClaims = null;
  generateHCFA(claim,is_preview = 1){
    let claims = [];
    let appointment_type_id = '';
    if(claim){
      claims.push(claim.id);
      appointment_type_id = claim.appointment_type_id;
    }else{
      this.claimsList.forEach(element => {
        if(element['selected'] && element['id']){
          claims.push(element['id']);
          if(!appointment_type_id){
            appointment_type_id = element.appointment_type_id;
          }
        }
      });
    }
    if(claims && claims.length>0){
      this.PopUpTitle = appointment_type_id == '4' ? 'UB04' : this.PopUpTitle;
      this.current_appointment_type_id = appointment_type_id;
      this.HCFASelectedClaims = claims.join(',');
      this.shareAPI.getHCFA(null,this.HCFASelectedClaims,is_preview,appointment_type_id).then(res=>{
        this.hcfa_response(res,is_preview);
      }).catch(err=>{
        this.toasterService.error(err.message);
      });
    }else{
      this.toasterService.info("Please select any claim.");
    }

  }

  hcfa_response(res,is_preview){

    if(!res.is_error){
     this.hcfa_errors_list = res.hcfa_errors_list;
     this.hcfa_pdf_url = res.pdf_url;
     this.is_preview = is_preview;
     this.hcfa_pdf_uuid = res.pdf_uuid;

     if(this.hcfa_errors_list.length > 0 && !res.pdf_url){
       this.modalService.open(this.hcfaStatusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
     }
     else if(res.pdf_url){
       this.modalService.open(this.hcfaPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size:'lg',windowClass: 'md-modal-window' });
     }
     if(is_preview == 0)
        this.initListSettings();
    }
  }


  viewFile(claim,popupRef)
  {
    if(claim.edi_837_string)
    {
      this.popupSettings.EDIString = claim.edi_837_string;
      this.popupSettings.Title = 'View EDI File';
      this.popupSettings.modal =  this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    }
    else
    {
      this.toasterService.info('No EDI file found.');
    }
    
  }

  viewDeail(claim_id,popupRef){

    this.claim_id = claim_id;
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false , size:'lg'});
  
  }
  eobAttachedClaimID = '';
  eobAttachedBillingChargeID = '';
  viewEOBAttachments(popupRef,claimID,billingChargeID){
    this.eobAttachedClaimID = claimID;
    this.eobAttachedBillingChargeID = billingChargeID;
    this.modalService.open(popupRef,{size:'lg'});
  }

    /***********************************************
                  EXPORT IN CSV
     **********************************************/
    btnQuickLinksStatus : boolean = false;
    advanceSearchFilters = {};
    exportAsCSV(){
      let paramObj = {
        params : Object.assign({},this.advanceSearchFilters),
        responseType:'blob',
      }
      paramObj.params['response'] = 'detailed';
      paramObj.params['is_edi_required'] = true;
      paramObj.params['isformatedResponse'] = true;
      if(this.searchType=='keyword'){
          paramObj.params['keyword'] = this.KeywordSearchField;
        }
      
      this.shareData.showHideLoader('show');
      this.billingService.exportBillingClaimsInExcel(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.shareData.downloadFile(res,'Billing Claims');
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
   //#endregion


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
     /**************************************************
            CURRENT PRACTICE STATUS SUBSCRIPTION
  **************************************************/
    currentPracticeSubscription : Subscription;
    currentPractice : Practice = null;
    subscribeCurrentPractice(){
      this.currentPracticeSubscription = this.shareData.currentPractice$.subscribe(currPractice=>{
        if(this.currentPractice && this.currentPractice.id != currPractice.id){
          return;
        }
        this.currentPractice = currPractice;

        if(this.currentPractice){
          this.isInstitutional = this.currentPractice['is_institutional'];
          this.isDental = this.currentPractice['is_dental'];
          if(!this.isInstitutional && !this.isDental){
            this.searchOptions.fields.filter(x=>x.name=="appointment_type_id")[0].api.excluded_items = '2,4';
          }else if(this.isInstitutional && !this.isDental){
            this.searchOptions.fields.filter(x=>x.name=="appointment_type_id")[0].api.excluded_items = '2';
          }else if(!this.isInstitutional && this.isDental){
            this.searchOptions.fields.filter(x=>x.name=="appointment_type_id")[0].api.excluded_items = '4';
          }
        }
      })
    }
  /******************************************************/
  selectAll(){
    this.ViewHCFAOptionTitle = "View HCFA";
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus=this.isSelectAll;
    var selected_count = 0;
    if(this.isSelectAll){
      this.claimsList.forEach(element => {
        if(element['id']){
          if(selected_count >= this.pagination.limit){
            return false;
          }
          else{
            element.selected = true
          }
          selected_count++;
        }
      });
    }
    else{
      this.claimsList.filter(x => x.id).map(x =>x.selected = false);
    }
    if(this.isSelectAll && selected_count >= this.pagination.limit){
      this.toasterService.info(this.pagination.limit + " claims are selected.");
    }
    if(this.claimsList.filter(x=>x.appointment_type_id == 1 && x.selected==true).length == this.claimsList.filter(x => x.selected == true).length){
      this.isAllProfessionalClaimSelected = true;
    }else{
      this.isAllProfessionalClaimSelected = false;
    }
    if(this.claimsList.filter(x=>x.appointment_type_id == 4 && x.selected==true).length == this.claimsList.filter(x => x.selected == true).length){
      this.isAllInstitutionalClaimSelected = true;
    }else{
      this.isAllInstitutionalClaimSelected = false;
    }
    if(this.claimsList.filter(x => x.selected == true).length>0){
      if(this.isAllInstitutionalClaimSelected){
        this.ViewHCFAOptionTitle = "View UB04";
      }else if(this.isAllProfessionalClaimSelected){
        this.ViewHCFAOptionTitle = "View HCFA";
      }
    }

  }
  selectClaim(claim,evt){
    debugger
    this.ViewHCFAOptionTitle = "View HCFA";
    if(evt.target.checked && this.claimsList.filter(x => x.selected == true).length>=this.pagination.limit){
      this.toasterService.info("You can only select "+ this.pagination.limit+ " claims at once.");
      evt.target.checked = false;
      return false;
    }
    claim.selected = !claim.selected;
    if(this.claimsList.filter(x => x.id).length == this.claimsList.filter(x => x.id  && x.selected == true).length){
      this.isSelectAll=true;
    }else{
      this.isSelectAll=false;
    }

    if(this.claimsList.filter(x => x.id).length == this.claimsList.filter(x => (x.id  && x.selected == false)).length){
      this.btnQuickLinksStatus=false;
    }else{
      this.btnQuickLinksStatus=true;
    }
    if(this.claimsList.filter(x=>x.appointment_type_id == 1 && x.selected==true).length == this.claimsList.filter(x => x.selected == true).length){
      this.isAllProfessionalClaimSelected = true;
    }else{
      this.isAllProfessionalClaimSelected = false;
    }
    if(this.claimsList.filter(x=>x.appointment_type_id == 4 && x.selected==true).length == this.claimsList.filter(x => x.selected == true).length){
      this.isAllInstitutionalClaimSelected = true;
    }else{
      this.isAllInstitutionalClaimSelected = false;
    }
    if(this.claimsList.filter(x => x.selected == true).length>0){
      if(this.isAllInstitutionalClaimSelected){
        this.ViewHCFAOptionTitle = "View UB04";
      }else if(this.isAllProfessionalClaimSelected){
        this.ViewHCFAOptionTitle = "View HCFA";
      }
    }
  }

}
