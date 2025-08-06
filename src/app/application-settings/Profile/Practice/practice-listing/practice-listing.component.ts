import { Component, OnInit, OnDestroy } from '@angular/core';
import { SettingService, ShareDataService, api_params, UserService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-practice-listing',
  templateUrl: './practice-listing.component.html',
  styleUrls: ['./practice-listing.component.css']
})
export class PracticeListingComponent implements OnInit,OnDestroy {

  pagination:any = {
    page:1,
    limit:1000,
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

  searchType : string = 'all'
  practiceList = [];
  selectedIndex = -1;
  practiceSearchField = '';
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
  localFilterParams = ['name','address1','city','state'];
  constructor(    
    private userService : UserService,
    private toasterService : ToastrService,
    private router : Router,
    private shareData : ShareDataService) { }

  ngOnInit() {
    this.initListSettings();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      //this.practiceSearchField = this.listSetting['keyword'];
      // this.searchkeywordpractices(page);
    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;
    }else{
      this.searchPractice(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      //this.listSetting['keyword'] = this.practiceSearchField;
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
    }
  }
  searchPractice(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.practiceSearchField
      }
    }
   
    let isAdmin = localStorage.getItem('is_admin');
    isAdmin = isAdmin!=''?JSON.parse(isAdmin) : false;
    if(!isAdmin){
      paramObj.params['user_id'] = localStorage.getItem('user_id');
    }
    this.shareData.showHideLoader('show');
    this.userService.getPracticeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      this.practiceList = [];
      this.pagination.collectionSize =  this.practiceList.length
      if(response.code==0){
        this.pagination.collectionSize = response.data['practices'].length
        if(response.data){
          this.practiceList = response.data['practices'];

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }


  // ADD practiceS PAGE URL //

  addPractice(){
    this.router.navigate(['setting/profile/add-practice']);
  }

  checkKeywordSearch(event){
    if(this.practiceSearchField=="" && event.key!="Enter"){
      this.searchPractice();
    }
  }
  clearKeywordSearch(){
    this.practiceSearchField="";
    //this.searchPractice();
  }
  
  
  editPractice(practice){
    this.setListSettings();
    this.router.navigate(['/setting/profile/edit-practice'], { queryParams: { id: practice.id } });
  }

}
