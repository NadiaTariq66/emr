import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-occurrence-span-codes-listing',
  templateUrl: './occurrence-span-codes-listing.component.html',
  styleUrls: ['./occurrence-span-codes-listing.component.css']
})
export class OccurrenceSpanCodesListingComponent implements OnInit,OnDestroy {
  @Input('view') view : string = 'template';
  @Output('clickEvent') clickEvent = new EventEmitter<any>();
  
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
  occurrenceSpanCodesList = [];
  selectedIndex = -1;
  occurrenceSpanCodeSearchField = '';
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_OCCURRENCE_SPAN_CODES_LISTING_URL,
    fields: [
    {label:'Occurrence Span Code',name:'code',value:'',type:'text'},
    {label:'Occurrence Span Code Description',name:'description',value:'',type:'text'},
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
  codeUpdatedSubscription;
  constructor(    
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private shareData : ShareDataService) { }

  ngOnInit() {
    this.initListSettings();
    this.codeUpdateSubscription();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.occurrenceSpanCodeSearchField = this.listSetting['keyword'];
      this.searchOccurrenceSpanCodes(page,true);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchOccurrenceSpanCodes(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.occurrenceSpanCodeSearchField;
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
    if(this.codeUpdatedSubscription) {
      this.codeUpdatedSubscription.unsubscribe();
    }
  }
  searchOccurrenceSpanCodes(currPage = 1,searchKeyword = false){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(searchKeyword==true){
      paramObj.params['keyword'] = this.occurrenceSpanCodeSearchField;
    }

    this.shareData.showHideLoader('show');
    this.settingService.getOccurrenceSpanCodesListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.occurrenceSpanCodesList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }


  addOccurrenceSpanCode(){
    if(this.view == 'popup'){
      this.clickEvent.emit({event:'add',id : '',data:[]});
    }else {
      this.router.navigate(['setting/ub-04-setup/add-occurrence-span-code']);
    }
  }
  // CHANGE STATUS ACTIVE / DEACTIVE 
  changeOccurrenceSpanCodeStatus(occurrenceSpanCode){
    var obj = {id:occurrenceSpanCode.id,is_active:!occurrenceSpanCode.is_active}

    this.shareData.showHideLoader('show');
    this.settingService.updateOccurrenceSpanCodesStatus(obj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchOccurrenceSpanCodes(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
    
  }

  // SEARCH BY KEYWORD //
  searchKeywordOccurrenceSpanCodes(){
    this.searchType = 'keyword';
    this.searchOccurrenceSpanCodes(1,true);
  }

  checkKeywordSearch(event){
    if(this.occurrenceSpanCodeSearchField=="" && event.key!="Enter"){
      this.searchOccurrenceSpanCodes(1,true);
    }
  }
  clearKeywordSearch(){
    this.occurrenceSpanCodeSearchField="";
    this.searchOccurrenceSpanCodes(1,true);
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchOccurrenceSpanCodes();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.occurrenceSpanCodesList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadOccurrenceSpanCodesListing(pageNo){
    if(this.searchType=='all'){
      this.searchOccurrenceSpanCodes(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchOccurrenceSpanCodes(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editOccurrenceSpanCode(occurrenceSpanCode){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : occurrenceSpanCode.id,event:'edit',data:[]})
    }else {
      this.setListSettings();
      this.router.navigate(['/setting/ub-04-setup/add-occurrence-span-code'], { queryParams: { id: occurrenceSpanCode.id } });
    }
  }
  selectOccurrenceSpanCode(occurrenceSpanCode){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : occurrenceSpanCode.id,event:'select',data:occurrenceSpanCode})
    }
  }
  codeUpdateSubscription(){
    this.codeUpdatedSubscription = this.shareData.currentUpdatedCode.subscribe(res=>{
      
      if(res == 'occurrence_span_code') {
        this.searchOccurrenceSpanCodes(this.pagination.page);
        this.shareData.setCurrentUpdatedCode('');
      }
     })
  }
}
