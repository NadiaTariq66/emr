import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, OnChanges, ComponentFactoryResolver, ViewContainerRef } from '@angular/core';
import { SettingService, ShareDataService, api_params, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-audit-logs-listing',
  templateUrl: './audit-logs-listing.component.html',
  styleUrls: ['./audit-logs-listing.component.css']
})
export class AuditLogsListingComponent implements OnInit,OnDestroy {

  @Input('view') view:string = 'template';
  @Input('component') component = '';
  @Input('activeID') selectedIndex:number = -1;
  @Input('pid') pid:string = '';
  @Input('component_id') component_id = '';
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
    //type: 'clinical',
  };
  auditLogCollapsible : Array<any> = [false];
  searchType : string = 'all'
  auditLogList;
  auditLogSearchField = '';
  searchForm:any;
  popupSettings :any = {};
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_AUDIT_LOG_LISTING_URL,
    fields: [
      {
        type:'lookup',
        name:'component',
        label:'Component',
        options: [],
        required: true,
        lookupUrl:'GET_AUDIT_LOG_COMPONENTS_URL',
        api : {
          multiple : true,
          closeOnSelect : false,
          clearSearchOnAdd : true,
        }
      },
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
      },
      {
        name:'user_id',
        label:'User',
        type:'template',
        isUser:true,
        template_name:'providerTemplate',
      },
      { name:'include_api_users',value:false,label:'Include API Users', type:'checkbox'},
      {
        type:'combo',
        name:'dates',
        label:'Dates',
        fields:{
          from_date:{name:'start_date',label:'Start Date', type:'dateTimePicker'},
          to_date:{name:'end_date',label:'End Date', type:'dateTimePicker',disabled : true}
          }
      },
      {
      type:'multicheckbox',
      label:'Actions',
      name :'action',
      class:'col-sm-9',
      fields:[
        {name:'all_check',value:true,label:'All', type:'checkbox'},
        {name:'view_check',value:'',label:'View', type:'checkbox'},
        {name:'add_check',value:'',label:'Add', type:'checkbox'},
        {name:'edit_check',value:'',label:'Edit', type:'checkbox'},
        {name:'delete_check',value:'',label:'Delete', type:'checkbox'},
        {name:'print_check',value:'',label:'Print', type:'checkbox'},
        {name:'export_check',value:'',label:'Export', type:'checkbox'},
        {name:'emergency_check',value:'',label:'Emergency Access', type:'checkbox'},
      ],events:{
        change:this.groupByAction
      }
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
  selectAllOptions : boolean = true;
  nestedChildLevel = 0;
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
  ) { }

  ngOnInit() {
    this.refreshAuditLogData();

    if(this.component){
      this.defaultOptions['component'] = this.component;
      this.defaultOptions['all_check'] = true;
      this.advancedSearchParams['component_id'] = this.component_id;
      this.searchOptions.fields.filter(x=>x.name=="component")[0].disabled = true;
    }
    if(this.pid){
      /*1-Remove Patient Control from Advance Search Options when 
          Audit Log screen is opened from Patient Screen.
        2-Only Selected Patient's Logs will.*/
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0)
        ,1);
        this.searchOptions.url+= '?pid=' + this.pid;
    }
    //this.initListSettings();
    this.setTemplateRefs();
  }
 groupByAction(item,event,form,options,ctrlName){
    let final_arr = [];

    if(ctrlName == 'all_check' && form.controls[ctrlName].value ){
      for(let i=0;i<item.fields.length;i++){
        if(item.fields[i].name != 'all_check'){
          form.controls[item.fields[i].name].setValue(false);
        }
      }
    }
    if(ctrlName != 'all_check' && ctrlName != true){
      form.controls['all_check'].setValue(false);
    }
    for(let i=0;i<item.fields.length;i++){
      if(form.contains(item.fields[i].name) && form.controls[item.fields[i].name].value){
        final_arr.push(replaceValue(item.fields[i].name));
      }
    }

    let group_by_params = final_arr.join(',');
    form.controls[item.name].setValue(group_by_params);

    function replaceValue(name){
      if(name=="all_check"){
        name = '';
      }else if(name=="view_check"){
        name = 'view';
      }else if(name=="add_check"){
        name = 'add';
      }
      else if(name=="edit_check"){
        name = 'edit';
      }
      else if(name=="delete_check"){
        name = 'delete';
      }
      else if(name=="print_check"){
        name = 'print';
      }
      else if(name=="export_check"){
        name = 'export';
      }
      else if(name=="emergency_check"){
        name = 'emergency';
      }
      return name;
  
    }
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('audit-log-list-setting')?this.shareData.getLocalData('audit-log-list-setting') : {};
    if(!this.selectedIndex || this.selectedIndex<0)
        this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.auditLogSearchField = this.listSetting['keyword'];
      this.searchAuditLogs(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchAuditLogs(page);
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
      this.listSetting['keyword'] = this.auditLogSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('audit-log-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('audit-log-list-setting');
    }
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
  }
 
  searchAuditLogs(currPage = 1,searchKeyword=""){
    this.auditLogCollapsible = [false];
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        action: '',
        //type: 'clinical'
      }
    }

    this.shareData.showHideLoader('show');
    this.settingService.getAuditLogListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
   
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count']
        if(response.data){
          this.auditLogList = response.data;
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  searchKeywordAuditLogs(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    this.searchAuditLogs(1,this.auditLogSearchField)
  }
  checkKeywordSearch(event){
    if(this.auditLogSearchField=="" && event.key!="Enter"){
      this.searchKeywordAuditLogs();
    }
  }
  clearKeywordSearch(){
    this.auditLogSearchField="";
    this.searchKeywordAuditLogs();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.selectAllOptions = false;
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchAuditLogs();
      }else if(res.code == 0){
        this.auditLogCollapsible = [false];
        if(this.searchType != 'advanced' || res.resetPagination){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['count'];

        this.auditLogList = res.data;
        for(let i=0; i<this.auditLogList.length;i++){
          //debugger;
          if(this.auditLogList[i].data && this.auditLogList[i].data.length > 0){
            let result = this.checkActionType(this.auditLogList[i].data);
            if(result)
              this.auditLogList[i].showExpand = true;
          }
        }
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }

  loadAuditLogList(pageNo){
    // this.pagination.currentPage = pageNo;
    // this.pagination.page = pageNo;
    if(this.searchType=='all'){
      this.searchAuditLogs(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchAuditLogs(pageNo,this.auditLogSearchField);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  checkActionType(data){
    var result = null;
    var parentResult = false;
    if(data instanceof Array) {
        for(var i = 0; i < data.length; i++) {
            result = this.checkActionType(data[i]);
            if(result){
                data[i].showExpand = true;
                parentResult = true;
            }
              
        }
    }
    else
    {
        for(var prop in data) {
            //console.log(prop + ': ' + data[prop]);
            if(prop == 'change') {
                if(data[prop] == 'updated' || data[prop] == 'deleted' || data[prop] == 'added') {
                    return data;
                }
            }
            if(data[prop] instanceof Object || data[prop] instanceof Array){
              result = this.checkActionType(data[prop]);
            }
                
        }
    }
    return (parentResult || result) ? true : false;
  }
  refreshAuditLogData(){
    var paramObj = {
      params : {}
    }

    this.shareData.showHideLoader('show');
    this.settingService.refreshAuditLogData(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('show');
      setTimeout(() => {
        this.shareData.showHideLoader('hide');
        if(this.component){
          this.defaultSearch = true;
        }
      },800);
      
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
  }

/************************
    EXPORT EXCEL
   **********************/
    btnQuickLinksStatus : boolean = true;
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
         responseType:'blob',
       }
       paramObj.params['isformatedResponse'] = true;
       if(paramObj.params['component']){
        this.shareData.showHideLoader('show');
        this.settingService.getAuditLogExcelData(paramObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          if(res['response']){
              this.toasterService.error(res['response']['msg']);
              return;
          }
          this.shareData.downloadFile(res,'Audit Log');
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
       }else{
        this.toasterService.info('Please Select Component');
       }
   }
}
