import { Component, OnInit, OnDestroy, HostListener, ViewChild, ElementRef, Input } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { PatientService, api_params } from '../../shared/services';
import * as _ from 'underscore';
import { Provider } from '../../shared/models/Provider';
import { ShareDataService } from '../../shared/services/share-data/share-data.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgForm, FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
import { Demographics } from 'src/app/shared/models/demographics';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-patient-dashboard',
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit , OnDestroy {
   showQuickLinks = false;
   showCareStream = false;
   lastEncounterDate="";
   deceasedDate="";
   activePatients:any;
   activePatientSub:any;
   stickyPanel : boolean = false;
   sidebarStatus:boolean = false;
   patientPortalFormSubmitted : boolean = false;
   inviteFormSubmitted : boolean = false;
   //patientPortalAccess : boolean;
   patientSubscription;
   sidebarSub;
   modalRef: NgbModalRef;
   insuranceInfo = {
     name : '',
     phone : {
       home : '',
       mobile : '',
       work : ''
     }
   };
          
   token=localStorage.getItem('access_token');
   tzOffset = String(new Date().getTimezoneOffset());
   img_attachment_id = '';
  //  
  // imageBaseUrl = '58950ed5ae24291bb59ef26083d301b46e014da8.jpg';
  imageBaseUrl = this.shareData.getOrganizationBaseURL() + api_params.GET_ATTACHMENT_URL+'?token='+this.token+'&tz='+this.tzOffset;
  listSettingFlag = false;
  btnQuickLinksStatus : boolean = false;
  popupSettings:any = {view:'popup'};
  current_practice_id;
  @Input('showPatientLedgerMenu') showPatientLedgerMenu = true;
  @ViewChild('patientAlertPopup') patientAlertPopup: ElementRef;
  PatientFollowupNote = "Notes";
  updatedPatientStatusSubscription : Subscription;
  isPlanBalance = -1;
  PaymentPopUpTitle = 'Patient Payments';
  patientLoadFrom:string = '';
  isAdmissionDischargeUpdate:boolean = false;
  is_pcc = false;
  pccMap = null;
  matrixCare = null;
  constructor(public router: Router,
    private route : ActivatedRoute , 
    private patientService : PatientService, 
    private shareData : ShareDataService,
    private modalService: NgbModal,
    private formBuilder : FormBuilder,
    private toastr: ToastrService,
    ) { }

  ngOnInit() {
    this.is_pcc = localStorage.getItem('is_pcc')? JSON.parse(localStorage.getItem('is_pcc')) : false;
    this.subscribeIsAdmissionDischargeStatus();
    this.current_practice_id = localStorage.getItem('current_practice_id');
    this.paramSubscription = this.route.params.subscribe(param=>{
      this.getCurrentPatient();
      this.pid = param.id;
      this.img_attachment_id = '';
      this.imageBaseUrl= this.imageBaseUrl + '&pid=' + this.pid ;
      // + '&time=' + new Date().getTime();
      localStorage.setItem('pid',this.pid);
      this.getPatientFollowUpNoteForTooltip();
      this.subscribeUpdatePatientStatus();
      if(this.shareData.getCurrentUpdatedPatientPID()!=this.pid){
        this.loadPatient();
      }
    });
    this.activePatientSub = this.shareData.activeNavItemsSubject.subscribe(data=>{
      this.activePatients = data.patients || [];
    });
    this.sidebarSub = this.shareData.currentSidebarStatus.subscribe(status=>{
      this.sidebarStatus = status;
    });
    this.patientLoadFrom = this.shareData.getLocalData('patient-load-from');
    this.getUserPermissionSubscription();
    
  }
 
  ngOnDestroy(){
    this.paramSubscription.unsubscribe();
    this.activePatientSub.unsubscribe();
    this.sidebarSub.unsubscribe();
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
    if(this.updatedPatientStatusSubscription){
      this.updatedPatientStatusSubscription.unsubscribe();
    }
    this.shareData.clearLocalData('patient-load-from');
    if(this.isAdmissionDischargeStatusSubscription){
      this.isAdmissionDischargeStatusSubscription.unsubscribe();
    }
    if(this.userPermissionSubscription){
      this.userPermissionSubscription.unsubscribe();
    }
  }
  pid : string="";
  patient = {} as any;
  careteam : Array<Provider> = [];
  patientAlert : any = [];
  testPath;
  
  paramSubscription;
  picture;
  debitBalance : any = 0;
  planBalance : any = 0;
  creditBalance : any = 0;
  creditAll : any = 0;
  unAppliedBalance:any=0;
  isPatientPregnent:boolean=false;
  is_patient_restricted:boolean=false;
  loadPatient(){
    this.debitBalance = 0;
    this.planBalance = 0;
    this.creditBalance = 0;
    this.creditAll = 0;
    this.unAppliedBalance=0;
    this.careteam = [];
    this.patientAlert=[];
    this.insuranceInfo = {
      name : '',
      phone : null
    };
    this.shareData.showHideLoader('show');
    this.patientService.getPatientSummary({params:{
      'pid' : this.pid,
      // cache : true
    }}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.shareData.showHideLoader('hide');
          // this.patient = response['data']['Patient'];
          // if(response['data']['Patient']['is_patient_restricted'] && (this.current_practice_id=='111' || this.current_practice_id=='165')){
          //   this.is_patient_restricted=true;
          //   this.shareData.setCurrentEmergencyAccess(true);
          // }else{{
          //   this.is_patient_restricted=false;
          //   this.shareData.setCurrentEmergencyAccess(false);
          // }}
            if(response['data']['patient_alert_count']>0 && (this.patientLoadFrom == 'patient-listing' || this.patientLoadFrom == 'patient-search-Lookup') && this.current_practice_id!='165'){
              response['data']['patient_alert'].forEach((provider) => {
              this.patientAlert.push(provider);
              })
              this.openInvoicePopup(this.patientAlertPopup);
            }
        
          console.log('My Patient:',response['data']['Patient'] );
          
          if(response.data['demographic']['Insurance']['primary']){
            this.insuranceInfo.name = response.data['demographic']['Insurance']['primary']['provider_name'];
            if(response.data['demographic']['Insurance']['primary']['phone']){
              this.insuranceInfo.phone = response.data['demographic']['Insurance']['primary']['phone'];
            }
          } 
          
          this.form.portalAccess.setValue(response['data']['Patient']['patient_portal_account']);
          let url = this.route.snapshot.url.join("/") || this.route.snapshot.parent.url.join("/");
          var patObj = response['data']['Patient'];
          patObj['hospice_organization'] = response['data']['hospice_organization']?response['data']['hospice_organization'] : false;
          patObj['Insurance'] = response.data['demographic']['Insurance']? response.data['demographic']['Insurance'] : null;
          patObj['level_of_care_label'] = response.data['level_of_care_label']? response.data['level_of_care_label'] : "";
          patObj['level_of_care'] = response.data['level_of_care']? response.data['level_of_care'] : "";
          patObj['aco_details'] = response.data['patient_aco']? response.data['patient_aco'] : null;

          this.shareData.setPatient(patObj);
          this.lastEncounterDate = response['data']['ccm_encounter']?response['data']['ccm_encounter']['FormEncounter'].date:null;
          var count = 0;
          response['data']['Caregivers'].forEach(provider => {
            if(count<3){
              this.careteam.push(provider.Careteam);
              count++;
            }else{
              return false;
            }
            
          });
          this.planBalance = response.data['demographic']['plan_balance']? response.data['demographic']['plan_balance'] : 0;
          this.debitBalance = response.data['demographic']['debit_balance']? response.data['demographic']['debit_balance'] : 0;
          this.creditAll = response.data['demographic']['credit_balance']? response.data['demographic']['credit_balance'] : 0;
          this.creditBalance =response.data['demographic']['credit']? response.data['demographic']['credit'] : 0;
          this.unAppliedBalance = response.data['demographic']['Unapplied']? response.data['demographic']['Unapplied'] : 0;
          if(response.data['Ob_Gyn'] && response.data['Ob_Gyn']['is_patient_preg'] && response.data['Ob_Gyn']['case_id'] && response.data['Ob_Gyn']['case_id']>0){
            this.isPatientPregnent=true;
          }else{
            this.isPatientPregnent=false;
          }

          this.pccMap = response.data['demographic']['PccMap']? response.data['demographic']['PccMap'] : null;  
          this.matrixCare = response.data['demographic']['MatrixCareMap']? response.data['demographic']['MatrixCareMap'] : null;  
}
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toastr.error(err.message);


    });
  }

  getPatientFollowUpNoteForTooltip(){

    this.shareData.showHideLoader('show');
    this.patientService.getPatientFollowUpNoteForTooltip({params:{
      'pid' : this.pid,
      // cache : true
    }}).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.PatientFollowupNote = response.data.notes;
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toastr.error(err.message);


    });
  }

  getCurrentPatient(){
     this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
      // console.log('Getting Patient:',res);
       this.patient = res;
       if(res && res['Insurance']['primary']){
        this.insuranceInfo.name = res['Insurance']['primary']['provider_name'];
        if(res['Insurance']['primary']['phone']){
          this.insuranceInfo.phone = res['Insurance']['primary']['phone'];
        }
      }else{
        this.insuranceInfo = {
          name : '',
          phone : null
        };
      } 
       console.log('PATIENT:',this.patient);
       if(this.patient){
         this.img_attachment_id = this.patient.file;

       }
       this.deceasedDate = this.patient && this.patient.is_active==false && this.patient['deceased_date'] != '0000-00-00 00:00:00' ? this.patient['deceased_date'] : null;
     })
  }
  patientLinked(evt){
    var resetParams = {'pid' : this.pid};
    this.shareData.resetServiceCache(api_params.GET_PATIENT_SUMMARY,false,resetParams);
    
    if(evt.type == 'Hospice') {
      if(evt.isLinkedHospice==true){
        this.patient.hospice_organization = {'active' : 1};
        this.patient.is_hospice = true;
      }else if(evt.isLinkedHospice==false){
        this.patient.hospice_organization = null;
        this.patient.is_hospice = false;
      }
    }
    if(evt.type == 'Home Health') {
      if(evt.isLinkedHomeHealth==true){
        this.patient.is_homehealth = true;
      }else if(evt.isLinkedHomeHealth==false){
        this.patient.is_homehealth = false;
      }
    }
    this.shareData.setPatient(this.patient);
  }
  updateProfilePicture(file){
    if(file.target.files && file.target.files[0]){
      // var reader = new FileReader();
      // reader.onload = (file:any)=>{
        // this.picture = event.target.result;
          var fileObj = file.target.files[0];
          var file_type = fileObj.type;
          var file_name = fileObj.name;
          if (file_type != "image/jpeg" && file_type != "image/jpg" && file_type != "image/bmp" && file_type != "image/gif" && file_type != "image/png") {
            console.log('Invalid File:',file_type);
            return false;
          }
          var data = {'file': fileObj, 'file_type': file_type};
          var fd = new FormData();
          fd.append('file', data.file);
          fd.append('type', 'image');
          fd.append('file_type', data.file_type);
          this.uploadProfilePicture(fd);
        
      // }
      // reader.readAsDataURL(event.target.files[0]);
    }
  }
  uploadProfilePicture(obj){
    this.shareData.showHideLoader('show');
    this.patientService.uploadAttachment(obj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if(response.code==0){
        // this.patient.file = "";

        // this.toastr.info(response.msg);
        if(response.data){
          var data = response.data;
          var paramObj = {};
          paramObj['file'] = data['attachment_id'];
          paramObj['pid'] = this.pid;
          this.shareData.showHideLoader('show');

          this.patientService.updatePatientData(paramObj).subscribe(res=>{
            var response = res['response'];
            this.shareData.showHideLoader('hide');

            if(response.code==0){

              this.toastr.success('Image uploaded successfully');
              // + '&attachment_id='+ paramObj['file'];
              this.img_attachment_id = paramObj['file'];
              this.imageBaseUrl = this.imageBaseUrl;
              // this.imageBaseUrl = this.imageBaseUrl + '&time='+ new Date().getTime();
              var resetParams = {'pid' : this.pid};
              this.shareData.resetServiceCache(api_params.GET_PATIENT_SUMMARY,false,resetParams);
            }else if(response.code==1){

              this.toastr.info(response.msg);

            }else if(response.code==-1){
              this.toastr.error(response.msg);
            }

          },err=>{
            this.toastr.error(err.message);
            this.shareData.showHideLoader('hide');

          });

        }

      }else if(response.code==1){
        this.toastr.info(response.msg);

      }else if(response.code==-1){
        this.toastr.error(response.msg);

      }
    },err=>{
      this.toastr.error(err.message);
      this.shareData.showHideLoader('hide');

    });

  }
  removeActivePatient(){
    this.shareData.removeActivePatient(this.pid);
    this.shareData.discardPatientRoutes(this.pid);
    if(this.pid == this.route.snapshot.params['id']){
      if(this.activePatients.length > 0){
        this.router.navigate([this.activePatients[0].lastVisitedUrl]); 
      }else{
          this.listSettingFlag = true;
					var data = this.shareData.getLocalData('list-setting');
					let listSetting = data?data : {};
					listSetting['id'] = this.pid
					this.shareData.setLocalData('list-setting',listSetting);
        this.router.navigate(['/patients/list']); 
      }
    }
  }
  // discardPatientRoutes(pid){
  //   let discardRoutes = JSON.parse(localStorage.getItem('discardRoutes'));
  //   if(!discardRoutes){
  //     discardRoutes = <any>[];
  //   }
  //   discardRoutes.push(pid);
  //   localStorage.setItem('discardRoutes',JSON.stringify(discardRoutes));
  // }
  @HostListener("window:scroll", [])
  onWindowScroll() {
    if(window.scrollY>274){
      this.stickyPanel = true;
    }else{
      this.stickyPanel = false
    }
  //we'll do some stuff here when the window is scrolled
  }
  patientPortalAccessForm = this.formBuilder.group({
    reason  : ['' , [Validators.required]],
    portalAccess : ['',[]],
    invite_type : ['',[]],
    
  });

  invitationForm = this.formBuilder.group({
    username  : ['' , [Validators.required,Validators.minLength(4)]],
    password : ['',[Validators.required,Validators.minLength(8)]],
    confirm_password : ['',[]],
    email : ['',[Validators.required,Validators.email]],
    phone : ['',[Validators.required]],
    identity_check : ['',[]]
    
  });
  error_arr = [];
  get form(){
    return this.patientPortalAccessForm.controls;
  }
  get inviteForm(){
    return this.invitationForm.controls;
  }
  openPatientPortalPopup(content){
    this.patientPortalAccessForm.reset();
    this.form.portalAccess.markAsTouched();
    //this.form.portalAccess.setValue(this.patient['patient_portal_account']);
    this.modalRef = this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.modalRef.result.then((result)=>{
        this.patientPortalFormSubmitted = false;
        this.form.portalAccess.setValue(this.patient['patient_portal_account']);
    });
    
  }
  savePatientPortalAccess(){
    this.patientPortalFormSubmitted = true;
    if(this.patientPortalAccessForm.valid){
      var obj = {
        disable_inpatient_reason : this.form.reason.value,
        email : this.patient['email'],
        phone : this.patient['phone_home'],
        pid : this.patient['pid'],
        enable_inpatient : false
      }
      this.patientService.addPatientPortalAccess(obj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.toastr.success(response.msg);
          this.patient['patient_portal_account'] = 0
          this.modalRef.close();
        }
      });
    }else{
      console.log('Form is not valid');
    }

    
  }
  reactivatePatientPortal(){
    var obj = {
      'enable_inpatient': true,
       pid: this.patient.pid
    }
    this.patientService.addPatientPortalAccess(obj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.modalRef.close();
        this.toastr.success(response.msg);
        this.patient['patient_portal_account'] = 1

      }
    },err=>{

    });
  }
  saveInvitation(content){
    this.modalRef.close();
    this.modalRef = this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    this.modalRef.result.then((result)=>{
        this.inviteFormSubmitted = false;
    });

  }
  sendInvitation(){
    this.inviteFormSubmitted = true;
    
    if(this.inviteForm.username.hasError('required')){
      this.error_arr['username']="Username is required"
    }else if(this.inviteForm.username.hasError('minlength')){
      this.error_arr['username']="Username should not be less than 4 characters"

    }else{
      this.error_arr['username']=""

    }
    if(this.inviteForm.password.hasError('required')){
      this.error_arr['password']="Password is required"
    }else if(this.inviteForm.password.hasError('minlength')){
      this.error_arr['password']="Password should not be less than 4 characters"

    }else{
      this.error_arr['password']=""

    }

    //Valid Form
    if(this.error_arr['password']=="" && this.error_arr['username']==""){

    }else{
      this.patientService.createNewUserForPatient({}).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.toastr.success(response.msg);
        }
      });
    }
    // console.log(this.invitationForm);
  }
  // private getFromRoot(route: ActivatedRouteSnapshot) {
  //   var id;
  //   const path = _.chain(route.pathFromRoot).map((child: ActivatedRouteSnapshot) => {
  //     if(child.params.id){
  //       id = child.params.id;
  //     }
  //     return !_.isNull(child.routeConfig) ? child.routeConfig.path : null;
  //   }).compact().join('/').value();
  //   let finalPath = path.replace(":id",id);
  //   return finalPath;
  // }
  openContactModal(popupRef){

    this.modalService.open(popupRef, { size: 'lg', windowClass: 'mid-modal-window', });
 }
  openAdvancePayments(popupRef){

  this.modalService.open(popupRef, { size: 'lg', windowClass: 'max-modal-window', });
  }
  openCopayPayments(popupRef){
    
    this.modalService.open(popupRef, { size: 'lg', windowClass: 'mid-modal-window', });
  }
  openPatientLedger(popupRef){
        
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg'  });
  }
  contactAdded(evt){
    if(evt){
      this.shareData.changeContactUpdatedStatus(true);
    }
  }

  openBulkPayments(popupRef){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
  }
  
  openNotes(popupRef){
    this.popupSettings.PopUpmodal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }
  openPatientNotes(popupRef){
    this.popupSettings.PopUpmodal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
  }

  NoteUpdated(event){
    if(event.status){
      this.PatientFollowupNote = event.note;
    }
  }
  subscribeUpdatePatientStatus(){
    this.updatedPatientStatusSubscription = this.shareData.updatedPatientPID$.subscribe(pid=>{
      if(pid){
        if(pid == this.pid){
          this.loadPatient();
        }
      }
    });
  }

  openFamilyModal(popupRef){
    this.modalService.open(popupRef, { size: 'lg', windowClass: 'mid-modal-window', });
  }

  familyUpdated(event){

  }
  onToggleChange(evt,id){
  var obj = {
        id : id,
        pid : this.pid,
      }
  if(evt.target.checked){
       obj['status']=1;
  }
  else{
       obj['status']=0;
  }

   this.shareData.showHideLoader('show');
    this.patientService.DeletePatientAlert(obj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){ 
        this.toastr.success(response.msg);

      }else{
        this.toastr.error(response.msg);

      }
    },err=>{
      this.toastr.error(err.message);
      this.shareData.showHideLoader('hide');


    });
}
  openPatientPayments(popupRef,type){
    this.isPlanBalance = type == 'debit' ? -1 : 1 ;
    this.PaymentPopUpTitle = this.isPlanBalance == -1 ? 'Patient Payments' : 'Insurance Payments';
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
  }
 openInvoicePopup(popupRef){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
  }
  getTooltipTitle(){
    return this.current_practice_id=='165'?'Patient Payment':'Advance Payment';
  }
  isAdmissionDischargeStatusSubscription : Subscription;
  subscribeIsAdmissionDischargeStatus(){
    this.isAdmissionDischargeStatusSubscription = this.shareData.isAdmissionDischargeUpdate$.subscribe(status=>{
      this.isAdmissionDischargeUpdate = status;
      if(this.isAdmissionDischargeUpdate){
        this.loadPatient();
      }
    });
  }
  openEmergencyAccessPopup( popupRef)
   {
    this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
   }
   patientEmergencyAccess(evt){
    this.modalRef.close();
    this.is_patient_restricted=false;
    this.shareData.setCurrentEmergencyAccess(false);
  }
  userPermissionSubscription : Subscription;
  Permissions = {
    show_toggle_for_alerts : false
  }
  getUserPermissionSubscription(){
    this.userPermissionSubscription = this.shareData.userPermissions.subscribe(per=>{
      this.resetPermissions();
      if(per && per['clinical'] && per['clinical']['alerts'] && per['clinical']['alerts']['acknowledge']){
        this.Permissions.show_toggle_for_alerts = true;
      }
    })
  }
  resetPermissions(){
    this.Permissions.show_toggle_for_alerts = false;
  }
  acoStatusUpdated(evt){
    var resetParams = {'pid' : this.pid};
    this.shareData.resetServiceCache(api_params.GET_PATIENT_SUMMARY,false,resetParams);
    
    if(evt.patient_aco_details) {
      this.patient.aco_details = evt.patient_aco_details;
      this.patient.is_aco_patient = evt.patient_aco_details.is_aco_patient;
      this.patient.aco_display_flag = evt.patient_aco_details.aco_display_flag;
    }
    this.shareData.setPatient(this.patient);
  }
}
