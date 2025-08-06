import { Component, OnInit, OnDestroy } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';


@Component({
  selector: 'app-ledger-account-listing',
  templateUrl: './ledger-account-listing.component.html',
  styleUrls: ['./ledger-account-listing.component.css']
})
export class LedgerAccountListingComponent implements OnInit,OnDestroy {
  
  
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
    limit:this.pagination.limit
  };

  searchType : string = 'all'
  LedgerAccountList = [];
  selectedIndex = -1;
  keywordPagination = false;
  LedgerAccountSearchField = '';
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_LEDGER_ACCOUNT_LISTING_URL,
    fields: [
    {label:'Short Name',name:'short_name',value:'',type:'text'},
    {label:'Description',name:'description',value:'',type:'text'},
    {
      type:'lookup',
      name:'type',
      label:'Type',
      options: [],
      model: 'option_id',
      lookupUrl:'GET_UTILITIES_LEDGER_TYPE_URL'
    },
    {
      type:'lookup',
      name:'apply_to',
      label:'Apply To',
      options: [],
      model: 'option_id',
      lookupUrl:'GET_UTILITIES_APPLY_TO_URL'
    },
    {
      type:'lookup',
      name:'system_category',
      label:'System Category',
      model: 'option_id',
      options: [],
      lookupUrl:'GET_UTILITIES_SYSTEM_CATEGORY_URL'
    },
    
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
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.LedgerAccountSearchField = this.listSetting['keyword'];
      this.searchkeywordLedgerAccount(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchLedgerAccount(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.LedgerAccountSearchField;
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
      this.listSettingFlag = false;
    }
  }
  searchLedgerAccount(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getLedgerAccountListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.LedgerAccountList = response.data;

        }
      }else if(response.code==1){
        this.toasterService.info(response.msg);

      }else if(response.code==-1){
        this.toasterService.error(response.msg);


      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  addLedgerAccount(){
    this.router.navigate(['setting/payment-setup/add-ledger-account']);
  }
 // CHANGE STATUS ACTIVE / DEACTIVE 
 changeLedgerAccountStatus(ledgerAccount){
  var paramObj = {params : {}}
  if(ledgerAccount.is_active==true){
    paramObj.params['is_active'] = "false"
  }else{
    paramObj.params['is_active'] = "true"

  }
  paramObj.params['id'] = ledgerAccount.id
  this.shareData.showHideLoader('show');
  this.settingService.updateLedgerAccountStatus(paramObj).subscribe(res=>{
  var response = res['response'];
  this.shareData.showHideLoader('hide');

    if(response.code==0){
      this.toasterService.success(response.msg);
      this.searchLedgerAccount(this.pagination.currentPage);

    }else{
      this.toasterService.error(response.msg);

    }
  },err=>{
    this.toasterService.error(err.message);
    this.shareData.showHideLoader('hide');


  });
  

}
  //  REMOVE ACTION 
  deleteLedgerAccount(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeLedgerAccount(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchLedgerAccount(this.pagination.currentPage);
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
  searchkeywordLedgerAccount(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.LedgerAccountSearchField
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getLedgerAccountListingByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      

      this.LedgerAccountList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.LedgerAccountList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  checkKeywordSearch(event){
    if(this.LedgerAccountSearchField=="" && event.key!="Enter"){
      this.searchkeywordLedgerAccount();
    }
  }
  clearKeywordSearch(){
    this.LedgerAccountSearchField="";
    this.searchkeywordLedgerAccount();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchLedgerAccount();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.LedgerAccountList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadLedgerAccountListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchLedgerAccount(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordLedgerAccount(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editLedgerAccount(ledger){
    this.setListSettings();
    this.router.navigate(['/setting/payment-setup/edit-ledger-account'], { queryParams: { id: ledger.id } });
  }
}
