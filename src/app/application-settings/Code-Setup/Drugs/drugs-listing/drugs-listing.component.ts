import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-drugs-listing',
  templateUrl: './drugs-listing.component.html',
  styleUrls: ['./drugs-listing.component.css']
})
export class DrugsListingComponent implements OnInit,OnDestroy {

  @Input('view') view:string = 'template';
  @Input('activeID') selectedIndex:number = -1;
  @Output('selectedDrug') selectedDrug = new EventEmitter<any>();
  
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
  cache:any = {
    drugs: true
  }

  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit
  };
  searchType : string = 'all'
  drugsList = [];
  keywordPagination = false;
  drugsSearchField = '';
  searchForm:any;
  popupSettings :any = {};
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_DRUGS_LISTING_URL,
    fields: [
    {label:'NDC Code',name:'ndc_code',value:'',type:'text'},
    {label:'Package Description',name:'package_description',value:'',type:'text'},
    {label:'Proprietary Name',name:'proprietary_name',value:'',type:'text'},
    {label:'Generic Name',name:'generic_name',value:'',type:'text'},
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
    {
      type:'combo',
      name:'dates',
      label:'Dates',
 fields:{
        from_date:{name:'effective_start_date',label:'Effective Start Date', type:'datepicker'},
        to_date:{name:'effective_end_date',label:'Effective End Date', type:'datepicker',disabled : true}
      }
    },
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
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('drugs-list-setting')?this.shareData.getLocalData('drugs-list-setting') : {};
    if(!this.selectedIndex || this.selectedIndex<0)
        this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.drugsSearchField = this.listSetting['keyword'];
      this.searchkeywordDrugs(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchDrugs(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.drugsSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('drugs-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('drugs-list-setting');
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('drugs-list-setting');
      this.listSettingFlag = false;
    }
  }
  searchDrugs(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
       // cache: this.cache.drugs
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getDrugsListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.drugsList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  changeDrugsStatus(drugs){
    var paramObj = {params : {}}
    if(drugs.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = drugs.id
    this.shareData.showHideLoader('show');
    this.settingService.updateDrugsStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchDrugs(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  deleteDrugs(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeDrugs(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchDrugs(this.pagination.currentPage);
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
  searchkeywordDrugs(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.drugsSearchField
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getDrugsListingByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      

      this.drugsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.drugsList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  checkKeywordSearch(event){
    if(this.drugsSearchField=="" && event.key!="Enter"){
      this.searchkeywordDrugs();
    }
  }
  clearKeywordSearch(){
    this.drugsSearchField="";
    this.searchkeywordDrugs();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchDrugs();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        

        this.drugsList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }

  addDrug(action,popupRef,drug){
    
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['/setting/code-setup/edit-drugs'], { queryParams: { id: drug.id } });
      }else{
        this.router.navigate(['setting/code-setup/add-drugs']);
      }
    }else{
      if(action == 'edit'){
        this.popupSettings.id = drug.id;
        this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }else{
        this.popupSettings.id = null;
        this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }
    }
  }

  drugUpdated(e){

    this.popupSettings.modal.close();
    this.initListSettings();
  }

  loadDrugsListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchDrugs(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordDrugs(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  selectDrug(drug){

    if(this.view == 'popup'){
      this.selectedDrug.emit({id:drug.id , obj : drug });
    }
  }
}
