import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from 'src/app/Billing/billing.service';
import { PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { Observable, of, Subject} from 'rxjs';
import { debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { NgSelectComponent } from '@ng-select/ng-select';
import { Router } from '@angular/router';
@Component({
  selector: 'app-bulk-payments-creation',
  templateUrl: './bulk-payments-creation.component.html',
  styleUrls: ['./bulk-payments-creation.component.css']
})
export class BulkPaymentsCreationComponent implements OnInit, OnDestroy {

  constructor(
    private modalService : NgbModal,
    private fb: FormBuilder,
    private shareData : ShareDataService,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private billingService : BillingService,
    public router : Router ,
    private patientService : PatientService,
  ) { }

  @Input('currentPatient') currentPatient = null;
  popupSettings:any = {view:'popup'};
  paymentDefaults:any=null;
  patientValueChanges : boolean = false;
  updatedPatient = null;
  formSubmitted  = false;
  PatientDOS = [];
  patientSubscription;
  select_patient = "";
  chargeId="";
  paymentForm = this.fb.group({
    id: ['', []],
    pid: [''],
    patient_name: [null,[Validators.required]],
    dos: [null, [Validators.required]],
    claim_no: [null,[Validators.required]],
  });

  public get form() {
    return this.paymentForm.controls;
  }

  ngOnInit() {
    if(this.currentPatient){
        let name=this.currentPatient.full_name?this.currentPatient.full_name:this.currentPatient.name
        this.form.pid.setValue(this.currentPatient.id);
        this.form.patient_name.setValue(name);
        this.form.claim_no.setValue(name);
    }

    // set patient Subscription
    this.patientSubscription =  this.form.pid.valueChanges.subscribe(patient => {
      if(patient){      
        this.getPatientCharges();
      }
      else{
        this.PatientDOS = [];
      }
    });
    this.loadClaimNoPatientSearch();
  }


  ApplyDefaults(){

    this.formSubmitted = true;
    if(this.paymentForm.valid){
      this.formSubmitted = false;
      var paramObj = {
        params : {
        }
      }
      this.shareData.showHideLoader('show');
      this.settingService.getPatientPaymentsDefaults(paramObj).subscribe(res=>{
          this.shareData.showHideLoader('hide');
          var response = res['response'];
          if(response.code==0 && response.data && response.data.length>0){
            this.paymentDefaults = response.data[0];
          }
          else{
            this.toasterService.error(response.msg);
          }
      },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
      });
    }
  }


  selectedPatient(obj){
    let name=obj.full_name?obj.full_name:obj.name;
    if(obj){
      this.form.pid.setValue(obj.pid);
      this.form.claim_no.setValue(name);
    }else{
      this.form.pid.setValue('');
      this.form.claim_no.setValue(null);
      this.form.dos.setValue(null);
      this.chargeId='';
    }
    this.claimDosDate=null;
  }

  onDOSChange(event)
  {
      this.chargeId = event;
  }

  getPatientCharges(){

    var paramObj = {
      params : {
        page : 1,
        start : '0',
        limit : 100,
        response : 'detailed',
        is_payments_info_required : '1',
        pid:this.form.pid.value
      }
    }

    this.select_patient = this.form.pid.value;
    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.PatientDOS = [];
      if(response.code==0){
        if(response.data){
          this.PatientDOS = response.data;
          if(this.claimDosDate){
            let data=response.data.filter(data=>data.dos_date==this.claimDosDate);
            this.form.dos.setValue(data[0].id);
            this.chargeId=data[0].id?data[0].id:"";
          }
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });

  }

  openPatientPopup(popupRef){
    this.popupSettings.patient = this.paymentForm.get('pid').value;
    this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.popupSettings.modal.result.then(popupRes=>{
    });
  }

  patientAdded(event){
    console.log('Patient Added:;:',event);
    this.popupSettings.modal.close('patient_added');
    if(event){
      this.updatedPatient = {id :event.pid , name : event.full_name?event.full_name: event.fname +" "+event.lname};
      this.form.pid.setValue(event.pid);
      this.form.claim_no.setValue(event.full_name?event.full_name: event.fname +" "+event.lname)
    }
  
  }


  openBulkPaymentDefaults(popupRef){
   this.popupSettings.modelRef =  this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window', keyboard : false,size:"lg"});
   this.popupSettings.modelRef.result.then(popupRes=>{
   });

  }

  ngOnDestroy(){
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
  }

  /***********************************************
   Patient Search with Claim No on Payments
   ***********************************************/
   claimNoPatients$: Observable<any[]>;
   claimNoPatientLookup$ = new Subject<string>();
   claimNoPatientLoading = false;
   claimNoOpenDropdown : boolean = false;
   claimDosDate:any=null;
   private loadClaimNoPatientSearch() {        
     this.claimNoPatients$ =  this.claimNoPatientLookup$.pipe(
       debounceTime(200),
       distinctUntilChanged(),
       switchMap(
         term=>
         this.getClaimNoPatientList(term)
       )
      ) 
   }
   onClaimNoBlurPatient(selectRef : NgSelectComponent){
     let control:any = this.form.claim_no;
      if(!control.value){
        control.reset();
        this.claimNoPatientLoading = false;
      }
     this.claimNoOpenDropdown = false;
     this.claimNoPatientLookup$.next(null);
     selectRef.filterValue = null;
   }
   getClaimNoPatientList(key){
     if(key){
       if(key.length>=3){
         this.claimNoPatientLoading = true
         var paramObj = {
           params:{
           keyword : key,
           filter: 'ccm_practice_patient',
         }}
         var result = this.patientService.getPatientLWithClaimNoSearch(paramObj);
         return result.pipe(map(res=>{
           this.claimNoPatientLoading = false;
           var data = res['response']['data'];
           if(data){
             if(data.length>0){
               this.claimNoOpenDropdown = true;
             }
           }
           return res['response']['data']
         }))
       }else{
         return of([]);
       }
     }else{
       return of([]);
     }
   }
   onClaimNoSelectPatient(selectRef : NgSelectComponent,patient){
    if(patient && patient.pid){
        this.claimNoOpenDropdown = false;
        this.form.pid.setValue(patient.pid);
        this.claimDosDate=patient.dos_date?patient.dos_date:null;
        this.form.patient_name.setValue(patient.full_name);
        this.form.claim_no.setValue(patient.full_name);
    }
  }
  onClear(){
    this.claimNoPatientLookup$.next('');
    this.form.pid.setValue('');
    this.form.patient_name.setValue(null);
    this.form.claim_no.setValue(null);
    this.form.dos.setValue(null);
    this.chargeId='';
    this.claimDosDate=null;
  }
 /*************************************************** */
}
