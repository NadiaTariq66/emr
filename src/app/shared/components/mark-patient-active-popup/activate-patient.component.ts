import { Component, OnInit, Input, OnChanges, Output, EventEmitter, ViewChild, TemplateRef } from '@angular/core';
import { NgbModalRef, NgbModal, NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { PatientService, CommonService, SettingService, ShareDataService } from '../../services';
import { convertDate } from '../../common/common-lib';

@Component({
  selector: 'activate-patient',
  templateUrl: './activate-patient.component.html',
  styleUrls: ['./activate-patient.component.css']
})
export class ActivatePatientComponent implements OnInit, OnChanges {

  closeResult: string;
  patientStatusReason="";
  patientStatusComments="";
  patientDeceasedDate:any="";
  patientStatusFormSubmitted=false;
  modalRef: NgbModalRef;
  inactive_error_arr = [];
  @Input() patientStatus ;
  @Input() mode : string ='';
  @Input() pid : string ='';
  @Input() type : string ='';
  @Output() statusEvent: EventEmitter<any> =   new EventEmitter();
  @ViewChild('notificationPopup') notificationPopup : TemplateRef<any>;
  
  inactivateReasonsList = [];
  constructor(
     private toastr: ToastrService ,
     private modalService: NgbModal ,
     private dateParser : NgbDateParserFormatter , 
     private patientService : PatientService , 
     private commonService : CommonService,
     private settingService : SettingService,
     private shareData : ShareDataService,
     ) { }

  ngOnInit() {
  }
  ngOnChanges(changes){
    if(changes){
      if(changes.patientStatus){
        this.patientStatus = changes.patientStatus.currentValue;
      }
    }

  }
  

  
      open(content) {
        this.getInactiveReasonUtility();
        this.modalRef = this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
        this.modalRef.result.then(resp=>{
          this.patientStatusFormSubmitted = false;
          this.patientStatusReason = "";
          this.patientStatusComments=""; 
          this.patientDeceasedDate ="";
        });
      }
      markingPatientStatus(formObj , status){
        this.patientStatusFormSubmitted = true;
        
        if(formObj.valid){

          if(this.patientStatus)
          {
            //Check esuperbill and charges for this patient then move on.
            this.shareData.showHideLoader('show');
            this.patientService.getPatientEsuperBillAndChargesCount({params : {pid:this.pid}}).subscribe(res=>{
              var response = res['response'];
              this.shareData.showHideLoader('hide');
                if(response.code==0){
                  if(response.data)
                  {
                    this.notificationAlert(formObj,status);
                  }
                  else{
                    this.updatePatientStatus(formObj,status);
                  }
                  
                }
                else{
                  this.toastr.success(response.msg);
                }
            });
          }
          else{
            this.updatePatientStatus(formObj,status);
          }
         

        }else{
          if(formObj.controls.patientStatusReason.hasError('required')){
            this.inactive_error_arr['patientStatusReason']="Select Reason";

          }else{
            this.inactive_error_arr['patientStatusReason']="";
          }
          if(formObj.controls.patientDeceasedDate){
            if(formObj.controls.patientDeceasedDate.hasError('required')){
              this.inactive_error_arr['patientDeceasedDate']="Select Date";
  
            }else if(formObj.controls.patientDeceasedDate.hasError('ngbDate')){
              this.inactive_error_arr['patientDeceasedDate']="Invalid Deceased Date";
  
            }else{
              this.inactive_error_arr['patientDeceasedDate']="";
            }
          }
         
        }
      }

  updatePatientStatus(formObj,status)
  {
    this.inactive_error_arr = [];
          var postParams = {
            params : {
              // 'actor_id' : this.actor_id,
              // 'practice_id' : this.currentPracticeId
            }
          }
          if(status){
            var param;
            if(this.patientDeceasedDate){

              var deceasedDate = this.dateParser.format(this.patientDeceasedDate);

             //To convert Date in year-month-day format from month/day/year
             deceasedDate = convertDate(deceasedDate);

              param = {
                
                'pid' : this.pid,
                'reason' : formObj.value.patientStatusReason,
                'deceased_date' : deceasedDate,
                'comments' : formObj.value.patientStatusComments
              
              }
            }else{
              param = {
                
                'pid' : this.pid,
                'reason' : formObj.value.patientStatusReason,
                'comments' : formObj.value.patientStatusComments
              
            }
          }
          this.shareData.showHideLoader('show');
            
            this.patientService.markInactivePatient(param).subscribe(res=>{
              var response = res['response'];
            this.shareData.showHideLoader('hide');

              if(response.code==0){
                this.toastr.success(response.msg);

                this.modalRef.close();
                this.patientStatusFormSubmitted = false;
                this.patientStatusReason = "";
                this.patientStatusComments=""; 
                this.patientDeceasedDate ="";
                //this.disableDemographicsFormControls();
                this.statusEvent.emit({params : { pid : this.pid}})
                
              }else if(response.code==-1){
                this.toastr.error(response.msg);
              }
            },err=>{
              this.shareData.showHideLoader('hide');
              this.toastr.error(err.message);

            });
          }else{
              var paramObj = {
                'pid' : this.pid,
                'comment' : formObj.value.patientStatusComments
              
            }
            this.shareData.showHideLoader('show');
            this.patientService.markActivePatient(paramObj).subscribe(res=>{
              var response = res['response'];
            this.shareData.showHideLoader('hide');

              if(response.code==0){
              this.toastr.success(response.msg);

                this.modalRef.close();
                this.patientStatusReason = "";
                this.patientStatusComments="";
                this.patientDeceasedDate ="";
                //this.disableDemographicsFormControls();
                this.patientStatusFormSubmitted = false;
                this.statusEvent.emit({params : { pid : this.pid}})
              }else if(response.code==-1){
                this.toastr.error(response.msg);
              }
            },err=>{
              this.shareData.showHideLoader('hide');
              this.toastr.error(err.message);

            });

          }
  }
  getInactiveReasonUtility(){
    var paramsObj = {params : {'cache' : true}};
    this.settingService.getInactiveReasonUtilities(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.inactivateReasonsList= response.data;
      }else{
      this.toastr.error(response.msg);

      }
    },err=>{
      this.toastr.error(err.message);
    });
  }
  getToday(){
        
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }

  notificationAlert(formObj,status){

    this.modalService.open(this.notificationPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='yes'){
        this.updatePatientStatus(formObj,status);
      }
    });
    
  }

}
