import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy, ViewChild, TemplateRef } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { environment, pagination_setting } from 'src/environments/environment';
import { ShareDataService, api_params, SettingService, PatientService } from 'src/app/shared';
import { AdvanceSearchTemplateService } from 'src/app/shared';
import { Subscription } from 'rxjs';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormBuilder, Validators } from '@angular/forms';
import { Practice } from 'src/app/shared/models/Practice';
import { BillingService } from '../billing.service';
@Component({
  selector: 'app-over-payment-claims-listing',
  templateUrl: './over-payment-claims-listing.component.html',
  styleUrls: ['./over-payment-claims-listing.component.css']
})
export class OverPaymentClaimsListingComponent implements OnInit {
current_practice_id = localStorage.getItem('current_practice_id');
  FilterSwitch = true;
  searchType : string = 'all'
  patient_status = "Active";
  notePreviewContent = '';
  modalRef: NgbModalRef;
  btnQuickLinksStatus = false;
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
    billing_claim_status:'49',
    // is_assigned_user:this.FilterSwitch
  };
  chargeList = [];
  ChargeId = "";
  patient_id = "";
  popupSettings:any = {
    view:'popup'
  };
  searchForm:any;
  AdvanceSearchControls = ["Plan"];
  GenerateClaimForStatus = ['6','14','15','16','17','24'];
  isInstitutional = false;
  chargeID : string='';
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_CHARGE_LISTING_URL,
    fields: [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
      },
      { 
        label:'Rendering/Attending Provider',
        name:'provider',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        provider_type:'rendering',
        isMultiple:true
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
        },
        labelCheckBox: {
          title: 'Exclude',
          ctrlName: 'isExcludeLocation',
          value: false,
          displayCheckbox: true
        },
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
        labelCheckBox: {
          title: 'Exclude',
          ctrlName: 'isExcludePlan',
          value: false,
          displayCheckbox: true
        },
      },
      {
        type:'lookup',
        name:'priority',
        label:'Responsible',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL'
        ,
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
        name:'balance',
        label:'Plan Balance',
        allow_negative:true,
        fields:{
          min_balance:{name:'min_balance',label:'Min. Plan Balance', type:'balance'},
          max_balance:{name:'max_balance',label:'Max. Plan Balance', type:'balance',disabled : true}
        }
      },
      {
        type:'combo',
        name:'balance',
        label:'Patient Balance',
        allow_negative:true,
        fields:{
          min_balance:{name:'min_patient_balance',label:'Min. Patient Balance', type:'balance'},
          max_balance:{name:'max_patient_balance',label:'Max. Patient Balance', type:'balance',disabled : true}
        }
      },
      {
        type:'lookup',
        name:'appointment_type_id',
        label:'Charge Type',
        options: [],
        lookupUrl:'GET_UTILITIES_APPOINTMENT_TYPES_URL',
        api : {
          excluded_items : this.isInstitutional ? '' : '4',
          multiple : true,
        },
      },
      {
        type:'combo',
        name:'dates',
        label:'Created Dates',
        fields:{
          from_date:{name:'created_from',label:'Created From', type:'datepicker'},
          to_date:{name:'created_to',label:'Created To', type:'datepicker',disabled : true}
        }
      },
      { 
        label:'Operating Provider',
        name:'operating_provider',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        provider_type:'rendering'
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
      name:'encounter_type',
      bindLabel : 'type',
      model : 'slug',
      label:'Visit Type',
      options: [],
      lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
  }, 
    { type: 'checkbox', name: 'uninsured', label: 'Uninsured Patient', value: '',events:{
          change:this.uninsuredEvent
        }},
    {
      type:'lookup',
      name:'hold_reason_id',
      label:'Hold Reason',
      options: [],
      lookupUrl:'GET_UTILITIES_HOLD_CLAIM_REASON_URL',
    },
  ]};

  templateSubscription;
  /**************************
        Sorting
   *************************/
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
  /****************************************/
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  selectedIndex = -1
  isDental = false;
  isdentalEnableSubscription:Subscription = null;
  pid = "";
  setting_storage_key = "overpayment-list-setting";
  hcfa_errors_list = [];
  hcfa_pdf_url = '';
  hcfa_pdf_uuid = '';
  is_preview = 1;
  paramSubscription;
  billing_claimsList = [];
  @ViewChild('hcfaStatusAlertPopup') hcfaStatusAlertPopup : TemplateRef<any>;
  @ViewChild('hcfaPopup') hcfaPopup : TemplateRef<any>;
  @ViewChild('bulkUpdateStatusAlertPopup')bulkUpdateStatusAlertPopup;
  public scrollConfig: PerfectScrollbarConfigInterface = {}
  chargeProcedures = {
    total_charge_amount:'',
    Procedures:[]
  };
  PopUpTitle="HCFA 1500";
  isInstitutionalEnableSubscription:Subscription = null;
  isAnyChargeToSelect: boolean = false;
  isAnyHCFAChargeToSelect: boolean = false;
  isSelectAll : boolean = false;
  ViewHCFAOptionTitle="View HCFA";
  isAllProfessionalChargeSelected = false;
  isAllInstitutionalChargeSelected = false;
  isDentalChargeSelected = false;
  isPaginationCounterEnabled:boolean=false;
  bulkUpdateErrors=[];
  totalCharges = 0;
  alertModalRef: NgbModalRef;
  constructor(  
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private shareAPI : ShareAPIService,
    private route : ActivatedRoute ,
    private fb : FormBuilder,
    private settingService : SettingService,
    private patientService : PatientService,
  ) { }

  ngOnInit() {
    // debugger
    this.isPaginationCounterEnabled=this.shareData.isPaginationCounterEnabled();
    if(this.isPaginationCounterEnabled){
      this.pagination.limit = 100;
      this.advancedSearchParams.limit = 100;
    }else{
      this.pagination.limit = this.pagination.limit;
      this.advancedSearchParams.limit = this.pagination.limit;
    }
    this.subscribeHoldClaimSubscribtion();
    this.subscribeFinancialClassStatus();
    this.initListSettings();
    this.setTemplateRefs();
    this.subscribeDentalPracticeStatus();
    this.subscribeInstitutionalPracticeStatus();
    this.subscribeServicingProviderStatus();
    if(this.current_practice_id=='165' || this.current_practice_id=='102'){
      this.searchOptions.fields.push( {
      type:'multicheckbox',
      label:'Encounter Type',
      name :'encounter_reason',
      class:'col-sm-3',
      fields:[
        {name:'ccm_by',value:'',label:'CCM', type:'checkbox'},
        {name:'rpm_by',value:'',label:'RPM', type:'checkbox'},
        {name:'annual_wellness',value:'',label:'Annual wellness', type:'checkbox'},
        ],events:{
          change:this.groupByEncounter
        }
      })
    }
  }

 
  initListSettings(){
    this.listSetting = this.shareData.getLocalData(this.setting_storage_key)?this.shareData.getLocalData(this.setting_storage_key) : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && limit){
      this.pagination.limit = limit;
    }
    // if(this.listSetting && this.listSetting.hasOwnProperty('is_assigned_user')){
    //   this.FilterSwitch = this.listSetting['is_assigned_user'];
    // }else{
    //   this.FilterSwitch = true;
    // }
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.searchType = 'keyword';
      this.overpaymentSearchField = this.listSetting['keyword'];
      this.searchCharges(page,true);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      // this.advancedSearchParams['is_assigned_user'] = this.FilterSwitch;
      this.defaultSearch = true;

    }else{
      this.searchCharges(page);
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
      this.listSetting['keyword'] = this.overpaymentSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination;
    // this.listSetting['is_assigned_user'] = this.FilterSwitch;
    this.shareData.setLocalData(this.setting_storage_key,this.listSetting);
  }
 
  editCharge(charge){
    this.setListSettings(charge.id);
    this.shareData.setLocalData('charge-open-from','overpayment-claims');
    if(charge['appointment_type_id'] == 2){
        this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge.id, isDental: true } });
    } else if(charge['appointment_type_id'] == 4){
        this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge.id} });
    }
    else{
         this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge.id} });
    }
  
  }
  searchkeywordCharge(){
    this.searchType= "keyword";
    this.searchCharges(1,true);
  }
  searchCharges(currPage = 1,searchKeyword = false,params=null){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        billing_claim_status:'49',
      }
    }
    if(params){
      for(let p in params){
         paramObj.params[p] = params[p];
      }
    }
    if(searchKeyword==true){
      paramObj.params['keyword'] = this.overpaymentSearchField;
    }

   
    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.chargeList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.chargeList = response.data;
          this.formateList();

        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
   current_appointment_type_id = '';
    HCFASelectedCharges = null;
    generateHCFA(charge,is_preview = 1){
      let charges = [];
      let appointment_type_id = '';
      if(charge){
        charges.push({
          billing_provider_id:charge.billing_provider_id,
          location_id:charge.location_id,
          billing_charge_id:charge.id
        });
        appointment_type_id = charge.appointment_type_id;
      }else{
        this.chargeList.forEach(element => {
          if(element['selected'] && element['billing_claim_id']){
            charges.push({
              billing_provider_id:element.billing_provider_id,
              location_id:element.location_id,
              billing_charge_id:element.id,
            });
            if(!appointment_type_id){
              appointment_type_id = element.appointment_type_id;
            }
          }
        });
      }
      if(charges && charges.length>0){
        this.PopUpTitle = appointment_type_id == '4' ? 'UB04' : this.PopUpTitle;
        this.current_appointment_type_id = appointment_type_id;
        this.HCFASelectedCharges = charges;
        this.shareAPI.getHCFA(charges,null,is_preview,appointment_type_id).then(res=>{
          this.hcfa_response(res,is_preview);
        }).catch(err=>{
          this.toasterService.error(err.message);
        });
      }else{
        this.toasterService.info("Please select any billing charge which is already billed.");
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

  /****************************************** 
             Keyword Fee Schedule 
  ******************************************/
  keywordPagination = false;
  overpaymentSearchField = '';
  
  formateList(){
    this.isSelectAll = false;
    this.chargeList.forEach(element => {
      element.patient_balance = element.patient_balance ? element.patient_balance : '0.00'; 
      element.plan_balance = element.plan_balance ? element.plan_balance : '0.00';
      element['selected'] = false;
      if(element['billing_claim_id']){
        this.isAnyHCFAChargeToSelect = true;
      }
      if(element['id']){
        this.isAnyChargeToSelect = true;
      }
    });
  }

  checkKeywordSearch(event){
    if(this.overpaymentSearchField=="" && event.key!="Enter"){
      this.searchCharges(1,true);
    }
  }
  clearKeywordSearch(){
    this.overpaymentSearchField="";
    this.searchCharges(1,true);
  }
/******************************************/


/***************************************
      Advance Search Implementaton
 **************************************/
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchCharges();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        
        
        this.pagination.collectionSize = res['meta']['count']
        this.chargeList = res.data;
        this.formateList();
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.chargeList = [];
        this.isAnyChargeToSelect = false;
        this.isAnyHCFAChargeToSelect = false;
        this.toasterService.error(res.msg);
      }
    }    
  }
  loadChargeListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchCharges(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchCharges(pageNo,true);

      // this.searchkeywordFeeSchedule(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
/*******************************************/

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

  reLoadSearch(event)
  {
    if(event['IsReload'])
       this.initListSettings();
  }
  
  openPatientPayment(chargeId)
  {
    this.setListSettings(chargeId);  
      this.router.navigate(['/billing/patient-payment'], { queryParams: { id: chargeId ,returnTo:'overpayment-claims' } }); 
  }

  openFollowUpNotes(popupRef,chargeId,pid)
  {
    this.ChargeId = chargeId;
    this.patient_id = pid;
    this.popupSettings.PopUpmodal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }

  onFollowUpUpdate(event)
  {
      if(event.status && event.is_note_added && this.ChargeId)
      {
        this.chargeList.filter(p=>p.id==this.ChargeId).map(p=>p.is_follow_up_notes=1);
      }
  }
  /************************************************
              DELETE CHARGE
   ***********************************************/
    //  REMOVE ACTION 
    deleteCharge(id , popupRef){

      var paramObj = {id : id};
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='delete'){
          this.shareData.showHideLoader('show');
  
          this.billingService.removeCharge(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
  
            if(response.code==0){
              this.toasterService.success(response.msg);
              this.searchCharges(this.pagination.currentPage);
            }else{
              this.toasterService.error(response.msg);
              
            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);
  
  
          });
        }
      });
      
    }
    ngOnDestroy(){
      if(this.paramSubscription) {
        this.paramSubscription.unsubscribe();
      }
      if(this.templateSubscription){
        this.templateSubscription.unsubscribe();
      }
      // if(!this.listSettingFlag){
      //   this.shareData.clearLocalData(this.setting_storage_key);
      // }
      if(this.isdentalEnableSubscription)
         this.isdentalEnableSubscription.unsubscribe();
      if(this.isInstitutionalEnableSubscription)
         this.isInstitutionalEnableSubscription.unsubscribe();
      
      if(this.servicingProviderStatusSubscription){
        this.servicingProviderStatusSubscription.unsubscribe();
      }
      if(this.isholdClaimEnabledSubscription){
        this.isholdClaimEnabledSubscription.unsubscribe();
      }
    }

    /**************************************************
            DENTAL MODULDE STATUS SUBSCRIPTION
     **************************************************/
    subscribeDentalPracticeStatus(){
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDental = dentalStatus;
      });
    }
    /******************************************************/
  

   mouseenter(charge){
    this.patient_status = charge['patient_is_active'] ? 'Active' : 'Inactive';
  }

  viewNote(encounter_id,popupRef){

    var paramObj = {
      params : {
        encounter:encounter_id
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.getNotesPreview(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){

            var preview = response.data['preview'];

            // var re = /'/gi;
            // preview = preview.replace(re, "\"");
            // var re = /#000000/gi;
            // preview = preview.replace(re, "red");

            this.notePreviewContent = preview;
            this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'md-modal-window'  , keyboard : false});
            this.modalRef.result.then(() => { 
                //on close
              },()=>{
                //on dismiss
              });

        }
        else{
          this.toasterService.error(response.msg)
        }
    });


    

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

  


  onBlukCreationClose(event){
    if(event && event.status)
       this.initListSettings();
  }
  ledgerPatient = {pid:'',name:'',full_name:''};
  viewPatientLedger(charge,popupRef){
    if(charge && charge['pid']){
      this.ledgerPatient.pid = charge['pid'];
      this.ledgerPatient.name = charge['full_name']?charge['full_name']:charge['patient_name'];
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    }else{
      this.toasterService.error('Patient not exist.');
    }
  }

  openSwipeCardPayment(popupRef) {
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='close'){
      }
    });
  }
  convertToProfessional(chargeObj) {
    this.setListSettings(chargeObj.id);
      this.router.navigate(['billing/add-charge'], { queryParams: { institutionalChargeId: chargeObj["id"] }});
  }
  convertToInstitutional(chargeObj) {
    this.setListSettings(chargeObj.id);
      this.router.navigate(['billing/add-institutional-charge'], { queryParams: { professionalChargeId: chargeObj["id"] }});
  }
  convertCharge(chargeObj,isConvertToInstitutional){
    var paramObj = {
      params : {
        id : chargeObj.id
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          this.billing_claimsList = response.data["billing_claims"] ? response.data["billing_claims"] : [];
          if(this.billing_claimsList.length > 0) {
            this.toasterService.error('The claim has already been submitted to the Insurance & it cannot be converted.');
          }else {
            if(isConvertToInstitutional) {
              this.convertToInstitutional(chargeObj);
            }else {
              this.convertToProfessional(chargeObj);
            }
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
  /**************************************************
    Servicing Provider STATUS SUBSCRIPTION
  **************************************************/
  servicingProviderStatusSubscription : Subscription;
  isServicingProviderEnabled : boolean = false;
  subscribeServicingProviderStatus(){
    this.servicingProviderStatusSubscription = this.shareData.isServicingProviderEnabled$.subscribe(status=>{
      this.isServicingProviderEnabled = status;
      let servicing_provider_ctrl = this.searchOptions.fields.filter(x=>x.name=="servicing_provider_id");
      if(!this.isServicingProviderEnabled){
        if(servicing_provider_ctrl && servicing_provider_ctrl.length>0){
          this.searchOptions.fields.splice(
            this.searchOptions.fields.indexOf(servicing_provider_ctrl[0], 0)
          ,1);
        }
      }else{
        if(!servicing_provider_ctrl || (servicing_provider_ctrl && servicing_provider_ctrl.length<=0)){
          this.searchOptions.fields.push({ 
            label:'Servicing Provider',
            name:'servicing_provider_id',
            value:'',
            type:'template',
            template_name:'providerTemplate',
            provider_type:'rendering'
          });
          this.setTemplateRefs();
        }
      }
    });
  }
  /**************************************************/
  advanceSearchFilters = {};
  getAdvanceSearchFormValue(val){
    // if(val && val['assigned_users']){
    //   this.FilterSwitch = false;
    //   val['is_assigned_user'] = false;
    // }
    // if(val && (val['assigned_user_id'])){
    //   this.FilterSwitch = false;
    //   val['is_assigned_user'] = false;  
    // }else if(val && (val['isAssignUser'])){
    //   this.FilterSwitch = false;
    //   val['is_assigned_user'] = false;
    //   val['assigned_user_id'] = '0';     
    // }
    // this.advancedSearchParams.is_assigned_user = this.FilterSwitch;
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    
    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
  }
  exportChargesAsCSV(){
    const allowedKeys = ['isFormValid', 'response'];
    const otherKeysPresent = Object.keys(this.advanceSearchFilters).some(
      (key) => !allowedKeys.includes(key)
    );
    if(Object.keys(this.advanceSearchFilters).length == 0 || !otherKeysPresent) {
      this.toasterService.error('Please apply at least one filter');
      return;
    }
    let url = api_params.GET_CHARGES_EXPORT_CSV;
    if(this.searchType == 'keyword' && this.overpaymentSearchField){
      this.advanceSearchFilters['keyword'] = this.overpaymentSearchField;
    }
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob',
    }
    paramObj.params['isformatedResponse'] = true;
    // paramObj.params['is_assigned_user'] = this.FilterSwitch;
    this.shareData.showHideLoader('show');
    this.billingService.exportChargesAsCSV(url,paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Overpayment Claims Report');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

    
  }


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
    selectCharge(charge,evt){
      this.ViewHCFAOptionTitle = "View HCFA";
      if(evt.target.checked && this.chargeList.filter(x => x.selected == true).length>=this.pagination.limit){
        this.toasterService.info("You can only select "+ this.pagination.limit+ " esuperbills at once.");
        evt.target.checked = false;
        return false;
      }
      charge.selected = !charge.selected;
      if(this.chargeList.filter(x => x.id).length == this.chargeList.filter(x => x.id  && x.selected == true).length){
        this.isSelectAll=true;
      }else{
        this.isSelectAll=false;
      }

      if(this.chargeList.filter(x => x.id).length == this.chargeList.filter(x => (x.id  && x.selected == false)).length){
        this.btnQuickLinksStatus=false;
      }else{
        this.btnQuickLinksStatus=true;
      }
      if(this.chargeList.filter(x=>x.appointment_type_id == 1 && x.selected==true).length == this.chargeList.filter(x => x.selected == true).length){
        this.isAllProfessionalChargeSelected = true;
      }else{
        this.isAllProfessionalChargeSelected = false;
      }
      if(this.chargeList.filter(x=>x.appointment_type_id == 4 && x.selected==true).length == this.chargeList.filter(x => x.selected == true).length){
        this.isAllInstitutionalChargeSelected = true;
      }else{
        this.isAllInstitutionalChargeSelected = false;
      }
      if(this.chargeList.filter(x=>x.appointment_type_id == 2 && x.selected==true).length>0){
        this.isDentalChargeSelected = true;
      }else{
        this.isDentalChargeSelected = false;
      }
      if(this.chargeList.filter(x => x.selected == true).length>0){
        if(this.isAllInstitutionalChargeSelected){
          this.ViewHCFAOptionTitle = "View UB04";
        }else if(this.isAllProfessionalChargeSelected){
          this.ViewHCFAOptionTitle = "View HCFA";
        }
      }
    }
    selectAll(){
      this.ViewHCFAOptionTitle = "View HCFA";
      this.isSelectAll = !this.isSelectAll;
      this.btnQuickLinksStatus=this.isSelectAll;
      var selected_count = 0;
      if(this.isSelectAll){
        this.chargeList.forEach(element => {
            if(selected_count >= this.pagination.limit){
              return false;
            }
            else{
              element.selected = true
            }
            selected_count++;
        });
      }
      else{
        this.chargeList.filter(x => x.selected).map(x =>x.selected = false);
      }
    if(this.isSelectAll && selected_count >= this.pagination.limit){
      this.toasterService.info(this.pagination.limit + " charges are selected.");
    }
    if(this.chargeList.filter(x=>x.appointment_type_id == 1 && x.selected==true).length == this.chargeList.filter(x => x.selected == true).length){
      this.isAllProfessionalChargeSelected = true;
    }else{
      this.isAllProfessionalChargeSelected = false;
    }
    if(this.chargeList.filter(x=>x.appointment_type_id == 4 && x.selected==true).length == this.chargeList.filter(x => x.selected == true).length){
      this.isAllInstitutionalChargeSelected = true;
    }else{
      this.isAllInstitutionalChargeSelected = false;
    }
    if(this.chargeList.filter(x => x.selected == true).length>0){
      if(this.isAllInstitutionalChargeSelected){
        this.ViewHCFAOptionTitle = "View UB04";
      }else if(this.isAllProfessionalChargeSelected){
        this.ViewHCFAOptionTitle = "View HCFA";
      }
    }

  }
  updateBillingChargeStatusesForm = this.fb.group({
    biling_charge_ids : ['',[]],
    type : ['billing_claim_status',[]],
    billing_claim_status : [null,[]],
    bill_to_patient : [true,[]],
    is_release_forced_hold : [false,[]],
  });
  chargeStatusFormSubmitted = false;
  claimStatusList = [];
  openBulkChargeStatusPopup(popupRef){
    let charges = [];
    this.updateBillingChargeStatusesForm.reset();
    this.chargeList.forEach(element => {
      if(element['selected'] && element['id']){
        charges.push(element['id']);
      }
    });
    if(charges.length>0){
      this.getClaimStatusUtilities();
      this.chargeStatusFormSubmitted = false;
      this.updateBillingChargeStatusesForm.get('biling_charge_ids').setValue(charges.join(','));
      this.updateBillingChargeStatusesForm.get('type').setValue('billing_claim_status');
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    }else{
      this.toasterService.error("Atleast one billing charge must be selected");
    }
    
  }
  getClaimStatusUtilities() {
    var paramObj = { params: {} };
    this.claimStatusList = [];
    this.settingService.getClaimStatusUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        if(response.data && response.data.length>0){
          this.claimStatusList = response.data;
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
      if(!this.IS_DNG_PRACTICE && !this.IS_BANGALI_PRACTICE){
        delete obj['is_release_forced_hold'];
      }
      this.shareData.showHideLoader('show');
      this.billingService.updateBillingChargeStatusesInBulk(obj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          this.toasterService.success("Billing Charge statuses updated successfully.");
          if(this.modalRef){
            this.modalRef.close();
            this.searchCharges();
          }
        }else if(response.code == -20 && (this.IS_DNG_PRACTICE || this.IS_BANGALI_PRACTICE)){
          //this.toasterService.error(response.msg);
          this.shareData.showHideLoader('hide');
          let chargeIds = obj.biling_charge_ids.split(',');
          let totalRecords = chargeIds.length; 
          this.bulkUpdateStatusAlert(response.errors,totalRecords);
        }else{
          this.toasterService.error(response.msg);
          this.shareData.showHideLoader('hide');
        }
      },err=>{
        this.toasterService.error(err.message);
      })
    }
  }
  groupByEncounter(item,event,form,options,ctrlName){
  if(ctrlName!=true){
    if(ctrlName=='ccm_by' && form.controls[ctrlName].value ){
      form.controls['encounter_reason'].value= 'ccm,ccm_bill';
      setRemainingCtrlsFalse(ctrlName);
    }else if(ctrlName=='rpm_by' && form.controls[ctrlName].value ){
      form.controls['encounter_reason'].value= 'rpm';
      setRemainingCtrlsFalse(ctrlName);
    }else if(ctrlName=='annual_wellness' && form.controls[ctrlName].value ){
      form.controls['encounter_reason'].value= 'awv';
      setRemainingCtrlsFalse(ctrlName);
    }else{
      
      for(let i=0;i<item.fields.length;i++){
          form.controls[item.fields[i].name].setValue(false);
      }
      form.controls['encounter_reason'].setValue(null);
    
    }
  }else if(ctrlName==true){
    for(let i=0;i<item.fields.length;i++){
      if(form.contains(item.fields[i].name) && form.controls[item.fields[i].name].value){
        if(item.fields[i].name=='ccm_by'){
          form.controls['encounter_reason'].value= 'ccm,ccm_bill';
          form.controls[item.fields[i].name].value = true;
        }else if(item.fields[i].name=='rpm_by'){
          form.controls['encounter_reason'].value= 'rpm';
          form.controls[item.fields[i].name].value = true;
        }else if(item.fields[i].name=='annual_wellness'){
          form.controls['encounter_reason'].value= 'awv';
          form.controls[item.fields[i].name].value = true;
        }
      }
    }
  }
    function setRemainingCtrlsFalse(ctrlName){
      for(let i=0;i<item.fields.length;i++){
        if(item.fields[i].name != ctrlName){
          form.controls[item.fields[i].name].setValue(false);
        }
      }
    }
  }
  uninsuredEvent(item,event,form,options,ctrlName){
  let selectedValue =  options.fields.filter(ele=>ele.selected==true);
  if(form.value && form.value.uninsured && options.fields.some(ele=>ele.selected==true)){
      uninsuredControlSetting('yes');
  }else{
      uninsuredControlSetting('no');
  }
   function uninsuredControlSetting(ctrlDisable){
    if(ctrlDisable=='yes'){
      if(selectedValue.some(ele=>ele.name=='priority')){
        form.controls['priority'].setValue(null,{emitEvent: false});
        form.controls['priority'].disable();
      }
      if(selectedValue.some(ele=>ele.name=='plan_id')){
         form.controls['plan_id'].setValue(null,{emitEvent: false});
         form.controls['plan_id'].disable();
      }
    }else if(ctrlDisable=='no'){
      if(selectedValue.some(ele=>ele.name=='priority')){
        form.controls['priority'].enable();
      }
      if(selectedValue.some(ele=>ele.name=='plan_id')){
        form.controls['plan_id'].enable();
      }
    }
   }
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
    if(this.searchType != 'advanced'){
      this.searchCharges(this.pagination.page);
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  onAssigneUserChange(e){
    // this.advancedSearchParams.is_assigned_user = this.FilterSwitch;
    // this.listSetting['is_assigned_user'] = this.FilterSwitch;
    this.resetPagination();
    this.searchCharges();
  }
  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }
  assignedUser = [];
  openAssignedUserPopup(id,popupRef){
    this.assignedUser = [];
      let paramObj = {
        params : {
          billing_charge_id : id
        }
      }
      this.shareData.showHideLoader('show');
      this.billingService.getAssignedUserHoldClaimData(paramObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          if(response.data){
            this.assignedUser = response.data;
          }
        }else{
          this.toasterService.error(response.msg);
        }
         this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'md-modal-window'  , keyboard : false});
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  }
  providerListing=[];
  selectedCharges = [];
  patientId = [];
  assignedStatusFormSubmitted = false;
  updateAssignedChargeStatusesForm = this.fb.group({
    billing_charge_ids : ['',[]],
    assigned_user_id  : [null,[Validators.required]],
    reason : ['',[]],
  });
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
  beforeSave(obj){
    let selectedObj=[];
    if(obj.reason && this.selectedCharges.length>0){
      this.selectedCharges.forEach(element=>{
        selectedObj.push({
          billing_charge_id : element,
          pid : this.patientId
        });
      })
      obj['biling_charges']=selectedObj;
      delete obj['billing_charge_ids'];
    }else{
      obj['billing_charge_ids']=this.selectedCharges.join(',');
    }
  }
  updateAssignedUser(){
    this.assignedStatusFormSubmitted = true;
    if(this.updateAssignedChargeStatusesForm.valid){
      var obj = Object.assign({}, this.updateAssignedChargeStatusesForm.getRawValue());
      this.beforeSave(obj);
      this.shareData.showHideLoader('show');
      this.billingService.updateAssignedClaimStatusesInBulk(obj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          this.toasterService.success(response.msg);
          if(this.modalRef){
            this.modalRef.close();
            this.searchCharges(1,false,this.listSetting['search-params']);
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
  openAssignedChargeStatusPopup(popupRef){
    this.selectedCharges = [];
    this.updateAssignedChargeStatusesForm.reset();
    this.chargeList.forEach(element => {
      if(element['selected'] && element['id']){
        this.selectedCharges.push(element['id']);
        this.patientId = element['pid'];
      }
    });
    if(this.selectedCharges.length>0){
      this.getFollowUpActionsUtility();
      this.assignedStatusFormSubmitted = false;
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    }else{
      this.toasterService.error("Atleast one claim must be selected");
    }
    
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
        // if(this.isHoldClaimEnabled){
        //   this.searchOptions.fields.push(  { 
        //     label:'Assign To',
        //     name:'assigned_user_id',
        //     value:null,
        //     type:'lookup',
        //     options: [],
        //     lookupUrl:'GET_PROVIDERS_LISTING_URL',
        //     any_date_required:false,
        //     params:{
            
        //     },
        //     api : {
        //       multiple : false,
        //       closeOnSelect : false,
        //       displayMoreTag : true,
        //       chooseAll : true,
        //       clearSearchOnAdd : true,
        //       sortByAdd : true,
        //       include_items : [
        //         {name:'Dr. Ethizo System',id:'7089',option_id:'7089'},
        //       ]
        //     },
        //     labelCheckBox: {
        //       title: 'unAssign',
        //       ctrlName: 'isAssignUser',
        //       value: false,
        //       displayCheckbox: true
        //     },
            
        //   },)
        // }
      }
    })
  }
  get IS_BANGALI_PRACTICE(){
    if(((environment.name == 'qa' || environment.name == 'local') && this.current_practice_id=='102')){
      return true;
    }else{
      return false;
    }
  }

  get IS_DNG_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && this.current_practice_id=='450')){
      return true;
    }else{
      return false;
    }
  }
  bulkUpdateStatusAlert(errors,totalRecords){
    this.bulkUpdateErrors = errors;
    this.totalCharges = totalRecords;
    // Get the count of failed records
    let failedRecords = errors ? errors.length : 0;
    // If some records were successfully updated, call the search API
    if (this.totalCharges > failedRecords) {
      this.searchCharges(1,false,this.listSetting['search-params']);
    }
    if(this.bulkUpdateErrors.length > 0)
      {
        this.alertModalRef = this.modalService.open(this.bulkUpdateStatusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size:'lg',windowClass: 'md-modal-window'});
        this.alertModalRef.result.then((res) => { 
          //on close
          if(this.modalRef){
            this.modalRef.close();
          }
        },()=>{
          //on dismiss
        });
      }
  }
  claimStatusFormSubmitted = false;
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
    this.chargeList.forEach(element => {
      if(element['selected'] && element['id']){ 
        charges.push({
          billing_charge_id : element['id'],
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
            this.searchCharges(1,false,this.listSetting['search-params']);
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

  get IS_DESTINY_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && this.current_practice_id=='1242')){
      return true;
    }else{
      return false;
    }
  }

}
