import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonSearchService, api_params, SettingService, ShareDataService } from '../../../../shared';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-referring-provider-listing',
  templateUrl: './referring-provider-listing.component.html',
  styleUrls: ['./referring-provider-listing.component.css']
})
export class ReferringProviderListingComponent implements OnInit,OnDestroy {
  @Input('view') view:string = 'template';
  @Output('selectedProvider') selectedProvider = new EventEmitter<any>();
  providersList:any = [];
  searchForm:any;
  popupSettings:any = {}
  refProviderSearchKeyword:string = '';
  listingMethod:string = 'all';
  refProviderPagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }
  // refProviderPagination:any = {
  //   page:1,
  //   limit:2,
  //   maxSize:2,
  //   currentPage:1,
  //   collectionSize:0
  // }
  advancedSearchParams:any = {
    page:this.refProviderPagination.page,
    limit:this.refProviderPagination.limit,
    type : 'referring'
  };

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_REFERRING_PROVIDERS_LISTING_URL,
    fields: [
    {label:'First Name',name:'fname',value:'',type:'text'},
    {label:'Last Name',name:'lname',value:'',type:'text'},
    {label:'NPI',name:'npi',value:'',type:'text'},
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
      type:'combo',
      name:'phone_type',
      label:'Phone Type',
      disabled : ['home'], //Options to be disabled
      fields:{
        phone_type:{
          label:'Phone Type',
          name:'phone_type',
          value:'mobile',
          type:'select',
          options:[
            {value:"mobile",label:"Mobile"},
            {value:"home",label:"Home"},
            {value:"work",label:"Work"},
            {value:"fax",label:"Fax"},
          ]
        },
        phone:{name:"phone",value:"",label:"Number",type:"text"}
      },
    },
    // {
    //   type:'combo',
    //   name:'specialty_id',
    //   label:'Specialty',
    //   class : 'col-sm-3'
    // },
    {label:'Address',name:'address',value:'',type:'text'},
    {
      type:'select',
      name:'active',
      label:'Status',
      value:'true',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'true'},
        {label:'Inactive',value:'false'}
      ]
    }
    // {
    //   type:'lookup',
    //   name:'check',
    //   label:'Test',
    //   options: []
    // },
  ]};
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;
  selectedIndex = -1;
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
  constructor(
    public searchService:CommonSearchService,
    public router: Router,
    private route: ActivatedRoute,
    private SettingService: SettingService,
    public toast: ToastrService,
    private modalService: NgbModal,
    public ShareData: ShareDataService,
  ) { }

  ngOnInit() {
    // this.getAllProviders();
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.ShareData.getLocalData('list-setting')?this.ShareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.refProviderPagination.page):this.refProviderPagination.page;
    var limit = this.listSetting?(this.listSetting.refProviderPagination?this.listSetting.refProviderPagination.limit : this.refProviderPagination.limit):this.refProviderPagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.refProviderSearchKeyword = this.listSetting['keyword'];
      this.getAllProviders('referring',true,page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.getAllProviders('referring',false,page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.listingMethod=='keyword'){
      this.listSetting['keyword'] = this.refProviderSearchKeyword;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.refProviderPagination
    this.ShareData.setLocalData('list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.ShareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  getAllProviders(type:string = "referring",searchByKeyword = false,currPage=1){
    this.refProviderPagination.currentPage = currPage;
    this.refProviderPagination.page = currPage;
    if(this.listingMethod != 'all'){
      this.listingMethod = 'all';
      // this.resetPagination();
    }
    let listingParams = {
      'page' : this.refProviderPagination.currentPage,
      'limit':this.refProviderPagination.limit,
      'type' : 'referring',
      'active': true
   };
   if(searchByKeyword){
     this.listingMethod = 'keyword';
     listingParams['keyword'] = this.refProviderSearchKeyword;

   }
   this.ShareData.showHideLoader('show');
    this.SettingService.getAllProviders(type,{params : listingParams}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      if(res['response']['code']==0){
        this.providersList = res['response']['data'];
        this.refProviderPagination.collectionSize = res['response']['meta'].total;
      }else if(res['response']['code']==1){
        this.toast.info(res['response']['msg']);

      }else if(res['response']['code']==-1){
        this.toast.error(res['response']['msg']);


      }
    },err=>{
      this.toast.error(err.message);
      this.ShareData.showHideLoader('hide');

      console.log('provider listing Err:',err);
    });
  }
  selectProvider(p){
    if(this.view == 'popup'){
      this.selectedProvider.emit(p);
    }
  }
  addEditRefProvider(action,content:any = null,p:any = null){
    // console.log("action",action,"provider",p);
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['/setting/profile/edit-referring-provider'], { queryParams: { id: p.id } });
      }else{
        this.router.navigate(['/setting/profile/add-referring-provider']);
      }
    }else{
      if(action == 'edit'){
        this.popupSettings.user = p.id;
        this.popupSettings.modal = this.modalService.open(content, { size: 'lg' });
      }else{
        this.popupSettings.user = null;
        this.popupSettings.modal = this.modalService.open(content, { size: 'lg' });
      }
    }
  }
  searchReferringProviderByKeyword(currPage=1){
    this.refProviderPagination.currentPage = currPage;
    this.refProviderPagination.page = currPage;
    // console.log("this.listingMethod before",this.listingMethod);
    if( this.listingMethod != 'keyword'){
      this.listingMethod = 'keyword';
      // this.resetPagination();
    }
    let searchParams = {
      page:this.refProviderPagination.currentPage,
      limit:this.refProviderPagination.limit,
      keyword:this.refProviderSearchKeyword
    }
    // console.log("this.listingMethod after",this.listingMethod, 'search params', searchParams);
    this.ShareData.showHideLoader('show');
    this.SettingService.searchReferringProvidersByKeyword({params:searchParams}).subscribe(response => {
      this.ShareData.showHideLoader('hide');
      // console.log("res: search by keyword", response);
      if(response['code'] == 0){
        this.providersList = response['data'];
        this.refProviderPagination.collectionSize = response['meta']['total'];
      }else if(response['code'] == -1){
        this.toast.error(response['msg']);
       
      }else if(response['code'] == 1){
        this.toast.info(response['msg']);
       
      }
    },err =>{
      this.toast.error(err.message);
      this.ShareData.showHideLoader('hide');

    });
  }
  removeReferringProvider(id,popupRef){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
      
        this.SettingService.removeReferringProvider({params:{id:id}}).subscribe(res => {
          if(res['response']['code'] == 0){
            this.toast.success('Referring Provider Deleted Successfully');
            this.getAllProviders();
          }else{
            this.toast.error(res['response']['msg']);

          }
        },error => {
          this.toast.error(error.message);

        });
       

      }
    });
   
  }
 
  toggleActivateReferringProvider(RP){
    let queryParams = {id:RP.id}
    this.ShareData.showHideLoader('show');
    this.SettingService.getAllProviders('referring',{params:queryParams}).subscribe(res=>{
      if(res['response']['code']==0){
        let RPdata = res['response']['data'][0];
        if(RPdata.active == false){
          RPdata.active = true;
        }else{
          RPdata.active = false;
        }
        this.SettingService.saveReferringProvider(RPdata).subscribe(res => {
          if(res['response']['code'] == 0){
            this.ShareData.showHideLoader('hide');
            this.toast.success('Referring Provider status changed.');
            for (var key in RP) {
              if(typeof RPdata[key] != 'undefined'){
                RP[key] = RPdata[key];
              }
            }
          }
        },error =>{});
      }
    },err=>{
      console.log("activate error");
    });
  }
  popupUserAdded(event){
    // console.log("user added ------ ",event);
    this.popupSettings.modal.close();
    this.getAllProviders();
  }

  // ---------------------------------- pagination -----------------------------
  changeRefProviderListingPage(pageNo){
    this.refProviderPagination.currentPage = pageNo;
    this.refProviderPagination.page = pageNo;
    // console.log('page change ---',this.listingMethod,'page number ---', pageNo);
    if(this.listingMethod == 'all'){
      this.getAllProviders('referring',false,pageNo);
    }else if(this.listingMethod == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.listingMethod == 'keyword'){
      // this.searchReferringProviderByKeyword();
      this.getAllProviders('referring',true,pageNo);

    }
  }
  resetPagination(){
    this.refProviderPagination.page = 1;
    this.refProviderPagination.currentPage = 1;
  }
   /* ------------------------------------dynamic search functions --------------------------------------*/
  getFormObject(formData){
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};

    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.getAllProviders();
      }else if(res.code == 0){
        if(res.resetPagination || this.listingMethod != 'advanced'){
          this.listingMethod = 'advanced';
          // this.resetPagination();  
        }
        this.refProviderPagination.collectionSize = res.meta.total;
        this.providersList = res.data;
        this.refProviderPagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.toast.error(res.msg);

      }
    }    
  }
  /* --------------------------------------------------------------------------*/
  checkKeywordSearch(){
    if(this.refProviderSearchKeyword==""){
      // this.searchReferringProviderByKeyword();
      this.getAllProviders('referring',true);
    }
  }
  clearKeywordSearch(){
    this.refProviderSearchKeyword="";
    this.getAllProviders('referring',true);

    // this.searchReferringProviderByKeyword();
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
      paramObj.params['isformatedResponse'] = true;
      paramObj.params['type'] = 'referring';
      if(this.refProviderSearchKeyword){
        paramObj.params['keyword'] = this.refProviderSearchKeyword;
      }
      this.ShareData.showHideLoader('show');
      this.SettingService.exportReferringProviderExcel(paramObj).subscribe(res=>{
        this.ShareData.showHideLoader('hide');
        if(res['response']){
            this.toast.error(res['response']['msg']);
            return;
        }
        this.ShareData.downloadFile(res,'Referring Provider');
      },err=>{
        this.ShareData.showHideLoader('hide');
        this.toast.error(err.message);
      });
  
      
  }
  
  getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    this.advanceSearchFilters = formValue;
    this.ShareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.ShareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
  }
}
