import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, OnChanges, ComponentFactoryResolver, ViewContainerRef } from '@angular/core';
import { SettingService, ShareDataService, api_params, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-plan-hcfa-setting-listing',
  templateUrl: './plan-hcfa-setting-listing.component.html',
  styleUrls: ['./plan-hcfa-setting-listing.component.css']
})
export class PlanHcfaSettingListingComponent implements OnInit,OnDestroy {
  current_practice_id = localStorage.getItem('current_practice_id');
  @Input('view') view:string = 'template';
  @Input('activeID') selectedIndex:number = -1;
  @Output('clickEvent') clickEvent = new EventEmitter<any>();
  @Input('plan_id') plan_id = '';
  @Input('IsViewOnly') IsViewOnly = false;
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
    limit:this.pagination.limit
  };
  planHcfaSettingCollapsible : Array<any> = [false];
  searchType : string = 'all'
  planHcfaSettingsList :any=[];
  planHcfaSettingsSearchField = '';
  searchForm:any;
  popupSettings :any = {};
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PLAN_HCFA_SETTINGS_LISTING_URL,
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
        label:'Location',
        name:'location_id',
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
        type:'lookup',
        name:'pos',
        label:'Place of Service',
        options: [],
        lookupUrl:'GET_UTILITIES_POS_CODE_TYPE',
        params:{
          cache:true,
        },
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
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
  ) { }

  ngOnInit() {
    this.initListSettings();
    this.setTemplateRefs();
    if(this.IsViewOnly){
      this.planHcfaSettingCollapsible = [true];
    }
  }
 
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('plan-hcfa-list-setting')?this.shareData.getLocalData('plan-hcfa-list-setting') : {};
    if(!this.selectedIndex || this.selectedIndex<0)
        this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.planHcfaSettingsSearchField = this.listSetting['keyword'];
      this.searchPlanHcfaSettings(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchPlanHcfaSettings(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  /***************************************** 
 Popups implementation for Advace Search
*****************************************/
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
/**************************************************/
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.planHcfaSettingsSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('plan-hcfa-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('plan-hcfa-list-setting');
    }
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
  }
  searchPlanHcfaSettings(currPage = 1,searchKeyword=""){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(searchKeyword){
      paramObj.params['keyword'] = this.planHcfaSettingsSearchField;
    }
    if(this.plan_id && this.plan_id != ''){
      paramObj.params['plan_id'] = this.plan_id;
    }
    this.shareData.showHideLoader('show');
    this.settingService.getPlanHcfaSettingsListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
   
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['plan_setting_count']
        if(response.data){
          this.planHcfaSettingsList = response.data;
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  deletePlanHcfaSetting(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.deletePlanHcfaSetting(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchPlanHcfaSettings(this.pagination.currentPage);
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
  searchkeywordPlanHcfaSettings(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    this.searchPlanHcfaSettings(1,this.planHcfaSettingsSearchField)
  }
  checkKeywordSearch(event){
    if(this.planHcfaSettingsSearchField=="" && event.key!="Enter"){
      this.searchkeywordPlanHcfaSettings();
    }
  }
  clearKeywordSearch(){
    this.planHcfaSettingsSearchField="";
    this.searchkeywordPlanHcfaSettings();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchPlanHcfaSettings();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['plan_setting_count'];
        
        this.planHcfaSettingsList = res.data;
        //this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }

  addPlanHcfaSettings(action,planHcfaSetting){
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['/setting/insurance-setup/edit-plan-hcfa-settings'], { queryParams: { id: planHcfaSetting.id } });
      }else{
        this.router.navigate(['setting/insurance-setup/add-plan-hcfa-settings']);
      }
    }else{
      this.clickEvent.emit({event:action,id : action == 'edit' ? planHcfaSetting.id : '',data:[]});
    }
  }

  loadPlanHcfaSettingListing(pageNo){
    // this.pagination.currentPage = pageNo;
    // this.pagination.page = pageNo;
    if(this.searchType=='all'){
      this.searchPlanHcfaSettings(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchPlanHcfaSettings(pageNo,this.planHcfaSettingsSearchField);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  selectPlanHcfaSetting(planHcfaSetting){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : planHcfaSetting.id,event:'select',data:planHcfaSetting });
    }
  }
  
  location_POS_Tooltip(index=0,key){
    let data=[];
    for(let i=0;i<this.planHcfaSettingsList[index].children.length;i++){
      if(key == 'pos_name'){
        let posCode = this.planHcfaSettingsList[index].children[i]['pos'];
        data.push((posCode <= 9 ? 0+posCode : posCode) + ' - ' + this.planHcfaSettingsList[index].children[i][key]);
      }else{
        data.push(this.planHcfaSettingsList[index].children[i][key]);
      }
    }
    return data?data.join(', '):[];
}

}
