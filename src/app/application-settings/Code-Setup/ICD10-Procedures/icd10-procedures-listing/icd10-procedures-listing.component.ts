import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-icd10-procedures-listing',
  templateUrl: './icd10-procedures-listing.component.html',
  styleUrls: ['./icd10-procedures-listing.component.css']
})
export class ICD10ProceduresListingComponent implements OnInit,OnDestroy {
  @Input('view') view : string = 'template';
  @Output('clickEvent') clickEvent = new EventEmitter<any>();
  codeUpdatedSubscription;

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
  icd10proceduresList = [];
  selectedIndex = -1;
  keywordPagination = false;
  icd10proceduresSearchField = '';
  searchForm:any;

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_ICD10PROCEDURES_LISTING_URL,
    fields: [
    {label:'ICD-10 PCS Code',name:'code',value:'',type:'text'},
    {label:'Code Description',name:'description',value:'',type:'text'},
    // {
    //   label:'Effective Start Date',
    //   name:'effective_start_date',
    //   value:null,
    //   type:'datepicker',
    // },
    // {
    //   label:'Effective End Date',
    //   name:'effective_end_date',
    //   value:null,
    //   type:'datepicker',
    // },
    {
      type:'combo',
      name:'dates',
      label:'Dates',
 fields:{
        from_date:{name:'effective_start_date',label:'Effective Start Date', type:'datepicker'},
        to_date:{name:'effective_end_date',label:'Effective End Date', type:'datepicker',disabled : true}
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
    private shareData : ShareDataService
  ) { }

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
      this.icd10proceduresSearchField = this.listSetting['keyword'];
      this.searchkeywordICD10Procedures(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchICD10Procedures(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){ 
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.icd10proceduresSearchField;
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
    if(this.codeUpdatedSubscription) {
      this.codeUpdatedSubscription.unsubscribe();
    }
  }
  searchICD10Procedures(currPage = 1,searchKeyword = false){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(searchKeyword==true){
      paramObj.params['keyword'] = this.icd10proceduresSearchField;
    }
    this.shareData.showHideLoader('show');
    this.settingService.getICD10ProcedureListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.icd10proceduresList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  changeICD10ProceduresIsStatus(icd10procedures){
    var paramObj = {}
    if(icd10procedures.is_active==true){
      paramObj['is_active'] = "false"
    }else{
      paramObj['is_active'] = "true"

    }
    paramObj['id'] = icd10procedures.id
    this.shareData.showHideLoader('show');
    this.settingService.updateICD10ProcedureStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchICD10Procedures(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  deleteIcd10Procedures(id , popupRef){
    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeICD10Procedure(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchICD10Procedures(this.pagination.currentPage);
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
  searchkeywordICD10Procedures(currPage = 1){
    this.searchType= "keyword";
    this.searchICD10Procedures(1,true);
  }
  checkKeywordSearch(event){
    if(this.icd10proceduresSearchField=="" && event.key!="Enter"){
      this.searchICD10Procedures(1,true);
    }
  }
  clearKeywordSearch(){
    this.icd10proceduresSearchField="";
    this.searchICD10Procedures(1,true);
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchICD10Procedures();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
          
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.icd10proceduresList = res.data;

        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  selectICD10Procedures(icd10Procedure){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : icd10Procedure.id,event:'select',data:icd10Procedure})
    }
  } 
 
  addICD10Procedures(){
    if(this.view == 'popup'){
      this.clickEvent.emit({event:'add',id : '',data:[]});
    }else {
      this.router.navigate(['/setting/code-setup/add-icd10procedures']);
    }
  }
  
  loadICD10ProceduresListing(pageNo){
    if(this.searchType=='all'){
      this.searchICD10Procedures(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchICD10Procedures(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editICD10Procedures(icd10procedures){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : icd10procedures.id,event:'edit',data:[]})
    }else {
      this.setListSettings();
      this.router.navigate(['/setting/code-setup/edit-icd10procedures'], { queryParams: { id: icd10procedures.id } });
    }
  }
  codeUpdateSubscription(){
    this.codeUpdatedSubscription = this.shareData.currentUpdatedCode.subscribe(res=>{
      if(res == 'icd10_procedure') {
        this.searchICD10Procedures(this.pagination.page);
        this.shareData.setCurrentUpdatedCode('');
      }
     })
  }
}
