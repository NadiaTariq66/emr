import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { api_params, SettingService, ShareDataService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-era-plan-mapping-listing',
  templateUrl: './era-plan-mapping-listing.component.html',
  styleUrls: ['./era-plan-mapping-listing.component.css']
})
export class EraPlanMappingListingComponent implements OnInit {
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
  EraMappingList = [];
  selectedIndex = -1;
  keywordPagination = false;
  ERAMappingSearchField = '';
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_ERA_MAPPING_LISTING_URL,
    fields: [
    {label:'ERA Plan',name:'era_plan',value:'',type:'text'},
    {
      type:'lookup',
      name:'app_plan',
      label:'Plan',
      options: [],
      lookupUrl:'INSURANCE_LOOKUP_URL',
      params:{
        response:'detailed',
        self_pay_required: true,
        ipms:true,
        plan_type:'all',
        cache : true
      },
      api : {
        multiple : true,
      }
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
      this.ERAMappingSearchField = this.listSetting['keyword'];
      this.searchERAMapping(page);
    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchERAMapping(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.ERAMappingSearchField;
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
  searchERAMapping(currPage = 1,searchKeyword=""){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(searchKeyword){
      paramObj.params['keyword'] = this.ERAMappingSearchField;
    }
    this.shareData.showHideLoader('show');
    this.settingService.getERAMappingListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.EraMappingList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }


// ADD ERA Mapping PAGE URL //

  addEraMapping(){
    this.router.navigate(['setting/application-setup/add-era-plan-mapping']);
  }
  //  REMOVE ACTION 
  deleteEraMapping(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeERAMapping(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchERAMapping(this.pagination.currentPage);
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

  searchkeywordERAMapping(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    this.searchERAMapping(1,this.ERAMappingSearchField)
  }
  // SEARCH BY KEYWORD //
  checkKeywordSearch(event){
    if(this.ERAMappingSearchField=="" && event.key!="Enter"){
      this.searchERAMapping();
    }
  }
  clearKeywordSearch(){
    this.ERAMappingSearchField="";
    this.searchERAMapping();
  }

  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchERAMapping();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.EraMappingList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadEraMappingListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchERAMapping(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchERAMapping(pageNo);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editERAMapping(eraMapping){
    this.setListSettings();
    this.router.navigate(['setting/application-setup/edit-era-plan-mapping'], { queryParams: { id: eraMapping.id } });
  }
  Era_Plan_Tooltip(index=0){
    let data=[];
    for(let i=0;i<this.EraMappingList[index].insurance_companies.length;i++){
        data.push(this.EraMappingList[index].insurance_companies[i]);
      }
    return data?data.join(', '):[];
  }
}
