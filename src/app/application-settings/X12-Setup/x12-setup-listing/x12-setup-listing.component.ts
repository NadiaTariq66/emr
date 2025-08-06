import { Component, OnInit, Input } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-x12-setup-listing',
  templateUrl: './x12-setup-listing.component.html',
  styleUrls: ['./x12-setup-listing.component.css']
})
export class X12SetupListingComponent implements OnInit {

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
    limit:this.pagination.limit,
    response :'detailed',
    all : true
  };
  searchType : string = 'all'
  X12SetupList = [];
  popupSettings:any = {}
  listSetting : any = {};
  listSettingFlag : boolean = false;
  activeID = -1;
  defaultOptions : any = {};
  defaultSearch = false;
  searchForm:any;
  SearchField = '';
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_X12_LISTING_URL,
    fields: [
    { label:'Submitter Name',name:'name',value:'',type:'text' },
    { label:'Receiver Name',name:'email',value:'',type:'text' },
    { label:'Clearing House',name:'address',value:'',type:'text' },
    { label:'Submitter ID',name:'phone',value:'',type:'text'},
    { label:'Receiver ID',name:'phone',value:'',type:'text' },
  ]};
  
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService
  ) { }

  ngOnInit() {
    this.searchX12Setup();
  }

  searchX12Setup(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed',
        all : 'true'
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getX12PartnerListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.X12SetupList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.X12SetupList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  addX12Setup(action,id){

      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['setting/application-setup/edit-x12-setup'], { queryParams: { id: id } });
      }else{
        this.router.navigate(['setting/application-setup/add-x12-setup']);
      }
  }

  removeSetup(id , popupRef){

      var paramObj = {params:{id : id}};
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='delete'){
          this.shareData.showHideLoader('show');
  
          this.settingService.removeX12Partner(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
  
            if(response.code==0){
              this.toasterService.success(response.msg);
              this.searchX12Setup(this.pagination.currentPage);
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

  setListSettings(){

    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.SearchField;
    }else{
      delete  this.listSetting['keyword'];
    }

    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('list-x12-setup',this.listSetting);
  }

  searchBykeyword(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.SearchField,
        // response : 'detailed',
        all : 'true'
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getX12PartnerListing(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      

      this.X12SetupList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.X12SetupList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }

  checkKeywordSearch(event){
    if(this.SearchField=="" && event.key!="Enter"){
      this.searchBykeyword();
    }
  }

  clearKeywordSearch(){
    this.SearchField="";
    this.searchBykeyword();
  }

  getFormObject(formData){
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};

    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchX12Setup();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.X12SetupList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }else if(res.code == -1){
        this.X12SetupList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }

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

  loadX12Listing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchX12Setup(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchBykeyword(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editX12(x12){
    this.searchX12Setup();
    this.router.navigate(['setting/application-setup/edit-x12-setup'], { queryParams: { id: x12 } });
  }
  changeStatus(obj){
    var paramObj = {params : {}}
    if(obj.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = obj.id
    this.shareData.showHideLoader('show');
    this.settingService.updateStatusX12Partner(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){

        this.toasterService.success(response.msg);
        this.searchX12Setup(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
  }

  ngOnDestroy(){
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-x12-setup');
      this.listSettingFlag = false;
    }
  }

}
