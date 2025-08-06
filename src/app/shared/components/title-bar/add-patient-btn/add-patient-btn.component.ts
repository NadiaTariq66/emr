import { Component, OnInit, ViewChild, ElementRef, Input } from '@angular/core';
import { NgbDropdownConfig, NgbModalRef, NgbModal, NgbModalOptions, NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonService } from '../../../services/common/common.service';
import { PatientService } from '../../../services';
import { Router } from '@angular/router';
import { Patient } from '../../../models/Patient';
import { convertDate } from '../../../common/common-lib';

@Component({
  selector: 'app-add-patient-btn',
  templateUrl: './add-patient-btn.component.html',
  styleUrls: ['./add-patient-btn.component.css'],
  providers: [NgbDropdownConfig]

})
export class AddPatientBtnComponent implements OnInit {

  constructor(private router : Router,private addPatientConfig : NgbDropdownConfig , private formBuilder: FormBuilder , private commonService : CommonService , private patientService : PatientService,private modalService : NgbModal , private dateParser : NgbDateParserFormatter  ) {
    addPatientConfig.autoClose = 'outside';
   }

  ngOnInit() {
    // this.actor_id = this.localStore.get('actor_id');
    // this.practice_id = this.localStore.get('current_practice_id');

    this.actor_id = localStorage.getItem('actor_id');
    this.practice_id = localStorage.getItem('current_practice_id');

  }
  @ViewChild('content') patientPopup: ElementRef;
  @ViewChild('addPatientDropdown') addPatientDropdown;
  modalConfig : NgbModalOptions = {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false};
  showAddPatientForm : boolean = false;
  genderList = [];
  patientObj : Patient;
  actor_id : string;
  practice_id : string;
  //localStore;
  error_arr = [];
  modalRef: NgbModalRef;
  patientFound : boolean = false;
  formSubmitted : boolean = false;
  @Input() addPatientType : string;

  patientSearchform = this.formBuilder.group({
    fname : ['' , [Validators.required]],
    lname : ['' , [Validators.required]],
    sex : ['' , [Validators.required]],
    DOB : ['' , [Validators.required]],
  });
  get form(){
    return this.patientSearchform.controls;
  }
  dropDownStatus(){
    if(!this.addPatientDropdown.isOpen()){
      this.showAddPatientForm = false;
      this.patientSearchform.reset();

    }
  }
  addPatientManually(){

     this.showAddPatientForm = !this.showAddPatientForm;
    if( this.showAddPatientForm ){
      var paramObj = {
        params : {
          'actor_id' : this.actor_id,
          'practice_id' : this.practice_id
        }
      }
      this.commonService.getDemographicsForm().subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.genderList = response.data.sex;
          }
        }
      },err=>{

      });

    }

  }
  searchPatient(){
    this.formSubmitted = true;
    if(this.patientSearchform.valid){
      var obj = this.patientSearchform.value;
      obj.DOB = this.dateParser.format(obj.DOB);
      obj.DOB = convertDate(obj.DOB);
      this.formSubmitted = false;
      this.patientService.searchPatientIfExist(this.patientSearchform.value).subscribe(res=>{
        var response = res['response'];
        
        if(response.code==0){

          this.patientObj = response.data;
          if(response.data.length==0){

            this.addPatientDropdown.close();
            this.patientFound = false;
            this.modalRef = this.modalService.open(this.patientPopup,this.modalConfig );

            
          }else{
            this.patientFound = true;
            this.addPatientDropdown.close();
            this.modalRef = this.modalService.open(this.patientPopup, this.modalConfig);

          }
        }


      },err=>{

      });
    }else{
      if(this.form.fname.hasError('required')){
        this.error_arr['fname'] = "First Name is required"
      }else{
        this.error_arr['fname'] = ""

      }
      if(this.form.lname.hasError('required')){
        this.error_arr['lname'] = "Last Name is required"
      }else{
        this.error_arr['lname'] = ""

      }
      if(this.form.sex.hasError('required')){
        this.error_arr['sex'] = "Gender is required"
      }else{
        this.error_arr['sex'] = ""

      }
      if(this.form.DOB.hasError('required')){
        this.error_arr['DOB'] = "Date of birth is required"
      }else if(this.form.DOB.hasError('ngbDate')){
        this.error_arr['DOB'] = "Date of birth is invalid"

      }else{
        this.error_arr['DOB'] = ""

      }
    }

  }
  
  createNewPatient(){
    this.modalRef.close();
    this.router.navigate(['user/add-patient'] , {queryParams : {mode : 'add'}});
  }
  openPatient(){
    this.modalRef.close();
    this.router.navigate(['/patient' , this.patientObj.pid]);
  }
  // checkAddPatientDropdown(){
    
  //   if(!this.addPatientDropdown.isOpen()){
  //     this.showAddPatientForm = false;
  //     this.patientSearchform.reset();

  //   }
    
  // }
  getToday(){
        
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
}
