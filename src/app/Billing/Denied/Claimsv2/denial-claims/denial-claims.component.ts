import { Component, ComponentFactoryResolver, Input, OnDestroy, OnInit, TemplateRef, ViewChild, ViewContainerRef } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from 'src/app/Billing/billing.service';
import { AdvanceSearchTemplateService, api_params, SettingService, ShareDataService } from 'src/app/shared';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-denial-claims',
  templateUrl: './denial-claims.component.html',
  styleUrls: ['./denial-claims.component.css']
})
export class DenialClaimsComponent implements OnInit,OnDestroy  {

  current_practice_id = localStorage.getItem('current_practice_id');
   //#region " Private Properties "
   @Input('type') ClaimType = 'professional';
   @Input('tab_name') tab_name = 'pending';
   @Input('patient_id') patient_id = "";
   @Input('popupSettings') popupSettings:any = {view:'template'};
   
  ClaimDetailResponse = {};
  Notes = "";
  procedureObj;
  isAddFollowupNotesInBulk = false;
   is_denied_history = false;
   denial_status = '';
   reason_code="";
   reason_code_description="";
   FilterSwitch = true;
   deniedClaimsList = [];
   searchType : string = 'all';
   defaultOptions : any = {};
   searchForm:any;
   KeywordSearchField = '';
   defaultSearch = false;
   templateSubscription;
   isSelectAll : boolean = false;
   btnQuickLinksStatus : boolean = false; 
   selectedClaimsList = [];
   selectedClaimsForGenerateClaims = [];
   hcfa_errors_list = [];
   hcfa_pdf_url = '';
   is_preview = 1;
   @ViewChild('hcfaStatusAlertPopup') hcfaStatusAlertPopup : TemplateRef<any>;
   @ViewChild('hcfaPopup') hcfaPopup : TemplateRef<any>;
   @ViewChild('resolvedAlertPopup') ResolvedAlertPopupRef : TemplateRef<any>;
   ChargeId=0;
   claim_id=0;
   isDental=false;
   charge_procedure_ids ="";
   charge_procedure_id="";
   patient_payment_detail_id="";
   BillingCharges=[];
   patientCollapsible : Array<any> = [true];
   selectMessage = "Please select a record first."; 
   StatusToAllowGenerateClaims=['Resolved']
   chargeID : string='';
   eobParameters: any = {
    era_claim_ids : '',
    screen:'era_listing',
    trace_no:'',
    era_status: '1',
  };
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
   
   extraSearchParams:any = {
     page:this.pagination.page,
     limit:this.pagination.limit,
     response :'detailed',
     appointment_type_id:this.ClaimType == 'professional' ? '1' : this.ClaimType == 'institutional' ? '4' : '2',
     is_assigned_user:this.FilterSwitch
   };
   
