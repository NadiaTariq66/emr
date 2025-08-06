import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { PatientService, ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-patient-aco-enrollment',
  templateUrl: './patient-aco-enrollment.component.html',
  styleUrls: ['./patient-aco-enrollment.component.css']
})
export class PatientAcoEnrollmentComponent implements OnInit {
  patientSubscription : Subscription;
  currentPatient = {} as any;
  openModalRef:NgbModalRef;
  updatePopupStatusTitle = '';
  updatePopupStatus = '';
  modalRef: NgbModalRef;
  addAcoModalRef: NgbModalRef;
  acoFormSubmitted = false;
  aco_types = [];
  aco_statuses = [];
  aco_programs = [];
  patient_default_state = '';

  @Input('pid') pid = '';
  @Output() acoStatusUpdated = new EventEmitter<any>();
  constructor(
    private fb : FormBuilder,
    private shareData : ShareDataService,
    private modalService: NgbModal,
    private toasterService : ToastrService,
    private patientService:PatientService,
  ) { }
acoEnrollmentForm = this.fb.group({

    state_configuration_id : [null , []],
    pid : ['' , []],
    program_configuration_id : [null,[]],
    type_status : [null,[]],
    excluded_reason : ['',[]],
  });
  get acoForm(){
    return this.acoEnrollmentForm.controls;
  }
  ngOnInit() {
    this.getCurrentPatient();
    this.getConsentCategoryData();
  }
  ngOnDestroy(){
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
  }
  getCurrentPatient(){
    this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
      this.currentPatient = res;

      if (
        this.currentPatient &&
        this.currentPatient.aco_details &&
        Object.keys(this.currentPatient.aco_details).length > 0
      ) {
        const aco_status = this.currentPatient.aco_details.status;
        const aco_status_title = aco_status.charAt(0).toUpperCase() + aco_status.slice(1);
        this.currentPatient['aco_status'] = aco_status;
        this.currentPatient['aco_status_title'] = aco_status_title;
      }
    });
 }
 getConsentCategoryData(){
    var paramObj = {
      params : {
        pid : this.pid,
      }
    }
    
    this.shareData.showHideLoader('show');
    this.patientService.getConsentCategoryData(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data){
          const aco_details = response.data.aco_details;
          this.aco_types = aco_details.aco_types;
          this.aco_statuses = aco_details.aco_statuses;
          this.aco_programs = aco_details.aco_programs;
          
          this.patient_default_state = response.data.patient_default_state;
        }
      }
    },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
    });
   
  }
 open(content){
    this.openModalRef = this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
    this.openModalRef.result.then(resp=>{
      if(resp=='close'){
      }
    });
 }
 
 openAcoStatusUpdatePopup(popupRef,status){
    this.updatePopupStatusTitle = status.charAt(0).toUpperCase() + status.slice(1);
    this.updatePopupStatus = status;
    this.acoEnrollmentForm.get('excluded_reason').setValidators([Validators.required]);
    this.acoEnrollmentForm.get('excluded_reason').setErrors({required : true});
    this.acoEnrollmentForm.get('excluded_reason').updateValueAndValidity();

    this.modalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.modalRef.result.then(resp=>{
      if(resp=='close'){
        this.updatePopupStatusTitle = '';
        this.updatePopupStatus = '';
        this.acoEnrollmentForm.get('excluded_reason').setValue('');
        this.acoEnrollmentForm.get('excluded_reason').clearValidators();
        this.acoEnrollmentForm.get('excluded_reason').updateValueAndValidity();
        this.acoFormSubmitted = false;
      }
    });
  }
  updateAcoStatus(){
      this.acoFormSubmitted = true;
   
      if(this.acoEnrollmentForm.valid){
        
        var paramObj:any = {};
        paramObj.pid = this.pid;
        paramObj.excluded_reason = this.acoForm.excluded_reason.value;
        paramObj.category = 'aco';
        paramObj.status = this.updatePopupStatus=='revoke' ? 'revoked' : (this.updatePopupStatus=='reactivate'?'reactivate':'excluded') ;
        console.log(paramObj);

        this.shareData.showHideLoader('show');
        this.patientService.updatePatientAcoStatus(paramObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          var response = res['response'];
          const aco_details = response.data.PatientProgram;
          if(response.code==0){
            this.acoStatusUpdated.emit({patient_aco_details:aco_details});
            this.modalRef.close('close');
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
    }
    openAcoEnrollmentPopup(popupRef,isEditCase = false){
      this.acoEnrollmentForm.get('state_configuration_id').setValidators([Validators.required]);
      this.acoEnrollmentForm.get('state_configuration_id').setErrors({required : true});
      this.acoEnrollmentForm.get('state_configuration_id').updateValueAndValidity();

      if(isEditCase){
        this.acoEnrollmentForm.get('state_configuration_id').setValue(this.currentPatient.aco_details.aco_state_configuration_id);
        this.acoEnrollmentForm.get('program_configuration_id').setValue(this.currentPatient.aco_details.aco_program_configuration_id);
        this.acoEnrollmentForm.get('type_status').setValue(this.currentPatient.aco_details.type_status);
      }else{
        const defaultState = this.aco_types.find(type => type.state_code === this.patient_default_state);
        if(defaultState){
          this.acoEnrollmentForm.get('state_configuration_id').setValue(defaultState.key);
        }
      }

      this.addAcoModalRef = this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
      this.addAcoModalRef.result.then(resp=>{
      if(resp=='close'){
        this.acoEnrollmentForm.get('state_configuration_id').setValue(null);
        this.acoEnrollmentForm.get('state_configuration_id').clearValidators();
        this.acoEnrollmentForm.get('state_configuration_id').updateValueAndValidity();
        this.acoFormSubmitted = false;
      }
    });
    }
    saveAcoEnrollment(){
      this.acoFormSubmitted = true;
      if(this.acoEnrollmentForm.valid){
        var paramObj:any = {};
        paramObj.state_configuration_id = this.acoForm.state_configuration_id.value;
        paramObj.program_configuration_id = this.acoForm.program_configuration_id.value;
        paramObj.type_status = this.acoForm.type_status.value;
        paramObj.category = 'aco';
        paramObj.status = 'active';
        paramObj.pid = this.pid;

        this.shareData.showHideLoader('show');
        this.patientService.savePatientAcoProgram(paramObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          var response = res['response'];
          const aco_details = response.data.PatientProgram;
          if(response.code==0){
            this.acoStatusUpdated.emit({patient_aco_details:aco_details});
            this.toasterService.success(response.msg);
            this.addAcoModalRef.close('close');
            this.acoEnrollmentForm.reset();
            this.acoFormSubmitted = false;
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
    }
}
