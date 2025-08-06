import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-location-listing',
  templateUrl: './location-listing.component.html',
  styleUrls: ['./location-listing.component.css']
})
export class LocationListingComponent implements OnInit,OnDestroy {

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
    response :'detailed',
    all : true
  };
  searchType : string = 'all'
  locationList = [];
  // activeID = -1;
  keywordPagination = false;
  locationSearchField = '';
  searchForm:any;
  locationFormEditState : boolean = false;
  searchOptions:any = {
    clearForm:0,
    url:api_params.LOCATION_LISTING_URL,
    fields: [
    {label:'Name',name:'name',value:'',type:'text'},
    {label:'Email',name:'email',value:'',type:'text'},
    {label:'Address',name:'address',value:'',type:'text'},
    {label:'City',name:'city',value:'',type:'text'},
    // {label:'State',name:'state',value:'',type:'text',
    // api : {
    //   maxlength : 2,
    //   }
    // },
    {
      type:'lookup',
      name:'states',
      label:'State',
      bindLabel : 'zone_code',
      model : 'zone_code',
      options: [],
      lookupUrl:'GET_STATES_LIST_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    {label:'Zip',name:'zip',value:'',type:'text'},
    {label:'Phone',name:'phone',value:'',type:'text',mask:'(000) 000-0000'},
    {label:'Invoice Code',name:'invoice_code',value:'',type:'text',mask:'00000'},
    {
      type:'select',
      name:'active',
      label:'Status',
      value:'1',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'1'},
        {label:'Inactive',value:'0'}
      ]
    },
    {
      type:'lookup',
      name:'pos_code',
      model : 'id',
      label:'Place of Service',
      options: [],
      lookupUrl:'GET_UTILITIES_POS_CODE_TYPE',
      any_date_required:false,
      params:{
        cache:true,
      },
      api : {
        multiple : true,
        closeOnSelect : false,
        clearSearchOnAdd : true,
      }
    },
    { 
      label:'Region',
      name:'region_id',
      value:null,
      type:'lookup',
      options: [],
      model : 'id',
      lookupUrl:'GET_REGIONS_LIST_URL',
      any_date_required:false,
      params:{
          cache : true,
          is_ipms : true,
          referrer : 'pms',
      },
      api : {
        multiple : false,
        closeOnSelect : true,
        sortByAdd : true
      }
    },

  ]};
  @Input('view') view:string = 'template';
  @Output('selectedLocation') selectedLocation = new EventEmitter<any>();
  @Output('updatedLocation') updatedLocation = new EventEmitter<any>();
  @Input('activeID') activeID = '';
  @Input('isOpenFromFeeSchedule') isOpenFromFeeSchedule = false;
  popupSettings:any = {}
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
  defaultOptions : any = {
    active: '1',
  };
  defaultSearch = false;
  practice_id = localStorage.getItem('current_practice_id');
  user_id = localStorage.getItem('user_id');
  isSelectAll : boolean = false;
  private totalLocationRecords: number = 0;
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService
  ) { }

  ngOnInit() {
    if(this.isOpenFromFeeSchedule){
      this.defaultOptions['pos_code'] = null;
      this.defaultOptions['states'] = '';
    }else{
      this.advancedSearchParams.page = this.pagination.page;
      this.advancedSearchParams.limit = this.pagination.limit;
    }
    console.log('selct:',this.activeID);
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.activeID = this.listSetting?(this.listSetting.id?this.listSetting.id :  this.activeID) :  this.activeID
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.locationSearchField = this.listSetting['keyword'];
      this.searchkeywordLocation(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      if(!this.isOpenFromFeeSchedule){
        this.advancedSearchParams.page = page;
        this.advancedSearchParams.limit = limit;
      }
      this.defaultSearch = true;

    }else{
      this.searchLocations(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.locationSearchField;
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
  searchLocations(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        response : 'detailed',
        all : 'true',
        active: '1'
      }
    }
    if(!this.isOpenFromFeeSchedule){
      paramObj.params['start'] = '0';
      paramObj.params['page'] = this.pagination.page;
      paramObj.params['limit'] = this.pagination.limit;
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getLocationListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.locationList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        this.totalLocationRecords = response['meta']['total'];
        if(response.data){
          this.locationList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  // addLocation(){
  //   this.router.navigate(['setting/profile/add-location']);
  // }
  addLocation(action,popupRef,location){
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['setting/profile/edit-location'], { queryParams: { id: location.id } });
      }else{
        this.router.navigate(['setting/profile/add-location']);
      }
    }else{
      if(action == 'edit'){
        this.locationFormEditState = true;
        this.popupSettings.location = location.id;
        this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }else{
        this.locationFormEditState = false;
        this.popupSettings.location = null;
        this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }
    }
  }
  changeLocationStatus(location){
    var paramObj = {}
    if(location.active==true){
      paramObj['active'] = "false"
    }else{
      paramObj['active'] = "true"

    }
    paramObj['id'] = location.id;
    this.shareData.showHideLoader('show');
    this.settingService.updateLocationStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){
        //To refresh the location list in Navbar
        this.shareData.setLocationStatus(true);
        this.toasterService.success(response.msg);
        this.searchLocations(this.pagination.currentPage);
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
  }

  searchkeywordLocation(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        keyword : this.locationSearchField,
        response : 'detailed',
        all : 'true'
      }
    }
    if(!this.isOpenFromFeeSchedule){
      paramObj.params['start'] = '0';
      paramObj.params['page'] = this.pagination.page;
      paramObj.params['limit'] = this.pagination.limit;
    }
    this.shareData.showHideLoader('show');
    this.settingService.getLocationListing(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      

      this.locationList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.locationList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  checkKeywordSearch(event){
    if(this.locationSearchField=="" && event.key!="Enter"){
      this.searchkeywordLocation();
    }
  }
  clearKeywordSearch(){
    this.locationSearchField="";
    this.searchkeywordLocation();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};

    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchLocations();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.locationList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.locationList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }
  loadLocationListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchLocations(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordLocation(pageNo);

    }else if(this.searchType=='advanced'){
      if(!this.isOpenFromFeeSchedule){
        this.advancedSearchParams.page = pageNo;
      }
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  //When Location is updated from
  // Location Listing POPUP
  locationAdded(event){
    this.popupSettings.modal.close();
    this.searchLocations(this.pagination.currentPage);
    if(event){
      if(event.Location){
        this.updatedLocation.emit(event.Location);
      }
    }
  }

  //Location Loaded with double click or from menu options
  selectLocation(location){
    if(this.view == 'popup' && !this.isOpenFromFeeSchedule){
      var loc = {
        id : location.id,
        name  :location.name
      }
      this.selectedLocation.emit(loc);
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
    paramObj.params['response'] = 'detailed';
    paramObj.params['all'] = true;
    paramObj.params['isformatedResponse'] = true;
    if(this.searchType=='keyword'){
        paramObj.params['keyword'] = this.locationSearchField;
      }
    this.shareData.showHideLoader('show');
    this.settingService.exportLocationInExcel(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Location Listing');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  allowedPracticeAndUser(): boolean {
    const allowedUsers = ['99092', '1947','4559'];
    return this.practice_id !== '165' || (this.practice_id === '165' && allowedUsers.includes(this.user_id));
  }
  selectAll() {
    this.isSelectAll = !this.isSelectAll; // Toggle the select all state

    // Update the selected state of all locations in the list
    this.locationList.forEach(location => {
      location.selected = this.isSelectAll;
    });

    this.btnQuickLinksStatus = this.isSelectAll;
  }
  selectLocationCheckbox(location) {
    // Toggle the selected state of the clicked location
    location.selected = !location.selected;

    // Check if all locations are selected to update the select all checkbox state
    this.isSelectAll = this.locationList.every(location => location.selected);

    this.btnQuickLinksStatus = this.locationList.some(location => location.selected);
  }
submitSelectedLocations() {
  // Filter the selected location IDs from the locationList
  const selectedLocationIds = this.locationList
    .filter(location => location.selected)
    .map(location => location.id);

  if (selectedLocationIds.length === 0) {
    this.toasterService.info('No locations selected. Please select at least one location.');
    return;
  }

  let msg='';
  // Emit the selected location IDs to the parent component
  if (selectedLocationIds.length === this.totalLocationRecords) {
    this.selectedLocation.emit(['all']);
    msg = 'All locations have been selected successfully in the location dropdown.';
  } else {
    this.selectedLocation.emit(selectedLocationIds);
    msg = 'Selected locations have been set successfully in the location dropdown.';
  }

  // Reset the selection state after submission
  this.isSelectAll = false;
  this.locationList.forEach(location => {
    location.selected = false;
  });

  this.btnQuickLinksStatus = false;
  this.toasterService.success(msg);
}
}
