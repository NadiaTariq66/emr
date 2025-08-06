import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AdvanceSearchTemplateService, ShareDataService, api_params } from 'src/app/shared';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder } from '@angular/forms';
import { pagination_setting } from 'src/environments/environment';
import { Subscription } from 'rxjs';
import { BillingService } from '../../billing.service';

@Component({
  selector: 'app-rebill-claims',
  templateUrl: './rebill-claims.component.html',
  styleUrls: ['./rebill-claims.component.css']
})
export class RebillClaimsComponent implements OnInit {

  currentPracticeID = localStorage.getItem('current_practice_id');
  
  
  //#region " Private Properties "

  @Input('type') ClaimType = 'professional';
  @Input('isDentalEnabled') isDentalEnabled = null;
  searchForm:any;
  KeywordSearchField: string='';
  defaultSearch = false;
  defaultOptions : any = {};
  listSetting : any = {};
  listSettingFlag : boolean = false;
  selectedIndex = -1;
  searchType : string = 'all';
  reBillClaimsList = [];
  selectedClaimsList=[];
  btnQuickLinksStatus : boolean = false; 
  isSelectAll : boolean = false;
  chargeID : string='';
  selected_limit=30;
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
  chargeProcedures = {
    total_charge_amount:'',
    Procedures:[]
  };
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_CHARGE_LISTING_URL+"?is_rebilled=1",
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
      //   isDental: this.router.url.indexOf('billing/rebill-required-claims/dental')>-1 ? true : false,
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
      { label:'Claim Amount',name:'claim_amount',value:'',type:'text' },
      {
        type:'combo',
        name:'dates',
        label:'Last Billed Date(s)',
        fields:{
          from_date:{name:'billed_from',label:'Last Billed From', type:'datepicker'},
          to_date:{name:'billed_to',label:'Last Billed To', type:'datepicker',disabled : true}
        }
      },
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
    if(this.isDentalEnabled)
    {
      this.searchOptions.url = this.searchOptions.url + "&appointment_type_id=" + (this.ClaimType == 'dental' ? 2 : this.ClaimType == 'institutional' ? 4 :1)+"";
    }
    else{
      this.searchOptions.url = this.searchOptions.url + "&appointment_type_id=1";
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
      this.searchReBillClaims();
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

  searchReBillClaims()
  {
    var paramObj = {
      params : {
        page :  this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response:'detailed',
        is_rebilled: '1',
        appointment_type_id :  this.ClaimType == 'dental' ? 2 : this.ClaimType == 'institutional' ? 4 : 1,
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    this.reBillClaimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.reBillClaimsList = response.data;
          this.reBillClaimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
          console.log(this.reBillClaimsList);
          this.isSelectAll=false;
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

  reLoadSearch(event)
  {
    if(event['IsReload'])
      this.searchReBillClaims();
  }
  
   //#endregion 

   //#region " Helper Methods "

   editCharge(charge_id,appointment_type_id)
   {
     this.setListSettings(charge_id);
    //  if(this.isDentalEnabled){

        if(appointment_type_id == '2') {
          this.shareData.setLocalData('charge-open-from','rebill-dental-claims');
          this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,isDental : true } });
        }else if(appointment_type_id == '4') {
          this.shareData.setLocalData('charge-open-from','rebill-institutional-claims');
          this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id } });
        }
        else {
          this.shareData.setLocalData('charge-open-from','rebill-professional-claims');
          this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id } });
        }

    //  }
    //  else{
    //     this.shareData.setLocalData('charge-open-from','rebill-required-claims');
    //     this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id } });
    //  }
     
        
   }

   getSelectedClaims()
   {
     // get selected Claims.
     this.selectedClaimsList = this.reBillClaimsList.filter(x=>x.selected == true);
     //this.selectedClaimsList.map(x=>x["id"] = x["billing_charge_id"]);
   }

   selectAll()
   {
      this.isSelectAll = !this.isSelectAll;
      this.btnQuickLinksStatus=this.isSelectAll;
      if (this.isSelectAll)
        this.setClaimsStatus(true);
      else
        this.setClaimsStatus(false);
      this.getSelectedClaims();
   }
   selectClaim(claim, $event)
   {
    if($event.target.checked && this.reBillClaimsList.filter(x => x.selected == true).length>=this.selected_limit)
    {
        this.toasterService.info("You can only select "+ this.selected_limit+ " claims at once.");
        $event.target.checked = false;
        return false;
    }
    claim.selected = !claim.selected;
    
    if(this.reBillClaimsList.length == this.reBillClaimsList.filter(x => x.selected == true).length)
      this.isSelectAll=true;
    else
      this.isSelectAll=false;

    if(this.reBillClaimsList.filter(x => x.selected == false).length > 0 )
      this.btnQuickLinksStatus=true;
      else
      this.btnQuickLinksStatus=false;

    this.getSelectedClaims();
  }

  setClaimsStatus(selected) {
    var selected_count = 0;
    this.reBillClaimsList.forEach(x => {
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
    this.reBillClaimsList.map(x =>x.selected = false);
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
        is_rebilled: '1',
        appointment_type_id :  this.ClaimType == 'dental' ? 2 : this.ClaimType == 'institutional' ? 4 : 1,
        keyword : this.KeywordSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.KeywordSearchField)) : '',
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      this.reBillClaimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count']
        if(response.data){
          this.reBillClaimsList = response.data;
          this.reBillClaimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
          console.log(this.reBillClaimsList);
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
        this.searchReBillClaims();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.pagination.collectionSize = res['meta']['count']
        this.reBillClaimsList = res.data;
        this.reBillClaimsList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
        this.setSelectedClaims();
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.reBillClaimsList = [];
        this.toasterService.error(res.msg);
      }
    }
  }

  reBillClaimsListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    if(this.searchType == 'all'){
      this.searchReBillClaims();
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchByKeyWord();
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

   //#endregion
  //  setDentalSettings(){
  //   this.searchOptions.fields.push({
  //     type:'lookup',
  //     name:'appointment_type_id',
  //     label:'Type',
  //     options: [],
  //     lookupUrl:'GET_UTILITIES_APPOINTMENT_TYPES_URL',
  //     params:{
  //       cache : true
  //     }
  //   },)
  // }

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

    if(this.searchType == 'keyword' && this.KeywordSearchField){
      this.advanceSearchFilters['keyword'] = this.KeywordSearchField;
    }
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob',
    }
    paramObj.params['is_rebilled'] = '1';
    paramObj.params['appointment_type_id'] = this.ClaimType == 'dental' ? 2 : this.ClaimType == 'institutional' ? 4 : 1;
    paramObj.params['isformatedResponse'] = true;
    this.shareData.showHideLoader('show');
    this.billingService.exportRebillRequiredClaims(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Rebill-Required-Claims');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  openPatientChargeDetail(item, popupRef)
  {
    this.chargeID = item.id;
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
       this.searchReBillClaims();
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    } 
  }
}
