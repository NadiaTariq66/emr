import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy, ViewChild, TemplateRef } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { ShareDataService, api_params, AdvanceSearchTemplateService, PatientService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from '../../billing.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';
import { FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-paper-clean-claims',
  templateUrl: './paper-clean-claims.component.html',
  styleUrls: ['./paper-clean-claims.component.css'],

})
export class PaperCleanClaimsComponent implements OnInit,OnDestroy {
  currentPracticeID = localStorage.getItem('current_practice_id')
  btnQuickLinksStatus : boolean = false;
  isSelectAll : boolean = false;
  isRestCache:any;
  isDentalEnabled : boolean = false;
  is_professional=false;
  is_institutional=false;
  current_appointment_type_id:any = 1;
  PopUpTitle = "HCFA 1500";
  ViewOptionTitle="View HCFA";
  GenerateOptionTitle="Generate HCFA";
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
    is_clean_claim :'0',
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
        }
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
      // { 
      //   label:'Claim Type',
      //   name:'is_electronic',
      //   value:'',
      //   type:'select',
      //   options:[
      //     {label:'All',value:null},
      //     {label:'Paper',value:'EP'},
      //     {label:'Electronic',value:'E'}
      //   ]
      // },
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
      is_clean_claim :'0',
      not_self_pay : "true",
      is_incomplete: "false",
      cache : false,
   
    }
  }

  hcfa_errors_list = [];
  hcfa_pdf_url = '';
  is_preview = 1;
  @ViewChild('hcfaStatusAlertPopup') hcfaStatusAlertPopup : TemplateRef<any>;
  @ViewChild('hcfaPopup') hcfaPopup : TemplateRef<any>;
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
    private shareAPI : ShareAPIService,
    private fb : FormBuilder,
    private patientService : PatientService,
  ) { }

  ngOnInit() {
    this.shareData.showHideLoader('show');
    this.billingService.getDentalSettings({}).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        if(response.data){
          this.setComponentSettings();
          if(response.data['is_dental']=='enable'){
            this.isDentalEnabled = true;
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
    this.subscribeFinancialClassStatus();
    this.setTemplateRefs();
    this.subscribeHoldClaimSubscribtion();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('clean-list-setting')?this.shareData.getLocalData('clean-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.electronicClaimSearchField = this.listSetting['keyword'];
      this.searchkeywordElectronicClaim(page);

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
  setListSettings(id=null){
    this.listSettingFlag = true;
    this.listSetting.id = id ? id : this.listSetting.id;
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

  searchElectronicClaim(currPage = 1){
    this.pagination.page = currPage;
    this.shareData.showHideLoader('show');
    this.cleanClaimParamObj.params.page = currPage;
    this.billingService.getChargeListing(this.cleanClaimParamObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.electronicClaimList = response.data;
          this.electronicClaimList.map(x =>x.selected = false);
          this.electronicClaimList.map(x =>x.is_active = false);
          this.electronicClaimList.map(x =>x.generate_hccfa_enabled = true);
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
  searchkeywordElectronicClaim(reset:boolean = false){
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      // this.resetPagination();
    }
    
    var paramObj = {
      params : this.advancedSearchParams 
    }
    paramObj.params.page = this.pagination.currentPage;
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
          this.electronicClaimList.map(x =>x.generate_hccfa_enabled = true);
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
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadElectronicClaimListing(pageNo){
    if(this.searchType=='all'){
      this.cleanClaimParamObj.params.cache = false;
      this.searchElectronicClaim(pageNo);
    }else if(this.searchType=='keyword'){
       this.searchkeywordElectronicClaim(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  selectAll(){
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus=this.isSelectAll;
    if(this.isSelectAll)
    {
      this.electronicClaimList.filter(p=>p.location_name && p.billing_provider).forEach(element => {
          element.selected = true;
      });
    }
    else
      this.electronicClaimList.filter(p=>p.location_name && p.billing_provider).map(x =>x.selected = false);

  this.getSelectedClaims();  
}
selectClaims(Claims,$event){
  
  Claims.selected=!Claims.selected;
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
}

reLoadSearch(event)
{
  if(event['IsReload'])
    this.searchElectronicClaim();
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
  this.setListSettings(charge_id);
  if(appointment_type_id == '4'){
    this.shareData.setLocalData('charge-open-from','paper-clean-claims-institutional');
  }
  else{
    this.shareData.setLocalData('charge-open-from','paper-clean-claims');
  }

  if(appointment_type_id == '2')
    this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,isDental : true } });
  else if(appointment_type_id == '4')
    this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id} });
  else
    this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id } });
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
setComponentSettings(){
  if(this.router.url.indexOf('professional')>-1){
    this.cleanClaimParamObj.params['appointment_type_id'] = 1;
    this.advancedSearchParams['appointment_type_id'] = 1;
    this.is_professional = true;
    this.is_institutional = false;
  }else if(this.router.url.indexOf('dental')>-1){
    this.cleanClaimParamObj.params['appointment_type_id'] = 2;
    this.advancedSearchParams['appointment_type_id'] = 2;
    this.is_professional = false;
    this.is_institutional = false;
  }
  else if(this.router.url.indexOf('institutional')>-1){
    this.cleanClaimParamObj.params['appointment_type_id'] = 4;
    this.advancedSearchParams['appointment_type_id'] = 4;
    this.is_professional = false;
    this.is_institutional = true;
    this.ViewOptionTitle = "View UB04";
    this.GenerateOptionTitle = "Generate UB04";
  }
}
/**************************************************/


generateHCFA(is_preview = 1,charge=null){
  var charges = [];
  let appointment_type_id = '';
  if(charge){
    charges.push({
      billing_provider_id:charge.billing_provider_id,
      location_id:charge.location_id,
      billing_charge_id:charge.id
    });
    appointment_type_id = charge.appointment_type_id;
  }
  else{
    this.selectedClaimsList.forEach(element => {
      charges.push({
        billing_provider_id:element.billing_provider_id,
        location_id:element.location_id,
        billing_charge_id:element.id
      });
    });
    if(this.selectedClaimsList && this.selectedClaimsList.length>0){
      appointment_type_id = this.selectedClaimsList[0].appointment_type_id;
    }
  }
  this.PopUpTitle = appointment_type_id == '4' ? 'UB04' : this.PopUpTitle;
  this.current_appointment_type_id = appointment_type_id;
  this.shareAPI.getHCFA(charges,null,is_preview,appointment_type_id).then(res=>{
    this.hcfa_response(res,is_preview,charges);
  }).catch(err=>{
    this.toasterService.error(err.message);
  });

}

hcfa_response(res,is_preview,charges){

  if(!res.is_error){
   this.hcfa_errors_list = res.hcfa_errors_list;
   this.hcfa_pdf_url = res.pdf_url;
   this.is_preview = is_preview;
   if(this.hcfa_errors_list.length > 0 && !res.pdf_url){
     this.modalService.open(this.hcfaStatusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
   }
   else if(res.pdf_url){
     this.modalService.open(this.hcfaPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size:'lg',windowClass: 'md-modal-window' });
   }

   if(is_preview == 0){
      for(let i=0;i<this.electronicClaimList.length;i++){
        for(let j=0;j<charges.length;j++){
          if(this.electronicClaimList[i]['id'] == charges[j]['billing_charge_id']){
            this.electronicClaimList[i]['generate_hccfa_enabled'] = false;
            this.electronicClaimList.splice(i,1);
            break;
          }
        }
      }
      this.initListSettings();
   }

  }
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


/************************
    EXPORT EXCEL
   **********************/
    advanceSearchFilters = {};
    IsFirstLoad=true;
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
        this.advanceSearchFilters = Object.assign({},this.advancedSearchParams);
        delete this.advanceSearchFilters['page'];
        delete this.advanceSearchFilters['limit'];
      }

      if(this.searchType=='keyword'){
        this.advanceSearchFilters['keyword'] = this.electronicClaimSearchField;
      }else{
        delete this.advanceSearchFilters['keyword'];
      }

      let paramObj = {
        params : Object.assign({},this.advanceSearchFilters),
        responseType:'blob',
      }
      paramObj.params['isformatedResponse'] = true;
      this.shareData.showHideLoader('show');
      this.billingService.exportCleanClaims(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.shareData.downloadFile(res,'Paper Clean Claims');
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      }); 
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
      this.getProvidersListing();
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
  getProvidersListing(){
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