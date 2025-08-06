import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
@Component({
  selector: 'app-medicare-fqhc-pps-listing',
  templateUrl: './medicare-fqhc-pps-listing.component.html',
  styleUrls: ['./medicare-fqhc-pps-listing.component.css']
})
export class MedicareFQHCPPSListingComponent implements OnInit,OnDestroy,OnChanges {

  @Input('view') view:string = 'template';
  @Input('activeID') selectedIndex:number = -1;
  @Output('clickEvent') clickEvent = new EventEmitter<any>();
  @Input('refreshList') refreshList : boolean = false;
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
  medicareFqhcCollapsible : Array<any> = [false];
  searchType : string = 'all'
  medicareFQHCList :any=[];
  keywordPagination = false;
  medicareFQHCSearchField = '';
  searchForm:any;
  popupSettings :any = {};
  MedicareG_Codes:any=[];
  MedicareLocations:any=[];
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_MEDICARE_FQHC_PPS_LISTING_URL,
    fields: [
    {label:'Name',name:'name',value:'',type:'text'},
    {label:'G-Code',name:'g_code',value:'',type:'text'},
    {
      type:'combo',
      name:'dates',
      label:'Effective Dates',
      fields:{
        from_date:{name:'start_date',label:'Effective Start Date', type:'datepicker'},
        to_date:{name:'end_date',label:'Effective End Date', type:'datepicker',disabled : true}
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
 public scrollConfig: PerfectScrollbarConfigInterface = {}
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService
  ) { }

  ngOnInit() {
    this.initListSettings();
  }
  ngOnChanges(changes){
    if(changes && changes['refreshList']['currentValue'] && changes['refreshList']['currentValue']){
      this.searchMedicareFQHC(this.pagination.currentPage);
    }
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('medicare-fqhc-pps-list-setting')?this.shareData.getLocalData('medicare-fqhc-pps-list-setting') : {};
    if(!this.selectedIndex || this.selectedIndex<0)
        this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.medicareFQHCSearchField = this.listSetting['keyword'];
      this.searchMedicareFQHC(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchMedicareFQHC(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.medicareFQHCSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('medicare-fqhc-pps-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('medicare-fqhc-pps-list-setting');
    }
  
  }
  searchMedicareFQHC(currPage = 1,searchKeyword=""){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(searchKeyword){
      paramObj.params['keyword'] = this.medicareFQHCSearchField;
    }
    this.shareData.showHideLoader('show');
    this.settingService.getMedicareFQHCListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data && response.data.pps_rates){
          this.medicareFQHCList = response.data.pps_rates;
          console.log('medicare data',this.medicareFQHCList);

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  deleteMedicareFQHC(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.DeleteMedicareCode(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchMedicareFQHC(this.pagination.currentPage);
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
  searchkeywordMedicareCode(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    this.searchMedicareFQHC(1,this.medicareFQHCSearchField)
  }
  checkKeywordSearch(event){
    if(this.medicareFQHCSearchField=="" && event.key!="Enter"){
      this.searchkeywordMedicareCode();
    }
  }
  clearKeywordSearch(){
    this.medicareFQHCSearchField="";
    this.searchkeywordMedicareCode();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchMedicareFQHC();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        

        this.medicareFQHCList = res.data.pps_rates;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }

  addMedicareFQHC(action,medicareFQHC){
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['/setting/code-setup/edit-medicare-fqhc-pps'], { queryParams: { id: medicareFQHC.id } });
      }else{
        this.router.navigate(['setting/code-setup/add-medicare-fqhc-pps']);
      }
    }else{
      this.clickEvent.emit({event:action,id : action == 'edit' ? medicareFQHC.id : '',data:[]});
    }
  }

  drugUpdated(e){

    this.popupSettings.modal.close();
    this.initListSettings();
  }

  loadMedicareFQHCListing(pageNo){
    // this.pagination.currentPage = pageNo;
    // this.pagination.page = pageNo;
    if(this.searchType=='all'){
      this.searchMedicareFQHC(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchMedicareFQHC(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  selectMedicareFQHC(medicareFqhc){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : medicareFqhc.id,event:'select',data:medicareFqhc });
    }
  }

 openMedicareDetail(enmCodes,locations,popupRef)
  {
    this.MedicareG_Codes=enmCodes;
    this.MedicareLocations=locations;
    this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  }
enmList=[];
enmTooltip(index=0){
  this.enmList=[];
    for(let i=0;i<this.medicareFQHCList[index].e_and_m_codes.length;i++){
       this.enmList.push(this.medicareFQHCList[index].e_and_m_codes[i].code);
    }
    return this.enmList?this.enmList.join(', '):[];
}
location=[];
locationTooltip(index=0){
  this.location=[];
    for(let i=0;i<this.medicareFQHCList[index].locations.length;i++){
       this.location.push(this.medicareFQHCList[index].locations[i].name);
    }
    return this.location?this.location.join(', '):[];
}
  
}

