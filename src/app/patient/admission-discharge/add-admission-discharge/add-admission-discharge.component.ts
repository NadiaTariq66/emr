import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { PatientService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';

@Component({
  selector: 'app-add-admission-discharge',
  templateUrl: './add-admission-discharge.component.html',
  styleUrls: ['./add-admission-discharge.component.css']
})
export class AddAdmissionDischargeComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  admission_types = [];
  facility_types = [];
  location_types = [];
  locations = [];
  patient_location:any;
  admissionObj:any;
  pid:string;
  current_practice_id:string="";
  rooms = [];
  infoType:string = '';
  
  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private router : Router,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter, 
    private patientService : PatientService,
  ) { }

  ngOnInit() {
    this.pid = localStorage.getItem('pid');
    this.current_practice_id = localStorage.getItem('current_practice_id');
    this.getAdmissionSettings();
    
    this.admissionObj = JSON.parse(localStorage.getItem('admissionObj'));
    if(this.admissionObj != null) {
      this.infoType = this.admissionObj.infoType;
      this.admissionForm.patchValue(this.admissionObj);
      this.form.admission_date.setValue(this.dateParser.parse(this.admissionObj.admission_date));
      this.form.discharge_date.setValue(this.dateParser.parse(this.admissionObj.discharge_date));
      if(this.infoType == 'discharge' || this.admissionObj.discharged == true) {
        this.form.facility_type.clearValidators();
        this.form.facility_type.setValidators([Validators.required]);
        this.form.facility_type.setErrors({required : true});
        this.form.facility_type.updateValueAndValidity();
        this.form.facility_name.clearValidators();
        this.form.facility_name.setValidators([Validators.required]);
        this.form.facility_name.setErrors({required : true});
        this.form.facility_name.updateValueAndValidity();
      }
    }
    else {
      this.infoType = 'admission';
    }

  }
  getAdmissionSettings(){
    
    var paramObj = {
      params : {
        pid:this.pid,
        cache:true,
        displayLoader:false
      }
    }
   
    // this.shareData.showHideLoader('show');
    this.patientService.getAdmissionSettings(paramObj).subscribe(res=>{
    var response = res['response'];
    // this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          this.admission_types = response.data.admission_type;
          this.facility_types = response.data.facility_type;
          this.location_types = response.data.location_type;
          this.locations = response.data.locations;
          this.patient_location = response.data.patient_location;
          if(this.patient_location) {
            this.form.admission_location_id.setValue(this.patient_location.id);
            this.changeLocation(this.patient_location.id);
          }
          
        }
      }
    },err=>{
    // this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  ngOnDestroy(){
    
    localStorage.removeItem('admissionObj');
  }
  
  admissionForm = this.fb.group({
    id : ['' , []],
    admission_date : ['' , [Validators.required]],
    admission_location_id : [null , [Validators.required]],
    admission_type : [null,[]],
    discharge_date : ['',[]],
    facility_name : ['' , []],
    facility_type : [null , []],
    is_new_admission : [true , []],
    location_type : [null , []],
    room_name : [null , []],
    infoType: ['', []]
  })
  get form(){
    return this.admissionForm.controls;
  }
  beforesaveAdmission(obj){
    obj.pid = this.pid;
    obj.practice_id=this.current_practice_id;
    obj.infoType = this.infoType;
    if(obj.admission_date){
      obj.admission_date = this.dateParser.format(obj.admission_date);
      obj.admission_date = convertDate(obj.admission_date);
    }else{
      obj.admission_date = "";
    }
    if(obj.discharge_date){
      obj.discharge_date = this.dateParser.format(obj.discharge_date);
      obj.discharge_date = convertDate(obj.discharge_date);
    }else{
      obj.discharge_date = "";
    }
    if(this.admissionObj != null) {
      obj.active = this.admissionObj.active;
      obj.children = this.admissionObj.children;
      obj.discharged = this.admissionObj.discharged;
      obj.encounter = this.admissionObj.encounter;
      obj.parent_id = this.admissionObj.parent_id;
      obj.admission_location = this.admissionObj.admission_location;
    }
    if(this.infoType == 'add') {
      obj.parent_id = obj.id;
      delete obj.id;
    }
  }
  saveAdmission(){
    
    if(this.admissionObj != null) {
      if((this.infoType == 'discharge' || this.admissionObj.discharged == true) && !this.form.discharge_date.value) {
        this.toasterService.error('Please select discharge date');
        return;
      }
    }
    
    this.formSubmitted = true;
    if(this.admissionForm.valid){
      var admissionObj = Object.assign({},this.admissionForm.value);
    
      this.beforesaveAdmission(admissionObj);
      // this.shareData.showHideLoader('show');
      this.patientService.saveAdmission(admissionObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          // this.shareData.showHideLoader('hide');
         
            this.closeAdmission();
          this.shareData.setAdmissionDischargeStatus(true);
          this.toasterService.success(response.msg);
        }else{
          // this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        // this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    }
    console.log('Diagnosis Form:',this.admissionForm.value);
  }
  closeAdmission(){
    if(this.pid)
       this.router.navigate(['/patient/'+this.pid+'/profile/admission/admission-discharge']);
  }
  
  changeLocation(locationID) {
    let filteredArray = this.locations.filter(obj => obj.id == locationID);
    if(filteredArray.length > 0)
      this.rooms = filteredArray[0].rooms;
  }
  getToday(){
    return this.shareData.getToday();
  }
}
