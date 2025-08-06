import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { api_params, SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-procedure-listing',
  templateUrl: './procedure-listing.component.html',
  styleUrls: ['./procedure-listing.component.css']
})
export class ProcedureListingComponent implements OnInit,OnDestroy {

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
    url:api_params.GET_PROCEDURE_LISTING_URL,
    fields: [
    {label:'Procedure Code',name:'cpt_code',value:'',type:'text'},
    {label:'Short Description',name:'short_description',value:'',type:'text'},
    {
      type:'lookup',
      name:'type_of_service_id',
      label:'Type of Service',
      options: [],
      lookupUrl:'GET_ELIGIBILITY_SERVICE_TYPES_URL',
      model : 'option_id'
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
    // {label:'Revenue Code',name:'revenue_code',value:'',type:'text'},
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
  addProcedureRouteUrl = ''
  /*****************To Display Component in Popup*****************************/
  locationFormEditState : boolean = false;
  popupSettings:any = {}
  @Input ('view') view:string = 'template';
  @Input('is_revenue_code') is_revenue_code:boolean = false;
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
    if(this.is_revenue_code) {
      this.advancedSearchParams['is_revenue_code'] = this.is_revenue_code;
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
      this.searchkeywordProcedure(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchProcedure(page);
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
    if(this.isdentalEnableSubscription){
      console.log('Dental subscription destroyed');
      this.isdentalEnableSubscription.unsubscribe();
    }
  }
  searchProcedure(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        is_revenue_code: this.is_revenue_code
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getProcedureListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          if(response.data['cpt_code']){
            this.procedureList = response.data['cpt_code'];

          }else{
            this.procedureList = response.data;

          }
          this.prepareRevenueCodes(this.procedureList);

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  addProcedure(action,popupRef,procedure){
    if(this.view == 'template'){
      if(this.isDentalEnabled){
        if(action == 'edit'){
          this.setListSettings();
          this.router.navigate(['setting/code-setup/procedures/professional/edit'], { queryParams: { id: procedure.id } });
        }else{
          this.router.navigate(['setting/code-setup/procedures/professional/add']);
        }
      }else{
        if(action == 'edit'){
          this.setListSettings();
          this.router.navigate(['setting/code-setup/edit-procedure'], { queryParams: { id: procedure.id } });
        }else{
          this.router.navigate(['setting/code-setup/add-procedure']);
        }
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
  changeProcedureStatus(procedure){
    var paramObj = {params : {}}
    if(procedure.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = procedure.id
    this.shareData.showHideLoader('show');
    this.settingService.updateProcedureStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchProcedure(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  deleteProcedure(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeProcedure(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchProcedure(this.pagination.currentPage);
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
  searchkeywordProcedure(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.procedureSearchField,
        is_revenue_code: this.is_revenue_code
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getProcedureListingByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      

      this.procedureList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.procedureList = response.data;
          this.prepareRevenueCodes(this.procedureList);
        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  checkKeywordSearch(event){
    if(this.procedureSearchField=="" && event.key!="Enter"){
      this.searchkeywordProcedure();
    }
  }
  clearKeywordSearch(){
    this.procedureSearchField="";
    this.searchkeywordProcedure();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchProcedure();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
        this.pagination.currentPage = 1
          

        }
        
        this.pagination.collectionSize = res['meta']['total'];
        if(res.data['cpt_code']){
          this.procedureList = res.data['cpt_code'];

        }else{
          this.procedureList = res.data;

        }
        this.prepareRevenueCodes(this.procedureList);
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadProcedureListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchProcedure(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordProcedure(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

/**********************************************************************************/
// If Component should be displayed in Popup too then add the below fucntions


  //When Location is updated from
  // Location Listing POPUP
  procedureAdded(event){
    if(this.procedureFormEditState==true){
      this.popupSettings.modal.close();
      this.searchProcedure(this.pagination.currentPage);
    }else{
      this.searchProcedure(this.pagination.currentPage);
    }
    if(event){
      if(event.AdminCptCode){
        this.updatedProcedure.emit(event.AdminCptCode);
      }
    }
    
  }

  //Procedure Loaded with double click or from menu options
  selectProcedure(procedure){
    console.log('SP:',procedure);
    if(this.view == 'popup'){
      var pName = procedure.cpt_code + " - " + procedure.short_description;
      let procedureObj = procedure;
      procedureObj['id'] = procedure.cpt_code;
      procedureObj['name'] = pName;

      // var pro = {
      //   id : procedure.cpt_code,
      //   name  : pName
      // }
      // this.selectedProcedure.emit(pro);
      this.selectedProcedure.emit(procedureObj);
    }
  }
/********************************************************************************/
/********************************************************************************
            DENTAL MODULDE STATUS SUBSCRIPTION
********************************************************************************/
    isdentalEnableSubscription:Subscription = null;
    isDentalEnabled : boolean = false;
    subscribeDentalPracticeStatus(){
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDentalEnabled = dentalStatus;
      });
    }
  /******************************************************/
  prepareRevenueCodes(procedureList = []){
    for(let i=0;i<procedureList.length;i++){
      if(procedureList[i]['revenue_code']){
        let codeList = JSON.parse(procedureList[i]['revenue_code']);
        if(Array.isArray(codeList)){
          let newList = [];
          for(let j=0;j<codeList.length;j++){
            newList.push(codeList[j]['revenue_code']);
          }
          procedureList[i]['revenue_code'] = newList.join(',');
        }
      }
    }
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
    paramObj.params['is_revenue_code'] = this.is_revenue_code;
    if(this.searchType=='keyword' && this.procedureSearchField){
        paramObj.params['keyword'] = this.procedureSearchField;  
      }
    this.shareData.showHideLoader('show');
    this.settingService.exportProcedureInExcel(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Procedure Listing');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
}
