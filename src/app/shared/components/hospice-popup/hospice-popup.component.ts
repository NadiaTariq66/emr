import { Component, OnInit, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { NgbModalRef, NgbModal, NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from '../../services';
import { convertDate } from '../../common/common-lib';
import { FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-hospice-popup',
  templateUrl: './hospice-popup.component.html',
  styleUrls: ['./hospice-popup.component.css']
})
export class HospicePopupComponent implements OnInit,OnChanges {
  constructor(
    private fb : FormBuilder,
    private modalService: NgbModal ,
    private dateParser : NgbDateParserFormatter , 
    private settingService : SettingService,
    private shareData : ShareDataService,
    private toasterService : ToastrService
     ) { }

  organizationList = [];
  modalRef: NgbModalRef;
  addModalRef: NgbModalRef;
  openModalRef:NgbModalRef;
  listLoader : boolean = false;
  isHistoryTab:boolean = false;
  hospiceLinkForm = this.fb.group({

    hospice_organization_id : [null , [Validators.required]],
    pid : ['' , []],
    comments : ['',[]],
    inactive_reason : ['',[]],
    discharged_from_snomed_code: ['',[]],
    discharged_from_name: ['',[]], 
    discharged_to_title: ['',[]],
    discharged_to_name: ['',[]],
    start_date: ['',[Validators.required]],
    end_date: [null],
    services: ['',[]]
  });
  get hospiceForm(){
    return this.hospiceLinkForm.controls;
  }
  @Input('pid') pid = '';
  @Input('patientStatus') patientStatus : boolean =  true;
  @Input('linkedHospice') linkedHospice = false;
  @Input('linkedHomehealth') linkedHomehealth = false;

  isHospiceLinked : boolean = false;
  isHomeHealthLinked : boolean = false;
  linkedOrganizationData = null;
  @Output() patientLinked = new EventEmitter<any>();
  dischargedFromList = [];
  dischargedToList = [];
  organization_services = [];
  organization_types = [];
  type:string = '';
  ngOnInit() {
    this.getDemographicsMetaData();
  }
  
  ngOnChanges(changes){
    if(changes){
      if(changes.patientStatus){
        this.patientStatus = changes.patientStatus.currentValue;
      }
      if(changes.linkedHospice){
        var linkHosp = changes.linkedHospice.currentValue;
        if(linkHosp && linkHosp!='0'){
          this.isHospiceLinked = true;
        }else{
          this.isHospiceLinked = false;

        }
        // this.patientStatus = changes.patientStatus.currentValue;
      }
      if(changes.linkedHomehealth){
        var linkHomehealth = changes.linkedHomehealth.currentValue;
        if(linkHomehealth && linkHomehealth!='0'){
          this.isHomeHealthLinked = true;
        }else{
          this.isHomeHealthLinked = false;

        }
      }
    }
  }
  linkFormSubmitted = false;
  linkPatientHospice(){
    this.linkFormSubmitted = true;

    if(this.hospiceLinkForm.valid){
      var paramObj = this.fillObject();

      this.shareData.showHideLoader('show');
      this.settingService.linkOrgnaizationWithPatient(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0){
          if(this.type == 'Hospice') {
            this.patientLinked.emit({type:'Hospice',isLinkedHospice:true});
          }
          else if(this.type == 'Home Health') {
            this.patientLinked.emit({type:'Home Health',isLinkedHomeHealth:true});
          }
          this.openModalRef.close('close');
          this.toasterService.success(response.msg);
        }else if(response.code==1){
          this.toasterService.info(response.msg);
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');

      });
    }else{
    }
  }
  fillObject() {
    var paramObj:any = {};
    paramObj.pid = this.pid;
    paramObj.showSave = true;
    paramObj.type = this.type;
    paramObj.comments = this.hospiceForm.comments.value;
    paramObj.start_date = this.hospiceForm.start_date.value;
    paramObj.end_date = this.hospiceForm.end_date.value;
    paramObj.hospice_organization_id = this.hospiceForm.hospice_organization_id.value;
    
    paramObj.services = this.hospiceForm.services.value;
    if(paramObj.services != null) {
      if(paramObj.services.length > 0) {
        paramObj.services = paramObj.services.join(',');
      }
    }
    else {
      paramObj.services = '';
    }
    if(paramObj.type == 'Hospice') {
      paramObj.discharged_from_name = this.hospiceForm.discharged_from_name.value;
      paramObj.discharged_from_snomed_code = this.hospiceForm.discharged_from_snomed_code.value;
      paramObj.discharged_to_title = this.hospiceForm.discharged_to_title.value;
      paramObj.discharged_to_name = this.hospiceForm.discharged_to_name.value;
    }
    if(paramObj.start_date){
      paramObj.start_date = this.dateParser.format(paramObj.start_date);
      paramObj.start_date = convertDate(paramObj.start_date);
    }
    else {
      paramObj.start_date = '';
    }
    if(paramObj.end_date){
      paramObj.end_date = this.dateParser.format(paramObj.end_date);
      paramObj.end_date = convertDate(paramObj.end_date);
    }
    else {
      paramObj.end_date = '';
    }
    return paramObj;
  }
  open(content,type) {
    this.type = type;
    if(this.type == 'Home Health' && !this.isHomeHealthLinked) {
        this.hospiceLinkForm.get('services').setValidators([Validators.required]);
        this.hospiceLinkForm.get('services').setErrors({required : true});
        this.hospiceLinkForm.get('services').updateValueAndValidity();
    }
    else{
        this.hospiceLinkForm.get('services').clearValidators();
        this.hospiceLinkForm.get('services').updateValueAndValidity();
    }
  
    if((this.type == 'Hospice' && !this.isHospiceLinked) || (this.type == 'Home Health' && !this.isHomeHealthLinked)){
      this.searchOrganization();
    }else if((this.type == 'Hospice' && this.isHospiceLinked) || (this.type == 'Home Health' && this.isHomeHealthLinked)){
      this.getPatientOrganizationData();
    }
    this.openModalRef = this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
    this.openModalRef.result.then(resp=>{
      if(resp=='close'){
        this.hospiceLinkForm.get('hospice_organization_id').reset();
        this.hospiceLinkForm.get('services').reset();
        this.hospiceLinkForm.get('comments').setValue('');
        this.hospiceLinkForm.get('inactive_reason').setValue('');
        this.hospiceLinkForm.get('discharged_from_snomed_code').setValue('');
        this.hospiceLinkForm.get('discharged_from_name').setValue('');
        this.hospiceLinkForm.get('discharged_to_title').setValue('');
        this.hospiceLinkForm.get('discharged_to_name').setValue('');
        this.hospiceLinkForm.get('start_date').setValue('');
        this.hospiceLinkForm.get('end_date').setValue(null);
        this.isHistoryTab = false;
        this.linkFormSubmitted = false;

      }
    });
  }
  searchOrganization(){
    var paramObj = {
      params : {
        status : 'active',
        keyword : '',
        displayLoader:false,
        type: this.type
      }
    }
  
    this.shareData.showHideLoader('show');
    this.listLoader = true;
    this.settingService.getOrganizationListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      this.listLoader = false;
     
      if(response.code==0){
        if(response.data){
          this.organizationList = response.data;

        }
      }
    },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
        this.listLoader = false;

    });
   
  }
  addOrganization(popupRef){
    this.addModalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    
  }
  organizationAdded(evt){
    this.addModalRef.close();
    this.searchOrganization();

  }
  getPatientOrganizationData(){
    this.shareData.showHideLoader('show');
    var paramObj = {params : {
      pid : this.pid,
      type: this.type
    }}
    this.linkedOrganizationData = null;
    this.settingService.getPatientOrganizationData(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      
      if(response.code==0){
        if(response.data){
          this.linkedOrganizationData = response.data;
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
  inactivatePatientLink(){
    this.linkFormSubmitted = true;
 
    if(this.hospiceLinkForm.valid){
      
      var paramObj:any = {};
      paramObj.pid = this.pid;
      paramObj.inactive_reason = this.hospiceForm.inactive_reason.value;
      paramObj.hospice_organization_id = this.hospiceForm.hospice_organization_id.value;
      paramObj.end_date = this.hospiceForm.end_date.value;
      if(paramObj.end_date){
        paramObj.end_date = this.dateParser.format(paramObj.end_date);
        paramObj.end_date = convertDate(paramObj.end_date);
      }
      this.shareData.showHideLoader('show');
      this.settingService.inactivePatientOrganizationLink(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0){
          if(this.type == 'Hospice') {
            this.patientLinked.emit({type:'Hospice',isLinkedHospice:false});
          }
          else if(this.type == 'Home Health') {
            this.patientLinked.emit({type:'Home Health',isLinkedHomeHealth:false});
          }
          this.modalRef.close('inactive');
          this.openModalRef.close('close');
          this.toasterService.success(response.msg);
        }else if(response.code==1){
          this.toasterService.info(response.msg);
        }else if(response.code==-1){
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
        this.shareData.showHideLoader('hide');

      });
    }else{
    }

  }
  openInactivePatientPopup(popupRef){
    
    this.hospiceLinkForm.get('hospice_organization_id').setValue(this.linkedOrganizationData.id);
    this.hospiceLinkForm.get('inactive_reason').setValidators([Validators.required]);
    this.hospiceLinkForm.get('inactive_reason').setErrors({required : true});
    this.hospiceLinkForm.get('inactive_reason').updateValueAndValidity();
    this.hospiceLinkForm.get('end_date').setValidators([Validators.required]);
    this.hospiceLinkForm.get('end_date').setErrors({required : true});
    this.hospiceLinkForm.get('end_date').updateValueAndValidity();
    this.hospiceLinkForm.get('start_date').clearValidators();
    this.hospiceLinkForm.get('start_date').updateValueAndValidity();

    this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.modalRef.result.then(resp=>{
      if(resp=='inactive'){
        this.hospiceLinkForm.get('hospice_organization_id').reset();
        this.hospiceLinkForm.get('comments').setValue('');
        this.hospiceLinkForm.get('inactive_reason').setValue('');
        this.hospiceLinkForm.get('inactive_reason').clearValidators();
        this.hospiceLinkForm.get('inactive_reason').updateValueAndValidity();
        this.hospiceLinkForm.get('end_date').clearValidators();
        this.hospiceLinkForm.get('end_date').updateValueAndValidity();
        this.hospiceLinkForm.get('start_date').setValidators([Validators.required]);
        this.hospiceLinkForm.get('start_date').setErrors({required : true});
        this.hospiceLinkForm.get('start_date').updateValueAndValidity();
        this.linkFormSubmitted = false;
        
      }
    });
  }
 
  hospiceHistoryList = [];
  tabChangeEvt(evt){
   
    console.log(evt);
    if(evt && evt.nextId=="history-popup"){
      this.isHistoryTab = true;
      this.hospiceHistoryList = [];
      let paramObj = {params:{type:this.type,pid:this.pid}};
      this.shareData.showHideLoader('show');
      this.settingService.getHospiceHistoryList(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code==0){
          this.hospiceHistoryList = response.data;
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
    else {
      this.isHistoryTab = false;
    }
  }
  getDemographicsMetaData(){
    var paramObj = {
      params : {
        pid : this.pid,
      }
    }
    
    this.shareData.showHideLoader('show');
    this.settingService.getDemographicsMetaData(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data){
          this.dischargedFromList = response.data.discharged_from_list;
          this.dischargedToList = response.data.discharged_to_list;
          this.organization_services = response.data.organization_services;
          this.organization_types = response.data.organization_types;
        }
      }
    },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
    });
   
  }
  updatePatientHospiceHomeHealthCommentsHistory() {
      var paramObj:any = {};
      paramObj.pid = this.pid;
      paramObj.comments = this.hospiceForm.comments.value;
      paramObj.hospice_organization_id = this.linkedOrganizationData.id;

      this.shareData.showHideLoader('show');
      this.settingService.updatePatientHospiceHomeHealthCommentsHistory(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0){
          this.linkedOrganizationData = response.data;
          this.hospiceForm.comments.setValue('');
          this.toasterService.success(response.msg);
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
  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
}