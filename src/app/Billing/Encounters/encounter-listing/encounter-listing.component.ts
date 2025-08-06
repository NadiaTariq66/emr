import { Component, ComponentFactoryResolver, OnInit, ViewContainerRef } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AdvanceSearchTemplateService, api_params, ShareDataService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { BillingService } from '../../billing.service';

@Component({
  selector: 'app-encounter-listing',
  templateUrl: './encounter-listing.component.html',
  styleUrls: ['./encounter-listing.component.css']
})
export class EncounterListingComponent implements OnInit {
  current_practice_id = localStorage.getItem('current_practice_id');
  encountersList  = [];
  searchType : string = 'all';
  defaultOptions : any = {};
  defaultSearch = false;
  searchForm:any;
  notePreviewContent = "";
  modalRef: NgbModalRef;
  encounterSearchField = '';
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
    url: api_params.GET_GLOBAL_ENCOUNTERS_URL,
    fields: [
      {
        label: 'Patient',
        name: 'pid',  
        value: '',
        type: 'template',
        template_name: 'patientSearch'
      },
      {
        type:'combo',
        name:'dates',
        label:'Encounter Dates',
        fields:{
                from_date:{name:'encounter_from',label:'Encounter From Date', type:'datepicker'},
                to_date:{name:'encounter_to',label:'Encounter To Date', type:'datepicker',disabled : true}
              }
      },
      { label:'Encounter ID',name:'serial_number',value:'',type:'text' },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        isMultiple:true
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        params:{
          response : 'detailed',
          all : true,
          ...(this.current_practice_id === '165' ? { active: 1 } : {})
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
        name:'visit_reason',
        bindLabel : 'key',
        model : 'value',
        label:'Visit Reason',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_REASONS_URL'
      },
      {
        type:'lookup',
        name:'billing_encounter_type',
        bindLabel : 'type',
        model : 'slug',
        label:'Encounter Type',
        options: [],
        lookupUrl:'GET_ENCOUNTER_VISIT_TYPE_URL'
      },
      {
        type:'select',
        name:'esuper_bill_status',
        label:'eSuperBill Status',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Draft',value:'draft'},
          {label:'No Charge',value:'no charged'},
          {label:'Mark as Charged',value:'mark charged'},
          {label:'Signed',value:'signed'},
          {label:'Charged',value:'charged'},
          {label:'Approved',value:'approved'},
          {label:'Not Created',value:'not_created'},
        ],
      },
      {
        type:'select',
        name:'status',
        label:'Encounter Status',
        value:'all',
        options:[
          {label:'All',value:"all"},
          {label:'Draft',value:'draft'},
          {label:'Signed',value:'signed'},
          {label:'Signed Deleted',value:'signed_deleted'},
          {label:'Draft Deleted',value:'draft_deleted'},
          {label:'All Deleted',value:'all_deleted'},
        ],
      },
    ]
  };
 
  constructor(private shareData : ShareDataService,
    private billingService : BillingService,
    private toasterService : ToastrService,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private modalService : NgbModal,) { }

  ngOnInit() {
    this.searchEncounters();
    this.setTemplateRefs();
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
  searchEncounters(currPage = 1,is_keyword=false){
    this.pagination.page = currPage;
    this.pagination.currentPage = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit
      }
    }
    if(is_keyword){
      paramObj.params['keyword'] =  this.encounterSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.encounterSearchField)) : '';
    }
    this.encountersList = [];
    this.shareData.showHideLoader('show');
    this.billingService.searchEncountersList(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.encountersList = response.data;
        }
      }

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  
  getAdvancedSearchResults(res){
    
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchEncounters();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
        }
        
        this.pagination.collectionSize = res['meta']['count']
        //Typeof prop is used to avoid  (pageChange) event called. Because of string in pagecoming from
        //backend response evt called repeatdly as result of infinte loop.
        this.pagination.page = typeof res['meta']['page'] == "string"? parseInt(res['meta']['page']) : res['meta']['page'];
        this.encountersList = res.data ? res.data : [];
      }else if(res.code == -1){
        this.encountersList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }

  loadEncountersListing(pageNo){
    if(this.searchType=='all'){
      this.searchEncounters(pageNo);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }else if(this.searchType == 'keyword'){
      this.searchEncounters(pageNo,true);
    }
  }

  viewNote(encounter_id,popupRef){

    var paramObj = {
      params : {
        encounter:encounter_id
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.getNotesPreview(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){

            var preview = response.data['preview'];

            // var re = /'/gi;
            // preview = preview.replace(re, "\"");
            // var re = /#000000/gi;
            // preview = preview.replace(re, "red");
            this.notePreviewContent = preview;
            this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,size: 'lg', windowClass: 'md-modal-window'  , keyboard : false});
            this.modalRef.result.then(() => { 
                //on close
              },()=>{
                //on dismiss
              });
        }
        else{
          this.toasterService.error(response.msg)
        }
    });
  }
  
  searchkeywordEncounters(currPage=1){
    this.searchType = 'keyword';
    this.searchEncounters(currPage,true);
  }
  checkKeywordSearch(event){
    if(this.encounterSearchField=="" && event.key!="Enter"){
      this.searchEncounters(1,true);
    }
  }
  clearKeywordSearch(){
    this.encounterSearchField="";
    this.searchEncounters(1,true);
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
      const allowedKeys = ['isFormValid', 'response'];
      const otherKeysPresent = Object.keys(this.advanceSearchFilters).some(
        (key) => !allowedKeys.includes(key)
      );
      if(Object.keys(this.advanceSearchFilters).length == 0 || !otherKeysPresent) {
        this.toasterService.error('Please apply at least one filter');
        return;
      }
      let paramObj = {
        params : Object.assign({},this.advanceSearchFilters),
        responseType:'blob',
      }
      paramObj.params['isformatedResponse'] = true;
      if(this.searchType == 'keyword'){
        paramObj.params['keyword'] = this.encounterSearchField;
      }
      this.shareData.showHideLoader('show');
      this.billingService.exportEncounterExcel(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.shareData.downloadFile(res,'Encounter listing');
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  
      
  }
}
