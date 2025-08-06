import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { PatientService, SettingService, api_params, ShareDataService } from '../../../../shared';
import { Provider } from '../../../../shared/models/PatientEligibility/Provider';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { NgbDropdownConfig } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';


@Component({
  selector: 'app-provider-listing',
  templateUrl: './provider-listing.component.html',
  styleUrls: ['./provider-listing.component.css']
})
export class ProviderListingComponent implements OnInit,OnDestroy {
  @Input('view') view:string = 'template';
  @Input('activeID') activeID:string = '';
  @Input('providerType') provider_type:string = null;
  @Input('isUser')isUser:boolean = false;
  @Input('isOrderingProvider') isOrderingProvider:boolean = false;
  @Input('type') type:string = 'ordering';
  @Input('isOpenFromFeeSchedule') isOpenFromFeeSchedule = false;
  @Output('selectedProvider') selectedProvider = new EventEmitter<any>();
  // @Output('updatedProvider') updatedProvider = new EventEmitter<any>();
  practice_id = localStorage.getItem('current_practice_id');
  searchField = '';
  popupSettings:any = {};
  addPopupSettings:any = {};
  editPopupSettings:any = {};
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
    referrer: 'pms',
    all : true
  };
  searchType : string = 'all';
  //For Pagination
  //page= 1;
  //limit = 5;
  collectionSize;
  // maxSize = 2;
  // currentPage = 1;
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    isProvider:true,
    url:api_params.GET_PROVIDERS_LISTING_URL,
  
    fields: [
    {label:'First Name',name:'fname',value:'',type:'text'},
    {label:'Last Name',name:'lname',value:'',type:'text'},
    {label:'Phone',name:'phone',value:'',type:'text',mask : "(000) 000-0000"},
    
    // {
    //   label:'Practice',
    //   name:'practice',
    //   value:'',
    //   type:'select',
    //   options:[
    //     {name:"p1",value:"p1",label:"Practice 1"},
    //     {name:"p2",value:"p2",label:"Practice 2"}
    //   ],
    //   callback: this.togglePractice
    // },
    // {
    //   type:'combo',
    //   name:'phone_type',
    //   label:'Phone Type',
    //   disabled : ['home','fax']
    // },
    
    // {label:'Clinician ID',name:'dosespot_id',value:'0',type:'text'},
    {label:'Address',name:'address',value:'',type:'text'},
    {
      type:'select',
      name:'user_status',
      label:'Status',
      value:'',
      options:[
        {label:'All',value:''},
        {label:'Active',value:'true'},
        {label:'Inactive',value:'false'}
      ]
    },
    {
      type:'select',
      name:'active',
      label:'In Practice',
      value:'all',
      options:[
        {label:'All',value:'all'},
        {label:'Yes',value:'true'},
        {label:'No',value:'false'}
      ]
    },
    {
      type:'combo',
      name:'tax_type',
      label:'Tax Type',
      fields:{
        tax_type:{
          label:'Tax Type',
          name:'tax_type',
          value:'SSN',
          type:'select',
          options:[
            {value:"SSN",label:"SSN"},
            {value:"EIN",label:"EIN"},
          ],
          callback: 'toggleTaxType'
        },
        ssn:{name:"ssn",value:"",label:"SSN",type:"text",mask:"000-00-0000"},
        federaltaxid:{name:"federaltaxid",value:"",label:"EIN",type:"text",mask:"00-0000000"},
      }
    },
    {
      type:'lookup',
      name:'suffix',
      model : 'option_id',
      label:'Suffix',
      options: [],
      lookupUrl:'GET_UTILITIES_SUFIX_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
    },
    {
      type:'lookup',
      name:'title',
      model : 'option_id',
      label:'Title',
      options: [],
      lookupUrl:'GET_UTILITIES_TITLES_URL',
      any_date_required:false,
      params:{
        cache:true,
      },
    },
  ]};
  isAdmin = localStorage.getItem('is_admin');
   /*******************************************
        Sorting Implementation
   ******************************************/
  path: string[] = null;
  orderByKey : string= "";
  order : Array<any> =[]; //Asc on first click
  sortTable(prop: string,currOrder) {
    this.order = [];
    if(currOrder){
      this.order[prop] = currOrder;

    }else{
      this.order[prop] = -1;
    }
    this.path = prop.split('.');
    // this.path = prop.split('.');
    this.orderByKey = prop;
    
    this.order[prop] = this.order[prop] * (-1); // change order
    return false; // do not reload
  }
  /*******************************************/

  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  isSelectAll : boolean = false;
  private totalProviderRecords: number = 0;
  constructor(
    private patientService : PatientService,
    private router : Router,
    private settingService : SettingService,
    private modalService: NgbModal,
    private toasterService : ToastrService,
    private dropdownConfig : NgbDropdownConfig,
    private shareData : ShareDataService
     ) { 
    dropdownConfig.autoClose = true;

     }

  providerList =  [];
  ngOnInit() {
    if(this.isOpenFromFeeSchedule){
      this.defaultOptions['suffix'] = null;
      this.defaultOptions['title'] = null;
    }else{
      this.advancedSearchParams.start = '0';
      this.advancedSearchParams.page = this.pagination.page;
      this.advancedSearchParams.limit = this.pagination.limit;
    }
    this.checkUser();
    this.popupSettings.view = this.view;
    // this.getProviderListing();
    this.setConditionalParams();
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.activeID = this.listSetting?(this.listSetting.id?this.listSetting.id : this.activeID) : this.activeID;
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.searchField = this.listSetting['keyword'];
      this.searchProviderByKeyword(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      if(!this.isOpenFromFeeSchedule){
        this.advancedSearchParams.page = page;
        this.advancedSearchParams.limit = limit;
      }
      this.defaultSearch = true;

    }else{
      this.getProviderListing('',page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.searchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path && this.path.length>0){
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
  checkUser(){
    if(this.view != 'popup'){
      if(this.router.url.indexOf('user') > -1){
        this.isUser = true;
      }else{
        this.isUser = false;
      }
    }
  }
 setConditionalParams(){
  if(!this.isUser){
    this.advancedSearchParams.role = '1';
    if(this.view=='popup'){
      var customLabel = this.provider_type.charAt(0).toUpperCase() + this.provider_type.slice(1);
      //  console.log('The Search options:',);
      if(customLabel=="payto"||customLabel=='Payto'){
        customLabel = "Pay to";
      }
      if(customLabel=="Default"){
        customLabel = "Rendering";
      }
      this.advancedSearchParams['provider_type'] = this.provider_type;
        this.searchOptions.fields.push(
          {
            type:'select',
            name:'provider_type',
            label:'Provider Type',
            value:this.provider_type,
            disabled : true,
            options:[
              // {label:'All',value:null},
              // {label:'Billing',value:'billing'},
              // {label:'Payto',value:'payto'},
              {label:customLabel,value:this.provider_type},
            //  {label:'Supervising',value:'supervising'},
            ]
          }
        );
      }else{
        // let providerFilters = 
        this.searchOptions.fields = this.searchOptions.fields.concat([
          // name:"billing_location['address1']"
          // name:'pay_to_address["address1"]'
          {label:'Billing Address',name:"billing_location",value:'',type:'text'},
          {label:'Pay to Address',name:'pay_to_address',value:'',type:'text'},
          {label:'NPI',name:'npi',value:'',type:'text'},
          // {
          //   type:'combo',
          //   name:'specialty_id',
          //   label:'Speciality'
          // },
          {
            type:'combo',
            name:'specialty_id',
            label:'Speciality',
            fields:{
              // specialties[]
              specialty:{name:"face_specialty",value:"",label:"specialty",type:"text"},
            },
            class : 'col-sm-3'
          },
          {
            type:'select',
            name:'provider_type',
            label:'Provider Type',
            value:'',
            options:[
              {label:'All',value:null},
              {label:'Billing',value:'billing'},
              {label:'Pay to',value:'payto'},
              {label:'Rendering',value:'rendering'},
              {label:'Supervising',value:'supervising'},
            ]
          }
        ]);
        // this.searchOptions.fields.push(
        //   {
        //     type:'select',
        //     name:'provider_type',
        //     label:'Provider Type',
        //     value:'',
        //     options:[
        //       {label:'All',value:null},
        //       {label:'Billing',value:'billing'},
        //       {label:'Payto',value:'payto'},
        //       {label:'Rendering',value:'rendering'},
        //       {label:'Supervising',value:'supervising'},
        //     ]
        //   }
        // );
      }
    }
    else
    {
      var index = this.searchOptions.fields.findIndex(p=>p.name == "phone_type");
      this.searchOptions.fields.splice(index,0,{
          type:'select',
          name:'sex',
          label:'Gender',
          value:'',
          options:[
            {label:'All',value:''},
            {label:'Male',value:'male'},
            {label:'Female',value:'female'},
            {label:'Other',value:'other'},
          ],
        });
      this.searchOptions.fields.splice(index+1,0,{
        label:'DOB',name:'dob',value:null,type:'datepicker'
      });
      this.searchOptions.fields.splice(index+2,0,{
        type:'lookup',
        name:'role',
        label:'Type',
        options: [],
        lookupUrl:'GET_USER_TYPES_URL'
      });
    }
    // console.log('search fields ---',this.isUser,this.searchOptions.fields,this.view);
 }

  getProviderListing(keyword='',currPage=1){
    //Show Loader
    this.pagination.page = currPage;
    this.shareData.showHideLoader('show');
    // if(this.searchType != 'all'){
    //   this.searchType = 'all';
    //   this.pagination.page = 1;
    // }
    var paramObj:any = {
      params : {
        referrer: 'pms',
        'all' : true,
        'keyword':this.shareData.convertDate(this.shareData.parseIfDate(keyword))?this.shareData.convertDate(this.shareData.parseIfDate(keyword)) : '',
        'keyword_search' : 1, // It will apply all coolumns params in keyword search
      }
    }
    if(!this.isOpenFromFeeSchedule){
      paramObj.params['start'] = '0';
      paramObj.params['page'] = this.pagination.page;
      paramObj.params['limit'] = this.pagination.limit;
    }
    // console.log('Provider Type Found:',this.provider_type);
    if(this.isUser){
      if(this.view != 'popup'){
        // paramObj.params.filter = 'users';
      }
    }else{
      if(
        this.provider_type == 'rendering' || 
        this.provider_type == 'referring' ||
        this.provider_type == 'pcp' ||
        this.provider_type == 'primary'
        ){
        paramObj.params['provider_type'] = 'rendering';
      }else{
        paramObj.params['provider_type'] = this.provider_type;
      }
      paramObj.params.role = '1';
    }
    // console.log('paramObj ---this.isUser',this.isUser,paramObj);
    this.patientService.getProviderListing(paramObj).subscribe(res=>{
      var response = res['response'];
       //Hide Loader
         this.shareData.showHideLoader('hide');
      // this.collectionSize = response['meta']['total'];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        this.totalProviderRecords = response['meta']['total'];
        if(response.data){
          this.providerList = response.data;
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  editProvider(provider,listDropRef,content:any = null){
    listDropRef.close();
    let endPoint;
    this.editPopupSettings = Object.assign({},this.popupSettings);
    // console.log('provider.user_type',provider);
    //endPoint = 'user-detail';
    this.editPopupSettings.isFromUser = this.isUser;
    var params = {};
    if(provider.User.user_type == '1'){
      
      if(this.isUser)
          endPoint = 'provider-details';
      else
          endPoint = 'provider-detail';
          
      this.editPopupSettings.isUser = false;
      params = this.editPopupSettings.isFromUser ?  
                  { id: provider['User'].id, isFromUser:this.editPopupSettings.isFromUser }
                : { id: provider['User'].id } ;
    }else{
      endPoint = 'user-detail';
      this.editPopupSettings.isUser = true;
      params = { id: provider['User'].id };
    }

    if(this.editPopupSettings.view == 'template'){
      this.setListSettings();
      this.router.navigate(['/setting/profile/'+endPoint], {queryParams: params} );
    }else{
      this.editPopupSettings.user = provider['User'].id;
      this.editPopupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
    }
  }
  deleteProvider(provider ,popupRef,listDropRef){
    listDropRef.close();
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        var obj ={ 
          user_id: provider['User'].id,
          mode: 'temporary',
          practice_id: this.practice_id
        }
        this.settingService.deleteProvider(obj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.toasterService.success('Provider removed from practice successfully');
            this.getProviderListing();
          }else if(response.code==-1){
            this.toasterService.error(response.msg);
          }
        });
      }
    });
  }
  searchProviderByKeyword(currPage=1){
    if(this.searchType != 'keyword'){
      this.searchType = 'keyword';
      this.pagination.currentPage = currPage;
      this.pagination.page = currPage;
    }
    
    this.getProviderListing(this.searchField,currPage);
  }
  loadProviderListing(pageNo){
    this.pagination.currentPage = pageNo;
    //this.currentPage = pageNo;
    //this.getProviderListing(this.searchField);
    if(this.searchType=='keyword'||this.searchType=='all'){
      this.getProviderListing(this.searchField,pageNo);
    }else if(this.searchType=='advanced'){
      if(!this.isOpenFromFeeSchedule){
        this.advancedSearchParams.page = pageNo;
      }
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  providerStatusPopupTitle = '';
  providerStatusPopupBody = '';
  togglePracticeAndStatus(provider,listDropRef,statusType, popupRef){
    let field = '';
    if(statusType == 'userStatus'){
      field = 'user_status';
      if(this.isUser){
        this.providerStatusPopupTitle = 'Update user status';
        this.providerStatusPopupBody = `Are you sure you want to ${provider[field]?'deactivate' : 'activate'} this User?`;
      }else{
        this.providerStatusPopupTitle = 'Update provider status';
        this.providerStatusPopupBody = `Are you sure you want to ${provider[field]?'deactivate' : 'activate'} this Provider?`;
      }

    }else if(statusType == 'inPracticeStatus'){
      field = 'active';
      if(this.isUser){
        this.providerStatusPopupTitle = `${provider[field]?'Remove User' : 'Add User'}`;
        this.providerStatusPopupBody = `Are you sure you want to ${provider[field]?'remove this User from practice?' : 'add this User in practice?'} `;
      }else{
        this.providerStatusPopupTitle = `${provider[field]?'Remove Provider' : 'Add Provider'}`;
        this.providerStatusPopupBody = `Are you sure you want to ${provider[field]?'remove this Provider from practice?' : 'add this Provider in practice?'}`;
      }
    }
    console.log('field --',field,'---',provider[field]);
    listDropRef.close();
    var value;
    
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='yes'){
          if(provider[field] == true){
            value = false;
          }else{
            value = true;
          }
          this.settingService.getProviderProfile({params:{ user_id : provider.id }}).subscribe(res=>{
            var response = res['response'];
            if(response.code==0){
              if(response.data){
                let efax_numbers = [];
                let efax_number_title = [];
                var newObj = response.data;
                if(newObj && newObj['efax_numbers'] && newObj['efax_numbers'].length>0){
                  for(let i=0;i<newObj['efax_numbers'].length;i++){
                    efax_numbers.push(newObj['efax_numbers'][i]['number']);
                    efax_number_title.push(newObj['efax_numbers'][i]['title']);
                  }
                }
                newObj['efax_numbers'] = efax_numbers;
                newObj['efax_number_title'] = efax_number_title;
                console.log('newObj ---',newObj);
                // newObj['active'] = status;
                newObj[field] = value;
                newObj['primary_specialty'] = response.data.specialty_id;
                if(newObj['is_default_billing_provider']){
                  newObj['is_default_billing_provider'] = 1;
                }else{
                  newObj['is_default_billing_provider'] = 0;
                }
          
                if(newObj['is_default_payto_provider']){
                  newObj['is_default_payto_provider'] = 1;
                }else{
                  newObj['is_default_payto_provider'] = 0;
                }
                if(newObj['is_default_ordering_provider']){
                  newObj['is_default_ordering_provider'] = 1;
                }else{
                  newObj['is_default_ordering_provider'] = 0;
                }

                this.settingService.updateProviderProfile(newObj).subscribe(res=>{
                  var response = res['response'];
                  if(response.code==0){
                    this.getProviderListing();
                    this.toasterService.success('Provider status updated inside practice successfully');
                  }else{
                    this.toasterService.error(response.msg);
                  }
                });
              }
            }else if(response.msg==-1){
              this.toasterService.error(response.msg);
            }
          });
        }
      });
  }
  getAllProviders(type){
    this.settingService.getAllProviders(type).subscribe(res=>{
      if(res['response']['code']==0){
        this.providerList = res['response']['data'];
      }else if(res['response']['code']==-1){
        this.toasterService.error(res['response']['msg']);
      }
    },err=>{
      // console.log('provider listing Err:',err);
      this.toasterService.error(err.message);

    });
  }
  /* ------------------------------------dynamic search functions --------------------------------------*/
  getFormObject(formData){
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){
    console.log('Get advance search result:',res);
    this.listSetting['search-params'] = {};

			   
    if(res){
      
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
       // this.getAllProviders("");
        this.getProviderListing();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;  
        }
        this.providerList = res.data;
        this.pagination.collectionSize = res.meta.total;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}

      }
    }    
  }
  checkKeywordSearch(){
    // console.log('Check keyword:',this.searchField);
    if(this.searchField==""){
      this.searchProviderByKeyword();
    }
  }
  clearKeywordSearch(){
    this.searchField="";
    this.searchProviderByKeyword();
  }
  /* ------------------------------------ provider listing popup view --------------------------------------*/
