import { Component, OnInit, Input, Output ,EventEmitter, OnDestroy} from '@angular/core';
import {pagination_setting} from '../../../../../environments/environment';
import { SettingService, api_params, ShareDataService } from '../../../../shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';


@Component({
  selector: 'app-edi-eligibility-insurance-listing',
  templateUrl: './edi-eligibility-insurance-listing.component.html',
  styleUrls: ['./edi-eligibility-insurance-listing.component.css']
})
export class EdiEligibilityInsuranceListingComponent implements OnInit,OnDestroy {

  @Input('view') view:string = 'template';
  @Input('activeID') selectedIndex:number = -1;
  @Output('selectedItem') selectedItem = new EventEmitter<any>();
  popupSettings :any = {};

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

  keywordPagination = false;
  ediEligibilityInsuranceList =  [];
  EdiEligibilityInsuranceSearchField = '';
  searchForm:any;
  EdiEligibilityInsuranceFormEditState : boolean = false;
  searchType : string = 'all'

 searchOptions:any = {
    clearForm:0,
    url:api_params.GET_EDI_ELIGIBILITY_INSURANCES_LISTING_URL,
    fields: [
    // {
    //   label:'Clearing House',
    //   name:'',
    //   value:'',type:'text'
    // },
   
    {label:'EDI Eligibility Insurance',name:'eligibility_insurance_name',value:'',type:'text'},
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
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;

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
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService) { }

  ngOnInit() {
    this.initListSettings();

  }
  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('edi-eligibility-list-setting');
    }
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('edi-eligibility-list-setting')?this.shareData.getLocalData('edi-eligibility-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.EdiEligibilityInsuranceSearchField = this.listSetting['keyword'];
      this.searchkeywordEdiEligibilityInsurance(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.SearchEdiEligibilityInsuranceListing(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.EdiEligibilityInsuranceSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    // console.log('pag:',this.advancedSearchParams);
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('edi-eligibility-list-setting',this.listSetting);
  }
  getFormObject(formData){
    this.searchForm = formData;
  }

  addEditOpenScreen(action,popupRef,item){
    this.setListSettings();
    if(this.view == 'template'){
      if(action == 'edit'){
        this.router.navigate(['/setting/insurance-setup/edit-edi-eligibility-insurance'], { queryParams: { id: item.id } });
      }else{
        this.router.navigate(['setting/insurance-setup/add-edi-eligibility-insurance']);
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
      this.selectedItem.emit({id:item.id , eligibility_insurance_name : item.eligibility_insurance_name,obj:item});
    }
  }

  InsuranceUpdated(e){

    this.popupSettings.modal.close();
    this.initListSettings();
  }


 getAdvancedSearchResults(res){
  this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.SearchEdiEligibilityInsuranceListing();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
        this.pagination.currentPage = 1;
        }
        this.pagination.page = res['meta']['page'];
        this.pagination.collectionSize = res['meta']['total'];
        

        this.ediEligibilityInsuranceList = res.data;
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  SearchEdiEligibilityInsuranceListing(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        role : '1',
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    this.shareData.showHideLoader('show');
    
    this.settingService.getEligibilityInsurancesListing(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
        this.ediEligibilityInsuranceList = response.data;
  
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  searchkeywordEdiEligibilityInsurance(currPage = 1){
  
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage
   

    var paramObj = {
      params : {
        role : '1',
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.EdiEligibilityInsuranceSearchField
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getEligibilityInsurancesByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      

      this.ediEligibilityInsuranceList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.ediEligibilityInsuranceList = response.data;
  
        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  checkKeywordSearch(event){
    if(this.EdiEligibilityInsuranceSearchField=="" && event.key != "Enter"){
      this.searchkeywordEdiEligibilityInsurance();
    }
  }
  clearKeywordSearch(){
    this.EdiEligibilityInsuranceSearchField="";
    this.searchkeywordEdiEligibilityInsurance();
  }
  deleteEligibilityInsurance(EligibilityInsurance , popupRef){
    var paramObj = {params:{id : EligibilityInsurance.id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');
        this.settingService.removeEligibilityInsurances(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success('Edi Eligibility Insurance removed successfully');
            this.SearchEdiEligibilityInsuranceListing(this.pagination.currentPage);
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

  changeEligibilityInsuranceInsuranceStatus(eligibilityInsurance){
    var paramObj = {params : {}}
    if(eligibilityInsurance.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = eligibilityInsurance.id
    this.shareData.showHideLoader('show');
    this.settingService.updateEdiEligibilityInsuranceStatus(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.SearchEdiEligibilityInsuranceListing(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }

  loadEligibilityInsuranceListing(pageNo){
    if(this.searchType=='all'){
      this.SearchEdiEligibilityInsuranceListing(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordEdiEligibilityInsurance(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
}
