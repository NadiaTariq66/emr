import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, Input, ViewChild } from '@angular/core';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { NgbCalendar, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService, AdvanceSearchTemplateService, api_params } from 'src/app/shared';
import { Router } from '@angular/router';
import { environment, pagination_setting } from 'src/environments/environment';
import { FormBuilder, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';

@Component({
  selector: 'app-era-listing',
  templateUrl: './era-listing.component.html',
  styleUrls: ['./era-listing.component.css']
})
export class EraListingComponent implements OnInit {


  //#region " Properties "
  current_practice = localStorage.getItem('current_practice_id');
  @Input('eraSettings') eraSettings: any = {
    searchOptionURL: api_params.GET_ERA_SEARCH_URL,
    era_status: '1',
    is_denied :false
  };
  @ViewChild('postConfirmationPopup') postConfirmationPopup;
  
  btnQuickLinksStatus: boolean = false;
  isSelectAll: boolean = false;
  popupSettings: any = {};
  setting: any = {};
  selected_limit=50;
  pagination: any = {
    page: 1,
    limit: pagination_setting.limit30,
    maxSize: pagination_setting.maxSize,
    rotate: pagination_setting.rotate,
    ellipses: pagination_setting.ellipses,
    boundaryLinks: pagination_setting.boundaryLinks,
    currentPage: 1,
    collectionSize: 0
  }

  ERAPostStatus = [];
  SelectedCount = 0;
  PostedCount = 0;
  modalRef: NgbModalRef;
  ClaimParamObj = {
    params: {
      page: this.pagination.page,
      start: '0',
      limit: this.pagination.limit,
      response: 'detailed',
      cache: false,
    }
  }

  advancedSearchParams: any = {
    page: 1,
    start: '0',
    limit: this.pagination.limit,
    response: 'detailed',
    era_status: this.eraSettings.era_status,
    is_denied : this.eraSettings.is_denied,
  };
  searchType: string = 'all'
  defaultOptions: any = {};
  eobParameters: any = {
    era_claim_ids : '',
    screen:'era_listing',
    trace_no:'',
    era_status: this.eraSettings.era_status,
    is_denied : this.eraSettings.is_denied,
  };
  listSetting: any = {};
  listSettingFlag: boolean = false;
  selectedIndex = -1;
  SearchField = '';
  defaultSearch = false;
  path: string[] = [];
  ERAList = [];
  selectedClaimsList = [];
  order: Array<any> = []; //Asc on first click
  templateSubscription;
  searchForm: any;
  selectMessage = "Please select a record first.";
  chargeID : string='';
  searchOptions: any = {
    clearForm: 0,
    url: this.eraSettings.searchOptionURL + '?era_status=' + this.eraSettings.era_status,
    fields: [
      {
        label: 'Patient',
        name: 'pid',
        value: '',
        type: 'template',
        template_name: 'patientSearch'
      },
      {
        label: 'Rendering Provider',
        name: 'rendering_provider_id',
        value: '',
        type: 'template',
        template_name: 'providerTemplate',
        provider_type: 'rendering',
        isMultiple:true
      },
      {
        label: 'Billing Provider',
        name: 'billing_provider_id',
        value: '',
        type: 'template',
        template_name: 'providerTemplate',
        provider_type: 'billing'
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
        type: 'lookup',
        name: 'status_code',
        label: 'Status',
        options: [],
        lookupUrl: 'GET_UTILITIES_ERA_CLAIM_STATUS_URL',
        api : {
          excluded_items : ''
        },
      },
      {
        label: 'Payment Method',
        name: 'payment_method_code',
        value: '',
        type: 'select',
        options: [
          { label: 'All', value: null },
          { label: 'Automated Clearing House (ACH) ', value: 'ACH' },
          { label: 'Financial Institution Option', value: 'BOP' },
          { label: 'Check', value: 'CHK' },
          { label: 'Federal Reserve Funds/Wire Transfer - Nonrepetitive', value: 'FWT' },
          { label: 'Non-Payment Data', value: 'NON' },
        ]
      },
      {
        label: 'Check Number',
        name: 'trace_no',
        value: '',
        type: 'text',
      },
      {
        label: 'ERA File Name',
        name: 'era_file_name',
        value: '',
        type: 'text',
      },
      {
        label: 'Claim Number',
        name: 'claim_identifier',
        value: '',
        type: 'text',
      },
      {
        type: 'combo',
        name: 'dates',
        label: 'ERA Date(s)',
        fields: {
          from_date: { name: 'era_from', label: 'ERA From', type: 'datepicker' },
          to_date: { name: 'era_to', label: 'ERA To', type: 'datepicker', disabled: true }
        }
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
          ...(this.current_practice === '165' ? { active: 1 } : {})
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
      { label:'Check Amount',name:'check_amount',value:'',type:'text' },

    ], is_multiple_dates: true
  };

  //#endregion " Properties "

  //#region " Constructor and Component Hooks "
  uploadFileModalRef: NgbModalRef;
  selectedFiles = [];
  forceHeldClaimsList=[];
  getCurrentMonthStart(){
    return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',0));
  }
  allowedKeys = [
    "check_to",
    "check_from",
    "era_status",
    "isFormValid",
    "is_denied",
    "limit",
    "page",
    "response",
    "start"
  ];
  extraKeys=[];
  constructor(
    private billingService: BillingService,
    private toasterService: ToastrService,
    private modalService: NgbModal,
    private shareData: ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private router: Router,
    private fb: FormBuilder,
    private calenderService : NgbCalendar
  ) { }

  ngOnInit() {
    this.subscribeHoldClaimSubscribtion();
    if(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.IS_BANGALI_PRACTICE || this.IS_SMC_PRACTICE)){
      this.pagination.limit=15;
      this.advancedSearchParams.limit = 15;
      this.ClaimParamObj['params']['limit']=15;
    }
    this.searchOptions.url = this.eraSettings.searchOptionURL + '?era_status=' + this.eraSettings.era_status;
    this.advancedSearchParams.era_status = this.eraSettings.era_status;
    this.eobParameters.era_status = this.eraSettings.era_status;
    this.advancedSearchParams.is_denied = this.eraSettings.is_denied;
    this.eobParameters.is_denied = this.eraSettings.is_denied;
  
    if(!this.eraSettings.is_denied){
      this.searchOptions.fields.filter(p=>p.name=='status_code').map(x=>x.api.excluded_items='4');
    }
    if(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.current_practice==this.PracticeIDs.BANGALI_HEALTH_CARE || this.current_practice==this.PracticeIDs.SMC || this.current_practice==this.PracticeIDs.ABODE_CARE)){
      delete this.advancedSearchParams['is_denied'];
      delete this.eobParameters['is_denied'];
    }else{
      this.searchOptions.url = this.eraSettings.searchOptionURL + '?era_status=' + this.eraSettings.era_status + '&is_denied=' + this.eraSettings.is_denied;
    }
    this.addDefaultFilter();
    this.initListSettings();
    this.setTemplateRefs();
  }
  getToday(){
    return this.shareData.convertDate(this.calenderService.getToday());
  }
  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(this.isholdClaimEnabledSubscription){
      this.isholdClaimEnabledSubscription.unsubscribe();
    }
    this.shareData.clearLocalData('era-list-setting');
  }
  
  //#endregion " Constructor and Component Hooks "


  //#region " Private Methods "

  initListSettings() {
    this.listSetting = this.shareData.getLocalData('era-list-setting') ? this.shareData.getLocalData('era-list-setting') : {};
    this.selectedIndex = this.listSetting ? (this.listSetting.id ? this.listSetting.id : '') : ''
    var page = this.listSetting ? (this.listSetting.pagination ? this.listSetting.pagination.page : this.pagination.page) : this.pagination.page;
    var limit = this.listSetting ? (this.listSetting.pagination ? this.listSetting.pagination.limit : this.pagination.limit) : this.pagination.limit;
    if (this.listSetting && this.listSetting['search-params']) {
      const params = this.listSetting['search-params'];
      const paramKeys = Object.keys(params);
      this.extraKeys = paramKeys.filter(key => !this.allowedKeys.includes(key));
    }
    if (this.listSetting && (this.listSetting['keyword'] || this.listSetting['keyword'] == "")) {
      this.SearchField = this.listSetting['keyword'];
      this.searchKeyword(false,page);
    } else if (this.listSetting && this.listSetting['search-params'] && this.checkExtraKeys()) {
      this.defaultOptions = Object.assign({}, this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;
    } else {
      if((this.eraSettings.era_status=='2') || (this.eraSettings.era_status=='1' && !this.eraSettings.is_denied)){
        this.defaultOptions['check_from'] = (this.eraSettings.era_status=='1' && !this.eraSettings.is_denied) ?null:this.getCurrentMonthStart();
        this.defaultOptions['check_to'] = (this.eraSettings.era_status=='1' && !this.eraSettings.is_denied)?this.getToday():this.shareData.getCurrentMonthEnd();
        this.defaultSearch=true;
      }else{
        this.searchERA(page);
      }
    }
    if (this.listSetting && this.listSetting['orderBy']) {
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property, order.order);

    }
  }
  checkExtraKeys(){
    if((this.eraSettings.era_status=='2') || (this.eraSettings.era_status=='1' && !this.eraSettings.is_denied)){
      if(this.extraKeys.length>0){
        if (this.listSetting && this.listSetting['search-params']) {
          delete this.listSetting['search-params']['check_from'];
          delete this.listSetting['search-params']['check_to'];
          this.listSetting['search-params']['check_from'] = (this.eraSettings.era_status=='1' && !this.eraSettings.is_denied) ?null:this.getCurrentMonthStart();
          this.listSetting['search-params']['check_to'] = (this.eraSettings.era_status=='1' && !this.eraSettings.is_denied)?this.getToday():this.shareData.getCurrentMonthEnd();
        }
       return true;
      }else
       return false;
    }else{
      if (this.listSetting && this.listSetting['search-params']) {
        delete this.listSetting['search-params']['check_from'];
        delete this.listSetting['search-params']['check_to'];
      }
      return true;
    }
  }
  public get PracticeIDs(): typeof PRACTICEIDs {
     return PRACTICEIDs; 
   }
  searchERA(currPage = 1, searchKeyword = false,params=null) {
    this.pagination.page = currPage;
    var paramObj = {
      params: {
        page: this.pagination.page,
        start: '0',
        limit: this.pagination.limit,
        response: 'detailed',
        era_status: this.eraSettings.era_status,
        is_denied: this.eraSettings.is_denied,
      }
    }
    if(params){
      for(let p in params){
         paramObj.params[p] = params[p];
      }
    }
    if(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.current_practice==this.PracticeIDs.BANGALI_HEALTH_CARE || this.current_practice==this.PracticeIDs.SMC || this.current_practice==this.PracticeIDs.ABODE_CARE)){
      delete paramObj.params['is_denied'];
    }
    if (searchKeyword == true || this.SearchField) {
      paramObj.params['keyword'] = this.SearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.SearchField)) : '';
    }


    this.shareData.showHideLoader('show');
    this.billingService.searchERA(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      this.ERAList = [];
      if (response.code == 0) {
        this.pagination.collectionSize = response['meta']['total'];
        if (response.data) {
          this.selectedClaimsList=[];
          this.ERAList = response.data;
          this.ERAList.forEach(element => {
            element.claimlist.forEach(item => {
              item['selected'] = false;
              var errors = item.era_errors ? JSON.parse(item.era_errors) : [];
              if (errors && errors.length>0) {
                item.era_errors = errors.filter(p=>p.status == 'false'); 
                // item.era_errors.forEach(error => {
                //   item["errors"] = item["errors"] ? item["errors"] : "";
                //   if (error["status"] == 'false')
                //     item["errors"] += error["field_name"] + ": " + error["error_message"] + " \n";
                // });
              }
              else{
                item.era_errors = [];
              }
            });
          });
        }
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  markPosted(popupRef,traceno=null)
  {
    var selected = [];
    if(traceno)
      selected = this.selectedClaimsList.filter(p=> p.traceno == traceno && p.era_errors && p.era_errors.length > 0 );
    else
      selected = this.selectedClaimsList.filter(p=>p.era_errors && p.era_errors.length > 0 );

    if(selected.length > 0 )
    {
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='yes'){
          this.updateERAStatus('2', '1',traceno);
        }
      });
    }
    else
      this.updateERAStatus('2', '1',traceno);
  }
  updateERAStatus(era_status, isMarkePosted = '0',traceno=null,claim=null) {
    

    var selected = [];
    if(!claim){
      if(traceno)
      selected = this.selectedClaimsList.filter(p => p.traceno == traceno).map(p => p.era_claim_id);
      else
        selected = this.selectedClaimsList.map(p => p.era_claim_id);
    }

    if(this.eraSettings['era_status'] == '2' && this.selectedClaimsList.length>0){
      let sClaimList = this.selectedClaimsList.filter(p=> p.is_mark_posted == 'Yes');
      selected = sClaimList.map(p => p.era_claim_id);
    }
    

    if (selected.length > 0 || claim) {

      var paramObj = {
        era_claim_id: selected.length > 0? selected.join(',') : claim.era_claim_id,
        era_status : era_status,
        is_mark_posted : isMarkePosted
      }


      this.shareData.showHideLoader('show');
      this.billingService.updateERAStatus(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          this.searchERA(this.pagination.page,false,this.listSetting['search-params']);
          this.toasterService.success(response.msg);
        } else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });

    }
    else if(selected.length<=0 && this.selectedClaimsList.length>0){
      this.toasterService.info("Only marked as posted records are allowed.");
    }else{
      this.toasterService.info(this.selectMessage);
    }

  }

  viewEOBDetail(popupRef, era_file_id = "",traceno = "") {

    this.eobParameters.era_claim_ids = '';
    if (era_file_id && traceno) {
      this.ERAList.filter(p => p.era_file_id == era_file_id && p.traceno == traceno).map(p => p.claimlist).forEach(element => {
        this.eobParameters.era_claim_ids += element.map(p => p.era_claim_id).join(',');
      });
    }
    else
      this.eobParameters.era_claim_ids = this.selectedClaimsList.map(p => p.era_claim_id).join(',');

    if (this.eobParameters.era_claim_ids && this.eobParameters.era_claim_ids.split(',').length > 0)
      this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    else
      this.toasterService.info(this.selectMessage);
  }

  //#endregion " Private Methods "

  //#region " Helper Methods "

  updateErrorStatus(event) {

  }
  openCharge(popupRef, chargeId) {
    this.popupSettings['chargeId'] = chargeId;
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
  }

  openFinancialSummary(popupRef, chargeId) {

    this.popupSettings['chargeId'] = chargeId;
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });

  }

  popupDone(event){
    if(event.status){
      this.shareData.setLocalData('era-list-setting',this.listSetting);
      this.searchERA(this.pagination.page,false,this.listSetting['search-params']);
    }

    if(event.action == 'close')
       this.modalRef.close();
  }

  openLinkInsurances(popupRef, claim, is_multiple=false,trace_id,payer='') {

    this.setting['whichPopup'] = is_multiple ? 'LinkMultipleClaimInsurances' : 'LinkSingleClaimInsurances';
    if(is_multiple){
      if (this.selectedClaimsList.map(p => p.billing_claim_id).length > 0) {

        var claimsList =[];
        this.selectedClaimsList.forEach(claim => {
            if (!claimsList.find(p=>p.era_claim_id==claim['era_claim_id']))
                claimsList.push(claim); 
        });

        this.setting['claimsList'] = claimsList;
        if(claimsList.length<=0){
          this.toasterService.info(this.selectMessage);
          return false;
        }

      }
      else {
        this.toasterService.info(this.selectMessage);
        return false;
      }

    }
    else{
      this.setting['claim'] = claim;
      this.setting['trace_id'] = trace_id;
      this.setting['era_plan_name'] = payer;
    }
    
    if(is_multiple){
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
    }
    else{
      this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
    }
    this.modalRef.result.then(() => {

    });

  }

  viewFile(era_file_id, popupRef) {

    if (!era_file_id) {
      var unique_fileIds = this.selectedClaimsList.map(p => p.era_file_id).filter(function (elem, index, self) {
        return index === self.indexOf(elem);
      });
    }

    if(era_file_id || unique_fileIds.length>0)
    {
      var paramObj = {
        params: {
          id: era_file_id ? era_file_id : unique_fileIds.join(',')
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

  setTemplateRefs() {

    this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
      this.searchOptions,
      this.resolver,
      this.containerRef)
      .subscribe(res => {
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }

  getFormObject(formData) {
    this.searchForm = formData;
  }

  sortTable(prop: string, currOrder) {
    this.order = [];
    if (currOrder) {
      this.order[prop] = currOrder;

    } else {
      this.order[prop] = -1;
    }
    this.path = prop.split('.')
    this.order[prop] = this.order[prop] * (-1); // change order
    return false; // do not reload
  }

  selectAll() {
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus = this.isSelectAll;
    if (this.isSelectAll)
      this.setClaimsStatus(true);
    else
      this.setClaimsStatus(false);

    this.getSelectedClaims();
  }
  selectClaim(Claim,traceno, $event) {
    if($event.target.checked && this.selectedClaimsList.length>=this.selected_limit && !(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.current_practice==this.PracticeIDs.ABODE_CARE)))
    {
       this.toasterService.info("You can only select "+ this.selected_limit+ " claims at once.");
       $event.target.checked = false;
       return false;
    }
    let selected_count = this.selectedClaimsList.length;
    if(traceno){
      this.ERAList.forEach(element => {
        if(element.traceno == traceno){
          element.claimlist.forEach(claim => {
            if($event.target.checked && selected_count >= this.selected_limit && !(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.current_practice==this.PracticeIDs.ABODE_CARE))){
              return false;
            }else{
              if((this.current_practice!='204' && this.current_practice!='449') || ((this.current_practice == '204' || this.current_practice == '449') && (!this.eraSettings.is_denied || (this.eraSettings && this.eraSettings.is_denied && claim.payment_amount>=0 && claim.status_code.toLowerCase().indexOf('reversal') == -1)) )){
                claim.selected = $event.target.checked;
                if(claim.selected){
                  selected_count++;
                }else{
                  selected_count--;
                }
              }
            }
          });
        }
      });
    }else if(Claim){
      Claim.selected = !Claim.selected;
    }
    if($event.target.checked && selected_count >= this.selected_limit && !(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.current_practice==this.PracticeIDs.ABODE_CARE))){
      this.toasterService.info(this.selected_limit + " ERA's are selected.");
    }

    if (this.getClaimsCount() == this.getClaimsByStatus(true).length)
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

  getSelectedClaimsByTraceNo(traceno) {
    var result = [];
    this.selectedClaimsList.forEach(element => {
      if(element.traceno==traceno){
          result.push(element);
      }
    });

    return result;
  }

  getClaimsByStatus(selected) {
    var result = [];
    this.ERAList.forEach(x => {
      x.claimlist.forEach(element => {
        if (element.selected == selected) {
          element.era_file_id = x.era_file_id;
          element.traceno = x.traceno;
          element.era_plan_name = x.payer;
          result.push(element);
        }

      });
    });

    return result;
  }

  getClaimsCount() {
    return this.ERAList
      .map(x => x.claimlist.length)
      .reduce((sum, current) => sum + current);
  }

  setClaimsStatus(selected) {
    var selected_count = 0;
    this.ERAList.forEach(x => {
      x.claimlist.forEach((element) => {
        if(selected && selected_count >= this.selected_limit && !(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.current_practice==this.PracticeIDs.ABODE_CARE))){
          return false;
        }
        else{
          if((this.current_practice!='204' && this.current_practice!='449') || ((this.current_practice == '204' || this.current_practice == '449') && (!this.eraSettings.is_denied || (this.eraSettings && this.eraSettings.is_denied && element.payment_amount>=0 && element.status_code.toLowerCase().indexOf('reversal') == -1)) )){
            element.selected = selected;
          }
        }

        selected_count++;
          
      });
    });

    if(selected && selected_count >= this.selected_limit && !(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.current_practice==this.PracticeIDs.ABODE_CARE)))
     this.toasterService.info(this.selected_limit + " ERA's are selected.");

  }

  getSelectedClaims() {
    // get selected Claims.
    this.selectedClaimsList = this.getClaimsByStatus(true);
  }

  postPayment(popupRef,traceno)
  {

    var selected_claims = [];
    if(traceno)
       selected_claims  = this.getSelectedClaimsByTraceNo(traceno);
    else if (this.selectedClaimsList.map(p => p.billing_claim_id).length > 0) {
       selected_claims  = this.selectedClaimsList;
    }

    if(selected_claims.length>0)
    {
      if(this.current_practice == '102' || this.current_practice == '67'){
        let unposted_check_no = [];
        this.ERAList.map(era => {
          const filteredClaims = era.claimlist.filter(claim =>
            selected_claims.some(selected => selected.era_claim_id === claim.era_claim_id)
          );
          if (filteredClaims.length > 0) {
            // Calculate the total_claims_payment_amount and round it to 2 decimal places
            const total_claims_payment_amount = parseFloat(
              filteredClaims.reduce((sum, claim) => {
                return sum + parseFloat(claim.payment_amount);
              }, 0).toFixed(2) // Round to 2 decimal places
            );
          
            // Add check_paid_amount and round the total to 2 decimal places
            const total = parseFloat(
              (total_claims_payment_amount + parseFloat(era.check_paid_amount)).toFixed(2)
            );
          
            if (total > parseFloat(era.total_payment_amount)) {
              this.selectClaim(null, era.traceno, { target: { checked: false } });
              // Splice claims from selected_claims list that belong to this check
              selected_claims = selected_claims.filter(selected =>
                !filteredClaims.some(claim => claim.era_claim_id === selected.era_claim_id)
              );
              unposted_check_no.push(era.traceno);
            }
          }
        }).filter(Boolean);
        if(unposted_check_no.length>0){
          let chk_nos = unposted_check_no.join(",");
          this.toasterService.error(`Claim(s) posted amount exceed the check amount. Please review claims with check# ${chk_nos}`)
        }
      }
      
      if(selected_claims.length>0){
        var trace_ids =[];
        selected_claims.forEach(element => {
          if(trace_ids.indexOf(element['trace_id'])<0)
             trace_ids.push(element['trace_id']);
        });
        var paramObj = [];
        trace_ids.forEach(element => {
          paramObj.push({
            trace_id: element,
            billing_claim_id: selected_claims.filter(p=>p.trace_id == element).map(p => p.billing_claim_id).join(','),
            era_claim_id : selected_claims.filter(p=>p.trace_id == element).map(p => p.era_claim_id).join(','),
          })
        });
        let forceHeldClaims = selected_claims.filter(claim=>claim.is_hold_claim == true);
        if(forceHeldClaims.length>0 && (this.IS_DNG_PRACTICE || this.IS_BANGALI_PRACTICE)){
          this.confirmHoldClaimsAndPostPayments(forceHeldClaims,paramObj,popupRef);
        }else{
          this.autoPaymentPosting(paramObj,popupRef);
        }
      }
     
    }
    else{
      this.toasterService.info(this.selectMessage);
    }
  }

  //#endregion " Helper Methods "

  //#region " Pagination and KeyWord Search Methods "

  searchKeyword(reset: boolean = false,pageNo=1) {
    if (reset || this.searchType != 'keyword') {
      this.searchType = 'keyword';
      // this.resetPagination();
    }

     this.searchERA(pageNo,true);
  }

  //   var paramObj = {
  //     params: this.advancedSearchParams,
  //   }
  //   paramObj.params.page = this.pagination.currentPage;
  //   paramObj.params.limit = this.pagination.limit;
  //   paramObj.params['keyword'] = this.SearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.SearchField)) : '';

  //   this.shareData.showHideLoader('show');
  //   this.billingService.searchERA(paramObj).subscribe(res => {
  //     var response = res['response'];
  //     this.shareData.showHideLoader('hide');

  //     this.ERAList = [];
  //     if (response.code == 0) {
  //       this.pagination.collectionSize = response['meta']['total'];
  //       if (response.data) {
  //         this.ERAList = response.data;
  //         this.ERAList.forEach(element => {
  //           element.claimlist.forEach(item => {
  //             item.era_errors = item.era_errors ? JSON.parse(item.era_errors) : [];
  //             if(item.era_errors){
  //               item.era_errors.forEach(error => {
  //                 item["errors"] = item["errors"] ? item["errors"] : "";
  //                 if (error["status"] == 'false')
  //                   item["errors"] += error["field_name"] + ": " + error["error_message"] + " \n";
  //               });
  //             } 
  //           });
  //         });
  //       }
  //     }
  //     else {
  //       this.pagination.collectionSize = 0;
  //     }
  //   }, err => {
  //     this.shareData.showHideLoader('hide');
  //     this.toasterService.error(err.message);
  //   });
  // }

  getAdvancedSearchResults(res) {
    this.listSetting['search-params'] = {};
    if (res) {
      if (res.searchOptions) {
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchERA();
      } else if (res.code == 0) {
        if (this.searchType != 'advanced') {
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
        }
        this.pagination.collectionSize = res['meta']['total'];
        this.ERAList = res.data;
        this.ERAList.forEach(element => {
          element.claimlist.forEach(item => {
            item['selected'] = false;
            var errors = item.era_errors ? JSON.parse(item.era_errors) : [];
            if (errors && errors.length>0) {
              item.era_errors = errors.filter(p=>p.status == 'false'); 
              // item.era_errors.forEach(error => {
              //   item["errors"] = item["errors"] ? item["errors"] : "";
              //   if (error["status"] == 'false')
              //     item["errors"] += error["field_name"] + ": " + error["error_message"] + " \n";
              // });
            }
            else{
              item.era_errors = [];
            }
            
          });
        });
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params'] ? (res['search-params'].params ? res['search-params'].params : res['search-params']) : {}
      }
    }
  }

  checkKeywordSearch(event) {
    if (this.SearchField == "" && event.key != "Enter") {
      this.searchKeyword();
    }
  }
  clearKeywordSearch() {
    this.SearchField = "";
    this.searchKeyword();
  }

  loadERAListing(pageNo) {
    if (this.searchType == 'all') {
      this.ClaimParamObj.params.cache = false;
      this.searchERA(pageNo);
    } else if (this.searchType == 'keyword') {
      this.searchKeyword(false,pageNo);

    } else if (this.searchType == 'advanced') {
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({}, this.advancedSearchParams);
    }
  }

  //#endregion " Pagination and KeyWord Search Methods "


  /************************
      EXPORT EXCEL
    **********************/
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
      let url=this.eraSettings.era_status==2?api_params.EXPORT_ERA_EXCEL_URL:api_params.GET_ERA_SEARCH_URL;
      let paramObj = {
        params : Object.assign({},this.advanceSearchFilters),
        responseType:'blob'
      }
      paramObj.params['response'] = 'detailed';
      paramObj.params['is_excel'] = 1;
      paramObj.params['isformatedResponse'] = true;
      paramObj.params['era_status'] = this.eraSettings.era_status;
      paramObj.params['is_denied'] = this.eraSettings.is_denied;
      if(this.eraSettings.era_status == 1 && !this.eraSettings.is_denied && (this.current_practice==this.PracticeIDs.BANGALI_HEALTH_CARE || this.current_practice==this.PracticeIDs.SMC || this.current_practice==this.PracticeIDs.ABODE_CARE)){
        delete paramObj.params['is_denied'];
      }
  
      if (this.searchType == 'keyword' && this.SearchField) {
        paramObj.params['keyword'] = this.SearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.SearchField)) : '';
      }
      this.shareData.showHideLoader('show');
        this.billingService.exportERAExcel(url,paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.shareData.downloadFile(res,(this.eraSettings.era_status==1 && this.eraSettings.is_denied==false)  ? 'ERA Pending': (this.eraSettings.era_status==2 ? 'ERA Posted': (this.eraSettings.era_status==3 ?'ERA ProblemList': ((this.eraSettings.era_status==1 && this.eraSettings.is_denied ==true)?'ERA Denied': ''))));

      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
    paidAmountTooltip(era){
      let eraPaidAmount = this.eraSettings.is_denied==false ? 'Provider Amount: $' + era.batch_paid_amount : null;
      if(this.eraSettings.era_status == 1 && this.eraSettings.is_denied == false) {
        eraPaidAmount += '\nProvider Adj Amount: $' + era.check_provider_payment_amount;
      }
      return eraPaidAmount;
    }
    get IS_SMC_PRACTICE(){
      if((environment.name == 'production' && this.current_practice=='165')){
        return true;
      }else{
        return false;
      }
    }
    providerPaidAmountTooltip(era){
      let eraPaidAmount = 'Posted Amount: $' + era.check_paid_amount;
      return eraPaidAmount;
    }
    tooltipEncounter = "";
    tooltipPatBal = 0;
    tooltipPlanBal = 0;
    claimNumberTooltip(era){
      this.tooltipEncounter = era.alternate_claim_no ?era.alternate_claim_no : '';
      this.tooltipPatBal = era.patient_balance;
      this.tooltipPlanBal = era.plan_balance;
    }
    openChargeDetail(item, popupRef)
    {
      this.chargeID = item.billing_charge_id;
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
    }
    
    openPatientPayment(chargeId,popupRef){
      if(chargeId && chargeId>0){
        this.chargeID = chargeId;
        this.popupSettings.modalAdd = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
        this.popupSettings.modal = this.popupSettings.modalAdd;
      }
      else
        this.toasterService.error("Charge not found.")
    }
    upload835File(popupRef) {
      this.uploadFileModalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
    }
    onFileSelected(event): void {
      const files = event.target.files;
      const invalidFiles = []; // Array to store filenames with invalid extensions
      for (let i = 0; i < files.length; i++) {
        const fileName = files[i].name;
        const fileExtension = fileName.split('.').pop().toLowerCase(); // Get the file extension in lowercase
        // Check if the file extension is one of the allowed extensions
        if (['.835', '.txt', '.dat', '.rmt', '.edi'].includes('.' + fileExtension)) {
          this.selectedFiles.push(files[i]);
        } else {
          // If the file extension is not allowed, add the filename to invalidFiles array
          invalidFiles.push(fileName);
        }
      }
     
      if (invalidFiles.length > 0) {
        this.toasterService.error('The following file(s) have invalid format: ' + invalidFiles.join(', '));
      }
    }
    deleteUploadedFile(fileName){
      this.selectedFiles = this.selectedFiles.filter(file => file.name != fileName);
    }
    upload835Files(){
      if(this.selectedFiles.length > 0) {
        var fd = new FormData();
        // Append each file to the FormData object
        for (let i = 0; i < this.selectedFiles.length; i++) {
          fd.append('files[]', this.selectedFiles[i]);
        }

        this.shareData.showHideLoader('show');
        this.billingService.upload835Files(fd).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.selectedFiles = [];
            this.uploadFileModalRef.close();
            this.shareData.showHideLoader('hide');
            this.toasterService.success(response.msg);
          }else{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
  
        });
      }
    }
    selectedClaimID='';
    openBulkChargeStatusPopup(eraClaimId,popupRef){
      this.selectedClaimID='';
      this.selectedClaimID=eraClaimId;
      this.getClaimStatusUtilities();
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    }
    selectedClaimStatus: any;
    updateChargeStatus(){
      if(this.selectedClaimStatus){
        var obj = {};
        obj['claim_status_code']=this.selectedClaimStatus;
        obj['era_claim_id']=this.selectedClaimID;
        this.shareData.showHideLoader('show');
        this.billingService.changeEraStatus(obj).subscribe(res=>{
          let response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code == 0){
            this.toasterService.success("Charge statuses updated successfully.");
            if(this.modalRef){
              this.modalRef.close();
              this.searchERA();
            }
          }else{
            this.toasterService.error(response.msg);
            this.shareData.showHideLoader('hide');
          }
        },err=>{
          this.toasterService.error(err.message);
        })
      }else{
        this.toasterService.error("First Select Billing Status");
      }
    }
    claimStatusList=[];
    getClaimStatusUtilities() {
      var paramObj = { params: { } };
      this.claimStatusList = [];
      this.billingService.getClaimStatusUtilities(paramObj).subscribe(res => {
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
    confirmHoldClaimsAndPostPayments(forceHeldClaims,paramObj,popupRef){
      let billing_claim_ids = forceHeldClaims.map(obj=> obj.billing_claim_id);
      var queryParams = {
        params: {
          claim_ids: billing_claim_ids.join(','),
        }
      }
      this.shareData.showHideLoader('show');
      this.billingService.getClaimAssignedUser(queryParams).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          this.forceHeldClaimsList = response.data;
          const modalClass = this.isHoldClaimEnabled ? 'md-modal-window is-hold-claim-enable post-confirm-popup' : 'md-modal-window is-hold-claim-disable post-confirm-popup';

          this.modalService.open(this.postConfirmationPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size:'lg',windowClass: modalClass}).result.then(res=>{
            if(res=='yes'){
              this.autoPaymentPosting(paramObj,popupRef);
            }
          });
        } else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
    autoPaymentPosting(paramObj,popupRef){
      this.shareData.showHideLoader('show');
        this.billingService.autoPosting(paramObj).subscribe(res => {
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if (response.code == 0) {
  
            this.searchERA(this.pagination.page,false,this.listSetting['search-params']);
            
            if(response.data)
            {
              response.data.forEach(element => {
              
                var claim = this.selectedClaimsList.filter(p=>p.billing_claim_id == element.billing_claim_id );
                if(claim && claim.length>0)
                {
                  this.ERAPostStatus.push({
                    claim_number:claim[0].claim_no ,
                    dos: claim[0].dos_date,
                    status: element.status,
                    error: element.errors? element.errors.join(' ') : null
                  });
                }
  
              });
  
              this.SelectedCount =  this.selectedClaimsList.length;
              this.PostedCount = this.ERAPostStatus.filter(p=>p.status==true).length;
  
              if(this.ERAPostStatus.length > 0 && this.ERAPostStatus.filter(p=>p.status == false).length > 0 )
              {
                this.ERAPostStatus = this.ERAPostStatus.filter(p=>p.status == false); // View Only with Status false.
                this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
                this.modalRef.result.then(() => { 
                  //on close
                  this.ERAPostStatus = [];
                },()=>{
                  //on dismiss
                  this.ERAPostStatus = [];
                });
              }
              else
                  this.toasterService.success(response.msg);
            }
            else
               this.toasterService.success(response.msg);
  
          } else {
            this.toasterService.error(response.msg);
          }
        }, err => {
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
    }
    get IS_BANGALI_PRACTICE(){
      if(((environment.name == 'qa' || environment.name == 'local') && this.current_practice=='102')){
        return true;
      }else{
        return false;
      }
    }
  
    get IS_DNG_PRACTICE(){
      if(((environment.name == 'local' || environment.name == 'production') && this.current_practice=='450')){
        return true;
      }else{
        return false;
      }
    }
    addDefaultFilter() {
      // Check if 'dates' field already exists in the array
      const exists = this.searchOptions.fields.some(field => field.label == 'Check Date(s)');
    
      if (!exists) {
        const dateField = {
          type: 'combo',
          name: 'dates',
          label: 'Check Date(s)',
          fields: {
            from_date: { name: 'check_from', label: 'Check From', type: 'datepicker' },
            to_date: { 
              name: 'check_to', 
              label: 'Check To', 
              type: 'datepicker', 
              disabled: !(this.eraSettings.era_status == '1' && !this.eraSettings.is_denied)
            }
          }
        };
        
        this.searchOptions.fields.push(dateField);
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
        }
      })
    }
}