selectProvider(p){
  // console.log("provider type on select", this.provider_type); 
  if(this.popupSettings.view == 'popup' && !this.isOpenFromFeeSchedule){
    if(this.provider_type == 'referring' || this.provider_type == 'default'){
      if(p.User.user_status == false) {
        this.selectedProvider.emit({active:false});
        return;
      }
      let data = {
        params:{
          user_id:p.User.id,
          type : 'referring'
        }
      }
      this.settingService.attachProviderAsReferring(data).subscribe(res => {
        if(res['response']['code'] == 0){
          this.selectedProvider.emit(res['response']['data']);
        }
      });
    }else if(this.isOrderingProvider == true){
      if(p.User.user_status == false) {
        this.selectedProvider.emit({active:false});
        return;
      }
      let data = {
        params:{
          user_id:p.User.id,
          type : this.type
        }
      }
      this.settingService.attachProviderAsOrdering(data).subscribe(res => {
        if(res['response']['code'] == 0){
          this.selectedProvider.emit(res['response']['data']);
        }
      });
    }
    else{
      this.selectedProvider.emit(p);
    }
  }
}
addProvider(content:any = null){
  this.addPopupSettings = Object.assign({},this.popupSettings);
  if(this.addPopupSettings.view == 'template'){
    let endPoint = this.isUser?'add-user':'add-provider';
    this.router.navigate(['/setting/profile/'+endPoint]);
  }else{
      this.addPopupSettings.isUser = this.isUser;
      this.addPopupSettings.user = null;
      this.addPopupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
    }
  }
  userAdded(e,reload:boolean = false){
    if(reload){
      this.getProviderListing();
      // let userObj = e.data.userObj?e.data.userObj : null
      // this.updatedProvider.emit(userObj);
    }
    // this.popupSettings.modalAdd.close();
  }



   /************************
    EXPORT EXCEL
   **********************/
    btnQuickLinksStatus : boolean = false;
    advanceSearchFilters = {};
    exportAsCSV(){
      
      let paramObj = {
        params : Object.assign({},this.advanceSearchFilters),
        responseType:'blob',
      }
      paramObj.params['referrer'] = "pms";
      paramObj.params['all'] = true;
      paramObj.params['role'] = 1;
      paramObj.params['isformatedResponse'] = true;
      if(this.searchType=='keyword'){
        paramObj.params['keyword_search'] = 1;
        paramObj.params['keyword'] = this.searchField;
      }


      this.shareData.showHideLoader('show');
      this.settingService.exportProviderExcel(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.shareData.downloadFile(res,'Providers');
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  
      
  }
  
  getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
  }
  selectAll() {
    this.isSelectAll = !this.isSelectAll;
    this.providerList.forEach(provider => provider.selected = this.isSelectAll);

    this.btnQuickLinksStatus = this.isSelectAll;
  }
  selectProviderCheckbox(provider) {
    provider.selected = !provider.selected;
    this.isSelectAll = this.providerList.every(p => p.selected);
    
    this.btnQuickLinksStatus = this.providerList.some(provider => provider.selected);
  }
  submitSelectedProviders() {
    const selectedProviderIds = this.providerList
      .filter(provider => provider.selected)
      .map(provider => provider.User.id);

    if (selectedProviderIds.length === 0) {
      this.toasterService.info('No providers selected. Please select at least one provider.');
      return;
    }

    let msg='';
    // Emit the selected provider IDs
    if (selectedProviderIds.length == this.totalProviderRecords) {
      this.selectedProvider.emit(['all']);
      msg = 'All providers have been selected successfully in the provider dropdown.';
    } else {
      this.selectedProvider.emit(selectedProviderIds);
      msg = 'Selected providers have been set successfully in the provider dropdown.';
    }

    // Reset the selection state after submission
    this.isSelectAll = false;
    this.providerList.forEach(provider => {
      provider.selected = false;
    });

    this.btnQuickLinksStatus = false;
    this.toasterService.success(msg);
  }
}
