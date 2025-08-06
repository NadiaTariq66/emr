import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { convertDate } from 'src/app/shared/common/common-lib';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SettingService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, UserService, PatientService, CommonService } from 'src/app/shared/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-add-task',
  templateUrl: './add-task.component.html',
  styleUrls: ['./add-task.component.css']
})
export class AddTaskComponent implements OnInit {
  locationList = [];
  constructor(
    private fb : FormBuilder,
    private dateParser : NgbDateParserFormatter,
    private settingService : SettingService,
    private toaster : ToastrService,
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private userService : UserService,
    private patientService :PatientService,
    private commonService : CommonService,
  ) { }
  
  ngOnInit() {
    this.getLocationUtility();
    this.getTaskSettings();
    if(this.taskID){
      this.taskForm.get('status').setValidators([Validators.required]);
      this.taskForm.get('status').updateValueAndValidity();
      this.getTaskByID();
    }
    if(this.patientObj){
      if(this.patientObj.selectedPid && this.patientObj.selectedObj.length>0){
        this.taskForm.get('pid').setValue(this.patientObj.selectedPid);
        this.taskForm.get('patient_name').setValue(this.patientObj.selectedObj);
      }
      let defaultLocation = (this.patientObj.location_id && this.patientObj.location_id.id)? this.patientObj.location_id.id : this.patientObj.location_id;
      if(defaultLocation){
        this.taskForm.get('location_id').setValue(defaultLocation);
      }
    }
    if(!this.taskID && this.default_type){
      this.taskForm.get('type').setValue(this.default_type);
    }
  }
  formSubmitted : boolean = false;
  priorityList : Array<any> = [];
  taskTypeList : Array<any> = [];
  userGroupList : Array<any> = [];
  statusList : Array<any> = [];
  taskTransactionList : Array<any> = [];
  attachedFile : any = null;
  @Input('view') view = 'component';
  @Input('patientObj') patientObj = null;
  @Input('default_type') default_type : string = "";
  @Input('taskID') taskID = '';
  @Input('showTransactionList') showTransactionList = true;
  @Output('taskAdded') taskAdded = new EventEmitter();
  isMultipleAssignee : boolean = false;
  patientValueChanges : boolean = false;
  taskForm = this.fb.group({
    id : ['' , []],
    title : ['' , [Validators.required]],
    description : ['' , []],
    comments : ['' , []],
    pid : ['' , []],
    patient_name : [null , []],
    start_on : [this.getToday() , [Validators.required]],
    due_time : [null , []],
    user_id : ['' , []],
    assigned_to_name : [null,[Validators.required]],
    group_id : ['' , []],
    entity_id : ['' , []],
    priority : ["medium" , [Validators.required]],
    auto_complete_all : [true , []],
    type : ['' , [Validators.required]],
    status : ['' , []],
    document_uuid : ['' , []],
    attachment_uuid : ['' , []],
    location_id : ['' , []],
    follow_up_date : ["",[]]
  });
  get form(){
    return this.taskForm.controls;
  }
  beforeSave(obj){
    if(obj.start_on){
      obj.start_on = this.dateParser.format(obj.start_on);
      obj.start_on = convertDate(obj.start_on);
    }else{
      obj.start_on = "";
    }
    if(obj.due_time){
      obj.due_time = this.dateParser.format(obj.due_time);
      obj.due_time = convertDate(obj.due_time);
    }else{
      obj.due_time = "";
    }
    if(obj.assigned_to_name && obj.assigned_to_name.length>0){
      let group_ids : Array<any> = [];
      let user_ids : Array<any> = [];
      for(let i=0;i<obj.assigned_to_name.length;i++){
        if(obj.assigned_to_name[i]['type']=='group'){
          let user_id_arr : Array<any> = obj.assigned_to_name[i]['user_id'].split(',');
          group_ids.push(obj.assigned_to_name[i]['id']);
          user_ids = user_ids.concat(user_id_arr);
        }else{
          user_ids.push(obj.assigned_to_name[i]['id']);
        }
      }
      obj['user_id']  =  user_ids.join(',');
      obj['group_id'] =  group_ids.join(',');

    }else{
      obj['user_id'] = '';
      obj['group_id'] = '';
    }
    delete obj.assigned_to_name;
    if(obj.follow_up_date){
      obj.follow_up_date = this.dateParser.format(obj.follow_up_date);
      obj.follow_up_date = convertDate(obj.follow_up_date);
    }else{
      obj.follow_up_date = "";
    }
  }
  saveTask(){
    this.formSubmitted = true;
    console.log('task form:',this.taskForm.value);
    if(this.taskForm.valid){
      var taskObj = Object.assign({},this.taskForm.getRawValue());
      this.beforeSave(taskObj);
      this.shareData.showHideLoader('show');
      this.userService.saveTask(taskObj).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');

        if(response.code==0){
          this.toaster.success(response.msg);
          this.taskAdded.emit(true);
        }else if(response.code == -1){
          this.toaster.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toaster.error(err.message);
      });
    }
  }
  getTaskSettings(){
    this.priorityList = [];
    this.statusList = [];
    this.taskTypeList
    let paramObj = {
      params : {
        // cache : true
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getTaskSettings(paramObj).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        if(response.data){
          this.priorityList = response.data['priority']?response.data['priority'] : [];
          this.taskTypeList = response.data['type']?response.data['type'] : [];
          this.statusList = response.data['status']?response.data['status'] : [];
          let providerList : Array<any> = response.data['provider_list']?response.data['provider_list'] : [];
          let groupProviderList : Array<any> = response.data['task_group']?response.data['task_group'] : [];
          this.userGroupList = groupProviderList.concat(providerList);
        }
      }else if(response.code==-1){
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err.message);
    });
  }
  getTaskByID(){
    this.shareData.showHideLoader('show');
    let paramObj = { params : {id : this.taskID}};
    this.taskTransactionList = [];
    this.taskForm.reset();
    let selfObj = this;
    this.userService.getTaskByID(paramObj).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      
      if(response.code==0){
        if(response.data && response.data['Task']){
          if(response.data['Task']['auto_complete_all']=='1'){
            response.data['Task']['auto_complete_all'] = true;
          }else{
            response.data['Task']['auto_complete_all'] = false;
          }
          selfObj.attachedFile = response.data['Task']['attachment_data']?response.data['Task']['attachment_data']:null;
          if(selfObj.attachedFile){
            selfObj.attachedFile['name']=selfObj.attachedFile['title'];
            selfObj.attachedFile['type']=selfObj.attachedFile['mime_type'];
          }
          response.data['Task']['start_on'] = this.shareData.convertDate(response.data['Task']['start_on'],true);
          response.data['Task']['due_time'] = this.shareData.convertDate(response.data['Task']['due_time'],true);
          response.data['Task']['follow_up_date'] = response.data['Task']['follow_up_date']? this.shareData.convertDate(response.data['Task']['follow_up_date'],true) : null;
          response.data['Task']['groups'] = response.data['Task']['groups']?response.data['Task']['groups'] : [];
          response.data['Task']['patient_name'] = response.data['Task']['patients']?response.data['Task']['patients'] : [];
          this.taskForm.patchValue(response.data['Task']);
          
          let assigned_to_name_arr = response.data['Task']['groups'].concat(response.data['Task']['assigned_to']);
          this.taskForm.get('assigned_to_name').setValue(assigned_to_name_arr);
          this.taskForm.get('location_id').setValue(response.data['Task']['location_id']);
          this.patientValueChanges = true;
          this.onChangeAssignee();
          this.form.type.disable();
          let type = this.form.type.value;
          if(type && type=='follow_up'){
            this.form.follow_up_date.setValidators([Validators.required]);
          }else{
            this.form.follow_up_date.clearValidators();
          }
          this.form.follow_up_date.updateValueAndValidity();
        }
        if(response.data && response.data['TaskTransaction']){
          this.taskTransactionList = response.data['TaskTransaction'];
          for(let i=0;i<this.taskTransactionList.length;i++){
            let user_arr = [];
            for(let j=0;j<this.taskTransactionList[i]['assigned_to'].length;j++){
              user_arr.push(this.taskTransactionList[i]['assigned_to'][j]['name']);
            }
            this.taskTransactionList[i]['assigned_to_name'] = user_arr.length>0? user_arr.join(', ') : "";
          }
        }

      }else if(response.code==-1){
        this.toaster.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toaster.error(err.message);
    });
  }
  /***************************************************
                PATIENT SEARCH CONTROL
   ***************************************************/
  patientPopupSettings = {patient : '',modal : null};
  updatedPatient = null;
  openPatientPopup(popupRef){
    this.patientPopupSettings.patient = this.taskForm.get('pid').value;
    this.patientPopupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.patientPopupSettings.modal.result.then(popupRes=>{
    });
  }
  patientAdded(event){
    this.patientPopupSettings.modal.close('patient_added');
    if(event){
      this.updatedPatient = {id :event.pid , name :event.full_name?event.full_name: event.fname +" "+event.lname}
    }
  }
  selectedPatient(evt){
    console.log('eevt:',evt);
  }
  refreshOptionList(evt){
    if(evt){
      this.getTaskSettings();
    }
  }
  /************************************************************************/
  onChangeAttachment(evt){
    this.attachedFile = null;
    if(evt.target.files && evt.target.files[0]){
      var fileObj = evt.target.files[0];
      var file_type = fileObj.type;
      this.form.attachment_uuid.setValue('');
      if (fileObj.size>52428800) {
        this.toaster.error('Please upload file with size less than 50 MB.');
        return false;
      }
      this.attachedFile = fileObj;
      var data = {'file': fileObj, 'file_type': file_type};
      var fd = new FormData();
      fd.append('file', data.file);
      fd.append('type', 'image');
      fd.append('file_type', data.file_type);
    
      this.shareData.showHideLoader('show');
      this.patientService.uploadAttachment(fd).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data){
            this.form.attachment_uuid.setValue(response.data.attachment_id);
          }
        }else if(response.code==-1){
          this.toaster.error(response.msg);
        }
      },err=>{  
        this.shareData.showHideLoader('hide');
        this.toaster.error(err.message);
      });
   

    }
  }
  onChangeAssignee(){
    let assigneeList = this.taskForm.get('assigned_to_name').value;
    this.isMultipleAssignee = false;
    assigneeList = assigneeList? assigneeList : [];
    if(assigneeList.length>1){  
      this.isMultipleAssignee = true;
    }else{
      for(let i=0;i<assigneeList.length;i++){
        if(assigneeList[i]['type']=='group'){
          this.isMultipleAssignee = true;
          break;
        }
      }
    }

  }
  getLocationUtility(){
    var paramObj = {params : {
      response: 'list',
    }}
    this.commonService.getLocationListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.locationList = response.data;
      }else{
      this.toaster.error(response.msg);
  
      }
    },err=>{
      this.toaster.error(err.message);
    });
  }
  getToday(){
    return this.shareData.getToday();
  }
  getImageIc(doc){
    if(doc && doc['type']){
      if(['audio/wav', 'audio/mp3'].indexOf(doc.type)>=0){
        return "../../../../assets/images/audioDoc.svg";
      }else if(doc.type.indexOf('sheet')>0){
        return "../../../../assets/images/excelDoc.svg";
      }else if(['image/png', 'image/jpeg', 'image/gif','image/webp'].indexOf(doc.type)>=0){
        return "../../../../assets/images/imgDoc.svg";
      }else if(doc.type == 'application/pdf'){
        return "../../../../assets/images/pdfDoc.svg";
      }else if(doc.type == 'video/mp4'){
        return "../../../../assets/images/videoDoc.svg";
      }else if(doc.type.indexOf('word')>0){
        return "../../../../assets/images/wordDoc.svg";
      }else if(['audio/wav', 'image/png', 'image/jpeg', 'application/pdf', 'video/mp4', 'image/gif'].indexOf(doc.type)<0 && doc.type.indexOf('word')<0 && doc.type.indexOf('sheet')<0 ){
        return "../../../../assets/images/documentDoc.svg";
      }
    }else{
      return "../../../../assets/images/documentDoc.svg";
    }
  }
  documentTitle = '';
  viewDocURL = '';
  viewDocument(document,popupRef){
    this.documentTitle = document.name;
    this.viewDocURL = '';
    this.viewDocURL = this.shareData.getOrganizationBaseURL() + 'documents/view_by_uuid.json?uuid=' + this.form.attachment_uuid.value + '&token=' + localStorage.getItem('access_token') + '&tz=' + new Date().getTimezoneOffset() + "&_t="+ new Date().getTime();
    this.modalService.open(popupRef,{ size: 'lg'});
    if(['text/html','text/xml','text/plain','image/jpeg','image/png','image/gif',
      'image/tiff','image','image/bmp','audio/mpeg','audio/mpeg','audio/wav','audio/mp3',
    'mpeg','ogg','wav','mp3','video/mp4','application/pdf','pdf'].indexOf(document.type)>=0){

    }else{
      var document_baseUrl = this.viewDocURL;
      document_baseUrl = encodeURIComponent(document_baseUrl);
      this.viewDocURL = 'https://view.officeapps.live.com/op/embed.aspx?src='+document_baseUrl;
    }
  }
  onTypeChange(evt){
    this.form.follow_up_date.setValue(null);
    let type = this.form.type.value;
    if(type && type=='follow_up'){
      this.form.follow_up_date.setValidators([Validators.required]);
    }else{
      this.form.follow_up_date.clearValidators();
    }
    this.form.follow_up_date.updateValueAndValidity();

  }
}
