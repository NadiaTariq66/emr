import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { api_params, ShareDataService, AdvanceSearchTemplateService, SettingService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-patient-statement-invoice-listing',
  templateUrl: './patient-statement-invoice-listing.component.html',
  styleUrls: ['./patient-statement-invoice-listing.component.css']
})
export class PatientStatementInvoiceListingComponent implements OnInit,OnDestroy {

  //#region " Private Properties "

  patientStatementInvoiceList=[];
  templateSubscription;
  searchType : string = 'all';
  patientStatementSearchField: string='';
  searchForm:any;
  popupSettings:any = {
    view:'popup'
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
  
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit,
    response :'detailed'
  };
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PATIENT_STATEMENT_INVOICE_LISTING_URL,
    fields: [
      {
        label:'Invoice Number',
        name:'invoice_number',
        value:null,
        type:'text',
      },
      {
        type:'combo',
        name:'dates',
        label:'Invoice Date(s)',
        fields:{
                from_date:{name:'invoice_date_from',label:'Invoice Date From', type:'datepicker'},
                to_date:{name:'invoice_date_to',label:'Invoice Date To', type:'datepicker',disabled : true}
              }
      },
  ]};

  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  selectedIndex = -1
  setting_storage_key = "patient-statement-invoice-list-setting";
  //#endregion " Private Properties "

  //#region " Constructor and Component Hooks "

  constructor(
    private router : Router,
    private shareData : ShareDataService,
    private settingService : SettingService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {
    this.initListSettings();
    this.setTemplateRefs();
  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData(this.setting_storage_key);
    }
  }

  //#endregion " Constructor and Component Hooks "

  //#region " Private Methods "

  initListSettings(){
    this.listSetting = this.shareData.getLocalData(this.setting_storage_key)?this.shareData.getLocalData(this.setting_storage_key) : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.searchType = 'keyword';
      this.patientStatementSearchField = this.listSetting['keyword'];
      this.searchPatientStatementInvoices(page,true);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchPatientStatementInvoices(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }

  searchPatientStatementInvoices(currPage = 1,searchKeyword = false){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
      }
    }
    if(searchKeyword && this.patientStatementSearchField)
      paramObj.params['keyword'] = this.patientStatementSearchField;
   
    this.shareData.showHideLoader('show');
    this.settingService.getPatientStatementInvoiceListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.patientStatementInvoiceList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.patientStatementInvoiceList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  //#endregion " Private Methods "

  //#region " Helper Methods "

   /**************************
        Sorting
   *************************/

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

  setListSettings(id=null){
    this.listSetting.id = id ? id : this.listSetting.id;
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.patientStatementSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData(this.setting_storage_key,this.listSetting);
  }

  viewPatientStatementInvoice(psInvoice) {
    this.setListSettings(psInvoice.invoice_id);
    this.router.navigate(['/setting/application-setup/practice-invoices/statement-invoices-detail'], { queryParams: { id: psInvoice.invoice_id } });
  }
  getFormObject(formData){
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchPatientStatementInvoices();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.pagination.collectionSize = res['meta']['total']
        this.patientStatementInvoiceList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}

      }else if(res.code == -1){
        this.patientStatementInvoiceList = [];
        this.toasterService.error(res.msg);
      }
    }
  }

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

  //#endregion " Helper Methods "

  //#region " Pagination Methods "

  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }

  loadPatientStatementInvoiceListing(pageNo){
    if(this.searchType=='all'){
      this.searchPatientStatementInvoices(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchPatientStatementInvoices(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  //#endregion " Pagination Methods "

  //#region " KeyWords Search Methods "

  checkKeywordSearch(event){
    if(this.patientStatementSearchField=="" && event.key!="Enter"){
      this.searchPatientStatementInvoices(1,true);
    }
  }
  
  clearKeywordSearch(){
    this.patientStatementSearchField="";
    this.searchPatientStatementInvoices(1,true);
  }

  searchKeywordPatientStatementInvoices(reset:boolean = false){
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      this.resetPagination();
    }
    this.searchPatientStatementInvoices(1,true);
  }

}
