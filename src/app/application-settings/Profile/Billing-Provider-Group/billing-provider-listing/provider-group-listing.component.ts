import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { api_params, ShareDataService, SettingService } from  '../../../../shared';
import { pagination_setting } from 'src/environments/environment';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ProviderGroupListPopupClickEvt } from 'src/app/shared/models/ProviderGroup/ProviderGroupListPopupClickEvt.model';

@Component({
  selector: 'app-provider-group-listing',
  templateUrl: './provider-group-listing.component.html',
  styleUrls: ['./provider-group-listing.component.css']
})
export class ProviderGroupListingComponent implements OnInit,OnDestroy {
 /*******************************************
        Sorting Implementation
   ******************************************/
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  isSelectAll : boolean = false;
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
    public ShareData: ShareDataService,
    public SettingService: SettingService,
    public route: ActivatedRoute,
    public router:Router,
    public toast: ToastrService,
    private modalService: NgbModal,
  ) { }
  @Input('provider_type') provider_type : string = '';
  @Input('view') view : string = 'template';

  @Output('clickEvent') clickEvent = new EventEmitter<ProviderGroupListPopupClickEvt>();
  @Input('refreshList') refreshList : boolean = false;
  
  @Input('isOpenFromPlanSettings')     isOpenFromPlanSettings:boolean = false;

  routeParamSub:any;
  advancedSearchForm:any
  listingMethod:string = 'all';
  providerGroupList:any = [];
  billingProviderSearchKeyword:string = '';
  billingProviderPagination:any = {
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
    page:this.billingProviderPagination.page,
    limit:this.billingProviderPagination.limit,
    provider_group_type:this.provider_type
  };
  
  searchOptions:any = {
    clearForm:0,
    url:api_params.LIST_PROVIDER_GROUPS,
    fields: [
    {label:'Name',name:'name',value:'',type:'text'},
    {label:'Tax ID',name:'tax_id',value:'',type:'text'},
    {label:'NPI',name:'npi',value:'',type:'text'},
    // {
    //   type:'combo',
    //   name:'specialty_id',
    //   label:'Specialty'
    // },
    {
      type:'combo',
      name:'specialty_id',
      label:'Speciality',
      fields:{
        specialty:{name:"specialty_id",value:"",label:"Specialty",type:"text"},
      },
      class : 'col-sm-3'
    },
    {label:'Address',name:'address1',value:'',type:'text'},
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
  selectedIndex = -1;
  ngOnInit() {
    if(this.view == 'template'){
      if(this.router.url.indexOf('billing') > -1){
        this.provider_type = 'billing';
      }else{
        this.provider_type = 'payto';
      }
    }
    if(this.isOpenFromPlanSettings){
      delete this.advancedSearchParams['page'];
      delete this.advancedSearchParams['limit'];
    }
    this.advancedSearchParams.provider_group_type = this.provider_type;
    // this.getProviderGroupListing();
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.ShareData.getLocalData('list-setting')?this.ShareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.billingProviderPagination.page):this.billingProviderPagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.billingProviderPagination.limit):this.billingProviderPagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.billingProviderSearchKeyword = this.listSetting['keyword'];
      this.searchBillingProviderByKeyword(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.getProviderGroupListing(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.listingMethod=='keyword'){
      this.listSetting['keyword'] = this.billingProviderSearchKeyword;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    // this.listSetting['pagination'] = this.pagination
    this.ShareData.setLocalData('list-setting',this.listSetting);
  }
  ngOnChanges(changes){
    if(changes && changes['refreshList']['currentValue'] && changes['refreshList']['currentValue']){
      this.getProviderGroupListing(this.billingProviderPagination.currentPage);
    }
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.ShareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  getProviderGroupListing(currPage=1){
    if(this.listingMethod != 'all'){
      this.listingMethod = 'all';
      // this.resetPagination();
    }
    this.billingProviderPagination.currentPage = currPage;
    this.billingProviderPagination.page = currPage;
    let listingParams = {
      'page' : this.billingProviderPagination.currentPage,
      'limit':this.billingProviderPagination.limit,
      provider_group_type: this.provider_type
   };
   if(this.isOpenFromPlanSettings){
    delete listingParams['page'];
    delete listingParams['limit'];
   }
   this.ShareData.showHideLoader('show');
    this.SettingService.listProviderGroups({params : listingParams}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      if(res['response']['code']==0){
        this.providerGroupList = res['response']['data'];
        this.providerGroupList.map(x =>x.selected = false);
        this.billingProviderPagination.collectionSize = res['response']['meta'].total;
      }
    },err=>{
      console.log('provider listing Err:',err);
    });
  }
  addEditProvidersGroup(id:any = null){
    if(this.view == 'popup'){
      this.clickEvent.emit({id : id,event:'edit',provider_type:this.provider_type,data:[]})
    }else{
      this.setListSettings();
      this.router.navigate(['/setting/profile/edit-'+this.provider_type+'-providers-group'], { queryParams: { id: id } });
    }
  }
  toggleActivateBillingProvider(RP){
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
  toggleActivateProvidersGroup(g){
    let data = {
      is_active:g.is_active?"false":"true",
      provider_group_type:g.provider_group_type,
      id:g.id
    }
    this.SettingService.updateProviderGroupStatus({params:data}).subscribe(res => {
      // console.log("res: update status",res);
      let response = res['response'];
      if(response.code == 0){
        this.toast.success(response.msg);
        this.getProviderGroupListing();
      }else{
        this.toast.error(response.msg);
      }
    });
  }
  removeProviderGroup(g, popupRef){

    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
      
        let data = {
          provider_group_type:g.provider_group_type,
          id: g.id
        }
        this.SettingService.removeProviderGroup({params:data}).subscribe(res => {
          // console.log('res: remove provider group',res);
          let response = res['response'];
          if(response.code == 0){
            this.toast.success(response.msg);
            this.getProviderGroupListing();
          }else{
            this.toast.error(response.msg);
          }
        });
	  
	  
       

      }
    });

  
  }
  // ---------------------------------- pagination -----------------------------
  changeProviderGroupListingPage(pageNo){
    this.billingProviderPagination.currentPage = pageNo;
    // console.log('page change ---',this.listingMethod,'page number ---', pageNo);
    if(this.listingMethod == 'all'){
      this.getProviderGroupListing(pageNo);
    }else if(this.listingMethod == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.listingMethod == 'keyword'){
      this.searchBillingProviderByKeyword(pageNo);
    }
  }
  resetPagination(){
    this.billingProviderPagination.page = 1;
    this.billingProviderPagination.currentPage = 1;
  }
   /* ------------------------------------dynamic search functions --------------------------------------*/
  getFormObject(formData){
    this.advancedSearchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.getProviderGroupListing();
      }else if(res.code == 0){
        if(res.resetPagination || this.listingMethod != 'advanced'){
          this.listingMethod = 'advanced';
          this.resetPagination();  
        }
        this.billingProviderPagination.collectionSize = res.meta.total;
        this.providerGroupList = res.data;
        this.billingProviderPagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  /* ------------------------------------keyword search functions --------------------------------------*/
  searchBillingProviderByKeyword(currPage = 1){
    if( this.listingMethod != 'keyword'){
      this.listingMethod = 'keyword';
      // this.resetPagination();
    }
    this.billingProviderPagination.currentPage = currPage;
    this.billingProviderPagination.page = currPage;
    let searchParams = {
      page:this.billingProviderPagination.currentPage,
      limit:this.billingProviderPagination.limit,
      keyword:this.billingProviderSearchKeyword,
      provider_group_type: this.provider_type

    }
    if(this.isOpenFromPlanSettings){
      delete searchParams['page'];
      delete searchParams['limit'];
     }
    this.ShareData.showHideLoader('show');
    this.SettingService.searchProviderGroupsByKeyword({params:searchParams}).subscribe(response => {
      this.ShareData.showHideLoader('hide');
      // console.log("res: search by keyword", response);
      if(response['code'] == 0){
        this.providerGroupList = response['data'];
        this.billingProviderPagination.collectionSize = response['meta']['total'];
      }
    },err =>{});
  }
  checkKeywordSearch(event){
    if(this.billingProviderSearchKeyword == "" && (event.keyCode == 46 || event.keyCode == 8)){
      this.searchBillingProviderByKeyword();
    }
  }
  clearKeywordSearch(){
    this.billingProviderSearchKeyword="";
    this.searchBillingProviderByKeyword();

  }
  addProviderGroupRoute(){
      if(this.view == 'popup'){
        this.clickEvent.emit({event:'add',provider_type:this.provider_type,id : '',data:[]});
      }else{
        this.router.navigate(['/setting/profile/add-'+this.provider_type+'-providers-group']);
      }
  }
  selectProvider(provider=null){
    if (!provider.is_active) {
      this.toast.info('Please select active provider')
      return;
    }
    if(this.view == 'popup'){
      this.clickEvent.emit({id : provider.id,event:'select',provider_type:this.provider_type,data:[provider]})
    }
  }
  btnQuickLinksStatus : boolean = false;
  selectAll(){
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus=this.isSelectAll;
    this.providerGroupList.forEach(group=>{
      if(group.is_active){
        group.selected = this.isSelectAll;
      }
    })

  }
  selected_limit = 100;
  selectBillingProvider(batch, $event){
    // Prevent checking more than the allowed limit
    if ($event.target.checked && !batch.is_active) {
      $event.target.checked = false;
      this.toast.info('Please select active provider')
      return;
    }
    batch.selected=!batch.selected;
    this.isSelectAll = this.providerGroupList.every(x => x.selected == true);
    this.btnQuickLinksStatus=this.providerGroupList.some(x => x.selected == true);
  }
  submitBillingProviderGroup(){
    let data = this.providerGroupList.filter(obj=>obj.selected==true);
    if (data.length == 0) {
      this.toast.info('No Billing Provider Group selected. Please select at least one  Billing Provider Group.');
      return;
    }
    if(data && data.length>0){
      this.clickEvent.emit({id : '',event:'select',provider_type:this.provider_type,data:data})
      this.toast.success('Selected Group(s) have been set successfully in the Billing Provider Group dropdown.');
    }
  }
}
