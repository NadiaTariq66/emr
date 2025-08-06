import { Component, OnInit, OnDestroy } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-adjustment-code-listing',
  templateUrl: './adjustment-code-listing.component.html',
  styleUrls: ['./adjustment-code-listing.component.css']
})
export class AdjustmentCodeListingComponent implements OnInit,OnDestroy {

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
    type : 'OTH'
  };

  searchType : string = 'all'
  adjustmentCodeList = [];
  selectedIndex = -1;
  keywordPagination = false;
  adjustmentCodeSearchField = '';
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_ADJUSTMENT_CODE_LISTING_URL,
    fields: [
    {label:'Code',name:'code',value:'',type:'text'},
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
  constructor(    
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService) { }

  ngOnInit() {
    this.initListSettings();
  }
  initListSettings(){

    this.listSetting = this.shareData.getLocalData('list-setting-adjustment-code')?this.shareData.getLocalData('list-setting-adjustment-code') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.adjustmentCodeSearchField = this.listSetting['keyword'];
      this.searchkeywordAdjustmentCode(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchAdjustmentCode(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.adjustmentCodeSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('list-setting-adjustment-code',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting-adjustment-code');
    }
  }
  searchAdjustmentCode(currPage = 1,keyword=""){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        type : 'OTH'
      }
    }
    if(keyword){
      paramObj.params['keyword'] = keyword;
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getAdjustmentCodeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.adjustmentCodeList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  addAdjustmentCode(){
    this.router.navigate(['setting/payment-setup/add-adjustment-code']);
  }
  // CHANGE STATUS ACTIVE / DEACTIVE 
  changeAdjustmentCodeStatus(adjustmentCode){
    var obj = {}
    if(adjustmentCode.is_active==true){
      obj['is_active'] = 0;
    }else{
      obj['is_active'] = 1;
    }
    obj['id'] = adjustmentCode.id
    this.shareData.showHideLoader('show');
    this.settingService.updateAdjustmentCodeStatus(obj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){ 
        this.toasterService.success(response.msg);
        this.searchAdjustmentCode(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  
  //  REMOVE ACTION 
  deleteAdjustmentCode(id , popupRef){

    var obj = {id : id};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeAdjustmentCode(obj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchAdjustmentCode(this.pagination.currentPage);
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
  searchkeywordAdjustmentCode(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    this.searchAdjustmentCode(currPage,this.adjustmentCodeSearchField)
  }

  checkKeywordSearch(event){
    if(this.adjustmentCodeSearchField=="" && event.key!="Enter"){
      this.searchkeywordAdjustmentCode();
    }
  }
  clearKeywordSearch(){
    this.adjustmentCodeSearchField="";
    this.searchkeywordAdjustmentCode();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchAdjustmentCode();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.adjustmentCodeList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadAdjustmentCodeListing(pageNo){
    this.pagination.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchAdjustmentCode(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordAdjustmentCode(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editAdjustmentCode(adjustmentCode){
    this.setListSettings();
    this.router.navigate(['/setting/payment-setup/edit-adjustment-code'], { queryParams: { id: adjustmentCode.id } });
  }


/************************
    EXPORT EXCEL
   **********************/
    btnQuickLinksStatus : boolean = false;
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
     
    paramObj.params['isformatedResponse'] = true;
    if(this.searchType=='keyword' && this.adjustmentCodeSearchField){
        paramObj.params['keyword'] = this.adjustmentCodeSearchField;  
      }
    this.shareData.showHideLoader('show');
    this.settingService.ExportAdjusmentCodeInExcel(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Adjustment Codes');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
}