   searchOptions:any = {
     clearForm:0,
     url:api_params.SEARCH_DENIAL_CLAIMS_LIST,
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
      // { 
      //   label:'Plan',
      //   name:'plan_id',
      //   value:'',
      //   type:'template',
      //   template_name:'planSearch',
      //   isDental: this.router.url.indexOf('billing/denied-claims/dental')>-1 ? true : false,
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
        }
      },
      {
        type: 'lookup',
        name: 'denial_status',
        label: 'Status',
        options: [],
        lookupUrl: 'GET_DENIAL_CLAIM_STATUS',
        api : {
          excluded_items : '3',
        },
      },
       {
         type:'combo',
         name:'dates',
         label:'Denial Date(s)',
         fields:{
                 from_date:{name:'denial_date_from',label:'Denial From Date', type:'datepicker'},
                 to_date:{name:'denial_date_to',label:'Denial To Date', type:'datepicker',disabled : true}
               }
       },
       {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
       {
         label:'Denial Reason',name:'reason_code_description',value:'',type:'text'
       },
       {label:'Denial Code',name:'denial_code',value:'',type:'text'},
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
        label:'Assigned User(s)',
        name:'assigned_users',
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
          sortByAdd : true
        }
        
      },
      {
        type:'lookup',
        name:'responsible_party',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL'
      },
   ]};

  //  from;
   modeParamSubscription;
   listSetting : any = {};
   listSettingFlag : boolean = false;
   setting_storage_key = "denial-claims-listing";
   resolved_status='3';
   PopUpTitle = "HCFA 1500";
   current_appointment_type_id = '';
   isPaginationCounterEnabled:boolean=false;
   //#endregion 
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
    private route : ActivatedRoute,
    private shareAPI : ShareAPIService,
    private settingService : SettingService
  ) { }

  ngOnInit() {
    this.isPaginationCounterEnabled=this.shareData.isPaginationCounterEnabled();
    if(this.isPaginationCounterEnabled){
      this.pagination.limit = 100;
    }else{
      this.pagination.limit = this.pagination.limit;
    }
    this.extraSearchParams.appointment_type_id =(this.ClaimType == 'professional' ? '1' : this.ClaimType == 'institutional' ? '4' : '2');

    this.setTemplateRefs();

    if(this.tab_name=='resolved'){
      this.searchOptions.fields.splice(
        this.searchOptions.fields.indexOf(
        this.searchOptions.fields.filter(x=>x.name=="denial_status")[0], 0)
      ,1);
      this.searchOptions.url += '?denial_status='+ this.resolved_status; // for resolved
    }
    else if(this.tab_name=='history'){
      delete this.searchOptions.fields.filter(x=>x.name=="denial_status")[0].api.excluded_items;
      this.searchOptions.url += '?is_denied_history=true'; // for history
    }

    if(this.popupSettings.view == 'popup' && this.patient_id){

      this.searchOptions.fields.splice(
        this.searchOptions.fields.indexOf(
        this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0)
      ,1);
      this.searchOptions.url += '&pid=' + this.patient_id;

      this.initListSettings();
    }
    else{

      this.initListSettings();

      // this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      //   });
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
/**************************************************/


initListSettings(){
      this.listSetting = this.shareData.getLocalData(this.setting_storage_key)?this.shareData.getLocalData(this.setting_storage_key) : {};
      this.pagination.currentPage = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.currentPage):this.pagination.currentPage;
      this.pagination.page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
      var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
      if(this.listSetting && limit){
        this.pagination.limit = limit;
      }
      if(this.listSetting && this.listSetting['search-params']){
        this.FilterSwitch = this.listSetting['search-params']['is_assigned_user'];
      }else{
        this.FilterSwitch = true;
      }
      
      if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
        this.KeywordSearchField = this.listSetting['keyword'];
        this.searchkeywordDeniedClaims();

      }else if(this.listSetting && this.listSetting['search-params']){
        this.defaultOptions = Object.assign({},this.listSetting['search-params']);
        this.extraSearchParams.page = this.pagination.currentPage;
        this.extraSearchParams.limit = limit;
        this.extraSearchParams['is_assigned_user'] = this.FilterSwitch;
        this.defaultSearch = true;

      }else{
        this.searchDenialClaims();
      }
      if(this.listSetting && this.listSetting['orderBy']){
        var order = this.listSetting['orderBy'];
        this.sortTable(order.property,order.order);

      }
  } 

  searchDenialClaims(){
    var paramObj = {
      params : {
        page :  this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        appointment_type_id : this.ClaimType == 'professional' ? '1' : this.ClaimType == 'institutional' ? '4' : '2',
        is_assigned_user : this.FilterSwitch,
      }
    }
    if(this.tab_name=='resolved')
       paramObj.params['denial_status'] = this.resolved_status;
    else if(this.tab_name=='history'){
      paramObj.params['is_denied_history'] = true;
    }
    
    if(this.popupSettings.view == 'popup' && this.patient_id)
        paramObj.params['pid'] = this.patient_id;

    this.shareData.showHideLoader('show');
    this.billingService.SearchDenialClaimsList(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    this.deniedClaimsList = [];
      if(response.code==0){

        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.deniedClaimsList = response.data;
          // to set Collapsible value by default true.
          this.deniedClaimsList.forEach(element => {
            this.patientCollapsible.push(true);
          });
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

  searchkeywordDeniedClaims(reset:boolean = false){
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      // this.resetPagination();
    }
    

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.KeywordSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.KeywordSearchField)) : '',
        response :'detailed',
        appointment_type_id : this.ClaimType == 'professional' ? '1' : this.ClaimType == 'institutional' ? '4' : '2',
        is_assigned_user: this.FilterSwitch,
      }
    }

    if(this.tab_name=='resolved')
       paramObj.params['denial_status'] = this.resolved_status;
    else if(this.tab_name=='history')
        paramObj.params['is_denied_history'] = true;

    if(this.popupSettings.view == 'popup' && this.patient_id)
        paramObj.params['pid'] = this.patient_id;

    this.shareData.showHideLoader('show');
    this.billingService.SearchDenialClaimsList(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');

      this.deniedClaimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
           this.deniedClaimsList = response.data;
           this.setSelectedClaims();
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


  setListSettings(id=null){
    this.listSettingFlag = true;
    this.listSetting.id = id ? id : this.listSetting.id;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.KeywordSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination;
    this.listSetting['is_assigned_user'] = this.FilterSwitch;
    this.shareData.setLocalData(this.setting_storage_key,this.listSetting);
  }

  ngOnDestroy(){
    this.shareData.setLocalData(this.setting_storage_key,this.listSetting);
    }
 
  updateDenialClaims(status_id,reason=null,item=null,charge_procedure_ids=null){

    var selected_claims = [];
    if(reason && item){
      selected_claims = this.getPatientReasonSelectedClaims(reason.reason_code,item.patient_id);
    }
    else if(charge_procedure_ids==null){
      selected_claims = this.getSelectedClaims();
    }

    if(selected_claims.length>0 || charge_procedure_ids){
    
      var paramObj = {
        charge_procedure_ids : charge_procedure_ids ? charge_procedure_ids : selected_claims.map(p=>p.charge_procedure_id).join(','),
        status_id : status_id,
      }
  
      this.shareData.showHideLoader('show');
      this.billingService.updateDenialStatus(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchDenialClaims();
        }else{
         this.toasterService.error(response.msg);
        }
      },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
      });
    }
    else{
      this.toasterService.info(this.selectMessage);
    }

    
  }

  getAdvancedSearchResults(res){
 
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchDenialClaims();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.pagination.collectionSize = res['meta']['total']
        this.deniedClaimsList = res.data;
        this.setSelectedClaims();
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params'] ? (res['search-params'].params ? res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.deniedClaimsList = [];
        this.toasterService.error(res.msg);
      }
    }
  }

  
  reLoadSearch(event)
  {
     if(event['IsReload'])
       this.searchDenialClaims();
  }

  setSelectedClaims(){

    this.deniedClaimsList.forEach(x => {
      x.selected = false;
      if(x.reason_code_list && x.reason_code_list.length>0){
        x.reason_code_list.forEach(element => {
          element.isSelectAll = false;
          element.selectedClaimsList = [];
          element.allow_generate_claim=false;
        });
      }
    });

    this.selectedClaimsList=[];
    this.selectedClaimsForGenerateClaims = [];
  }

  getFormObject(formData){
    this.searchForm = formData;
  }
  
  openDenialDetail(item, popupRef)
  {
    this.charge_procedure_id = item.charge_procedure_id;
    this.patient_payment_detail_id = item.patient_payment_detail_id;
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }

  OpenAssigneeTo(popupRef,reason=null,item=null){

    var selected_claims = [];
    if(reason && item){
      selected_claims = this.getPatientReasonSelectedClaims(reason.reason_code,item.patient_id);
    }
    else{
      selected_claims = this.getSelectedClaims();
    }

    if(selected_claims.length>0){
      this.charge_procedure_ids = selected_claims.map(p=>p.charge_procedure_id).join(',');
      this.popupSettings['model'] = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false});
    }
    else{
      this.toasterService.info(this.selectMessage);
    }
    
  }

  assigned_saved(event){
    if(event){
      this.popupSettings['model'].close();
      this.searchDenialClaims();
    }
}

