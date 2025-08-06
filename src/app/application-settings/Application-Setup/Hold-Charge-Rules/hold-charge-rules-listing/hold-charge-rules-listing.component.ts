import { Component, OnInit, OnDestroy } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-hold-charge-rules-listing',
  templateUrl: './hold-charge-rules-listing.component.html',
  styleUrls: ['./hold-charge-rules-listing.component.css']
})
export class HoldChargeRulesListingComponent implements OnInit {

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
  
    searchType : string = 'all'
    holdChargeRulesList = [];
    selectedIndex = -1;
    keywordPagination = false;
    holdChargeRuleSearchField = '';
    searchForm:any;
    searchOptions:any = {
      clearForm:0,
      url:api_params.GET_HOLD_CHARGE_RULE_LISTING_URL,
      fields: [
      {label:'Name',name:'name',value:'',type:'text'},
      {
        type:'select',
        name:'is_active',
        label:'Status',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Active',value:true},
          {label:'Inactive',value:false}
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
        this.holdChargeRuleSearchField = this.listSetting['keyword'];
        this.searchHoldChargeRules(page,true);
      }else if(this.listSetting && this.listSetting['search-params']){
        this.defaultOptions = Object.assign({},this.listSetting['search-params']);
        this.advancedSearchParams.page = page;
        this.advancedSearchParams.limit = limit;
        this.defaultSearch = true;
  
      }else{
        this.searchHoldChargeRules(page);
      }
      if(this.listSetting && this.listSetting['orderBy']){
        var order = this.listSetting['orderBy'];
        this.sortTable(order.property,order.order);
  
      }
    }
    setListSettings(){
      this.listSettingFlag = true;
      if(this.searchType=='keyword'){
        this.listSetting['keyword'] = this.holdChargeRuleSearchField;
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
    searchHoldChargeRules(currPage = 1,searchKeyword = false){
      this.pagination.page = currPage;
      var paramObj = {
        params : {
          page : this.pagination.page,
          start : '0',
          limit : this.pagination.limit,
        }
      }

      if(searchKeyword==true){
        paramObj.params['keyword'] = this.holdChargeRuleSearchField;
      }
     
      this.shareData.showHideLoader('show');
      this.settingService.getHoldChargeRulesListing(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
       
        if(response.code==0){
          this.pagination.collectionSize = response['meta']['count']
          if(response.data){
            this.holdChargeRulesList = response.data;
  
          }
        }
      },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
      });
     
    }

  
    addHoldChargeRule(){
      this.router.navigate(['setting/application-setup/add-hold-charge-rule']);
    }
    // CHANGE STATUS ACTIVE / DEACTIVE 
    changeHoldChargeRuleStatus(holdChargeRule){
      var obj = {id: holdChargeRule.id};
      if(holdChargeRule.is_active==true){
        obj['is_active'] = false;
      }else{
        obj['is_active'] = true;
      }
      this.shareData.showHideLoader('show');
      this.settingService.updateHoldChargeRuleStatus(obj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
  
        if(response.code==0){
          this.toasterService.success(response.msg);
          this.searchHoldChargeRules(this.pagination.currentPage);
  
        }else{
          this.toasterService.error(response.msg);
  
        }
      },err=>{
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');
      });    
    }
    
    //  REMOVE ACTION 
    deleteHoldChargeRule(id , popupRef){
  
      var paramObj = {params:{id : id}};
      this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
        if(res=='delete'){
          this.shareData.showHideLoader('show');
  
          this.settingService.removeHoldChargeRule(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
  
            if(response.code==0){
              this.toasterService.success(response.msg);
              this.searchHoldChargeRules(this.pagination.currentPage);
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
  
    // SEARCH BY KEYWORD //
    searchkeywordHoldChargeRules(){
      this.searchType = 'keyword';
      this.searchHoldChargeRules(1,true);
    }
  
    checkKeywordSearch(event){
      if(this.holdChargeRuleSearchField=="" && event.key!="Enter"){
        this.searchHoldChargeRules(1,true);
      }
    }
    clearKeywordSearch(){
      this.holdChargeRuleSearchField="";
      this.searchHoldChargeRules(1,true);
    }
    getFormObject(formData){
      this.searchForm = formData;
    }
    getAdvancedSearchResults(res){
      this.listSetting['search-params'] = {};
      if(res){
        if(res.searchOptions){
          this.searchOptions = Object.assign({}, res.searchOptions);
          this.searchHoldChargeRules();
        }else if(res.code == 0){
          if(this.searchType != 'advanced'){
            this.searchType = 'advanced';
            this.pagination.page = 1;
            this.pagination.currentPage = 1;
          }
          
          this.pagination.collectionSize = res['meta']['count'];
          this.holdChargeRulesList = res.data;
          this.pagination.page = res['meta']['page'];
          this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
        }
      }    
    }
    loadHoldChargeRuleListing(pageNo){
      //this.currentPage = pageNo;
      if(this.searchType=='all'){
        this.searchHoldChargeRules(pageNo);
      }else if(this.searchType=='keyword'){
        this.searchHoldChargeRules(pageNo,true);
      }else if(this.searchType=='advanced'){
        this.advancedSearchParams.page = pageNo;
        this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
      }
    }
    editHoldChargeRule(holdChargeRule){
      this.setListSettings();
      this.router.navigate(['/setting/application-setup/edit-hold-charge-rule'], { queryParams: { id: holdChargeRule.id } });
    }
  
  
  /************************
      EXPORT EXCEL
     **********************/
      btnQuickLinksStatus : boolean = false;
      advanceSearchFilters = {};
  getAdvanceSearchFormValue(val){
      let formValue = Object.assign({},val);
      delete formValue['page'];
      delete formValue['limit'];
  
      this.advanceSearchFilters = formValue;
      this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
      this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
    }
   
}
