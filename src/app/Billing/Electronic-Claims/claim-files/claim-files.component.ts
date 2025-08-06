
import { Component, OnInit, OnDestroy, ViewContainerRef, ComponentFactoryResolver, ViewChild } from '@angular/core';
import { ShareDataService, api_params, BatchesService, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-claim-files',
  templateUrl: './claim-files.component.html',
  styleUrls: ['./claim-files.component.css']
})
export class ClaimFilesComponent implements OnInit,OnDestroy {
  current_practice_id = localStorage.getItem('current_practice_id');
  btnQuickLinksStatus : boolean = false;
  isSelectAll : boolean = false;
  templateSubscription : Subscription;
  isRestCache:any;
  pagination:any = {
    page:1,
    limit:20,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:20,
    response: 'detailed',
    send_status : '2',
    submit_type : 'E,PE',
    cache:false
  };
 
  popupSettings:any = {};
  searchType : string = 'all';
  EDIString='';
  batchList = [];
  nonDeletedBatches=[];
  alertModalRef: NgbModalRef;
  @ViewChild('statusAlertPopup')statusAlertPopup;
  selectedIndex = -1;
  keywordPagination = false;
  batchSearchField = '';
  searchForm:any;
  send_status = '2';
  submit_type = 'E,PE';
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_BATCH_LIST,
    fields: [
    {label:'Batch Control Number',name:'batch_control_no',value:'',type:'text'},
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
        },
        labelCheckBox: [{
          title: 'Exclude',
          ctrlName: 'isExcludeLocation',
          value: false,
          displayCheckbox: true
        }],
    },
    { 
      label:'Billing Provider',
      name:'billing_provider_id',
      value:'',
      type:'template',
      template_name:'providerTemplate',
      provider_type:'billing'
    },
    {label:'Number Of Claims',name:'no_of_claims',value:'',type:'number'},
    {label:'Claim Amount',name:'batch_claim_amount',value:'',type:'number'},
    {label:'Claim No',name:'claim_no',value:'',type:'text'},

    

  ]};

  
  cleanClaimParamObj = {
    params : {
      page : this.pagination.page,
      start : '0',
      limit : this.pagination.limit,
      cache : false,
      send_status : this.send_status,
      submit_type : this.submit_type
    }
  }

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
  isDentalEnabled : boolean = false;

  constructor(    
    private batchService : BatchesService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private router : Router
    ) { }

  ngOnInit() {
    this.shareData.showHideLoader('show');
    this.batchService.getDentalSettings({}).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        if(response.data){
          this.setDentalSettings();
          if(response.data['is_dental']=='enable'){
            this.isDentalEnabled = true;
          }else{
            this.isDentalEnabled = false;
          }
        }
        
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
      this.shareData.showHideLoader('hide');
      this.initListSettings();
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
    if(this.router.url.indexOf('ccm-claims')>-1){
      this.cleanClaimParamObj.params['is_ccm_tab'] = '1';
      this.advancedSearchParams['is_ccm_tab'] = '1';
      delete this.cleanClaimParamObj.params['batch_type'];
      delete this.advancedSearchParams['batch_type'];
    }else{
      if(this.current_practice_id=='165' || this.current_practice_id=='102'){
        this.cleanClaimParamObj.params['is_ccm_tab'] = '0';
        this.advancedSearchParams['is_ccm_tab'] = '0';
      }
    }
    this.setTemplateRefs();
    
  }
  setDentalSettings(){
    if(this.router.url.indexOf('professional')>-1){
      this.cleanClaimParamObj.params['batch_type'] = 1;
      this.advancedSearchParams['batch_type'] = 1;
    }else if(this.router.url.indexOf('dental')>-1){
      this.cleanClaimParamObj.params['batch_type'] = 2;
      this.advancedSearchParams['batch_type'] = 2;
  
    }else if(this.router.url.indexOf('institutional')>-1){
      this.cleanClaimParamObj.params['batch_type'] = 4;
      this.advancedSearchParams['batch_type'] = 4;
  
    }
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('claim-list-setting')?this.shareData.getLocalData('claim-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && limit){
      this.pagination.limit = limit;
    }
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.batchSearchField = this.listSetting['keyword'];
      this.searchkeywordBatch(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchBatch(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);
    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.batchSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('claim-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('claim-list-setting');
    }
  }

  searchBatch(currPage = 1){
    this.pagination.page = currPage;
    if(this.searchType=='keyword'){
      this.cleanClaimParamObj.params['keyword'] = this.batchSearchField;
    }
    this.shareData.showHideLoader('show');
    this.cleanClaimParamObj.params.page = currPage;
    this.batchService.getBatchList(this.cleanClaimParamObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.batchList = response.data;
          this.batchList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
          this.isSelectAll=false;
          this.setSelectedBatchs();
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);

      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  selectAll(){
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus=this.isSelectAll;
    if (this.isSelectAll)
     this.setClaimsStatus(true);
    else
     this.setClaimsStatus(false);

  }
  selectBatch(batch, $event){
    if($event.target.checked && this.batchList.filter(x=>x.selected==true).length>=this.selected_limit)
    {
       this.toasterService.info("You can only select "+ this.selected_limit+ " claims at once.");
       $event.target.checked = false;
       return false;
    }
    batch.selected=!batch.selected;
    
    if(this.batchList.length == this.batchList.filter(x => x.selected == true).length)
      this.isSelectAll=true;
    else
      this.isSelectAll=false;

    if(this.batchList.length == this.batchList.filter(x => x.selected == false).length)
      this.btnQuickLinksStatus=false;
      else
      this.btnQuickLinksStatus=true;
  }
  selected_limit = 100;
  setClaimsStatus(selected) {
    var selected_count = 0;
    this.batchList.forEach(x => {
      if(selected && selected_count >= this.selected_limit){
        return false;
      }
      else{
        x.selected = selected;
      }

      selected_count++;
    });

    if(selected && selected_count >= this.selected_limit)
     this.toasterService.info(this.selected_limit + " Claims are selected.");
  }
  setSelectedBatchs(){
    this.batchList.map(x =>x.selected = false);
  }
  // SEARCH BY KEYWORD //
  searchkeywordBatch(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    this.searchBatch(currPage);
  }

  checkKeywordSearch(event){
    if(this.batchSearchField=="" && event.key!="Enter"){
      this.searchkeywordBatch();
    }
  }
  clearKeywordSearch(){
    this.batchSearchField="";
    this.searchkeywordBatch();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){

    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchBatch();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.batchList = res.data;
        this.batchList.map(x =>x.claim_amount = parseFloat(x.claim_amount).toFixed(2));
        this.setSelectedBatchs();
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadBatchListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.cleanClaimParamObj.params.cache = false;
      this.searchBatch(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordBatch(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  /***************************************** 
 Popups implementation for Advace Search
*****************************************/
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
deleteClaims(popupRef)
{
  var selectedItems  = this.batchList.filter(x => x.selected == true);
  var ids = selectedItems.map(x=>x.id).join(',');
  this.deleteClaim(ids,popupRef);
}
deleteClaim(ids,popupRef)
{

  var paramObj = { id : ids };
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res =='delete'){
          this.shareData.showHideLoader('show');
          this.batchService.remove837BatchClaimFile(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
            if(response.code==0){
              this.toasterService.success(response.msg);
              
              this.shareData.discardRoutes('incomplete');
              this.shareData.discardRoutes('clean');

              // if(this.isRestCache)
              // {
              //   this.shareData.resetServiceCache(api_params.GET_BATCH_LIST,this.cleanClaimParamObj.params);
              //   this.isRestCache["claim_file"] = false;
              //   this.shareData.setLocalData('electronic-claims-cache',this.isRestCache);
              // }
              

              if(response.data["non_deleted_batches"] && response.data["non_deleted_batches"].length>0)
              {
                this.statusAlert(response);
              }
              this.cleanClaimParamObj.params.cache = false
              this.initListSettings();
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

viewFile(claim,popupRef)
{
  if(claim.edi_837_string)
  {
    this.popupSettings.EDIString = claim.edi_837_string;
    this.popupSettings.Title = 'View EDI File';
    this.popupSettings.modal =  this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  }
  else
  {
    this.toasterService.info('No EDI file found.');
  }
  
}

statusAlert(response)
{
  response.data["non_deleted_batches"].forEach(item => {
    let obj = this.batchList.filter(p=>p.id == item);
    if(obj.length > 0)
    {
      this.nonDeletedBatches.push({
        batch_control_no: obj[0].batch_control_no,
      });
    }
  });

  if(this.nonDeletedBatches.length>0)
  {
    this.alertModalRef = this.modalService.open(this.statusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.alertModalRef.result.then((res) => { 
      //on close
    },()=>{
      //on dismiss
    });
  }
}

updateClaims(){

  var selected_batches = this.batchList.filter(x =>x.selected == true);

  if(selected_batches.length>0)
  {
    var paramObj = { 
      clearing_house_id : "",
      batch_id : selected_batches.map(x=>x.id).join(',')
    };
  
    this.shareData.showHideLoader('show');
    this.batchService.uploadFilesToFTP(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.initListSettings();
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  }
  else
  {
    this.toasterService.info("Please select any claim file"); 
  }
  
}

viewbatchDetail(batch) {
  var from = '';
  if(this.router.url.indexOf('professional')>-1){
    from = "professional-claim-files";
  }else if(this.router.url.indexOf('dental')>-1){
    from = "dental-claim-files";
  }else if(this.router.url.indexOf('institutional')>-1){
    from = "institutional-claim-files";
  }else if(this.router.url.indexOf('ccm-claims')>-1){
    from = "ccm-Claim-files"
  }
  
  this.setListSettings();
  if(from)
     this.router.navigate(['/billing/batch-detail'], { queryParams: { id: batch.id,from: from } });
}

/**************************************************/


  /************************
    EXPORT EXCEL
   **********************/
    advanceSearchFilters = {};
    IsFirstLoad=true;
    getAdvanceSearchFormValue(val){

    this.IsFirstLoad = false;
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];

    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
    }
    
    exportAsCSV(){

      if(this.IsFirstLoad){
        this.advanceSearchFilters = Object.assign({},this.advancedSearchParams);
        delete this.advanceSearchFilters['page'];
        delete this.advanceSearchFilters['limit'];
      }

      if(this.searchType=='keyword'){
        this.advanceSearchFilters['keyword'] = this.batchSearchField;
      }else{
        delete this.advanceSearchFilters['keyword'];
      }

      let paramObj = {
        params : Object.assign({},this.advanceSearchFilters),
        responseType:'blob',
      }
      paramObj.params['isformatedResponse'] = true;
      paramObj.params['is_claim'] = 1;
      this.shareData.showHideLoader('show');
      this.batchService.exportClaimsFileExcel(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.shareData.downloadFile(res,'Claim Files');
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  
      
  }
  manualPageLimit(evt){
    let page_limit = evt;
    if(page_limit){
      page_limit = parseInt(page_limit);
    }else{
      page_limit = 100;
    }
    this.selected_limit = page_limit;
    this.advancedSearchParams.limit = page_limit,
    this.cleanClaimParamObj.params['limit'] = page_limit;
    this.pagination.limit = page_limit;
    if(this.searchType != 'advanced'){
      this.searchBatch(this.pagination.page);
    }else{
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
}