OpenBulkOperation(popupRef,reason=null,item=null){

  var selected_claims = [];
  this.BillingCharges=[];

  if(reason && item){
    selected_claims = this.getPatientReasonSelectedClaims(reason.reason_code,item.patient_id);
  }
  else{
    selected_claims = this.getSelectedClaims();
  }
  if(selected_claims.length>0){
    selected_claims.forEach(element => {
      if(this.BillingCharges.filter(p=>p && p.billing_charge_id==element.billing_charge_id).length==0){
          this.BillingCharges.push({
            billing_charge_id:element.billing_charge_id,
            patient_id: element.patient_id,
            billing_charge_procedure_id:selected_claims.filter(p=>p.billing_charge_id==element.billing_charge_id).map(p=>p.charge_procedure_id).join(',')
          });
      }
    });
    this.popupSettings['modal'] = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
  }
  else{
    this.toasterService.info(this.selectMessage);
  }

}

onClose(){

}


generateHCFA(item,is_preview = 1){
    var obj = {
      billing_provider_id:item.billing_provider_id,
      location_id:item.location_id,
      billing_charge_id:item.billing_charge_id
    }
    this.PopUpTitle = item['appointment_type_id'] == '4' ? 'UB04' : this.PopUpTitle;
    this.current_appointment_type_id = item['appointment_type_id'];
    this.shareAPI.getHCFA([obj],null,is_preview,item.appointment_type_id).then(res=>{
      this.hcfa_response(res,is_preview);
    }).catch(err=>{
      this.toasterService.error(err.message);
    });

}

