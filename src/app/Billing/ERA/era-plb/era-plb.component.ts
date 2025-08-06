import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, Input } from '@angular/core';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService, AdvanceSearchTemplateService, api_params } from 'src/app/shared';
import { Router } from '@angular/router';
import { pagination_setting } from 'src/environments/environment';
import { FormBuilder, Validators } from '@angular/forms';


@Component({
  selector: 'app-era-plb',
  templateUrl: './era-plb.component.html',
  styleUrls: ['./era-plb.component.css']
})
export class EraPlbComponent implements OnInit {

  current_practice_id = localStorage.getItem('current_practice_id');
  //#region " Properties "

  eraSettings: any = {
    searchOptionURL: api_params.GET_ERA_SEARCH_URL,
    is_plb :true
  };

  btnQuickLinksStatus: boolean = false;
  isSelectAll: boolean = false;
  popupSettings: any = {};
  setting: any = {};
  selected_limit=30;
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
    is_plb : true,
  };
  searchType: string = 'all'
  defaultOptions: any = {};
  eobParameters: any = {
    era_claim_ids : '',
    screen:'plb',
    trace_no:'',
    searchByTraceID : true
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
  sub_tab='is_pending';
  searchOptions: any = {
    clearForm: 0,
    url: this.eraSettings.searchOptionURL + '?is_plb=' + this.eraSettings.is_plb,
    fields: [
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
        label: 'Check Number',
        name: 'trace_no',
        value: '',
        type: 'text',
      },
      {
        type: 'combo',
        name: 'dates',
        label: 'Check Date(s)',
        fields: {
          from_date: { name: 'check_from', label: 'Check From', type: 'datepicker' },
          to_date: { name: 'check_to', label: 'Check To', type: 'datepicker', disabled: true }
        }
      },
      {
        label: 'Provider Payment',
        name: 'provider_payment',
        value: '',
        type: 'number',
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
      { label:'Check Amount',name:'check_amount',value:'',type:'text' },

    ], is_multiple_dates: true
  };

  //#endregion " Properties "

  //#region " Constructor and Component Hooks "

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
  ) { }

  ngOnInit() {
    this.initListSettings();
    this.setTemplateRefs();
  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
  }
  
  //#endregion " Constructor and Component Hooks "


  //#region " Private Methods "

  initListSettings() {
    this.listSetting = this.shareData.getLocalData('era-list-plb-setting') ? this.shareData.getLocalData('era-list-plb-setting') : {};
    this.selectedIndex = this.listSetting ? (this.listSetting.id ? this.listSetting.id : '') : ''
    var page = this.listSetting ? (this.listSetting.pagination ? this.listSetting.pagination.page : this.pagination.page) : this.pagination.page;
    var limit = this.listSetting ? (this.listSetting.pagination ? this.listSetting.pagination.limit : this.pagination.limit) : this.pagination.limit;

    if (this.listSetting && (this.listSetting['keyword'] || this.listSetting['keyword'] == "")) {
      this.SearchField = this.listSetting['keyword'];
      this.searchKeyword(false,page);
    } else if (this.listSetting && this.listSetting['search-params']) {
      this.defaultOptions = Object.assign({}, this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;
    } else {
      this.searchERA(page);
    }
    if(this.sub_tab=='is_posted'){
      this.advancedSearchParams['is_posted']=true;
    }else{
      delete this.advancedSearchParams['is_posted'];
    }
    if (this.listSetting && this.listSetting['orderBy']) {
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property, order.order);

    }
  }

  searchERA(currPage = 1, searchKeyword = false) {
    this.pagination.page = currPage;
    var paramObj = {
      params: {
        page: this.pagination.page,
        start: '0',
        limit: this.pagination.limit,
        response: 'detailed',
        is_plb: true,
      }
    }

    if (searchKeyword == true || this.SearchField) {
      paramObj.params['keyword'] = this.SearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.SearchField)) : '';
    }

    if(this.sub_tab=='is_posted'){
      paramObj.params['is_posted']=true;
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
          this.isSelectAll=false;
          this.ERAList.map(x =>x.selected = false);
          this.calculateAdjustments();
        }
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  viewEOBDetail(popupRef, trace_id) {

    if(trace_id){
      this.eobParameters.trace_id = trace_id;
      this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    }
    else{
      this.toasterService.info(this.selectMessage);
    }
      
  }

  PostProviderPayment(popupRef,era){
    if(era){

      var codes = [];
      var amount=0;
      var fiscal_period_date='';
      era.provider_adjustments.forEach(element => {
          if(codes.filter(p=>p.option_id==element.provider_adjustment_code).length==0){
            codes.push({
              option_id:element.provider_adjustment_code,
              title:element.provider_adjustment_code_text
            });
          }
          fiscal_period_date = element.fiscal_period_date ? element.fiscal_period_date : '';
          amount += parseFloat(element.adjustment_amount);
      });

        this.shareData.setData({"provider_payment": {
          provider_payment:era,
          adjustment_amount:amount,
          adjustment_codes:codes,
          fiscal_period_date:fiscal_period_date
        }});
        this.popupSettings= {
          view:'popup'
        };
       this.popupSettings['modelRef']  = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    }
    else{
      this.toasterService.info(this.selectMessage);
    }
  }

  onPaymentChange(event){

    if(event && event.status){
        this.initListSettings()
    }

  }

  //#endregion " Private Methods "

  //#region " Helper Methods "


  popupDone(event){

    if(event.status)
       this.initListSettings();

    if(event.action == 'close')
       this.modalRef.close();
  }


  viewFile(era_file_id, popupRef) {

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
  selectClaim(traceno, $event) {

    if($event.target.checked && this.selectedClaimsList.filter(x=>x.selected==true).length>=this.selected_limit)
    {
       this.toasterService.info("You can only select "+ this.selected_limit+ " claims at once.");
       $event.target.checked = false;
       return false;
    }

    if(traceno){
      this.ERAList.forEach(element => {
        if(element.trace_no == traceno){
            element.selected = $event.target.checked;
        }
      });
    }
    

    if (this.ERAList.length == this.getClaimsByStatus(true).length)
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



  getClaimsByStatus(selected) {
    var result = [];
    this.ERAList.forEach(x => {
        if (x.selected == selected) {
          result.push(x);
        }
    });

    return result;
  }

  getClaimsCount() {
    return this.ERAList.length;
  }

  setClaimsStatus(selected) {
    var selected_count = 0;
    this.ERAList.forEach(x => {
        if(selected && selected_count >= this.selected_limit){
          return false;
        }
        else{
          x.selected = selected;
        }

        selected_count++;
    });

    if(selected && selected_count >= this.selected_limit)
     this.toasterService.info(this.selected_limit + " ERA's are selected.");

  }

  getSelectedClaims() {
    // get selected Claims.
    this.selectedClaimsList = this.getClaimsByStatus(true);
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
        this.selectedClaimsList=[];
        this.ERAList.map(x=>x.selected=false);
        this.isSelectAll=false;
        this.calculateAdjustments();
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params'] ? (res['search-params'].params ? res['search-params'].params : res['search-params']) : {}
      }
    }
  }

  calculateAdjustments(){
    this.ERAList.forEach(element => {
      element['total_adjustments']=0;
      if(element.provider_adjustments){
        element.provider_adjustments.forEach(item => {
          element['total_adjustments'] += parseFloat(item['adjustment_amount']);
        });
      }
      element.error_message = element.error_message ? JSON.parse(element.error_message) : [];
    });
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
    this.isSelectAll = false;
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
        let paramObj = {
          params : Object.assign({},this.advanceSearchFilters),
          responseType:'blob'
        }
        paramObj.params['response'] = 'detailed';
        paramObj.params['is_excel'] = 1;
        paramObj.params['isformatedResponse'] = true;
        paramObj.params['is_plb'] = this.eraSettings.is_plb;
       
    
        if (this.searchType == 'keyword' || this.SearchField) {
          paramObj.params['keyword'] = this.SearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.SearchField)) : '';
        }
        if(this.sub_tab=='is_posted'){
          paramObj.params['is_posted']=true;
        }
        this.shareData.showHideLoader('show');
          this.billingService.searchERA(paramObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          if(res['response']){
              this.toasterService.error(res['response']['msg']);
              return;
          }
          this.shareData.downloadFile(res,'PLB');

        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }

  openSubTab(tab){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
    this.sub_tab = tab;
    if(this.sub_tab == 'is_posted'){
      this.advancedSearchParams['is_posted']=true;
    }else{
      delete this.advancedSearchParams['is_posted'];
    }
    this.searchERA();
  }
   markPosted(popupRef,traceno=null)
  {

    var selected = [];
    if(traceno)
      selected = this.selectedClaimsList.filter(p=> p.trace_no == traceno && p.error_message && p.error_message.length > 0 );
    else
      selected = this.selectedClaimsList.filter(p=>p.error_message && p.error_message.length > 0 );

    if(selected.length > 0 )
    {
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='yes'){
          this.updateERAStatus('1',traceno);
        }
      });
    }
    else
      this.updateERAStatus('1',traceno);
  }
    updateERAStatus(isMarkePosted = '0',traceno=null) {

    var selected = [];
    if(traceno){
       const selectedItem = this.selectedClaimsList.find(item => item.trace_no == traceno);
      if (selectedItem) {
        selected = selectedItem.provider_adjustments.map(provider => provider.id);
      } else {
        selected = [];
      }
    }else{
      this.selectedClaimsList.forEach(item => {
        const providerIds = item.provider_adjustments.map(provider => provider.id);
        selected.push(...providerIds);
      });
    }

    if (selected.length > 0) {
      const uniqueIds = selected.filter((value, index, self) => self.indexOf(value) == index);
      var paramObj = {
        id: uniqueIds.join(','),
        is_mark_posted : isMarkePosted
      }


      this.shareData.showHideLoader('show');
      this.billingService.updateERAPlbStatus(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          this.initListSettings();
          this.toasterService.success(response.msg);
        } else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });

    }
    else {
      this.toasterService.info(this.selectMessage);
    }

  }
}
