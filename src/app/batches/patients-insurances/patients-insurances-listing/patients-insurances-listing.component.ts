import { Component, ComponentFactoryResolver, OnInit, ViewContainerRef } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AdvanceSearchTemplateService, api_params, PatientService, ShareDataService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-patients-insurances-listing',
  templateUrl: './patients-insurances-listing.component.html',
  styleUrls: ['./patients-insurances-listing.component.css']
})
export class PatientsInsurancesListingComponent implements OnInit {

  patientsInsurancesList  = [];
  searchType : string = 'all';
  defaultOptions : any = {};
  defaultSearch = false;
  patientInsuranceSearchField = '';
  searchForm:any;
  listSetting : any = {};
  listSettingFlag : boolean = false;
  selectedIndex=-1;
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
    response :'detailed'
  };
  searchOptions: any = {
    clearForm: 0,
    url: api_params.GET_PATIENTS_INSURANCES_LISTING_URL,
    fields: [
      {
        label: 'Patient',
        name: 'pid',  
        value: '',
        type: 'template',
        template_name: 'patientSearch'
      },
      { label:'Member ID',name:'member_id',value:'',type:'text' },
      { label:'Group ID',name:'group_id',value:'',type:'text' },
      {
        type:'lookup',
        name:'subscriber_relationship',
        label:'Relationship',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_RELATIONSHIP_URL'
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        params:{
        response:'detailed',
        self_pay_required: true,
        ipms:true,
        plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      {
        type:'lookup',
        name:'type',
        label:'Priority',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL'
      },
      {
        type:'select',
        name:'is_default',
        label:'Default Insurance',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Yes',value:'true'},
          {label:'No',value:'false'}
        ]
      },
      {
        type:'select',
        name:'active',
        label:'Status',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Active',value:'true'},
          {label:'Inactive',value:'false'}
        ]
      },
      { label:'Subscriber First Name',name:'subscriber_first_name',value:'',type:'text' },
      { label:'Subscriber Last Name',name:'subscriber_last_name',value:'',type:'text' },
      { label:'Subscriber Policy No',name:'subscriber_policy_number',value:'',type:'text' },
    ]
  };
 
  constructor(private shareData : ShareDataService,
    private patientService : PatientService,
    private toasterService : ToastrService,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private router : Router,) { }

  ngOnInit() {
   this.initListSettings();
    this.setTemplateRefs();
  }
  

  initListSettings(){
    this.listSetting = this.shareData.getLocalData('patient-insurance-list-setting')?this.shareData.getLocalData('patient-insurance-list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    this.pagination.currentPage = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.currentPage):this.pagination.currentPage;
    this.pagination.page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.patientInsuranceSearchField = this.listSetting['keyword'];
      this.searchPatientsInsurances(this.pagination.page,true);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = this.pagination.currentPage;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchPatientsInsurances();
    }
  }
  setTemplateRefs(){
    this.advanceTemplateService.getSearchOptionsTemplates(
      this.searchOptions,
      this.resolver,
      this.containerRef).subscribe(res=>{
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }
 
  getFormObject(formData){
    this.searchForm = formData;
  }
  searchkeywordEligibilities(){
    this.searchType= "keyword";
    this.searchPatientsInsurances(1,true);
  }
  searchPatientsInsurances(currPage = 1,searchKeyword = false){
    this.pagination.page = currPage;
    this.pagination.currentPage = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit
      }
    }
   
    if(searchKeyword==true){
      paramObj.params['keyword'] = this.patientInsuranceSearchField;
    }
    this.patientsInsurancesList = [];
    this.shareData.showHideLoader('show');
    this.patientService.getPatientsInsurancesList(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
        this.patientsInsurancesList = response.data;
     
        }
      }

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  changeInsurancesStatus(patientsInsurance){
    var paramObj = {params : {}}
    if(patientsInsurance.active==true){
      paramObj.params['active'] = 0;
    }else{
      paramObj.params['active'] = 1;

    }
    paramObj.params['id'] = patientsInsurance.insurance_id;
    this.shareData.showHideLoader('show');
    this.patientService.updatePatientsInsuranceStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchPatientsInsurances(this.pagination.currentPage);

      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');


    });
    

  }
  getAdvancedSearchResults(res){
    
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchPatientsInsurances();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        
        this.pagination.collectionSize = res['meta']['total']
        //Typeof prop is used to avoid  (pageChange) event called. Because of string in pagecoming from
        //backend response evt called repeatdly as result of infinte loop.
        this.pagination.page = typeof res['meta']['page'] == "string"? parseInt(res['meta']['page']) : res['meta']['page'];
        this.patientsInsurancesList = res.data;
      }else if(res.code == -1){
        this.patientsInsurancesList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }
  checkKeywordSearch(event){
    if(this.patientInsuranceSearchField=="" && event.key!="Enter"){
      this.searchPatientsInsurances(1,true);
    }
  }
  clearKeywordSearch(){
    this.patientInsuranceSearchField="";
    this.searchPatientsInsurances(1,true);
  }

  loadPatientsInsurancesListing(pageNo){
    if(this.searchType=='all'){
      this.searchPatientsInsurances(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchPatientsInsurances(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  editPatientInsurance(patientsInsurance){
    this.setListSettings(patientsInsurance.insurance_id);
    this.shareData.discardRoutes('insurance');
    this.router.navigate(['/batch/edit-insurance'],{ queryParams: { id: patientsInsurance.pid,insurance_id: patientsInsurance.insurance_id } });
  }

    setListSettings(id=null){
    this.listSettingFlag = true;
    this.listSetting.id = id ? id : this.listSetting.id;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.patientInsuranceSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('patient-insurance-list-setting',this.listSetting);
  }
  mspTitleTooltip(item){
    let mspTitle = item.msp_type ? 'MSP Type: ' + item.msp_type_title : '';
    return mspTitle;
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
    
    exportAsCSV(){
      let paramObj = {
        params : Object.assign({},this.advanceSearchFilters),
        responseType:'blob',
      }
      paramObj.params['response'] = "detailed";
      paramObj.params['is_excel'] = true;
      paramObj.params['ipms'] = true;
      paramObj.params['isformatedResponse'] = true;
      if(this.searchType=='keyword'){
        paramObj.params['keyword'] = this.patientInsuranceSearchField;
      }


      this.shareData.showHideLoader('show');
      this.patientService.getPatientsInsurancesList(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.shareData.downloadFile(res,'Patient Insurance');
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
      
}
