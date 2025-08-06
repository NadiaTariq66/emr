import { Component, OnInit, Input, ComponentFactoryResolver, ViewContainerRef, ViewChild, TemplateRef } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder } from '@angular/forms';
import { ShareDataService, AdvanceSearchTemplateService, api_params } from 'src/app/shared';
import { BillingService } from 'src/app/Billing/billing.service';
import { pagination_setting } from 'src/environments/environment';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';

@Component({
  selector: 'app-denied-claims',
  templateUrl: './denied-claims.component.html',
  styleUrls: ['./denied-claims.component.css']
})
export class DeniedClaimsComponent implements OnInit {

   //#region " Private Properties "

   @Input('type') ClaimType = 'professional';
   @Input('reason_code') reason_code=null;
   @Input('reason_code_description') reason_code_description="";
   @Input('is_denied_history') is_denied_history=false;
   @Input('is_assigned_user') is_assigned_user=false;
   @Input('denial_status') denial_status="";
   @Input('popupSettings') popupSettings:any = {
    view:'template'
   };
   deniedClaimsList = [];
   searchType : string = 'all';
   defaultOptions : any = {};
   searchForm:any;
   KeywordSearchField = '';
   defaultSearch = false;
   templateSubscription;
   isSelectAll : boolean = false;
   btnQuickLinksStatus : boolean = false; 
   isOpen: boolean = false;
   selectedClaimsList = [];
   hcfa_errors_list = [];
   hcfa_pdf_url = '';
   is_preview = 1;
   PopUpTitle="HCFA 1500";
   current_appointment_type_id = '';
   @ViewChild('hcfaStatusAlertPopup') hcfaStatusAlertPopup : TemplateRef<any>;
   @ViewChild('hcfaPopup') hcfaPopup : TemplateRef<any>;
   ChargeId=0;
   isDental=false;
   charge_procedure_ids ="";
   charge_procedure_id="";
   patient_payment_detail_id="";
   selectMessage = "Please select a record first."; 
   eobParameters: any = {
    era_claim_ids : '',
    screen:'era_listing',
    trace_no:'',
    era_status: '1',
  };
  StatusToAllowGenerateClaims=['New','In Progress'];
  selectedClaimsForGenerateClaims = [];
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
   currentPracticeID;
   selected_limit=30;
   searchOptions:any = {
     clearForm:0,
     url:api_params.SEARCH_DENIAL_CLAIMS,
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
        name:'rendering_provider',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        provider_type:'rendering'
      },
      { 
        label:'Assigned To',
        name:'assign_user_id',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        isUser:true
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'template',
        template_name:'planSearch'
      },
      {
        type: 'lookup',
        name: 'denial_status',
        label: 'Status',
        options: [],
        lookupUrl: 'GET_DENIAL_CLAIM_STATUS'
      },
      { 
        label:'CPT\'s',
        name:'cpt_code',
        value:'',
        type:'text',
      },
      { 
        label:'ICD\'s',
        name:'icd_code',
        value:'',
        type:'text',
      },
      { 
        label:'Amount',
        name:'denial_amount',
        value:'',
        type:'number',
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
       { 
        label:'Resolved Denial Claims',
        name:'is_resolved',
        value:'',
        type:'checkbox',
      },
       
       
       
       
   ]};

   from;
   modeParamSubscription;
   listSetting : any = {};
   listSettingFlag : boolean = false;
   setting_storage_key = "denial-claims-listing";
   setting_reason_storage_key = "denial-reason-listing";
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
   ) { }
 
   ngOnInit() {
    this.isPaginationCounterEnabled=this.shareData.isPaginationCounterEnabled();
    this.currentPracticeID=localStorage.getItem('current_practice_id');
    this.setTemplateRefs();

    if(this.popupSettings.view == "popup"){

      if(this.reason_code)
         this.searchOptions.url += "?denial_code="+ this.reason_code + "&is_denied_history="+ this.is_denied_history + "&denial_status="+ this.denial_status + "&is_assigned_user="+ this.is_assigned_user+ '&appointment_type_id=' + (this.ClaimType == 'professional' ? '1' : '2');
      else
         this.searchOptions.url += "?is_denied_history="+ this.is_denied_history + "&denial_status="+ this.denial_status + "&is_assigned_user="+ this.is_assigned_user + '&appointment_type_id=' + (this.ClaimType == 'professional' ? '1' : '2');

      this.initListSettings();
    }
    else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.from = p.get('from') ? p.get('from') : 'dental-reason-professional';
        this.reason_code = p.get('reason_code') ? p.get('reason_code') : null;
  
        if(this.reason_code)
           this.searchOptions.url += "?denial_code="+ this.reason_code;
  
        this.initListSettings();
      });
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
  
  // var reason_setting = this.shareData.getLocalData(this.setting_reason_storage_key)?this.shareData.getLocalData(this.setting_reason_storage_key) : null;
  // if(reason_setting)
  // {
  //   this.is_assigned_user = reason_setting['is_assigned_user']!=undefined?reason_setting['is_assigned_user'] : true;
  // }
  
  if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
    this.KeywordSearchField = this.listSetting['keyword'];
    this.searchkeywordDeniedClaims();

  }else if(this.listSetting && this.listSetting['search-params']){
    this.defaultOptions = Object.assign({},this.listSetting['search-params']);
    this.advancedSearchParams.page = this.pagination.currentPage;
    this.advancedSearchParams.limit = limit;
    this.defaultSearch = true;

  }else{
    this.searchDenialClaims();
  }
  if(this.listSetting && this.listSetting['orderBy']){
    var order = this.listSetting['orderBy'];
    this.sortTable(order.property,order.order);

  }
}

 selectAll(){

      this.isSelectAll = !this.isSelectAll;
      this.btnQuickLinksStatus=this.isSelectAll;
      this.setOpen();
      if(this.isSelectAll)
        this.setClaimsStatus(true);
      else
      this.setClaimsStatus(false);

      this.getSelectedClaims();
  }

  selectClaim(item, $event){
      if($event.target.checked && this.deniedClaimsList.filter(x => x.selected == true).length>=this.selected_limit)
      {
          this.toasterService.info("You can only select "+ this.selected_limit+ "claims at once.");
          $event.target.checked = false;
          return false;
      }
      item.selected=!item.selected;
      if(this.deniedClaimsList.length == this.deniedClaimsList.filter(x => x.selected == true).length)
        this.isSelectAll=true;
      else
        this.isSelectAll=false;

      if(this.deniedClaimsList.filter(x => x.selected == true).length > 0) {
        this.btnQuickLinksStatus=true;
      }
      else {
        this.btnQuickLinksStatus=false;
      }

      this.setOpen();
      this.getSelectedClaims();
  }

  setSelectedClaims(){
       this.deniedClaimsList.map(x =>x.selected = false);
  }
  setClaimsStatus(selected) {
    var selected_count = 0;
    this.deniedClaimsList.forEach(x => {
      if(selected && selected_count >= this.selected_limit){
        return false;
      }else{
        x.selected = selected;
      }
      selected_count++;
    });
    this.getSelectedClaims();
    if(selected && selected_count >= this.selected_limit)
     this.toasterService.info(this.selected_limit + "claims are selected.");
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
 
   searchDenialClaims(){
    var paramObj = {
      params : {
        page :  this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        appointment_type_id : this.ClaimType == 'professional' ? '1' : this.ClaimType == 'institutional' ? '4' : '2',
        denial_code: this.reason_code,
        is_assigned_user: this.is_assigned_user,
        is_denied_history: this.is_denied_history,
        denial_status:this.denial_status
      }
    }
  
    this.shareData.showHideLoader('show');
    this.billingService.SearchDenialClaims(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    this.deniedClaimsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.deniedClaimsList = response.data['claim'] ? response.data['claim'] : [];
          if(!this.reason_code_description)
              this.reason_code_description = response.data['reason_code_description'] ? response.data['reason_code_description'] : '';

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

  updateDenialClaims(status_id){

    if(this.selectedClaimsList.length>0){
    
      var paramObj = {
        charge_procedure_ids :  this.selectedClaimsList.map(p=>p.charge_procedure_id).join(','),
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
         denial_code: this.reason_code,
         appointment_type_id : this.ClaimType == 'professional' ? '1' : this.ClaimType == 'institutional' ? '4' : '2',
         is_assigned_user: this.is_assigned_user,
         is_denied_history: this.is_denied_history,
         denial_status: this.denial_status
       }
     }
 
 
     this.shareData.showHideLoader('show');
     this.billingService.SearchDenialClaims(paramObj).subscribe(res=>{
       var response = res['response'];
     this.shareData.showHideLoader('hide');
 
       this.deniedClaimsList = [];
       if(response.code==0){
         this.pagination.collectionSize = response['meta']['total']
         if(response.data){
            this.deniedClaimsList = response.data['claim'] ? response.data['claim'] : [];
            if(!this.reason_code_description)
               this.reason_code_description = response.data['reason_code_description'] ? response.data['reason_code_description'] : '';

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
 
   getFormObject(formData){
     this.searchForm = formData;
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
         this.deniedClaimsList = res.data['claim'] ? res.data['claim'] : [];
         if(!this.reason_code_description)
             this.reason_code_description = res.data['reason_code_description'] ? res.data['reason_code_description'] : '';

         this.setSelectedClaims();
         this.pagination.page = res['meta']['page'];
       }else if(res.code == -1){
         this.deniedClaimsList = [];
         this.toasterService.error(res.msg);
       }
     }
   }
 
   //#region " Pagination Methods "
 
   deniedClaimsListingPage(pageNo){
     this.pagination.currentPage = pageNo;
     if(this.searchType == 'all'){
       this.searchDenialClaims();
     }else if(this.searchType == 'advanced'){
       this.advancedSearchParams.page = pageNo;
       this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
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
 
   openDenialDetail(item, popupRef)
   {
     this.charge_procedure_id = item.charge_procedure_id;
     this.patient_payment_detail_id = item.patient_payment_detail_id;
     this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
   }
 
   OpenAssigneeTo(popupRef){

    if(this.selectedClaimsList.length>0){
      this.charge_procedure_ids = this.selectedClaimsList.map(p=>p.charge_procedure_id).join(',');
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

   ngOnDestroy(){
     if(this.templateSubscription){
       this.templateSubscription.unsubscribe();
     }
     if(this.modeParamSubscription){
       this.modeParamSubscription.unsubscribe();
     }
   }

   Close()
   {
     if(this.popupSettings.view=='popup'){
        this.popupSettings.model.close();
     }
     else{
      if(this.from == 'dental-reason-professional'){
        this.router.navigate(['/billing/denied-reasons/professional']);
      }else if(this.from == 'dental-reason-dental'){
        this.router.navigate(['/billing/denied-reasons/dental']);
      }
     }
     
   }


   hideShowOption()
   {
     var $this= this;
     $this.btnQuickLinksStatus =!$this.btnQuickLinksStatus;
     this.setOpen();

   }

   setOpen()
   {
      var $this= this;
      setTimeout(function(){
        $this.isOpen = $this.btnQuickLinksStatus;
      },100);
   }

   reLoadSearch(event)
   {
      if(event['IsReload'])
        this.searchDenialClaims();
   }
   getSelectedClaims()
   {
      // get selected Claims.
      this.selectedClaimsList = this.deniedClaimsList.filter(x=>x.selected == true);
      this.selectedClaimsForGenerateClaims = this.selectedClaimsList.filter(p=> this.StatusToAllowGenerateClaims.indexOf(p.denial_status_value)>=0);
   }

   generateHCFA(item,is_preview = 1){

    var obj = {
      billing_provider_id:item.billing_provider_id,
      location_id:item.location_id,
      billing_charge_id:item.billing_charge_id
    }
    this.PopUpTitle = item.appointment_type_id == '4' ? 'UB04' : this.PopUpTitle;
    this.current_appointment_type_id = item.appointment_type_id;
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

 openCharge(popupRef,item)
 {
   this.ChargeId = item.billing_charge_id;
   this.isDental = item.appointment_type_id == '2' ? true : false;
   this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
   this.popupSettings.modal = this.popupSettings.modalAdd;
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

openPatientPayment(chargeId,popupRef)
{
  if(chargeId && chargeId>0){
    this.ChargeId = chargeId;
    this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    this.popupSettings.modal = this.popupSettings.modalAdd;
   }
   else
     this.toasterService.error("Charge not found.");
}

manualPageLimit(evt){
  let page_limit = evt;
  if(page_limit){
    page_limit = parseInt(page_limit);
  }else{
    page_limit = 30;
  }
  this.advancedSearchParams.limit = page_limit,
  this.pagination.limit = page_limit;
  this.selected_limit = page_limit;
  if(this.searchType != 'advanced'){
    this.searchDenialClaims();
  }else{
    this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
  } 
}
}
