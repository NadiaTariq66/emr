import { Component, OnInit, Input, ViewChild, OnDestroy, ComponentFactoryResolver, ViewContainerRef  } from '@angular/core';
import { ShareDataService, api_params, AdvanceSearchTemplateService, BatchesService, SettingService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { BillingService } from 'src/app/Billing/billing.service';

@Component({
  selector: 'app-provider-payment-listing',
  templateUrl: './provider-payment-listing.component.html',
  styleUrls: ['./provider-payment-listing.component.css']
})
export class ProviderPaymentListingComponent implements OnInit,OnDestroy {
  btnQuickLinksStatus : boolean = false;
  isSelectAll : boolean = false; 
  selectedProviderPaymentsList=[];
  selected_limit=10; 
  @ViewChild('deleteProviderPaymentPopup') deleteProviderPaymentPopup;
  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0
  }
  

  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit,
    paid : true
  };
  searchType : string = 'all'
  providerPaymentsList = [];
  selectedIndex = -1;
  ProviderPaymentSearchField = '';
  searchForm:any;
  eobParameters: any = {
    era_claim_ids : '',
    screen:'plb',
    trace_no:'',
  };
  selectMessage = "Please select a record first."; 
  popupSettings: any = {};
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PROVIDER_PAYMENT_LISTING_URL,
    fields: [
    { 
      label:'Provider',
      name:'provider_id',
      value:'',
      type:'template',
      template_name:'providerTemplate',
      provider_type:'rendering',
      isMultiple:true
    },
    {
      label:'Insurance Name',
      name:'plan_name',
      value:null,
      type:'text',
    },
    {
      label:'Amount',
      name:'amount_paid_debit',
      value:null,
      type:'text',
    },
    {
      label:'Check Number',
      name:'check_number',
      value:null,
      type:'text',
    },
    {
      label:'Check Date',
      name:'check_date',
      value:null,
      type:'datepicker',
    },
    {
      label:'Bank Name',
      name:'bank',
      value:null,
      type:'text',
    },
    {
      type:'lookup',
      name:'payment_type_id',
      label:'Payment Method',
      placeholder:"Choose Payment Method..",
      options: [],
      model:'',
      lookupUrl:'GET_UTILITIES_PAYMENT_METHOD',
      api : {
        excluded_items : '5,7,8,9',
        multiple : true,
      },
      params:{
        cache : true
      }
    },
    // {
    //   label:'Expiry Date',
    //   name:'card_expiry_date',
    //   value:null,
    //   type:'datepicker',
    // },
    {
      label:'Expiry Date',
      name:'card_expiry_date',
      value:null,
      type:'text',
      mask : '00/0000',
      placeholder:'MM/YYYY',
      api:{
        dropSpecialCharacters : false,
        specialCharacters : ['/'],
        type : 'inputDatepicker',
        format : 'M/Y',
        clearIfNotMatch : true
      },
    },  
    {
      type:'combo',
      name:'dates',
      label:'Payment Date(s)',
      fields:{
        from_date:{name:'payment_date_from',label:'Payment Date From', type:'datepicker'},
        to_date:{name:'payment_date_to',label:'Payment Date To', type:'datepicker',disabled : true}
      }
    },
  ]};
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
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  isManualProviderPayment:boolean = false;
  location_id : string = '';
  constructor(
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private settingService:SettingService,
    private route : ActivatedRoute,
    private billingService : BillingService
  ) { }

  ngOnInit() {
    this.isManualProviderPayment = this.route.snapshot.data['isManualProviderPayment'];
    if(!this.isManualProviderPayment) {
      /*1-Remove Check number and Check date Controls from Advance Search Options 
      in case of manual provider payment.*/
      for( var i = 0; i < this.searchOptions.fields.length; i++){ 
        if (this.searchOptions.fields[i].name == "check_number" || this.searchOptions.fields[i].name == "check_date") { 
            this.searchOptions.fields.splice(i, 1);
            i--; 
        }
      }
    }
    this.initListSettings();
    this.setTemplateRefs();
    this.location_id = localStorage.getItem('current_location_id');
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('provider-payment-list-setting')?this.shareData.getLocalData('provider-payment-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.ProviderPaymentSearchField = this.listSetting['keyword'];
      this.searchProviderPayment(page,true);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchProviderPayment(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.ProviderPaymentSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.listSetting['componentName'] = 'providerpayments';
    this.shareData.setLocalData('provider-payment-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('provider-payment-list-setting');
      this.listSettingFlag = false;
    }
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
  }
  searchProviderPayment(currPage=1,searchKeyword = false){
   
    if(this.searchType != 'all'){
      this.searchType = 'all';
    }
    this.pagination.currentPage = currPage;
    this.pagination.page = currPage;
    var paramObj = {
      params : { 
        page : this.pagination.currentPage,
        limit: this.pagination.limit,
        paid : true
      }
    }

    if(!this.isManualProviderPayment)
        paramObj.params['omni_paid']=true;

    if(searchKeyword==true){
      paramObj.params['keyword'] = this.ProviderPaymentSearchField;
    }
    this.shareData.showHideLoader('show');
    this.providerPaymentsList = [];
    this.settingService.getProviderPaymentListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data && response.data.length > 0){
          this.pagination.collectionSize = response['meta']['total'];
          this.providerPaymentsList = response.data;
          this.btnQuickLinksStatus=false;
          this.isSelectAll=false;
          this.setSelectedProviderPayment();
          this.formateData();
        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }
  addProviderPayment(action,providerPayment){
   
    this.defaultSearch = false; 
    this.setListSettings();
    if(action == 'edit'){
      this.router.navigate(['batch/edit-provider-payment'], { queryParams: { id: providerPayment.id} });
      }else{
        this.router.navigate(['batch/add-provider-payment']);
      }
  }
  
  searchkeywordProviderPayment(){
    this.searchType= "keyword";
    this.searchProviderPayment(1,true);
  }
  checkKeywordSearch(event){
    if(this.ProviderPaymentSearchField=="" && event.key!="Enter"){
      this.searchProviderPayment(1,true);
    }
  }
  clearKeywordSearch(){
    this.ProviderPaymentSearchField="";
    this.searchProviderPayment(1,true);
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchProviderPayment();
      }else if(res.code == 0){
        if(res.resetPagination || this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.resetPagination();  
        }
        this.pagination.collectionSize = res.meta && res.meta.total ? res.meta.total : 0;
        this.providerPaymentsList = res.data;
        this.formateData();
        if(res['meta'] && res['meta']['page']) {
          this.pagination.page = res['meta']['page'];
        }
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    } 
  }

  formateData(){
    this.providerPaymentsList.forEach(element => {
      element['amount'] = parseFloat(element.amount_paid_debit)- parseFloat(element.amount_paid_credit);
    });
  }


  // ---------------------------------- pagination -----------------------------
  changeListingPage(pageNo){
    this.pagination.currentPage = pageNo;
    this.pagination.page = pageNo;
    if(this.searchType == 'all'){
      this.searchProviderPayment(pageNo);
    }else if(this.searchType == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchProviderPayment(pageNo,true);
    }
  }

  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }
  
  templateSubscription;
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
  onlinePaidPaymentObject(evt) {
    this.initListSettings();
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

  deleteProviderPayment(id:string=''){
    const ids =  id ? id : (this.selectedProviderPaymentsList.length > 0 ? this.selectedProviderPaymentsList.map(p => p.id).join(',') : '');
    if(ids){
    var paramObj = {id : ids};
    this.modalService.open(this.deleteProviderPaymentPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeProviderPaymentListing(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchProviderPayment(this.pagination.currentPage);
          }else{
            this.toasterService.error(response.msg);
            
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);


        });
      }
    });
   }else{
    this.toasterService.info("Please select at least one record.")
   }
    
  }
  selectAll(){

    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus=this.isSelectAll;
    if(this.isSelectAll)
      this.setProviderPaymentStatus(true);
    else
      this.setProviderPaymentStatus(false);

    this.getSelectedProviderPayment();
  }
  selectProviderPayments(item, $event){
     if($event.target.checked && this.providerPaymentsList.filter(x=>x.selected==true).length>=this.selected_limit)
    {
       this.toasterService.info("You can only select "+ this.selected_limit+ " Provider Payment at once.");
       $event.target.checked = false;
       return false;
    }
    item.selected=!item.selected;
      
      if(this.providerPaymentsList.length == this.providerPaymentsList.filter(x => x.selected == true).length)
        this.isSelectAll=true;
      else
        this.isSelectAll=false;

      if(this.providerPaymentsList.filter(x => x.selected == true).length > 0) { 
        this.btnQuickLinksStatus=true;
      }
      else {
        this.btnQuickLinksStatus=false;
      }

      this.getSelectedProviderPayment();
  }

  setSelectedProviderPayment(){
    this.providerPaymentsList.map(x =>x.selected = false);
  }
   getSelectedProviderPayment()
   {
      this.selectedProviderPaymentsList = this.providerPaymentsList.filter(x=>x.selected == true);
   }
   setProviderPaymentStatus(selected) {
    var selected_count = 0;
    this.providerPaymentsList.forEach(x => {
      if(selected && selected_count >= this.selected_limit){
        return false;
      }else{
        x.selected = selected;
      }
      selected_count++;
    });
    this.getSelectedProviderPayment();
    if(selected && selected_count >= this.selected_limit)
     this.toasterService.info(this.selected_limit + " Provider Payment are selected.");
  }
}
