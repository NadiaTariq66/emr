import { Component, OnInit, Input, Output ,EventEmitter, Testability, OnDestroy} from '@angular/core';
import { SettingService, api_params, ShareDataService } from '../../../../shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-organization-listing',
  templateUrl: './organization-listing.component.html',
  styleUrls: ['./organization-listing.component.css']
})
export class OrganizationListingComponent implements OnInit,OnDestroy {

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
    // page:this.pagination.page,
    // limit:this.pagination.limit
    keyword : ''
  };
  searchType : string = 'all'

  //For Pagination
  // page= 1;
  // limit = 3;
  // collectionSize;
  // maxSize = 4;
  // currentPage = 1;
  selectedIndex = -1;
  keywordPagination = false;
  organizationList =  [];
  organizationSearchField = '';
  // @Input('view') view:string = 'template';
  // @Output('selectedorganization') selectedorganization = new EventEmitter<any>();
  popupSettings:any = {}
  organizationCategoryList = [];
  searchForm:any;
  organizationFormEditState : boolean = false;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_ORGANIZATION_LISTING_URL,
    fields: [
    {
      type:'select',
      name:'status',
      label:'Status',
      value:'',
      options:[
        {label:'All',value:null},
        {label:'Active',value:'active'},
        {label:'Inactive',value:'inactive'}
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
    // this.getCategoryUtility();
    // this.getClaimIndicatorUtility();
    //this.getorganizationFormSettings();

    //this.searchkeywordorganization()
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.organizationSearchField = this.listSetting['keyword'];
      this.searchOrganization(this.organizationSearchField);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchOrganization();
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.organizationSearchField;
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

  searchOrganization(key = ''){
    //this.currentPage = currPage;
    // this.pagination.page = currPage;
    var paramObj = {
      params : {
        // role : '1',
        // page : this.pagination.page,
        // start : '0',
        // limit : this.pagination.limit,
        status : '',
        keyword : key
      }
    }
    //this.keywordPagination = false;
    //console.log('Before Searching organization:',paramObj);
    this.shareData.showHideLoader('show');
    this.settingService.getOrganizationListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response['meta']){
          if(response['meta']['total']){
            this.pagination.collectionSize = response['meta']['total']
          }
        }
        if(response.data){
          this.organizationList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  getFormObject(formData){
    this.searchForm = formData;
    // console.log('FOrm Data:',formData);
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchOrganization();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
        }
        if(res){
          if(res['meta']){
            if(res['meta']['total']){
              this.pagination.collectionSize = res['meta']['total'];
            }
            if(res['meta']['page']){
              this.pagination.page = res['meta']['page']?res['meta']['page'] : 1;
            }
        

          }
        }
        this.organizationList = res.data;
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  // loadorganizationListing(pageNo){
  //   //this.currentPage = pageNo;
  //   if(this.searchType=='all'){
  //     this.searchorganization(pageNo);
  //   }else if(this.searchType=='keyword'){
  //     this.searchkeywordorganization(pageNo);

  //   }else if(this.searchType=='advanced'){
  //     this.advancedSearchParams.page = pageNo;
  //     this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
  //   }
  //   // if(this.keywordPagination){
  //   //   this.searchkeywordorganization(this.currentPage);
  //   // }else{
  //   //   this.searchorganization( this.currentPage );
  //   // }
   
  // }
  // searchkeywordorganization(currPage = 1){
  //   this.searchType = 'keyword';
  //   this.pagination.page = currPage
  //   this.pagination.currentPage = currPage
  //   //this.keywordPagination = true;
  //   // this.currentPage = currPage;
  //   // this.page = currPage;

  //   var paramObj = {
  //     params : {
  //       role : '1',
  //       page : this.pagination.currentPage,
  //       start : '0',
  //       limit : this.pagination.limit,
  //       keyword : this.organizationSearchField
  //     }
  //   }
  //   this.shareData.showHideLoader('show');
  //   this.settingService.getorganizationListByKeyword(paramObj).subscribe(res=>{
  //     var response = res['response'];
  //   this.shareData.showHideLoader('hide');
      

  //     this.organizationList = [];
  //     if(response.code==0){
  //       this.pagination.collectionSize = response['meta']['total']
  //       if(response.data){
  //         this.organizationList = response.data;

  //       }
  //     }
  //   },err=>{
  //     this.shareData.showHideLoader('hide');
  //     this.toasterService.error(err.message);
  //   });

  // }
  // deleteorganization(organization , popupRef){
  //   var paramObj = {params:{id : organization.id}};
  //   this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
  //     if(res=='delete'){
  //       this.shareData.showHideLoader('show');
  //       this.settingService.removeorganization(paramObj).subscribe(res=>{
  //       var response = res['response'];
  //       this.shareData.showHideLoader('hide');

  //         if(response.code==0){
  //           this.toasterService.success('organization removed successfully');
  //           this.searchorganization(this.pagination.currentPage);
  //         // this.searchkeywordorganization();
  //         }else{
  //           this.toasterService.error(response.msg);
            
  //         }
  //       },err=>{
  //         this.shareData.showHideLoader('hide');
  //         this.toasterService.error(err.message);


  //       });
  //     }
  //   });
    
  // }
  editOrganization(organization){
    this.setListSettings();
    this.shareData.setLocalData('hospice',organization);
    this.router.navigate(['setting/profile/add-organization']);

  }
  changeOrganizationStatus(organization){
    var paramObj = organization;
    if(organization.active=='1'){
      paramObj['active'] = "0"
    }else{
      paramObj['active'] = "1"

    }
    this.shareData.showHideLoader('show');

    this.settingService.saveOrganization(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchOrganization();
        //this.searchkeywordorganization();

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');

    });
    

  }
  addOrganization(){
    this.router.navigate(['setting/profile/add-organization']);
  }
  addEditorganization(action,popupRef,organization){
    // if(this.view == 'template'){
    //   if(action == 'edit'){
    //     this.router.navigate(['/setting/insurance-setup/edit-organization'], { queryParams: { id: organization.id } });
    //   }else{
    //     this.router.navigate(['/setting/insurance-setup/add-organization']);
    //   }
    // }else{
    //   if(action == 'edit'){
    //     this.organizationFormEditState = true;
    //     this.popupSettings.organization = organization.id;
    //     this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    //   }else{
    //     this.organizationFormEditState = false;
    //     this.popupSettings.organization = null;
    //     this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    //   }
    // }
  }
  organizationAdded(){
    // if(this.organizationFormEditState==true){
    //   this.popupSettings.modal.close();
    //   this.searchorganization(this.pagination.currentPage);
    // }else{
    //   this.searchorganization(this.pagination.currentPage);
    // }
    
  }
  selectorganization(organization){
    // if(this.view == 'popup'){
    //   this.selectedorganization.emit(organization);
    // }
  }
  // getOrganizationFormSettings(){
  //   this.settingService.getorganizationFormSetting({}).subscribe(res=>{
  //     var response = res['response'];
  //     if(response.code==0){
  //       if(response.data){
  //         console.log('Add organization Form:',response.data);
  //         var data = response.data;
        
  //         if(data['claim_indicators']){
  //           this.claimIndicatorList = data['claim_indicators'];
            

  //         }
         
  //         if(data['insurance_organization_categories']){
  //           this.organizationCategoryList = data['insurance_organization_categories'];
        

  //         }
  //         this.searchOptions.fields.forEach(option => {
  //           if(option.name=='category'){
  //             option.options = this.organizationCategoryList
  //           }
  //           if(option.name=='claim_indicator'){
  //             option.options = this.claimIndicatorList
  //           }
            
  //         });
          
  //       } 
  //     }
  //   });

  // }
  checkKeywordSearch(event){
    if(this.organizationSearchField=="" && event.key!="Enter"){
      this.searchOrganization();
    }
  }
  clearKeywordSearch(){
    this.organizationSearchField="";
    this.searchOrganization();
  }
}
