import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Diagnosis } from 'src/app/shared/models/Diagnosis/Diagnosis';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericSpaceWithDotMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-break-the-glass',
  templateUrl: './break-the-glass.component.html',
  styleUrls: ['./break-the-glass.component.css']
})
export class BreakTheGlassComponent implements OnInit {
  formSubmitted : boolean = false;
  fullName = '';
  mrn = '';
  gender = '';
  dob = '';
  age = '';
  username = '';
  pid:string;
  emergency_access_reason=[];
  @Input('patient') patient = {};
  @Output('patientEmergencyAccess') patientEmergencyAccess = new EventEmitter<any>();
  emergencyAccessForm = this.fb.group({
    reason: [null, [Validators.required]],
    password: ['', [Validators.required]],
    further_explanation: ['', []],
  });
  userObj={};
  constructor(
     private fb : FormBuilder,
        private patientService : PatientService,
        private toasterService : ToastrService,
        private shareData : ShareDataService
  ) { }

  ngOnInit() {
    console.log(this.patient);
    this.pid = localStorage.getItem('pid');
    let userData = localStorage.getItem('logged_user_data');
    if(userData && userData!=''){
      this.userObj = JSON.parse(userData);
    }
    if(this.userObj){
      this.username = this.userObj['full_name']?this.userObj['full_name']:this.userObj['name'];
    }
    if(this.patient){{
      this.fullName = this.patient['full_name'];
      this.mrn = this.patient['MRN'];
      this.gender = this.patient['sex'];
      this.dob = this.patient['DOB'];
      this.age = this.patient['Age'];
    }}
    this.getEmergencyAccessMetaData();
  }

    get form(){
      return this.emergencyAccessForm.controls;
    }
    beforeSaveAccessForm(obj){
      const reason = obj.reason && obj.reason.length>0 ? obj.reason.join(",") : null;
      obj['reason'] = reason;
      obj['pid']=this.pid;
      obj['username']=this.userObj['username'];
    }
    saveEmergencyForm(){
      this.formSubmitted = true;
      if(this.emergencyAccessForm.valid){
        var diagnosisObj = Object.assign({},this.emergencyAccessForm.getRawValue());
        this.beforeSaveAccessForm(diagnosisObj);
        this.shareData.showHideLoader('show');
        this.patientService.saveEmergencyAccessMetaData(diagnosisObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.shareData.showHideLoader('hide');
            this.toasterService.success(response.msg);
            this.patientEmergencyAccess.emit();
          }else{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
  
        });
      }
      console.log('Diagnosis Form:',this.emergencyAccessForm);
    }
    getEmergencyAccessMetaData(){
      var paramObj = {
        params : {
        }
      }
      this.shareData.showHideLoader('show');
      this.patientService.getEmergencyAccessMetaData(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data){
            let metaData = response.data;
            this.emergency_access_reason = metaData['access_reasons'];
          }
        }
      },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
      });
     
    }
}
