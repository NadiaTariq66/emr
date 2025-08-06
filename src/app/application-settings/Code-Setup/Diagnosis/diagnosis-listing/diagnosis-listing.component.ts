import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-diagnosis-listing',
  templateUrl: './diagnosis-listing.component.html',
  styleUrls: ['./diagnosis-listing.component.css']
})
export class DiagnosisListingComponent implements OnInit,OnDestroy {
  @Input('popupSettings') popupSettings:any = {};
  @Output('selectedDiagnosis') selectedDiagnosis:EventEmitter<any> = new EventEmitter(); 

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
  diagnosisList = [];
  selectedIndex = -1;
  keywordPagination = false;
  diagnosisSearchField = '';
  searchForm:any;

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_DIAGNOSIS_LISTING_URL,
    fields: [
    {label:'ICD Code',name:'icd10_code',value:'',type:'text'},
    {label:'Code Description',name:'icd10_short_description',value:'',type:'text'},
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
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.diagnosisSearchField = this.listSetting['keyword'];
      this.searchkeywordDiagnosis(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchDiagnosis(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){ 
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.diagnosisSearchField;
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
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  searchDiagnosis(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getDiagnosisListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.diagnosisList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  changeDiagnosisStatus(diagnosis){
    var paramObj = {params : {}}
    if(diagnosis.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = diagnosis.id
    this.shareData.showHideLoader('show');
    this.settingService.updateDiagnosisStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchDiagnosis(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  deleteDiagnosis(id , popupRef){
    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeDiagnosis(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchDiagnosis(this.pagination.currentPage);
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
  searchkeywordDiagnosis(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.diagnosisSearchField
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getDiagnosisListingByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      

      this.diagnosisList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.diagnosisList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  checkKeywordSearch(event){
    if(this.diagnosisSearchField=="" && event.key!="Enter"){
      this.searchkeywordDiagnosis();
    }
  }
  clearKeywordSearch(){
    this.diagnosisSearchField="";
    this.searchkeywordDiagnosis();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchDiagnosis();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
          
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.diagnosisList = res.data;

        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  selectDiagnosis(item){
    if(this.popupSettings.view == 'popup'){
      this.selectedDiagnosis.emit(item);
    }
  } 
 
  // [routerLink]="['/setting/code-setup/edit-diagnosis']" [queryParams]="{'id':diagnosis.id}"
  openAddDiagnosis(content,item:any = {}){
    if(item && item.id){
      this.popupSettings.itemId = item.id;
      this.popupSettings.mode = 'Edit';
    }else{
      this.popupSettings.itemId = null;
      this.popupSettings.mode = 'Add';
    }
    this.popupSettings.modal = this.modalService.open(content, { size: 'lg' });
  }
  getPopupResults(event){
    console.log('event edited ---',event);
    this.searchDiagnosis();
    this.popupSettings.modal.close();
  }
  loadDiagnosisListing(pageNo){
    if(this.searchType=='all'){
      this.searchDiagnosis(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordDiagnosis(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editDiagnosis(diagnosis){
    this.setListSettings();
    this.router.navigate(['/setting/code-setup/edit-diagnosis'], { queryParams: { id: diagnosis.id } });

  }
}
