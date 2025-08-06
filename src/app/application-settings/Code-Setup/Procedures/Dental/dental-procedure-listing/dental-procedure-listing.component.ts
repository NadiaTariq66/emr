import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { api_params, SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dental-procedure-listing',
  templateUrl: './dental-procedure-listing.component.html',
  styleUrls: ['./dental-procedure-listing.component.css']
})
export class DentalProcedureListingComponent implements OnInit,OnDestroy {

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
  procedureList = [];
  selectedIndex = -1;
  keywordPagination = false;
  procedureSearchField = '';
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_DENTAL_PROCEDURE_LISTING_URL,
    fields: [
    {label:'Procedure Code',name:'dental_code',value:'',type:'text'},
    {label:'Short Description',name:'short_description',value:'',type:'text'},
    {
      type:'lookup',
      name:'category_id',
      label:'Category',
      options: [],
      lookupUrl:'GET_DENTAL_CATEGORY_LIST_URL',
      model : 'category_code_id',
      bindLabel : 'description',
      params : {
        cache : true
      }
    },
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

  /*****************To Display Component in Popup*****************************/
  locationFormEditState : boolean = false;
  popupSettings:any = {};
  @Input('categoryId') categoryId = '';
  @Input ('view') view:string = 'template';
  @Output ('selectedProcedure') selectedProcedure = new EventEmitter<any>();
  @Output ('updatedLocation') updatedProcedure = new EventEmitter<any>();
  procedureFormEditState : boolean = false;

  /*************************************************************************/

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

    if(this.categoryId)
    {
      /*1-Remove Category Control from Advance Search Options when 
          Category is as Input Parameter.*/
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="category_id")[0], 0)
        ,1);
        this.searchOptions.url+= '?category_id=' + this.categoryId;
    }

    this.subscribeDentalPracticeStatus();
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.procedureSearchField = this.listSetting['keyword'];
      this.searchDentalKeywordProcedure(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchDentalProcedure(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.procedureSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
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
    if(this.isdentalEnableSubscription){
      this.isdentalEnableSubscription.unsubscribe();
    }
  }
  searchDentalProcedure(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
   
    if(this.categoryId)
        paramObj.params['category_id'] = this.categoryId;

    this.shareData.showHideLoader('show');
    this.settingService.getDentalProcedureListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
            this.procedureList = response.data;
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  addProcedure(action,popupRef,procedure){
    
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['setting/code-setup/procedures/dental/edit'], { queryParams: { id: procedure.id } });
      }else{
        this.router.navigate(['setting/code-setup/procedures/dental/add']);
      }
    }else{
      if(action == 'edit'){
        this.procedureFormEditState = true;
        this.popupSettings.procedure = procedure.id;
        this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }else{
        this.procedureFormEditState = false;
        this.popupSettings.procedure = null;
        this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }
    }
  }
  changeDentalProcedureStatus(procedure){
    var paramObj = {params : {}}
    if(procedure.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = procedure.id
    this.shareData.showHideLoader('show');
    this.settingService.updateDentalProcedureStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchDentalProcedure(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  deleteDentalProcedure(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeDentalProcedure(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchDentalProcedure(this.pagination.currentPage);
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
  searchDentalKeywordProcedure(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.procedureSearchField
      }
    }

    if(this.categoryId)
      paramObj.params['category_id'] = this.categoryId;

    this.shareData.showHideLoader('show');
    this.settingService.getDentalProcedureListingByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      
      this.procedureList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.procedureList = response.data;
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  checkKeywordSearch(event){
    if(this.procedureSearchField=="" && event.key!="Enter"){
      this.searchDentalKeywordProcedure();
    }
  }
  clearKeywordSearch(){
    this.procedureSearchField="";
    this.searchDentalKeywordProcedure();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchDentalProcedure();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
        this.pagination.currentPage = 1
          

        }
        
        this.pagination.collectionSize = res['meta']['total'];
        if(res.data){
          this.procedureList = res.data;

        }else{
          this.procedureList = res.data;

        }
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadProcedureListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchDentalProcedure(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchDentalKeywordProcedure(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

/**********************************************************************************/
// If Component should be displayed in Popup too then add the below fucntions


  //When Procedure is updated from
  // Procedure Listing POPUP
  procedureAdded(event){
    
    if(this.procedureFormEditState==true){
      this.popupSettings.modal.close();
      this.searchDentalProcedure(this.pagination.currentPage);
    }else{
      this.searchDentalProcedure(this.pagination.currentPage);
    }
    if(event){
      if(event.AdminDentalCode){
        this.updatedProcedure.emit(event.AdminDentalCode);
      }
    }
    
  }

  //Procedure Loaded with double click or from menu options
  selectProcedure(procedure){
    
    console.log('SP:',procedure);
    if(this.view == 'popup'){
      var pName = procedure.dental_code + " - " + procedure.short_description
      var pro = {
        id : procedure.dental_code,
        name  : pName,
        is_active: procedure.is_active,
        effective_start_date: procedure.effective_start_date,
        effective_end_date: procedure.effective_end_date
      }
      this.selectedProcedure.emit(pro);
    }
  }

/********************************************************************************/
setDentalSettings(){
  
}
/******************************************************************************
            DENTAL MODULDE STATUS SUBSCRIPTION
*******************************************************************************/
    isdentalEnableSubscription:Subscription = null;
    isDentalEnabled : boolean = false;
    subscribeDentalPracticeStatus(){
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDentalEnabled = dentalStatus;
        if(dentalStatus){
          this.setDentalSettings();
        }
      });
    }
    /******************************************************/

}
