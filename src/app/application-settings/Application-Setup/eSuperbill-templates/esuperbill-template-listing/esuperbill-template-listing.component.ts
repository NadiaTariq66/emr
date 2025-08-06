import { Component, OnInit, OnDestroy, ViewContainerRef, ComponentFactoryResolver } from '@angular/core';
import { SettingService, ShareDataService, api_params, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { BillingService } from 'src/app/Billing/billing.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-esuperbill-template-listing',
  templateUrl: './esuperbill-template-listing.component.html',
  styleUrls: ['./esuperbill-template-listing.component.css']
})
export class EsuperbillTemplateListingComponent implements OnInit,OnDestroy {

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
    type : '1'
  };

  searchType : string = 'all'
  templateList = [];
  selectedIndex = -1;
  keywordPagination = false;
  searchField = '';
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_ESUPERBILL_TEMPLATE_LISTING_URL,
    fields: [
    {label:'Title',name:'title',value:'',type:'text'},
    {
      type:'lookup',
      name:'specialty',
      label:'Specialty',
      options: [],
      lookupUrl:'GET_SPECIALITIES_URL',
      model : 'id',
      api:{
        multiple : true
      },
      params : {
        cache : true
      }
    },
    { 
      label:'Provider',
      name:'provider',
      value:'',
      type:'template',
      template_name:'providerTemplate',
      provider_type:'all',
      isMultiple : true
    },
    {
      type:'select',
      name:'active',
      label:'Status',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Active',value:1},
        {label:'Inactive',value:0}
      ]
    }
   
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
  constructor(    
    private settingService : SettingService,
    private billingService : BillingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private shareData : ShareDataService) { }

  ngOnInit() {
    this.initListSettings();
    this.setTemplateRefs();
  }
  
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.searchField = this.listSetting['keyword'];
      this.searchKeywordTemplates(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchTemplates(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.searchField;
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
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
    }
  }
  searchTemplates(currPage = 1){
    this.searchType = 'all';
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    this.shareData.showHideLoader('show');
    this.templateList = [];
    this.billingService.getESuperbillTemplateList(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.templateList = response.data;
        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }

  addTemplate(){
    this.router.navigate(['setting/application-setup/add-eSuperbill-template']);
  }
  //  REMOVE ACTION 
  deleteTemplate(id , popupRef){
    var paramObj = {id : id };
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');
        this.billingService.deleteESuperBillTemplate(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchTemplates(this.pagination.currentPage);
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

  // SEARCH BY KEYWORD //
  searchKeywordTemplates(currPage = 1){
    if(!this.searchField){
      this.searchTemplates();
      return;
    }
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.searchField
      }
    }
    this.templateList = [];
    this.shareData.showHideLoader('show');
    this.billingService.getESuperbillTemplateListByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
      debugger;
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.templateList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }

  checkKeywordSearch(event){
    if(this.searchField=="" && event.key!="Enter"){
      this.searchTemplates();
    }
  }
  clearKeywordSearch(){
    this.searchField="";
    this.searchTemplates();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchTemplates();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.templateList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadTemplateListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchTemplates(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchKeywordTemplates(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editTemplate(template){
    this.setListSettings();
    this.router.navigate(['/setting/application-setup/edit-eSuperbill-template'], { queryParams: { id: template.id } });
  }
  changeTemplateStatus(template){
    let paramObj = {
      id : template.id,
      status : (template.is_active)?0:1
    }
    this.shareData.showHideLoader('show');
    this.billingService.updateESuperbillTemplateStatus(paramObj).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        this.toasterService.success('eSuperbill template status updated successfully');
        this.searchTemplates(this.pagination.currentPage);

      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }

    },err=>{
      this.toasterService.error(err.message);
    });
  }
  /***************************************** 
 Popups implementation for Advace Search
*****************************************/
templateSubscription : Subscription;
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


}
