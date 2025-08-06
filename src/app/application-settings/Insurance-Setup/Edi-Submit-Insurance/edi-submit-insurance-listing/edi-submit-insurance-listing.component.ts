import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { ShareDataService, SettingService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-edi-submit-insurance-listing',
  templateUrl: './edi-submit-insurance-listing.component.html',
  styleUrls: ['./edi-submit-insurance-listing.component.css']
})
export class EdiSubmitInsuranceListingComponent implements OnInit,OnDestroy {


  @Input('view') view:string = 'template';
  @Input('activeID') selectedIndex:number = -1;
  @Output('selectedItem') selectedItem = new EventEmitter<any>();
  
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
  popupSettings :any = {};
  keywordPagination = false;
  submitInsuranceList =  [];
  clearingHouseList = [];
  submitInsuranceSearchField : string =  '';
  searchType : string = 'all';
  searchForm:any;
  
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_EDI_SUBMIT_INSURANCES_LISTING_URL,
    fields: [
    {label:'EDI Submit Insurance',name:'submit_insurance_name',value:'',type:'text'},
    {label:'Payer ID',name:'payer_id',value:'',type:'text'},
    {label:'CPID',name:'cpid',value:'',type:'text'},
    {
      type:'lookup',
      name:'clearing_house_id',
      label:'Clearing House',
      options: [],
      lookupUrl:'GET_CLEARING_HOUSE_LISTING_URL'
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
    private shareData : ShareDataService,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal


  ) { }

  ngOnInit() {
    this.initListSettings();
  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('edi-submit-list-setting');
    }
  }
  /*****************************************
                List Settings
   *****************************************/
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('edi-submit-list-setting')?this.shareData.getLocalData('edi-submit-list-setting') : {};
    if(!this.selectedIndex || this.selectedIndex<0)
        this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.submitInsuranceSearchField = this.listSetting['keyword'];
      this.searchkeywordEdiSubmitInsurance(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchEdiSubmitInsuranceList(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.submitInsuranceSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('edi-submit-list-setting',this.listSetting);
  }
  

  searchEdiSubmitInsuranceList(currPage = 1){
    //this.currentPage = currPage;
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        // role : '1',
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getEdiSubmitInsuranceListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.submitInsuranceList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }

  searchkeywordEdiSubmitInsurance(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
    //this.keywordPagination = true;
    // this.currentPage = currPage;
    // this.page = currPage;

    var paramObj = {
      params : {
        // role : '1',
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.submitInsuranceSearchField
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getEdiSubmitInsuranceListingByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      

      this.submitInsuranceList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.submitInsuranceList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchEdiSubmitInsuranceList();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
        this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];

        

        this.submitInsuranceList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}

      }
    }    
  }
  checkKeywordSearch(event){
    if(this.submitInsuranceSearchField=="" && event.key != "Enter"){
      this.searchkeywordEdiSubmitInsurance();
    }
  }
  clearKeywordSearch(){
    this.submitInsuranceSearchField="";
    this.searchkeywordEdiSubmitInsurance();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  deleteSubmitInsurance(id , popupRef){
    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeEdiSubmitInsurance(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success('Edi Submit Insurance removed successfully');
            this.searchEdiSubmitInsuranceList(this.pagination.currentPage);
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
  changeSubmitInsuranceStatus(submitInsurance){
    var paramObj = {params : {}}
    if(submitInsurance.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = submitInsurance.id
    this.shareData.showHideLoader('show');
    this.settingService.updateEdiSubmitInsuranceStatus(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchEdiSubmitInsuranceList(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  loadSubmitInsuranceListing(pageNo){
    if(this.searchType=='all'){
      this.searchEdiSubmitInsuranceList(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordEdiSubmitInsurance(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  addEditOpenScreen(action,popupRef,item){
    this.setListSettings();
    if(this.view == 'template'){
      if(action == 'edit'){
        this.router.navigate(['setting/insurance-setup/edit-edi-submit-insurance'], { queryParams: { id: item.id } });
      }else{
        this.router.navigate(['setting/insurance-setup/add-edi-submit-insurance']);
      }
    }else{
      if(action == 'edit'){
        this.popupSettings.id = item.id;
        this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }else{
        this.popupSettings.id = null;
        this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }
    }
  }

  selectItem(item){

    if(this.view == 'popup'){
      this.selectedItem.emit({id:item.id , submit_insurance_name : item.submit_insurance_name,obj: item});
    }
  }

  InsuranceUpdated(e){

    this.popupSettings.modal.close();
    this.initListSettings();
  }

}
