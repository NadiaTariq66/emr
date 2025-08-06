import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonSearchService, api_params, SettingService, ShareDataService } from '../../../../shared';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-ordering-provider-listing',
  templateUrl: './ordering-provider-listing.component.html',
  styleUrls: ['./ordering-provider-listing.component.css']
})
export class OrderingProviderListingComponent implements OnInit,OnDestroy {

  @Input('view') view:string = 'template';
  @Input('type') type:string = 'ordering';
  @Output('selectedProvider') selectedProvider = new EventEmitter<any>();
  providersList:any = [];
  searchForm:any;
  popupSettings:any = {}
  orderingProviderSearchKeyword:string = '';
  listingMethod:string = 'all';
  orderingProviderPagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }
  // orderingProviderPagination:any = {
  //   page:1,
  //   limit:2,
  //   maxSize:2,
  //   currentPage:1,
  //   collectionSize:0
  // }
  advancedSearchParams:any = {
    page:this.orderingProviderPagination.page,
    limit:this.orderingProviderPagination.limit,
  };

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_ORDERING_PROVIDERS_LISTING_URL,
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
    {
      type:'combo',
      name:'specialty_id',
      label:'Specialty',
      class : 'col-sm-3'
    },
    {label:'Address',name:'address',value:'',type:'text'},
    {
      type:'select',
      name:'active',
      label:'Status',
      value:'',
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
    this.advancedSearchParams['type'] = this.type;
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.ShareData.getLocalData('list-setting')?this.ShareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.orderingProviderPagination.page):this.orderingProviderPagination.page;
    var limit = this.listSetting?(this.listSetting.orderingProviderPagination?this.listSetting.orderingProviderPagination.limit : this.orderingProviderPagination.limit):this.orderingProviderPagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.orderingProviderSearchKeyword = this.listSetting['keyword'];
      this.getAllProviders('ordering',true,page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.getAllProviders('ordering',false,page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.listingMethod=='keyword'){
      this.listSetting['keyword'] = this.orderingProviderSearchKeyword;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.orderingProviderPagination
    this.ShareData.setLocalData('list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.ShareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  getAllProviders(type:string = "ordering",searchByKeyword = false,currPage=1){
    this.orderingProviderPagination.currentPage = currPage;
    this.orderingProviderPagination.page = currPage;
    if(this.listingMethod != 'all'){
      this.listingMethod = 'all';
      // this.resetPagination();
    }
    let listingParams = {
      'page' : this.orderingProviderPagination.currentPage,
      'limit':this.orderingProviderPagination.limit,
      'type' : this.type
   };
   if(searchByKeyword){
     this.listingMethod = 'keyword';
     listingParams['keyword'] = this.orderingProviderSearchKeyword;

   }
   this.ShareData.showHideLoader('show');
    this.SettingService.getAllProviders(type,{params : listingParams}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      
      if(res['response']['code']==0){
        this.providersList = res['response']['data'];
        this.orderingProviderPagination.collectionSize = res['response']['meta'].total;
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
  addEditOrderingProvider(action,content:any = null,p:any = null){
    // console.log("action",action,"provider",p);
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['/setting/profile/edit-ordering-provider'], { queryParams: { id: p.id } });
      }else{
        this.router.navigate(['/setting/profile/add-ordering-provider']);
      }
    }else{
      if(action == 'edit'){
        this.popupSettings.user = p.id;
        this.popupSettings.type = this.type;
        this.popupSettings.modal = this.modalService.open(content, { size: 'lg' });
      }else{
        this.popupSettings.user = null;
        this.popupSettings.type = this.type;
        this.popupSettings.modal = this.modalService.open(content, { size: 'lg' });
      }
    }
  }
  searchOrderingProvidersByKeyword(currPage=1){
    this.orderingProviderPagination.currentPage = currPage;
    this.orderingProviderPagination.page = currPage;
    // console.log("this.listingMethod before",this.listingMethod);
    if( this.listingMethod != 'keyword'){
      this.listingMethod = 'keyword';
      // this.resetPagination();
    }
    let searchParams = {
      page:this.orderingProviderPagination.currentPage,
      limit:this.orderingProviderPagination.limit,
      keyword:this.orderingProviderSearchKeyword
    }
    // console.log("this.listingMethod after",this.listingMethod, 'search params', searchParams);
    this.ShareData.showHideLoader('show');
    this.SettingService.searchOrderingProvidersByKeyword({params:searchParams}).subscribe(response => {
      this.ShareData.showHideLoader('hide');
      // console.log("res: search by keyword", response);
      if(response['code'] == 0){
        this.providersList = response['data'];
        this.orderingProviderPagination.collectionSize = response['meta']['total'];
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
  removeOrderingProvider(id,popupRef){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
      
        this.SettingService.removeOrderingProvider({params:{id:id}}).subscribe(res => {
          if(res['response']['code'] == 0){
            let msg = this.type=='ordering'?'Ordering':this.type=='operating'?'Operating':'Other Operating';
            this.toast.success(msg + ' Provider removed Successfully.');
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
 
  toggleActivateOrderingProvider(OP){
    let queryParams = {id:OP.id, type : this.type}
    this.ShareData.showHideLoader('show');
    this.SettingService.getAllProviders('ordering',{params:queryParams}).subscribe(res=>{
      if(res['response']['code']==0){
        let OPdata = res['response']['data'][0];
        if(OPdata.active == false){
          OPdata.active = true;
        }else{
          OPdata.active = false;
        }
        this.SettingService.saveOrderingProvider(OPdata).subscribe(res => {
          if(res['response']['code'] == 0){
            this.ShareData.showHideLoader('hide');
            let msg = this.type=='ordering'?'Ordering':this.type=='operating'?'Operating':'Other Operating' ;
            this.toast.success(msg + ' Provider status changed.');
            for (var key in OP) {
              if(typeof OPdata[key] != 'undefined'){
                OP[key] = OPdata[key];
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
  changeOrderingProviderListingPage(pageNo){
    this.orderingProviderPagination.currentPage = pageNo;
    this.orderingProviderPagination.page = pageNo;
    // console.log('page change ---',this.listingMethod,'page number ---', pageNo);
    if(this.listingMethod == 'all'){
      this.getAllProviders('ordering',false,pageNo);
    }else if(this.listingMethod == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.listingMethod == 'keyword'){
      this.getAllProviders('ordering',true,pageNo);

    }
  }
  resetPagination(){
    this.orderingProviderPagination.page = 1;
    this.orderingProviderPagination.currentPage = 1;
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
        this.orderingProviderPagination.collectionSize = res.meta.total;
        this.providersList = res.data;
        this.orderingProviderPagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.toast.error(res.msg);

      }
    }    
  }
  /* --------------------------------------------------------------------------*/
  checkKeywordSearch(){
    if(this.orderingProviderSearchKeyword==""){
      this.getAllProviders('ordering',true);
    }
  }
  clearKeywordSearch(){
    this.orderingProviderSearchKeyword="";
    this.getAllProviders('ordering',true);

  }

}
