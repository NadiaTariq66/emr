import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ViewContainerRef,ComponentFactoryResolver, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting, environment } from 'src/environments/environment';
import { 
  BatchesService,
  ShareDataService ,
  AdvanceSearchTemplateService,
  api_params
 } from '../../../shared';
 import {DomSanitizer} from '@angular/platform-browser';
import { FormBuilder } from '@angular/forms';
import { OnChanges } from '@angular/core';
import { SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-referral-listing',
  templateUrl: './referral-listing.component.html',
  styleUrls: ['./referral-listing.component.css']
})
export class ReferralListingComponent implements OnInit,OnDestroy,OnChanges {
  @Input('popupSettings')popupSettings:any = {}
  @Input('pid') pid : string = "";
  @Output('popupResults')popupResults:any = new EventEmitter();
  @Output('updatedReferral')updatedReferral = new EventEmitter();
  
  itemList:any = [];
  addEditPopup:any;
  listingMethod:string = 'all';
  public innerHeight: any;
  searchForm:any;
  searchKeyword:string = '';
  paginationSettings:any = pagination_setting;
  // @ViewChild('location_id_search') location_id_search;
  advancedSearchParams:any = {
    page:this.paginationSettings.page,
    limit:this.paginationSettings.limit,  
    is_pid_required : 0
  };
  searchOptions:any = {
    clearForm:0,
    url: api_params.LIST_REFERRALS,
    //urlPrefix:'LIST_REFERRALS',
    fields: [
      {
        // type:'lookup',
        // lookupType:'typeahead',
        name:'pid',
        label:'Patient',
        type:'template',
        template_name:'patientSearch'
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'template',
        template_name:'planSearch'
      },
      {label:'Reason',name:'reason',value:'',type:'text'},
      {label:'Visits allowed',name:'visits_allowed',value:'',type:'text'},
      {label:'Visits used',name:'visits_used',value:'',type:'text'},
      {label:'Referral No.',name:'referral_no',value:'',type:'text'},
      {label:'PAN / Auth No.',name:'provider_auth_no',value:'',type:'text'},
      {
        type:'select',
        name:'referral_type',
        label:'Type',
        value:'incoming',
        requiredByChildren:true,
        disabled:this.popupSettings.mainComponent == 'charge'?true:false,
        options:[
          {label:'All',value:'all'},
          {label:'Incoming',value:'incoming'},
          {label:'Outgoing',value:'outgoing'},
        ],
        events:{
          change:this.wrapper(),
        },
        children:[
            {
            name:'referring_by_id',
            label:'Referred by',
            parent:'referral_type',
            requireParent:true,
            type:'template',
            template_name:'refProviderSearch',
            // lookupUrl:'GET_REFERRING_PROVIDERS_LOOKUP_URL',
            events:{
              select:this.onAdvancedSearchProviderSelect,
            }
          },
          {
            name:'referring_to_id',
            label:'Referred to',
            parent:'referral_type',
            requireParent:true,
            type:'template',
            template_name:'providerTemplate',
            params:{
              provider_type:'rendering',
              role:1
            },
            events:{
              select:this.onAdvancedSearchProviderSelect
            }
          }
        ]
      },
      {
        name:'assigned_to',
        label:'Assigned To',
        type:'template',
        isUser:true,
        template_name:'providerTemplate',
        isMultiple : true
      },
      {
        type:'lookup',
        name:'status',
        label:'Status',
        options: [],
        lookupUrl:'GET_UTILITIES_REFERRAL_STATUS',
      },
      {
        type:'lookup',
        name:'urgency',
        label:'Urgency',
        options: [],
        lookupUrl:'GET_UTILITIES_REFERRAL_URGENCY',
      },
      {
        type:'combo',
        name:'dates',
        label:'Dates',
        fields:{
          from_date:{name:'from_date',label:'Date From', type:'datepicker'},
          to_date:{name:'to_date',label:'Date To', type:'datepicker',disabled : true}
        }
      },
    ]
  };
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
  selectedIndex = -1;
  constructor(
    private router:Router,
    private route : ActivatedRoute , 
    public service:BatchesService,
    public toastr: ToastrService,
    public ShareData: ShareDataService,
    private modalService : NgbModal,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    public sanitizer: DomSanitizer,
    private fb : FormBuilder
  ) { }
  