hcfa_response(res,is_preview){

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

     if(is_preview == 0)
        this.searchDenialClaims();

    }
 }

 openCharge(popupRef,procedure)
 {
   this.ChargeId = procedure.billing_charge_id;
   this.charge_procedure_id = procedure.charge_procedure_id;
   this.isDental = procedure.appointment_type_id == '2' ? true : false;
   this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
   this.popupSettings.modal = this.popupSettings.modalAdd;
 }

 chargeUpdated(event){

  if(this.tab_name!='resolved')
     this.resolvedAlert();
 }
 
 resolvedAlert(){

  if(this.charge_procedure_id){
    this.modalService.open(this.ResolvedAlertPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='resolved'){
        this.updateDenialClaims('3',null,null,this.charge_procedure_id);
        this.charge_procedure_id='';
      }
    });
  }
}

 OpenClaim(claim_id,popupRef){

  this.claim_id = claim_id;
   if(this.claim_id && this.claim_id>0){
    this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    this.popupSettings.modal = this.popupSettings.modalAdd;
   }
   else
     this.toasterService.error("Claim not found.")

}

 viewEOBDetail(popupRef, era_claim_id) {

  this.eobParameters.era_claim_ids = era_claim_id;
  
  if (this.eobParameters.era_claim_ids && this.eobParameters.era_claim_ids.split(',').length > 0)
    this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
  else
    this.toasterService.info(this.selectMessage);

}

viewFile(popupRef,era_file_id) {

  if(era_file_id)
  {
    var paramObj = {
      params: {
        id: era_file_id
      }
    };

    this.shareData.showHideLoader('show');
    this.billingService.searchERA(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        if (response.data) {

          this.popupSettings.EDIString = "";
          response.data.forEach(era => {
            this.popupSettings.EDIString += era.EraFile.file_text + " \n ";
          });

          this.popupSettings.Title = 'View ERA File';
          this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });

        }
        else
          this.toasterService.info('No EDI file found.');
      }
      else
        this.toasterService.error(response.msg);
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  else {
    this.toasterService.info(this.selectMessage);
  }

  
}


onAssigneUserChange(e){
  this.extraSearchParams.is_assigned_user = this.FilterSwitch;
  this.listSetting['is_assigned_user'] = this.FilterSwitch;
  this.resetPagination();
  this.searchDenialClaims();
}

openPatientPayment(chargeId,popupRef)
{
  if(chargeId && chargeId>0){
    this.ChargeId = chargeId;
    this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    this.popupSettings.modal = this.popupSettings.modalAdd;
   }
   else
     this.toasterService.error("Charge not found.")
}


selectAll(reason=null,item=null){

  if(reason && item){
    reason.isSelectAll = !reason.isSelectAll;
    this.setClaimsStatusByReason(reason.isSelectAll,reason.reason_code,item.patient_id);
    reason.selectedClaimsList = this.filterSelectedClaimsForGenerateClaim(this.getPatientReasonSelectedClaims(reason.reason_code,item.patient_id));
    reason.allow_generate_claim = reason.selectedClaimsList.length>0;
  }
  else{
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus = this.isSelectAll;
    this.setClaimsStatus(this.isSelectAll);
  }

  this.manageSelectAll();
}

selectClaim(procedure,reason,item){
  procedure.selected = !procedure.selected;

  reason.isSelectAll = reason.reason_code_list && reason.reason_code_list.length == reason.reason_code_list.filter(p=>p.selected==true).length;

  reason.selectedClaimsList = this.filterSelectedClaimsForGenerateClaim(this.getPatientReasonSelectedClaims(reason.reason_code,item.patient_id));
  reason.allow_generate_claim = reason.selectedClaimsList.length>0;
  this.manageSelectAll();
}

