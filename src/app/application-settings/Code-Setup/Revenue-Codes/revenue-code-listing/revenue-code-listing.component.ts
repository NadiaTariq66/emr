import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-revenue-code-listing',
  templateUrl: './revenue-code-listing.component.html',
  styleUrls: ['./revenue-code-listing.component.css']
})
export class RevenueCodeListingComponent implements OnInit,OnDestroy,OnChanges {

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

  searchType : string = 'all'
  revenueCodeList = [];
  selectedIndex = -1;
  keywordPagination = false;
  revenueCodeSearchField = '';
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_REVENUE_CODE_LISTING_URL,
    fields: [
    {label:'Revenue Code',name:'revenue_code',value:'',type:'text'},
    {label:'Description',name:'description',value:'',type:'text'},
    {
      type:'select',
      name:'is_active',
      label:'Status',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'true'},
        {label:'Inactive',value:'false'}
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
  @Input('view') view = 'template';
  @Input('refreshList') refreshList : boolean = false;
  @Output('clickEvent') clickEvent = new EventEmitter<any>();
  constructor(    
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService) { }

  ngOnInit() {
    this.initListSettings();
  }
  ngOnChanges(changes){
    if(changes && changes['refreshList']['currentValue'] && changes['refreshList']['currentValue']){
      this.searchRevenueCode(this.pagination.currentPage);
    }
  }
  initListSettings(){

    this.listSetting = this.shareData.getLocalData('list-setting-revenue-code')?this.shareData.getLocalData('list-setting-revenue-code') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.revenueCodeSearchField = this.listSetting['keyword'];
      this.searchkeywordRevenueCode(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchRevenueCode(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.revenueCodeSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('list-setting-revenue-code',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting-revenue-code');
    }
  }
  searchRevenueCode(currPage = 1,keyword=""){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(keyword){
      paramObj.params['keyword'] = keyword;
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getRevenueCodeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.revenueCodeList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  addRevenueCode(){
    if(this.view == 'popup'){
      this.clickEvent.emit({event:'add',id : '',data:[]});
    }else{
      this.router.navigate(['setting/ub-04-setup/add-revenue-code']);
    }
  }
  // CHANGE STATUS ACTIVE / DEACTIVE 
  changeRevenueCodeStatus(revenueCode){
    var paramObj = {params : {}}
    if(revenueCode.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = revenueCode.id
    this.shareData.showHideLoader('show');
    this.settingService.updateRevenueCodeStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){ 
        this.toasterService.success(response.msg);
        this.searchRevenueCode(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  
  //  REMOVE ACTION 
  deleteRevenueCode(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeRevenueCode(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchRevenueCode(this.pagination.currentPage);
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
  searchkeywordRevenueCode(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    this.searchRevenueCode(currPage,this.revenueCodeSearchField)
  }

  checkKeywordSearch(event){
    if(this.revenueCodeSearchField=="" && event.key!="Enter"){
      this.searchkeywordRevenueCode();
    }
  }
  clearKeywordSearch(){
    this.revenueCodeSearchField="";
    this.searchkeywordRevenueCode();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchRevenueCode();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.revenueCodeList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadRevenueCodeListing(pageNo){
    this.pagination.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchRevenueCode(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordRevenueCode(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editRevenueCode(revenueCode){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : revenueCode.id,event:'edit',data:[]})
    }else{
      this.setListSettings();
      this.router.navigate(['/setting/ub-04-setup/edit-revenue-code'], { queryParams: { id: revenueCode.id } });
    }
    
  }
  selectItem(revenueCode){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : revenueCode.id,event:'select',data:revenueCode})
    }
  }

}