  token=localStorage.getItem('access_token');
  tzOffset = String(new Date().getTimezoneOffset());
  viewPdfReferralUrl =  this.ShareData.getOrganizationBaseURL() + "utilities/get_attachment.json?" + '&token='+this.token
  +'&tz='+this.tzOffset;
  currentAttachmentID = '';
  paramSubscription;

  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.ShareData.clearLocalData('referral-list-setting');
      this.listSettingFlag = false;
    }
    if(this.paramSubscription) {
      this.paramSubscription.unsubscribe();
    }
  }
  ngOnInit() {
    console.log("PID:",this.pid)
    if(this.router.url.indexOf('/patient')>-1)
    {
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        if(param.id && !this.pid){
          this.pid = param.id;
        }
      });

      /*1-Remove Patient Control from Advance Search Options when 
          Referral Listing is opened from Patient Screen.
        2-Only Selected Patient's Referrals will load.*/
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
            this.searchOptions.fields.filter(x=>x.name=="pid")[0]
            , 0),1);
           this.searchOptions.url+= '?pid=' + this.pid;
           
    }
  
    if(this.popupSettings.mainComponent == 'charge'){
      this.searchOptions.fields.find(function(e){
        return e.name == 'referral_type';
      }).disabled = true;

      //Referral Type and Referral No are
      //default fields will be used for every search param
      for(let key in this.popupSettings.params){
        this.advancedSearchParams[key] = this.popupSettings.params[key];
      }
    }
    // this.getItemListing();
    this.initListSettings();
    this.setTemplateRefs();
  }
  ngOnChanges(changes: SimpleChanges): void {
    if(changes && changes['pid']){
      this.pid = changes['pid']['currentValue'];
    }
  }
  initListSettings(){
    // debugger
    this.listSetting = this.ShareData.getLocalData('referral-list-setting')?this.ShareData.getLocalData('referral-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.paginationSettings.page):this.paginationSettings.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.paginationSettings.limit):this.paginationSettings.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.searchKeyword = this.listSetting['keyword'];
      this.getItemListing(true);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.getItemListing();
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(id=null){
    this.listSettingFlag = true;
     this.listSetting.id = id ? id : this.listSetting.id;
    if(this.listingMethod=='keyword'){
      this.listSetting['keyword'] = this.searchKeyword;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.paginationSettings
    this.ShareData.setLocalData('referral-list-setting',this.listSetting);
  }
  followupReferralForm = this.fb.group({
    review : ['',[]],
    status : ['',[]],
    is_patient_instruction_given : ['',[]],
    is_summary_of_care_sent : ['',[]],
    // referring_to_phone : ['',[]]
  });
  getItemListing(searchByKey = false){
    // debugger;
    if(this.listingMethod != 'all'){
      this.listingMethod = 'all';
      // this.resetPagination();
    }
    let queryParams:any = {
      'page' : this.paginationSettings.currentPage,
      'limit':this.paginationSettings.limit,
    };
    if(this.popupSettings.params){
      queryParams = Object.assign(this.popupSettings.params,queryParams);
    }
    if(searchByKey==true){
      this.listingMethod = 'keyword';
      queryParams['keyword'] = this.searchKeyword

    }
    if(this.pid){
      queryParams['pid'] = this.pid
    }
    queryParams['is_pid_required'] = 0;

    // console.log('query params before listing referrals ---------------',queryParams);
    this.ShareData.showHideLoader('show');
    this.service.listReferrals({params:queryParams}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      // console.log('res: list referrals ---', res);
      let response = res['response'];
      this.displayServiceMsg(response);
      if(response.code == 0){
        this.prepareList(response.data);
        this.paginationSettings.collectionSize = res['response']['meta'].total;
      }
    });
  }
  prepareList(dataList){
    dataList.forEach(element => {
      element.effectiveDate = '';
      if(element.from_date){
        element.effectiveDate += this.ShareData.convertDate(element.from_date,true);
        if(element.to_date){
          element.effectiveDate +=' - '+this.ShareData.convertDate(element.to_date,true);
        }
      }
    });
    this.itemList = dataList;
  }

  displayServiceMsg(response){
    if(!this.popupSettings || this.popupSettings.view != 'popup'){
      if(response.code == 0){
        //this.toastr.success(response.msg);
      }else if(response.code == 1){
        this.toastr.info(response.msg);
      }else if(response.code == -1){
        this.toastr.error(response.msg);
      }
    }
  }

  addReferral()
  {
    if(this.pid){
      this.router.navigate(['/patient/'+this.pid+'/profile/add-referral']);
    }else{
      this.router.navigate(['/batch/add-referral']);
    }
  }
  editReferral(id_)
  {
    if(this.pid){
      this.router.navigate(['/patient/'+this.pid+'/profile/edit-referral'],{ queryParams: { id: id_ } });
    }else{
      this.setListSettings(id_);
      this.router.navigate(['/batch/edit-referral'],{ queryParams: { id: id_ } });
    }
  }
  // **************** List Actions ***************************************************
  updateStatus(r){
    let queryParams = {
      id:r.id,
      is_active:!r.is_active
    }
    this.ShareData.showHideLoader('show');
    this.service.updateReferralStatus({params:queryParams}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.toastr.success(response.msg);
        this.getItemListing();
      }
    });
  }
  removeItem(r, popupRef){
    let queryParams = { id:r.id,} 
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=> {
      if(res=='delete'){
        this.ShareData.showHideLoader('show');
        // {params:queryParams}
        this.service.removeReferral(queryParams).subscribe(res=>{
          // console.log('res: update status ---',res);
          this.ShareData.showHideLoader('hide');
          let response = res['response'];
          this.displayServiceMsg(response);
          if(response.code == 0){
            this.getItemListing();
            this.toastr.success(response.msg);
          }else if(response.code == -1){
            this.toastr.error(response.msg);
          }else if(response.code == 1){
            this.toastr.info(response.msg);
          }
        },err=>{
          this.toastr.error(err.message);
        })

      }

    })
  ;
  }
  selectItemFromList(r){
    if(this.popupSettings && this.popupSettings.view == 'popup'){
      this.popupResults.emit(r);
    }
  }
  openAddItemPopup(content,item:any = {}){
    if(item && item.id){
      this.popupSettings.itemId = item.id;
      this.popupSettings.mode = 'Edit';
    }else{
      this.popupSettings.itemId = null;
      this.popupSettings.mode = 'Add';
    }
    this.addEditPopup = this.modalService.open(content, { size: 'lg' });
  }

  // **************** events ***************************************************

  itemAddedFromPopup(e){
    // console.log('e: item added from popup -----------',e);
    this.getItemListing();
    this.addEditPopup.close();
    this.updatedReferral.emit(e);
  }

  // **************** pagination ************************************************

  changeItemListingPage(pageNo){
    this.paginationSettings.currentPage = pageNo;
    // console.log('page change ---',this.listingMethod,'page number ---', pageNo);
    if(this.listingMethod == 'all'){
      this.getItemListing();
    }else if(this.listingMethod == 'advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.listingMethod == 'keyword'){
      this.getItemListing(true);
      // this.searchItemByKeyword();
    }
  }
  resetPagination(){
    this.paginationSettings.page = 1;
    this.paginationSettings.currentPage = 1;
  }

  // **************** search functions ******************************************
  
  setTemplateRefs(){
    this.advanceTemplateService.getSearchOptionsTemplates(
      this.searchOptions,
      this.resolver,
      this.containerRef).subscribe(res=>{
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }
  onAdvancedSearchProviderSelect(options){
    let index = options.fields.findIndex(function(element){
      return element.name == 'referral_type';
    });
    options.fields[index].options = [
      {label:'All',value:'all'},
      {label:'Incoming',value:'incoming'},
      {label:'Outgoing',value:'outgoing'},
    ]
    options.fields[index].children.forEach(element => {
      if(element.selected){
        options.fields[index].options = [
          {label:'Incoming',value:'incoming'},
          {label:'Outgoing',value:'outgoing'},
        ];
        return;
      }
    });
    // console.log('options before ---',options.fields[index].options);
  }
  switchAdvancedSearchProviders:any;
  wrapper(){
    let me = this;
    return function(s,event,form,options,setDefault=false){
      let getConfig = function(name,index){
        let config = {
          referring: {
            lookupUrl:'GET_REFERRING_PROVIDERS_LOOKUP_URL',
            params:{},
            template_name:'refProviderSearch',
          },
          rendering: {
            lookupUrl:'GET_PROVIDERS_LISTING_URL',
            params:{
              provider_type:'rendering',
              role:1
            },
            template_name:'providerTemplate',
          }
        }
        s.children[index].template_name = config[name].template_name;
      }
      let val = form.controls[s.name].value;
      console.log('incomint controls ---',form.controls);
      //Set Default param decide either to reset control values or not if true then 
      //the values remain the same in control otherwise it will reset.
      if(setDefault==false){ 
        if(form.contains('referring_by_id')){
          form.controls['referring_by_id'].reset();
          form.controls['referring_by_id_name'].reset();
        }
        if(form.contains('referring_to_id')){
          form.controls['referring_to_id'].reset();
          form.controls['referring_to_id_name'].reset();
        }
      }
      if(val == 'outgoing'){
        getConfig('rendering',0);
        getConfig('referring',1);
      }else{
        getConfig('referring',0);
        getConfig('rendering',1);
      }
      me.searchOptions.fields.forEach(element => {
        if(element.name == s.name){
          element.children[0].reset = true;
          element.children[1].reset = true;
        }
      });
      me.setTemplateRefs();
    }
  }
  

  // searchItemByKeyword(reset:boolean = false){
  //   // console.log("this.listingMethod before",this.listingMethod);
  //   // if(this.searchKeyword.length > 2 || this.searchKeyword.length == 0){
  //     if(reset || this.listingMethod != 'keyword'){
  //       this.listingMethod = 'keyword';
  //       this.resetPagination();
  //     }
  //     let searchParams = {
  //       page:this.paginationSettings.currentPage,
  //       limit:this.paginationSettings.limit,
  //       keyword:this.searchKeyword
  //     }
      
  //     if(this.popupSettings.mainComponent == 'charge'){
  //       for(let key in this.popupSettings.params){
  //         searchParams[key] = this.popupSettings.params[key];
  //       }

  //     }
  //     // console.log("this.listingMethod after",this.listingMethod, 'search params', searchParams);
  //     this.ShareData.showHideLoader('show');
  //     this.service.searchReferralByKeyword({params:searchParams}).subscribe(response => {
  //       this.ShareData.showHideLoader('hide');
  //       // console.log("res: search by keyword", response);
  //       if(response['code'] == 0){
  //         this.itemList = response['data'];
  //         this.paginationSettings.collectionSize = response['meta']['total'];
  //       }
  //     },err =>{});
  //   // }
  // }
  checkKeywordSearch(){
    if(this.searchKeyword==""){
      // this.searchItemByKeyword();
      this.getItemListing(true);
    }
  }
  clearKeywordSearch(){
    this.searchKeyword="";
    this.getItemListing(true);

    // this.searchItemByKeyword();
  }
  getFormObject(formData){
    // console.log('search form ---',formData);
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){
    // debugger
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.getItemListing();
      }else if(res.code == 0){
        if(res.resetPagination || this.listingMethod != 'advanced'){
          this.listingMethod = 'advanced';
          this.resetPagination();  
        }
        this.paginationSettings.collectionSize = res.meta.total;
        this.prepareList(res.data);

		       this.paginationSettings.page = res['meta']['page'];
           this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  printReferral(referral,popupRef){
    var paramsObj = {params : {
      width : 600,
      id : referral.id
    }}
    this.ShareData.showHideLoader('show');
    this.currentAttachmentID = '';
    this.service.printReferral(paramsObj).subscribe(res=>{
      var response = res['response'];
      this.ShareData.showHideLoader('hide');

      if(response.code==0){
      
        // +new Date().getTimezoneOffset();
        // 'http://docs.google.com/gview?embedded=true&url=' +
        this.currentAttachmentID = response.data;
        
        this.modalService.open(popupRef,{size:'lg'});
        this.innerHeight = window.innerHeight - 230;

      }else if(response.code==-1){
        this.toastr.error(response.msg);
      }
     },err=>{
      this.toastr.error(err.message);
      this.ShareData.showHideLoader('hide');


    });
    
  }
  onResize(event) {
    this.innerHeight = event.target.innerHeight-230; 
  }
  currentReferral;
  
  modalRef;
  openFollowupPopup(referral,popupRef){
    this.currentReferral = referral;
    this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
  }
  
  followupAdded(){
    this.modalRef.close();
    this.getItemListing();
  }
}