filterSelectedClaimsForGenerateClaim(selectedClaimsList){
  return selectedClaimsList.filter(p=> this.StatusToAllowGenerateClaims.indexOf(p.denial_status_value)>=0);
}

manageSelectAll(){

  if (this.getClaimsCount() == this.getSelectedClaims().length)
    this.isSelectAll = true;
  else
    this.isSelectAll = false;

  if (this.getSelectedClaims().length > 0) {

    this.btnQuickLinksStatus = true;
  }
  else {
    this.btnQuickLinksStatus = false;
  }
}

setClaimsStatus(selected) {
  this.deniedClaimsList.forEach(x => {
    if(x.reason_code_list && x.reason_code_list.length>0){
      x.reason_code_list.forEach((element) => {
        element['isSelectAll']=selected;
        if(element.reason_code_list && element.reason_code_list.length>0){
          element.reason_code_list.forEach((item) => {
            item['selected']=selected;
          });
        }
      });
    }
  });

}

setClaimsStatusByReason(selected,reason_code,patient_id) {
  this.deniedClaimsList.forEach(x => {
    if(x.patient_id == patient_id){
      if(x.reason_code_list && x.reason_code_list.length>0){
        x.reason_code_list.forEach((element) => {
          if(element.reason_code ==reason_code){
            element['isSelectAll']=selected;
            if(element.reason_code_list && element.reason_code_list.length>0){
              element.reason_code_list.forEach((item) => {
                item['selected']=selected;
              });
            }
          }
        });
      }
    }
  });
}

getSelectedClaims() {
  // get selected Claims.
  this.selectedClaimsList = this.getClaimsByStatus(true);
  this.selectedClaimsForGenerateClaims = this.selectedClaimsList.filter(p=> this.StatusToAllowGenerateClaims.indexOf(p.denial_status_value)>=0);
  return this.selectedClaimsList;
}

getPatientReasonSelectedClaims(reason_code,patient_id) {
  this.selectedClaimsList = this.getClaimsByStatus(true);
  this.selectedClaimsForGenerateClaims = this.selectedClaimsList.filter(p=> this.StatusToAllowGenerateClaims.indexOf(p.denial_status_value)>=0);
  return this.selectedClaimsList.filter(p=>p.reason_code==reason_code && p.patient_id==patient_id);
}

getClaimsCount() {

  var count=0;
  this.deniedClaimsList.forEach(x => {
    if(x.reason_code_list && x.reason_code_list.length>0){
      x.reason_code_list.forEach(element => {
        if(element.reason_code_list && element.reason_code_list.length>0){
          count = count + element.reason_code_list.length;
        }
      });
    }
  });

  return count;
}

getClaimsByStatus(selected) {
  var result = [];
  this.deniedClaimsList.forEach(x => {
    if(x.reason_code_list && x.reason_code_list.length>0){
      x.reason_code_list.forEach(element => {
        if(element.reason_code_list && element.reason_code_list.length>0){
          var filtered_records = element.reason_code_list.filter(p=>p.selected==selected);
          if(filtered_records && filtered_records.length>0){
            filtered_records.map(f=>f['patient_id']=x.patient_id);
            filtered_records.map(f=>f['reason_code']=element.reason_code);
            result.push(...filtered_records);
          }
        }
      });
    }
  });

  return result;
}

checkKeywordSearch(event){
  if(this.KeywordSearchField=="" && event.key!="Enter"){
    this.searchkeywordDeniedClaims();
  }
}

clearKeywordSearch(){
  this.KeywordSearchField="";
  this.searchkeywordDeniedClaims();
}

openReasons(reason,popupRef){

  this.reason_code_description = reason.reason_code_description;
  this.reason_code = reason.reason_code;
  if(this.tab_name=='history'){
    this.is_denied_history = true;
  }
  else{
    this.is_denied_history = false;
  }
  if(this.tab_name=='resolved'){
    this.denial_status = this.resolved_status;
  }
  else{
    this.denial_status = "";
  }

  this.popupSettings.view = "popup";
  this.popupSettings['model'] = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });

}
//#region " Pagination Methods "
 
