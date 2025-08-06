
import { Component, OnInit, Input, Output, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { NgbDropdownConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting, environment } from 'src/environments/environment';
import { ShareDataService, UserService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Patient } from 'src/app/shared/models/Patient';


@Component({
  selector: 'app-patient-listing',
  templateUrl: './patient-listing.component.html',
  styleUrls: ['./patient-listing.component.css']
})
export class PatientListingComponent implements OnInit,OnDestroy {

  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }

  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;

  constructor(
    private userServ:UserService,
    private router:Router,
    private route:ActivatedRoute, 
    public fb:FormBuilder, 
    private dropdownConfig : NgbDropdownConfig,
    private shareData : ShareDataService,
    private toasterService : ToastrService,
    private modalService : NgbModal,
    ) { 
    dropdownConfig.autoClose = true;
    
  }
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
  
  @ViewChild('insurance_search') insurance_search;
  @ViewChild('pcp_id_search') pcp_id_search;
  @ViewChild('referring_id_search') referring_id_search;
  @ViewChild('rendering_id_search') rendering_id_search;
  @ViewChild('location_id_search') location_id_search;
  filter:String;
  currentPracticeId = localStorage.getItem('current_practice_id');
  currentLocationId;
  currentUserID=localStorage.getItem('user_id');
  token=localStorage.getItem('access_token');
  tzOffset = String(new Date().getTimezoneOffset());
  //actorId = this.localStore.get('user_id');
  patientList:Array<Patient>=[];
  searchFilter:String = "";
  searchField:string = "";
  listViewType:String="list";
  patientSearchForm:any;
  selectedIndex = -1;
  filterParams = ['name' , 'age' , 'sex' , 'mrn'];
  searchType = 'all';
  advancedSearchForm = this.fb.group({
    // insurance_name : ['',[]],  
    // insurance : ['',[]],
    pcp_name : ['',[]], 
    pcp_type : ['referring',[]], 
    pcp_id : ['',[]],    
    rendering_name : ['',[]],  
    rendering_id : ['',[]],    
    referring_name : ['',[]],  
    referring_id : ['',[]],     
    location_name : ['',[]],  
    location_id : ['',[]],    
  });
  imageBaseUrl = this.shareData.getOrganizationBaseURL() + api_params.GET_ATTACHMENT_URL+'?token='+this.token+'&tz='+this.tzOffset+'&pid=';
  searchOptions = {
    clearForm:0,
    url:api_params.PATIENT_ADVANCED_SEARCH,
    // url:'providers/patients_search.json',
    fields: [
    {label:'First Name',name:'fname',value:'',type:'text'},
    {label:'Last Name',name:'lname',value:'',type:'text'},
    {
      type:'select',
      name:'gender',
      label:'Gender',
      value:null,
      options:[
        // {label:'Choose',value:''},
        {label:'Male',value:'male'},
        {label:'Female',value:'female'},
        {label:'Other',value:'other'},
      ],
    },
    {label:'DOB',name:'date_of_birth',value:null,type:'datepicker'},
    {label:'Insurance',name:'insurance',value:'',type:'text'},

    // {
    //   label:'Insurance',
    //   name:'insurance',
    //   value:'',
    //   template:null,
    //   type:'template',
    //   form:this.advancedSearchForm
    // },
    {label:'MRN',name:'mrn',value:'',type:'text'},
    {
      name:'pcp_id',
      label:'Primary Care Provier',
      value:'',
      template:null,
      type:'template',
      form:this.advancedSearchForm,
      class:'col-sm-6'
    },
    {
      type:'template',
      name:'rendering_id',
      label:'Rendering Provier',
      value:'',
      template:null,
      form:this.advancedSearchForm
    },
    {
      type:'select',
      name:'phone_type',
      label:'Phone Type',
      value:null,
      options:[
        // {label:'Choose',value:''},
        {label:'Home',value:'home'},
        {label:'Work',value:'work'},
        {label:'Mobile',value:'mobile'},
        {label:'Fax',value:'fax'},
      ],
    },
    {label:'Phone Number',name:'phone',value:'',type:'text'},
    {
      name:'referring_id',
      label:'Referring Provider',
      value:'',
      template:null,
      type:'template',
      form:this.advancedSearchForm
    },
    // {
    //   type:'select',
    //   name:'gender',
    //   label:'Type',
    //   value:'incoming',
    //   options:[
    //     {label:'All',value:'all'},
    //     {label:'Incoming',value:'incoming'},
    //     {label:'Outgoing',value:'outgoing'},
    //   ],
    // },
    {
      name:'location_id',
      label:'Location',
      value:'',
      template:null,
      type:'template',
      form:this.advancedSearchForm
    },
    // {
    //   name:'practice_id',
    //   label:'Practice',
    //   options: [],
    //   value:'',
    //   type:'lookup',
    //   lookupType:'typeahead',
    //   lookupUrl:'PRACTICE_LISTING_URL'
    // },
    {
      type:'select',
      name:'patient_status',
      label:'Status',
      value:null,
      options:[
        {label:'Active',value:'1'},
        {label:'Inactive',value:'0'},
      ],
    },
    {label:'Encounter ID',name:'encounter_id',value:'',type:'text'},
    {label:'Insurance Number',name:'insurance_policy_number',value:'',type:'text'},
    {
      type:'select',
      name:'ccm_status',
      label:'CCM',
      value:null,
      options:[
        {label:'Enrolled',value:'active'},
        {label:'Not Enrolled',value:'inactive'},
      ],
    },
    {
      type:'combo',
      name:'dates',
      label:'CCM Dates',
      fields:{
        from_date:{name:'ccm_from',label:'CCM From', type:'datepicker'},
        to_date:{name:'ccm_to',label:'CCM To', type:'datepicker',disabled : true}
      }
    },
    {
      type:'checkbox',
      name:'by_insurance',
      label:'Search by Insured party',
      value:false,
      events:{
        change:this.searchByInsurance
      }
    },
    {
      type:'checkbox',
      name:'is_pcc_patient',
      label:'PCC Patients',
      value:false,
      api:{
        useValue : 'binary'
      }
    },
    {
      name:'pcp_name',
      type:'hidden',
    },
    {
      name:'rendering_name',
      type:'hidden',
    },
    {
      name:'location_name',
      type:'hidden',
    },
    // {
    //   name:'insurance',
    //   type:'hidden',
    // },
    {
      name : 'referring_name',
      type : 'hidden'
    },
  ]};
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit,
    patient_status : '1'
  };
  templateConfig:any = {
    referring_id_search:{
      patchName:'referring_name',
      controlName:'referring_id'
    },
    rendering_id_search:{
      patchName:'rendering_name',
      controlName:'rendering_id'
    },
    location_id_search:{
      patchName:'location_name',
      controlName:'location_id'
    },
    pcp_id_search:{
      patchName:'pcp_name',
      controlName:'pcp_id'
    }
    

  }
  searchByInsurance(item,event,form,options){
    let fieldsExcluded = ['fname','lname','gender','date_of_birth','insurance','by_insurance'];
    let val = form.controls[item.name].value;
    console.log('change insurance event fired ******',val);

    // console.log('on change value ---',val);
    options.fields.forEach(element => {
      // console.log('contains ---',element.name,form.controls[element.name].disabled);
      if(fieldsExcluded.indexOf(element.name) < 0){
        if(val == true){
          element.disabled = true;
          if(form.contains(element.name)){
            form.controls[element.name].reset();
            form.controls[element.name].disable();
          }else if(element.fields){
            var fieldKeys = Object.keys(element.fields);
            for(let key in fieldKeys){
              if(form.contains(element.fields[fieldKeys[key]].name)){
                form.controls[element.fields[fieldKeys[key]].name].reset();
                form.controls[element.fields[fieldKeys[key]].name].disable();
              }

            }

          }
        }else{
          element.disabled = false;
          if(form.controls[element.name] && form.controls[element.name].disabled){
            form.controls[element.name].enable();
          }else if(element.fields){
            var fieldKeys = Object.keys(element.fields);
            for(let key in fieldKeys){
              if(!element.fields[fieldKeys[key]].disabled){
                if(form.controls[element.fields[fieldKeys[key]].name] && form.controls[element.fields[fieldKeys[key]].name].disabled){
                  form.controls[element.fields[fieldKeys[key]].name].enable();
                }
              }
            }

          }
        }
      }
    });
  }
  setTemplateRefs(){
    // debugger
    this.searchOptions.fields.forEach(element => {
      if(element.type == 'template'){
        
        element.template = this[element.name+'_search'];
        this.setTemplateControlNames(element, element.name+'_search');
      }
    });
  }
  setTemplateControlNames(element,template_name){
    let ctrlArr = [];
    let templateName = template_name;
    
    if(this.templateConfig[templateName]){
      if(this.templateConfig[templateName][0]){
       
        
      }else{
        var template = this.templateConfig[templateName];
        if( template.patchName){
          ctrlArr.push(this.templateConfig[templateName].patchName);
    
        }
        if(template.controlName){
          ctrlArr.push(this.templateConfig[templateName].controlName);
        }
        element['templateContolList'] = ctrlArr;

      }

    }
    
  }
  getReferringProviderSearchResults(event){
    console.log('ref provider search event ---',event);
    // this.advancedSearchForm.controls['referring_id'].setValue(event.id);
  }
  pidList:Array<String>=[];
  patient_careteam_list=[]
  @Input('view') view:string = 'template';
  @Output('selectedPatient') selectedPatient = new EventEmitter<any>();
  @Output('updatedPatient') updatedPatient = new EventEmitter<any>();
  popupSettings:any = {}
  patientFormEditState : boolean = false;
  ngOnInit() {
    if(this.view=='template'){
      this.currentLocationId = localStorage.getItem('current_location_id');
      if(this.currentLocationId){
        this.advancedSearchParams['location_id'] = this.currentLocationId;
      }
    }
    
    var ccmObj = this.shareData.getLocalData('patient-list');
   // console.log('FilterVal:',this.filter);
   if(ccmObj){
    if(ccmObj['filter']){
      this.filter = ccmObj['filter'];
    }
   }
    this.initListSettings();
    this.setTemplateRefs();
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('patient-list-setting')?this.shareData.getLocalData('patient-list-setting') : {};
    // this.listSetting['search-params']['patient_status'] = (this.listSetting && this.listSetting['search-params'] && this.listSetting['search-params']['patient_status'])?this.listSetting['search-params']['patient_status'] : '1'; //Search Active Patients By Default

    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : '';
    this.filter = this.listSetting?(this.listSetting.filter?this.listSetting.filter : this.filter) : this.filter;
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && (this.listSetting['keyword']||this.listSetting['keyword']=="")){
      this.searchField = this.listSetting['keyword'];
      this.getPatientListing(this.searchField,page);

    }else if(this.listSetting && this.listSetting['search-params']){
      if(this.listSetting['search-params'].pcp_type){
        this.advancedSearchForm.get('pcp_type').setValue(this.listSetting['search-params'].pcp_type);
      }
      
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    }else{
      this.getPatientListing();
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);

    }
  }
  setListSettings(){
    // debugger
    this.listSettingFlag = true;
    if(this.searchType=='keyword'){
      this.listSetting['keyword'] = this.searchField;
    }else{
      delete  this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if(this.path.length>0){
      let orderBy = {order : (this.order[this.path[0]] * (-1)),property : this.path[0]}
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination;
    this.listSetting['filter'] = this.filter;
    this.shareData.setLocalData('patient-list-setting',this.listSetting);
  }
  ngOnDestroy(){
    this.shareData.clearLocalData('patient-list');
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('patient-list-setting');
    }
  }
  toggleListView(view){
    this.listViewType = view;
    // console.log('ToggleListView',this.listViewType);

  }
  getPatientListing(key='',currPage=1){
    this.shareData.showHideLoader('show');
    this.pagination.page = currPage;
    this.pagination.currPage = currPage;
    var paramObj = {params : {
      'page' : currPage,
      'limit':this.pagination.limit,
      'keyword' : key,
      'patient_status' : this.advancedSearchParams['patient_status'] //Display Active Patients by Default

    }}
    if(this.filter){
      for(let filterIndex in this.filter){
        paramObj.params[this.filter[filterIndex]['key']] = this.filter[filterIndex]['value'];
      }
    }

    this.searchType = 'keyword';
    if(this.view=='template' && this.currentLocationId && this.currentLocationId!=''){
      paramObj.params['location_id'] = this.currentLocationId;
    }
    this.userServ.getPatientListing(paramObj).subscribe(res=>{

      this.shareData.showHideLoader('hide');

      if(res['response']['code']==0){
        this.prepareList(res['response'],paramObj);
      }else if(res['response']['code']==-1){
        this.toasterService.error(res['response'].msg);
      }
    },err=>{
    console.log('PatientListing Err:',err);
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);

      
    });
  }
  prepareList(res,patientCountParams={}){
    this.patientList = res['data'];
    // this.pagination.collectionSize = res['meta']['total'];
    this.shareData.showHideLoader('show');
    // this.pagination.collectionSize = 0;
    this.userServ.getPatientCount(patientCountParams).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      console.log('Patient count:',response);
      if(response && response.code == 0){
        if(response.data && response['data']['count'] && response['data']['count'].length>0){
          this.pagination.collectionSize = response['data']['count'][0]['total_count'];
        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  loadPatientListing(pageNo){
    this.pagination.currentPage = pageNo;
    
    if(this.searchType=='all'){
      this.getPatientListing();
    }else if(this.searchType=='keyword'){
      this.getPatientListing(this.searchField,pageNo);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  
  localSearch(str){
    this.searchFilter = str;
  }

  /* ------------------------------------dynamic search functions --------------------------------------*/
  getFormObject(formData){
    this.patientSearchForm = formData;
  }

  getAdvancedSearchResults(res){
    // console.log("getAdvance --- ",res);
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.pagination.page = 1;
        this.pagination.currentPage = 1;
        this.getPatientListing();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
        }
        let searchParams = {
          params : res['search-params']?res['search-params'] : {}
        }
        this.pagination.page = res['search-params']?res['search-params']['page']?res['search-params']['page'] : 1 : 1;
        this.prepareList(res,searchParams);
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
      }
    }    
  }
  /* ------------------------------------dynamic search functions --------------------------------------*/

  loadPatient(patient){
    // debugger
    if(this.view == 'popup'){
      this.selectPatient(patient);


    }else{
      // this.shareData.initializeDiscardRoutes(patient.pid);
      this.setListSettings();
      this.shareData.setLocalData('patient-load-from','patient-listing');
      this.router.navigate(['patient',patient.pid,'profile']);
    }
  }
  searchPatientByKeyword(){
    this.filter = '';
    this.pagination.page = 1
    this.pagination.currentPage = 1
    this.getPatientListing(this.searchField);
  }
  checkKeywordSearch(){
    if(this.searchField==""){
      this.searchPatientByKeyword();
    }
  }
  clearKeywordSearch(){
    this.searchField="";
    this.searchPatientByKeyword();
    
  }
  addNewPatient(popupRef){
    if(this.view == 'template'){
      this.router.navigate(['user/add-patient'], { queryParams: { mode: 'add' } });
    }else{
      this.patientFormEditState = false;
      this.popupSettings.patient = null;
      this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    }
   
  }
  //Patient Loaded with double click or from menu options
  selectPatient(patient){
    if(this.view == 'popup'){
      this.selectedPatient.emit(patient);
    }
  }
  addUpdatePatient(action,popupRef,patient){
    if(this.view == 'template'){
      if(action == 'edit'){
        this.setListSettings();
        this.router.navigate(['patient',patient.pid,'profile']);
      }
    }else{
      if(action == 'edit'){
        this.patientFormEditState = true;
        this.popupSettings.patient = patient.pid;
        this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }else{
        this.patientFormEditState = false;
        this.popupSettings.patient = false;
        this.popupSettings.modal = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      }
    }
  }
  //When Location is updated from
  // Location Listing POPUP
  patientAdded(event){
    console.log('PatientAddeds:',event);
    if(event==false){
      
    }else{
      this.popupSettings.modal.close();

    }
    this.getPatientListing();
  }
  getSelectedPlan(plan){
    let id= plan.plan_id?plan.plan_id : plan;
    if(id!=""){
      if(this.advancedSearchForm.get("insurance")){
        this.advancedSearchForm.get("insurance").setValue(id);
      }
    }
  }
  changePCPType(){
    let type = this.advancedSearchForm.get('pcp_type').value;
    if(type =='provider'){
      this.advancedSearchForm.get('pcp_name').setValue(null);
    }else if(type=='referring'){
      this.advancedSearchForm.get('pcp_name').setValue('');

    }
    this.advancedSearchForm.get('pcp_id').setValue(null);
  }
  
}
