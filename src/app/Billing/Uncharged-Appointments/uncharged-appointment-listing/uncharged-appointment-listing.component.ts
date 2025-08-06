import { Component, OnInit, ViewChild, OnDestroy, ComponentFactoryResolver, ViewContainerRef, Input } from '@angular/core';
import { SettingService, ShareDataService, api_params, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { BillingService } from '../../billing.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-uncharged-appointment-listing',
  templateUrl: './uncharged-appointment-listing.component.html',
  styleUrls: ['./uncharged-appointment-listing.component.css']
})
export class UnchargedAppointmentListingComponent implements OnInit,OnDestroy {
  searchType : string = 'all'
  patient_status = "Active";
  @Input('popupSettings') popupSettings:any = {view:'template'};
  @ViewChild('chargeTemplate') chargePopup;
  Title="";
  isDentalCharge = false;
  appointment_id="";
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

  
  unchargedAppointmentList = [];
  selectedIndex = -1;
  keywordPagination = false;
  unchargedAppointmentsSearchField = '';
  templateSubscription;
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_UNCHARGED_APPOINTMENTS_LISTING_URL,
    fields: [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch'
      },
      { 
        label:'MRN',
        name:'mrn',
        value:'',
        type:'text',
        mask : '0*'
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'template',
        template_name:'providerTemplate'
      },
      { 
        label:'Location',
        name:'location_id',
        value:'',
        type:'template',
        template_name:'locationSearch'
      },
      {
        type:'combo',
        name:'dates',
        label:'Appointment Date',
        fields:{
          from_date:{name:'appointment_date_from',label:'Appointment Date From', type:'datepicker'},
          to_date:{name:'appointment_date_to',label:'Appointment Date To', type:'datepicker',disabled : true}
        }
      },
      {
        type:'lookup',
        name:'status',
        label:'Status',
        options: [],
        lookupUrl:'GET_UTILITIES_APPOINTMENT_STATUS_URL'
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
      {label:'Title',name:'title',value:'',type:'text'},
      {label:'Encounter ID',name:'serial_number',value:'',type:'text'},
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
  isDental = false;
  isdentalEnableSubscription:Subscription = null;
  btnQuickLinksStatus : boolean = true;
  pid = "";
  setting_storage_key = "uncharged-list-setting";
  paramSubscription;
  constructor(    
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private route : ActivatedRoute ,
    ) { }

  ngOnInit() {
    // this.searchUnchargedAppointments();
    if(this.router.url.indexOf('/patient/')>-1)
    {
      
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
      this.pid = param.id;

    });
      
      this.setting_storage_key = "patient-uncharged-list-setting";
      /*1-Remove Patient and MRN Control from Advance Search Options when 
          Charges is opened from Patient Screen.
        2-Only Selected Patient's Charges will.*/
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0)
        ,2);
        this.searchOptions.url+= '?pid=' + this.pid;
    }
    this.initListSettings();
    this.setTemplateRefs();
    this.subscribeDentalPracticeStatus();
    if(this.isDental)
    {
      this.searchOptions.fields.push({
        type:'lookup',
        name:'appointment_type_id',
        label:'Appointment Type',
        options: [],
        lookupUrl:'GET_UTILITIES_APPOINTMENT_TYPES_URL'
      },)
    }

  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData(this.setting_storage_key)?this.shareData.getLocalData(this.setting_storage_key) : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.unchargedAppointmentsSearchField = this.listSetting['keyword'];
      this.searchkeywordUnchargedAppointments(page);

    }else if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.searchUnchargedAppointments(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.unchargedAppointmentsSearchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData(this.setting_storage_key,this.listSetting);
  }
  
  addCharge(isdental=false){
    if(this.popupSettings.view=='popup'){
      this.Title = "Add Charge";
      this.isDentalCharge = isdental;
      this.popupSettings.modalAdd = this.modalService.open(this.chargePopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    }
    else{
      this.shareData.setLocalData('charge-open-from','uncharged-appointments');
      if(isdental) {
        if(this.pid)
          this.router.navigate(['/patient/'+ this.pid +'/billing/add-uncharged-appointment'], { queryParams: { isDental: true } });
        else
          this.router.navigate(['billing/add-charge'], { queryParams: { isDental: true } });
      }
      else {
          if(this.pid){
            this.router.navigate(['/patient/'+ this.pid +'/billing/add-uncharged-appointment']);
          }
          else{
            this.router.navigate(['billing/add-charge']);
          }
      }
    }
  }

  searchUnchargedAppointments(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
      }
    }
    if(this.pid){
      paramObj.params['pid'] = this.pid;
    }
    this.shareData.showHideLoader('show');
    this.billingService.getUnchargedAppointmentsListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.unchargedAppointmentList = response.data;

        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }


  // ADD unchargedAppointments PAGE URL //

  addUnchargedAppointments(){
    this.router.navigate(['setting/code-setup/add-modifier']);
  }
  // CHANGE STATUS ACTIVE / DEACTIVE 
  // changeUnchargedAppointmentsStatus(unchargedAppointment){
  //   var paramObj = {params : {}}
  //   if(unchargedAppointments.is_active==true){
  //     paramObj.params['is_active'] = "false"
  //   }else{
  //     paramObj.params['is_active'] = "true"

  //   }
  //   paramObj.params['id'] = unchargedAppointments.id
  //   this.shareData.showHideLoader('show');
  //   this.settingService.updateunchargedAppointmentsStatus(paramObj).subscribe(res=>{
  //   var response = res['response'];
  //   this.shareData.showHideLoader('hide');

  //     if(response.code==0){
  //       this.toasterService.success(response.msg);
  //       this.searchMoifiber(this.pagination.currentPage);

  //     }else{
  //       this.toasterService.error(response.msg);

  //     }
  //   },err=>{
  //     this.toasterService.error(err.message);
  //     this.shareData.showHideLoader('hide');


  //   });
    

  // }
  
  //  REMOVE ACTION 
  // deleteunchargedAppointments(id , popupRef){

  //   var paramObj = {params:{id : id}};
  //   this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
  //     if(res=='delete'){
  //       this.shareData.showHideLoader('show');

  //       this.settingService.removeunchargedAppointments(paramObj).subscribe(res=>{
  //       var response = res['response'];
  //       this.shareData.showHideLoader('hide');

  //         if(response.code==0){
  //           this.toasterService.success(response.msg);
  //           this.searchMoifiber(this.pagination.currentPage);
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

  // SEARCH BY KEYWORD //
  searchkeywordUnchargedAppointments(currPage = 1){
    this.searchType = 'keyword';
    this.pagination.page = currPage
    this.pagination.currentPage = currPage

    var paramObj = {
      params : {
        page : this.pagination.currentPage,
        start : '0',
        limit : this.pagination.limit,
        keyword : this.unchargedAppointmentsSearchField
      }
    }
    if(this.pid){
      paramObj.params['pid'] = this.pid;
    }

    this.shareData.showHideLoader('show');
    this.billingService.getUnchargedAppointmentsListingByKeyword(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');
      

      this.unchargedAppointmentList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.unchargedAppointmentList = response.data;

        }
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }

  checkKeywordSearch(event){
    if(this.unchargedAppointmentsSearchField=="" && event.key!="Enter"){
      this.searchkeywordUnchargedAppointments();
    }
  }
  clearKeywordSearch(){
    this.unchargedAppointmentsSearchField="";
    this.searchkeywordUnchargedAppointments();
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchUnchargedAppointments();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['total'];
        this.unchargedAppointmentList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  loadUnchargedAppointmentListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchUnchargedAppointments(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchkeywordUnchargedAppointments(pageNo);

    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  /***************************************** 
 Popups implementation for Advace Search
*****************************************/
// searchPopupsForm Formgroup created above
setTemplateRefs(){

  this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
    this.searchOptions,
    this.resolver,
    this.containerRef)
    .subscribe(res=>{
      // this.searchOptions = 
      // console.log('res --',res);
    });
}

/**************************************************/
createCharge(obj,popupRef){

  this.shareData.showHideLoader('show');
  // var date  = obj.appointment_date.split(' ');
  var paramsObj = {params : {
    date_of_service :obj.appointment_date,
    pid : obj.pid,
    appointment_id : obj.appointment_id,
  }}
  this.billingService.getChargeStatus(paramsObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
    if(response.code==0){
      if(response.data==true){
        this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(chargeStatusRes=>{
          if(chargeStatusRes=='yes'){
            this.shareData.setLocalData('create-charge',obj);
            this.setListSettings();

            if(this.popupSettings.view=='popup'){
              this.Title = "Add Charge";
              this.appointment_id = obj.appointment_id;
              this.isDentalCharge = obj['appointment_type_id'] == '2' ? true : false;
              this.popupSettings.modalAdd = this.modalService.open(this.chargePopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
            }
            else{
              if(obj['appointment_type_id'] == '2') {
                  if(this.pid){
                    this.router.navigate(['/patient/'+ this.pid +'/billing/create-uncharged-appointment'],{ queryParams:{ appointment_id:obj.appointment_id, isDental:true }});
                  }
                  else{
                    this.router.navigate(['billing/create-charge'],{ queryParams:{ appointment_id:obj.appointment_id, isDental:true }});
                  }
              }
              else {
                if(this.pid){
                  this.router.navigate(['/patient/'+ this.pid +'/billing/create-uncharged-appointment'],{ queryParams:{ appointment_id:obj.appointment_id }});
                }
                else{
                  this.router.navigate(['billing/create-charge'],{ queryParams:{ appointment_id:obj.appointment_id }});
                }
              }
            }
          }
        });


      }else{
        this.shareData.setLocalData('create-charge',obj);
        this.setListSettings();
        if(this.popupSettings.view=='popup'){
          this.Title = "Add Charge";
          this.appointment_id = obj.appointment_id;
          this.isDentalCharge = obj['appointment_type_id'] == '2' ? true : false;
          this.popupSettings.modalAdd = this.modalService.open(this.chargePopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
        }
        else{
          if(obj['appointment_type_id'] == '2') {
            if(this.pid){
              this.router.navigate(['/patient/'+ this.pid +'/billing/create-uncharged-appointment'],{ queryParams:{ appointment_id:obj.appointment_id, isDental:true }});
            }
            else{
              this.router.navigate(['billing/create-charge'],{ queryParams:{ appointment_id:obj.appointment_id, isDental:true }});
            }
        }
        else {
          if(this.pid){
            this.router.navigate(['/patient/'+ this.pid +'/billing/create-uncharged-appointment'],{ queryParams:{ appointment_id:obj.appointment_id }});
            }
          else{
            this.router.navigate(['billing/create-charge'],{ queryParams:{ appointment_id:obj.appointment_id }});
            }
          }
        }
      }
      
    }else if(response.code==1){
      this.toasterService.info(response.msg);


    }else if(response.code==-1){
      this.toasterService.error(response.msg);
    }
  },err=>{
    this.toasterService.error(err.message);
    this.shareData.showHideLoader('hide');

  });
  
}

mouseenter(charge){
  this.patient_status = charge['patient_is_active'] ? 'Active' : 'Inactive';
}

ngOnDestroy(){

    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData(this.setting_storage_key);
      this.listSettingFlag = false;
    }
    if(this.isdentalEnableSubscription)
      this.isdentalEnableSubscription.unsubscribe();
    if(this.paramSubscription) {
        this.paramSubscription.unsubscribe();
      }
 }

subscribeDentalPracticeStatus(){
  this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
    this.isDental = dentalStatus;
  });
}
  advanceSearchFilters = {};
  getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];
    
    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
  }
  exportUnchargedAppointmentsAsCSV(){
    let url = "";
    if(this.searchType == 'keyword' && this.unchargedAppointmentsSearchField){
      url = api_params.GET_UNCHARGED_APPOINTMENTS_BY_KEYWORD_URL;
      this.advanceSearchFilters['keyword'] = this.unchargedAppointmentsSearchField;
    }else{
      url = api_params.GET_UNCHARGED_APPOINTMENTS_LISTING_URL;
      if(this.router.url.indexOf('/patient/')>-1 && this.router.url.indexOf('/billing/uncharged-appointments')>-1){

      }else{
        if(Object.keys(this.advanceSearchFilters).length<=0){
          this.advanceSearchFilters['appointment_date_from'] = this.shareData.convertDate(this.shareData.getToday());
          this.advanceSearchFilters['appointment_date_to'] = this.shareData.convertDate(this.shareData.getToday());
        }
      }
      
    }
    
    this.advanceSearchFilters['csv'] = "1";
    this.advanceSearchFilters['file_type'] = "xlsx";
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob',
    }
    paramObj.params['isformatedResponse'] = true;
    if(this.pid){
      paramObj.params['pid'] = this.pid;
    }
    this.shareData.showHideLoader('show');
    this.billingService.exportUnchargedAppointmentsAsCSV(url,paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Uncharged Appointments');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

    
  }

}