deniedClaimsListingPage(pageNo){
  this.isSelectAll = false;
  this.selectedClaimsList = [];
  this.pagination.currentPage = pageNo;
  if(this.searchType == 'all'){
    this.searchDenialClaims();
  }else if(this.searchType == 'advanced'){
    this.extraSearchParams.page = pageNo;
    this.extraSearchParams = Object.assign({},this.extraSearchParams);
  }else if(this.searchType == 'keyword'){
    this.searchkeywordDeniedClaims();
  }
}

resetPagination(){
  this.pagination.page = 1;
  this.pagination.currentPage = 1;
}

//#endregion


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

  IsFirstLoad=true;
  advanceSearchFilters = {};
  getAdvanceSearchFormValue(val){
    this.IsFirstLoad = false;
    if(val && val['assigned_users']){
      this.FilterSwitch = false;
      val['is_assigned_user'] = false;
    }
    this.extraSearchParams.is_assigned_user = this.FilterSwitch;
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    
    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
  }
  exportAsCSV(){

    if(this.IsFirstLoad){
      this.advanceSearchFilters = Object.assign({},this.extraSearchParams)
      delete this.advanceSearchFilters['page'];
      delete this.advanceSearchFilters['limit'];
    }
    if(this.searchType == 'keyword' && this.KeywordSearchField){
      this.advanceSearchFilters['keyword'] = this.KeywordSearchField;
    }
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob',
    }
    if(this.tab_name=='resolved'){
      paramObj.params['denial_status'] = this.resolved_status;
    }
    else if(this.tab_name=='history'){
      paramObj.params['is_denied_history'] = true;
    }
    if(this.popupSettings.view == 'popup' && this.patient_id){
      paramObj.params['pid'] = this.patient_id;
    }
    paramObj.params['isformatedResponse'] = true;
    
    this.shareData.showHideLoader('show');
    this.billingService.exportDenialClaims(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      let claimType = this.ClaimType[0].toUpperCase() + this.ClaimType.slice(1).toLowerCase();
      let tab_name = this.tab_name[0].toUpperCase() + this.tab_name.slice(1).toLowerCase();
      this.shareData.downloadFile(res,'Denied-Claims-'+claimType+'-'+tab_name);
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  
  openFollowUpNotes(popupRef,procedure)
  {
    this.procedureObj = procedure;
    this.ChargeId = procedure.billing_charge_id;
    this.isAddFollowupNotesInBulk = false;
    this.getDenialFollowup().then(() => {
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
    })
  }
  
  getDenialFollowup(){
    return new Promise((resolve) => {
      this.ClaimDetailResponse = {};
      if(this.ChargeId>0){

        var paramObj = {
          params : {
            id :  this.ChargeId,
          }
        }
      
        this.shareData.showHideLoader('show');
        this.billingService.getDenialFollowUpNotes(paramObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          var response = res['response'];
          if(response.code==0){
            if(response.data && response.data.length>0){
              this.ClaimDetailResponse = response.data[0]['denial_detail_list'][0];
            }
          }else{
            this.toasterService.error(response.msg);
          }
          resolve(response);
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
            resolve(null);
        });
      }
    });
    
  }

  SaveNotes()
  {
    if(this.Notes)
    {
      var paramObj = [];
      if(this.isAddFollowupNotesInBulk){
        this.selectedClaimsList.forEach(element => {
          if(paramObj.findIndex(obj=>obj.billing_charge_procedure_ids == element.charge_procedure_id && obj.billing_claim_id == element.billing_claim_id) == -1){
              paramObj.push({
              billing_charge_procedure_ids: element.charge_procedure_id,
              notes:this.Notes,
              billing_claim_id : element.billing_claim_id,
              assigned_user:0
            });
          }
        })
      }else{
        paramObj.push({
          billing_charge_procedure_ids: this.procedureObj.charge_procedure_id,
          notes:this.Notes,
          billing_claim_id : this.procedureObj.billing_claim_id,
          assigned_user:0
        });
      }

      this.shareData.showHideLoader('show');
      this.billingService.saveUserAndFollowupNotes(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
            this.toasterService.success(response.msg);
            this.Notes = "";
            if(this.isAddFollowupNotesInBulk){
              this.isSelectAll = false;
              this.selectedClaimsList = [];
              this.setClaimsStatus(false);
              this.popupSettings.PopUpmodal.close();
            }else{
              this.getDenialFollowup();
            }
          }
          else if (response.msg)
            this.toasterService.error(response.msg);
        }else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  }
  addDenialFollowUpNotesInBulk(popupRef){
    if(this.selectedClaimsList.length > 0){
      this.isAddFollowupNotesInBulk = true;
      this.popupSettings.PopUpmodal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
    }else{
      this.isAddFollowupNotesInBulk = false;
      this.toasterService.info('Please make a selection');
    }
  }
  onChange(followUpNote)
  {
    if(this.Notes.indexOf(' ') == 0)
    {
      this.Notes = '';
      followUpNote.value = "";
    }
  }

  updateBillingChargeStatusesForm = this.fb.group({
    biling_charge_ids : ['',[]],
    charge_procedure_ids : ['',[]],
    type : ['billing_claim_status',[]],
    billing_claim_status : [null,[]],
    bill_to_patient : [true,[]],
  });
  chargeStatusFormSubmitted = false;
  claimStatusList = [];
  modalRef: NgbModalRef;
  openBulkChargeStatusPopup(popupRef){
    let selected_claims = [];
    selected_claims = this.getSelectedClaims();

    if(selected_claims.length>0){
      this.getClaimStatusUtilities();
      this.chargeStatusFormSubmitted = false;
      let charge_procedure_ids = selected_claims.map(p=>p.charge_procedure_id).join(',');
      let biling_charge_ids = selected_claims.map(p=>p.billing_charge_id).join(',');
      this.updateBillingChargeStatusesForm.get('biling_charge_ids').setValue(biling_charge_ids);
      this.updateBillingChargeStatusesForm.get('charge_procedure_ids').setValue(charge_procedure_ids);
      this.updateBillingChargeStatusesForm.get('type').setValue('billing_claim_status');
      this.onChangeStatusType({target:{value:'billing_claim_status'}});
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    }else{
      //this.toasterService.error("Atleast one billing charge must be selected");
      this.toasterService.error("Please make a selection");
    }
    
  }
  getClaimStatusUtilities() {
    var paramObj = { params: { } };
    this.claimStatusList = [];
    this.settingService.getClaimStatusUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        if(response.data && response.data.length>0){
          this.claimStatusList = response.data.filter(obj => (obj.title != 'Denied' && obj.title != 'Partial Denied'));
        }else{
          this.claimStatusList = [];  
        }
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  onChangeStatusType(evt){
    console.log(evt.target.value);
    if(evt.target.value == 'billing_claim_status'){
      this.updateBillingChargeStatusesForm.get('billing_claim_status').setValidators([Validators.required]);
      this.updateBillingChargeStatusesForm.get('billing_claim_status').setErrors({required:true});
    }else if(evt.target.value == 'bill_to_patient'){
      this.updateBillingChargeStatusesForm.get('billing_claim_status').clearValidators();
      this.updateBillingChargeStatusesForm.get('bill_to_patient').disable();
    }
    this.updateBillingChargeStatusesForm.get('billing_claim_status').updateValueAndValidity();

  }
  updateChargeStatus(){
    this.chargeStatusFormSubmitted = true;
    if(this.updateBillingChargeStatusesForm.valid){
      var obj = Object.assign({}, this.updateBillingChargeStatusesForm.getRawValue());
      if(obj['type'] == 'billing_claim_status'){
        delete obj['bill_to_patient'];
      }else if(obj['type'] == 'bill_to_patient'){
        delete obj['billing_claim_status'];
      }
      this.shareData.showHideLoader('show');
      this.billingService.updateBillingChargeStatusesInBulk(obj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          //this.toasterService.success("Billing Charge statuses updated successfully.");
          if(this.modalRef){
            this.modalRef.close();
          }
          //To move these selected records in Resolved bucket
          this.updateDenialClaims('3',null,null,obj['charge_procedure_ids']);
        }else{
          this.toasterService.error(response.msg);
          this.shareData.showHideLoader('hide');
        }
      },err=>{
        this.toasterService.error(err.message);
      })
    }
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
    this.extraSearchParams.limit = page_limit,
    this.pagination.limit = page_limit;
    if(this.searchType != 'advanced'){
      this.searchDenialClaims();
    }else{
      this.extraSearchParams = Object.assign({},this.extraSearchParams);
    } 
  }
}
