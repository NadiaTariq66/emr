import { Component, OnInit, OnDestroy } from '@angular/core';
import { SettingService, ShareDataService, UserService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { Subscription } from 'rxjs';
import { FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit, OnDestroy {

  pagination:any = {
    page:1,
    limit:20,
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
  taskList = [];
  selectedIndex = -1;
  keywordPagination = false;
  searchForm:any;
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_TASK_LIST_URL,
    fields: [
    {label:'Task Title',name:'title',value:'',type:'text'},
    {
        type:'lookup',
        name:'type',
        label:'Type',
        model:'slug',
        lookupUrl:'GET_TASK_SETTINGS_URL',
        params:{
          cache : true,
        },
        api : {
          chooseAll : true,
          multiple : false,
          closeOnSelect : true,
          clearSearchOnAdd : true,
        },
        dataObjectName: "type"
      },
      {
        type:'lookup',
        name:'priority',
        label:'Priority',
        model:'slug',
        lookupUrl:'GET_TASK_SETTINGS_URL',
        params:{
          cache : true,
        },
        api : {
          chooseAll : true,
          multiple : false,
          closeOnSelect : true,
          clearSearchOnAdd : true,
        },
        dataObjectName: "priority"
      },
      {
        type:'lookup',
        name:'status',
        label:'Status',
        model:'slug',
        lookupUrl:'GET_TASK_SETTINGS_URL',
        params:{
          cache : true,
        },
        api : {
          chooseAll : true,
          multiple : false,
          closeOnSelect : true,
          clearSearchOnAdd : true,
        },
        dataObjectName: "status"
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
          all : true
        },
        api : {
          multiple : false,
          closeOnSelect : true,
          chooseAll : true,
          clearSearchOnAdd : true,
        }
        
      },
      { 
        label:'Created By',
        name:'created_by',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
        }
        
      },
      { 
        label:'Assigned To (Group)',
        name:'group_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_TASK_SETTINGS_URL',
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
        },
        dataObjectName: "task_group"
      },
      { 
        label:'Assigned To (User)',
        name:'user_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
        }
        
      },
      { label:'Due Date',name:'due_time',value:null,type:'datepicker'},
      {
        type:'combo',
        name:'dates',
        label:'Update Dates',
        fields:{
          from_date:{name:'updated_from',label:'Update From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'updated_to',label:'Update To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
      },
      {
        type:'combo',
        name:'dates',
        label:'Created Dates',
        fields:{
          from_date:{name:'created_from',label:'Created From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'created_to',label:'Created To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
      },
      {
        type:'combo',
        name:'dates',
        label:'Pending/Due Dates',
        fields:{
          from_date:{name:'due_from',label:'Pending/Due From', type:'datepicker',defaultSelectedOnFocusOut : false},
          to_date:{name:'due_to',label:'Pending/Due To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
        },
      },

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
  defaultOptions : any = {
    title : '',
    type : null,
    priority : null,
    status : null,
    location_id : null,
    created_by : null,
    group_id : null,
    user_id : null,
    due_time : null,
    updated_from : null,
    updated_to : null,  
    created_from : null,
    created_to : null,
    due_from : null,
    due_to : null,
  };
  defaultSearch = false;
  paramSubscription : Subscription;
  pid = '';
  constructor(    
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private userService : UserService,
    private route : ActivatedRoute,
    private fb : FormBuilder
  ) { }

  ngOnInit() {
    if(this.router.url.indexOf('/patient')>-1){
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
        if(this.pid){
          this.advancedSearchParams['pid'] = this.pid;
          this.getCurrentPatient();
        }
        this.initListSettings();
      })
    }
  }
  initListSettings(){
    this.listSetting = this.shareData.getLocalData('list-setting')?this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting?(this.listSetting.id?this.listSetting.id : '') : ''
    var page = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.page : this.pagination.page):this.pagination.page;
    var limit = this.listSetting?(this.listSetting.pagination?this.listSetting.pagination.limit : this.pagination.limit):this.pagination.limit;
    if(this.listSetting && this.listSetting['search-params']){
      this.defaultOptions = Object.assign({},this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;
    }else{
      this.searchTaskList(page);
    }
    if(this.listSetting && this.listSetting['orderBy']){
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property,order.order);
    }
  }
  setListSettings(){
    this.listSettingFlag = true;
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
    if(this.paramSubscription){
      this.paramSubscription.unsubscribe();
    }
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
  }
  searchTaskList(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        order_by : 'desc',
        order_at : 'created'
      }
    }
    if(this.pid){
      paramObj.params['pid'] = this.pid;
    }
   
    this.shareData.showHideLoader('show');
    this.userService.getTaskList(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total']
        if(response.data){
          this.taskList = response.data;
          this.formatData();
        }
        this.pagination.collectionSize = response['meta']['count'];
        this.pagination.page = response['meta']['page'];


      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  formatData(){
    for(let i=0;i<this.taskList.length;i++){
      let assign_user_name = [];
      for(let j=0;j<this.taskList[i]['assigned_to'].length;j++){
        assign_user_name.push(this.taskList[i]['assigned_to'][j].name);
      }
      if(assign_user_name.length>0){
        this.taskList[i]['assigned_to_name'] = assign_user_name.join(', ');
      }else{
        this.taskList[i]['assigned_to_name'] = '';
        if(this.taskList[i]['groups'] && this.taskList[i]['groups'].length>0){
          for(let j=0;j<this.taskList[i]['groups'].length;j++){
            let user_names_in_groups = [];
            for(let k=0;k<this.taskList[i]['groups'][j].user_array.length;k++){
              user_names_in_groups.push(this.taskList[i]['groups'][j].user_array[k].name);
            }
            this.taskList[i]['groups'][j]['user_names_in_group'] = user_names_in_groups.join(', '); 
          }

        }
      }
    }
  }


  // ADD MODIFIERS PAGE URL //

  addModifier(){
    this.router.navigate(['setting/code-setup/add-modifier']);
  }
  getFormObject(formData){
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res){
    this.listSetting['search-params'] = {};
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchTaskList();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        
        this.pagination.collectionSize = res['meta']['count'];
        this.taskList = res.data;
        this.pagination.page = res['meta']['page'];
        this.listSetting['search-params'] = res['search-params']?(res['search-params'].params?res['search-params'].params : res['search-params']) : {}
        this.formatData();
      }
    }    
  }
  loadTaskListing(pageNo){
    //this.currentPage = pageNo;
    if(this.searchType=='all'){
      this.searchTaskList(pageNo);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  // editModifier(modifier){
  //   this.setListSettings();
  //   this.router.navigate(['/setting/code-setup/edit-modifier'], { queryParams: { id: modifier.id } });
  // }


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
  documentTitle = '';
  viewDocURL = '';
  viewDocument(document,popupRef,uuid = '',title = ''){
      this.documentTitle = title? title : document.title;
      this.viewDocURL = '';
      let mime_type = "";
      if(!uuid){
        if(document['attachment_uuid']){
          uuid = document['attachment_uuid'];
        }else if(document['document_uuid']){
          uuid = document['document_uuid'];
        }else if(document['attachment_data']){
          uuid = document['attachment_data'].uuid;
          mime_type = document['attachment_data'].mime_type;
        }
      }
      
      if(uuid){
        // this.viewDocURL = this.shareData.getOrganizationBaseURL() + 'documents/view_by_uuid.json?uuid=' + uuid + '&token=' + localStorage.getItem('access_token') + '&tz=' + new Date().getTimezoneOffset() + "&_t="+ new Date().getTime();
        this.viewDocURL = this.shareData.getOrganizationBaseURL() + 'utilities/get_attachment.json?attachment=' + uuid + '&token=' + localStorage.getItem('access_token') + '&tz=' + new Date().getTimezoneOffset() + "&_t="+ new Date().getTime();
        this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,  size: 'lg' ,windowClass: 'md-modal-window' });
        // if(['text/html','text/xml','text/plain','image/jpeg','image/png','image/gif',
        //   'image/tiff','image','image/bmp','audio/mpeg','audio/mpeg','audio/wav','audio/mp3',
        // 'mpeg','ogg','wav','mp3','video/mp4','application/pdf','pdf'].indexOf(mime_type)>=0){

        // }else{
          // var document_baseUrl = this.viewDocURL;
          // document_baseUrl = encodeURIComponent(document_baseUrl);
          // this.viewDocURL = 'https://view.officeapps.live.com/op/embed.aspx?src='+document_baseUrl;
        // }
      }
    
  }
  taskNotesForm = this.fb.group({
    id: ['',[]],
    description : ['',[]],
    comments : ['',[]],
  });
  taskNotesPopupRef;
  saveTaskNotes(){
    if(!this.taskNotesForm.get('description').value && !this.taskNotesForm.get('comments').value){
      this.toasterService.error('Please enter notes or comments');
      return;
    }
    let postObj = this.taskNotesForm.getRawValue();
    this.shareData.showHideLoader('show');
    this.userService.saveTaskNotes(postObj).subscribe(res=>{  
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){
        this.toasterService.success(response.msg);
        this.taskNotesForm.reset();
        if(this.taskNotesPopupRef){
          this.taskNotesPopupRef.close();
          this.searchTaskList();
        }
      }else{
        this.toasterService.error(response.msg);
      }
    });
    
  }
  selectedTask = null;
  taskNotesPopupTitle = '';
  openTaskNotesPopup(task,popupRef){
    this.selectedTask = task;
    this.taskNotesPopupTitle =
    'Edit Notes - ' +
    (
      '(' +
      (
        task.patients && task.patients.length > 0
          ? (
              'MRN# ' +
              task.patients[0].mrn +
              ' - ' +
              task.patients[0].name +
              ' » ' +
              task.title +
              ' | ' +
              task.type_title
            )
          : (
              task.title + ' | ' + task.type_title
            )
      ) +
      ')'
    );
    this.taskNotesPopupRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false,size:'lg',windowClass: 'md-modal-window'});
    this.taskNotesForm.reset();     
    this.taskNotesForm.get('id').setValue(task.id);
    this.taskNotesForm.get('description').setValue(task.description);
  }
  taskHistoryRemarks = null;
  openTaskReviewHistoryPopup(task,popupRef){ 
    this.shareData.showHideLoader('show');
    this.taskHistoryRemarks = null;
    this.userService.getTaskReviewHistory({params:{id:task.id}}).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code==0){
        if(response.data && response.data.length>0){
          this.taskHistoryRemarks = response.data[0];
        }
      }else{
        this.toasterService.error(response.msg);
      }
      this.taskNotesPopupTitle = 'Review Remarks History For - "' + task.title + '"';
      this.taskNotesPopupRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false});
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    }); 
    
    
  }
  selectedTaskID = '';
  selectedPatientObj = {selectedPid:'',selectedObj:[],location_id:''};

  openAddTaskPopup(popupRef,taskID = ''){
    if(this.current_patient){
      this.selectedPatientObj.selectedObj[0] = this.current_patient;
    }else{
      this.selectedPatientObj.selectedObj = [];
    }   
    this.selectedPatientObj.location_id = this.current_patient? this.current_patient.patient_location_id : '';
    this.selectedPatientObj.selectedPid = this.current_patient? this.current_patient.pid : '';
    this.selectedTaskID = taskID;
    this.taskNotesPopupRef = this.modalService.open(popupRef,{size:'lg'});
  }
  taskAdded(evt){
    if(evt){
      if(this.taskNotesPopupRef){
        this.taskNotesPopupRef.close();
      }
      this.searchTaskList();
    }
  }
  patientSubscription: Subscription;
  current_patient = null
  getCurrentPatient() {
    this.patientSubscription = this.shareData.currentPatient.subscribe(res => {
      this.current_patient = null
      if(res){
        var patient = {
          DOB: res["DOB"],
          age: res['Age'],
          deceased_date: res['deceased_date'],
          patient_location_id: res['default_location'],
          patient_location: res['default_location_name'],
          dob: res["DOB"],
          file: res['file'],
          fname: res['FirstName'],
          full_name: res['full_name'],
          inactivate_datetime: res['inactivate_datetime'],
          inactive_comments: res['inactive_comments'],
          inactive_reason: res['inactive_reason'],
          is_active: res['is_active'],
          lname: res['LastName'],
          mimeType: res['mimeType'],
          mrn: res["mrn"],
          name: res["name"],
          pid: res["pid"],
          provider_id: res['rendering_id'],
          provider_name: res['rendering_name'],
          // provider_specialty_id: "9837",// need to add
          // provider_specialty_name: "Advanced Practice Dental Therapist", // need to add
          referring_id: res['referring_id'],
          referring_name: res['referring_name'], // empty
          self_pay: res['self_pay'],
          sex: res['sex'],
          street: res['street'],
          title: res['title'],
          is_hospice: res['is_hospice']
        };
        this.current_patient = patient;
      }
    }, err => { });
  }
}
