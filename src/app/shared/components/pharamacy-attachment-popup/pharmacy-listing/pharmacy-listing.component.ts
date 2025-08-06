import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-pharmacy-listing',
  templateUrl: './pharmacy-listing.component.html',
  styleUrls: ['./pharmacy-listing.component.css']
})
export class PharmacyListingComponent implements OnInit,OnDestroy {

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
    start:0
  };

  searchType : string = 'all'
  pharmacyList = [];
  selectedIndex = -1;
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.SEARCH_PHARMACY_LIST_URL,
    httpRequest : 'POST',
    fields: [
    {label:'Name',name:'name',value:'',type:'text'},
    {
      type:'lookup',
      name:'pharmacy_type',
      label:'Type',
      options: [],
      lookupUrl:'GET_UTILITIES_PHARMACY_URL',
      dataObjectName : 'pharmacy_types',
    },
    {label:'Address',name:'address',value:'',type:'text'},
    {
      type:'combo',
      name:'city_state_zip',
      label:'Zip Code',
      fields:{
        city:{name:'city',label:'City', type:'text'},
        state:{name:'state',label:'State', type:'text'},
        zip:{name:'zip',label:'Zip', type:'text'}
      }
    },
  ]};
  @Output('selectedItem') selectedItem = new EventEmitter<any>();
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
  defaultOptions : any = {};
  defaultSearch = false;
  constructor(    
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService) { }

  ngOnInit() {
  }
  
  ngOnDestroy(){
  }
  searchPharmacy(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : 0,
        limit : this.pagination.limit,
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.searchPharmacyList(paramObj).subscribe(res=>{
      this.pharmacyList = [];
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.pharmacyList = response.data;
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchPharmacy();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        this.pharmacyList = res.data;
      }else if(res.code == -1){
        this.pharmacyList = [];
      }
    }    
  }
  selectItem(item){
    this.selectedItem.emit(item);
  }

}
