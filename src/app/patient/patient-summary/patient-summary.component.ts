import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { BillingService } from 'src/app/Billing/billing.service';
import { SettingService, ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-patient-summary',
  templateUrl: './patient-summary.component.html',
  styleUrls: ['./patient-summary.component.css']
})
export class PatientSummaryComponent implements OnInit {

  public scrollConfig: PerfectScrollbarConfigInterface = {};
  
  paramSubscription;
  pid;
  btnQuickLinksStatus = true;
  @Input('PatientSummaryData') PatientSummaryData = {
    no_of_visits:{
      label: "",
      no_of_charges: "",
      total_charge_amount: ""
    },
    open_to_insurance:{
      label: "",
      no_of_charges: "",
      total_charge_amount: ""
    },
    open_to_patient:{
      label: "",
      no_of_charges: "",
      total_charge_amount: ""
    },
    settled_by_insurance:{
      label: "",
      no_of_charges: "",
      total_charge_amount: ""
    },
    patient_summary_detail:{
      advances:[],
      copay:[],
      settled_by_insurance:[],
      patient_payments:[],
      open_to_insurance:[],
      open_to_patient:[],
      insurance_adjustment:[],
      patient_adjustments:[],
    },
    patient_payments_totals: {
      total_amount_paid:'0.00',
      total_balance:'0.00'
    },
    settled_by_insurance_totals: {
      total_charge_amount:'0.00',
      total_paid:'0.00',
      total_balance:'0.00'
    },
    open_to_insurance_totals: {
      total_charge_amount:'0.00',
      total_paid:'0.00',
      total_balance:'0.00'
    },
    open_to_patient_totals: {
      total_charge_amount:'0.00',
      total_paid:'0.00',
      total_balance:'0.00'
    },
    advance_payments_totals:{
      total_amount_paid:'0.00',
      total_balance:'0.00'
    },
    copay_payments_totals:{
      total_amount_paid:'0.00',
      total_balance:'0.00'
    },
    insurance_adjustment_totals: {
      total_paid:'0.00',
      total_charge_amount:'0.00',
    },
    patient_adjustment_totals: {
      total_paid:'0.00',
    },
    patient_summary_print_btns : {
      advance_payments_print :true,
      copay_payments_print : true,
      patient_payments_print : true,
      insurance_payments_print : true,
      patient_adjustments_print : true,
      insurance_adjustments_print : true,
      open_insurance_print : true,
      open_patient_print : true,
    }
  };
  updatedPatientStatusSubscription : Subscription;
  patientSubscription : Subscription;
  currentPatient = {} as any;
  @Input('view') view = '';
  practice_name = localStorage.getItem('current_practice_name');
  constructor(
    private router: Router, 
    private route : ActivatedRoute , 
    private shareData : ShareDataService,
    private billingService : BillingService,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private modalService : NgbModal
    ) { }

  ngOnInit() {

    this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
      this.pid = param.id;
      //We don't need to callhere because sumaary api
      //is already calling in subscribeUpdatePatientStatus observable.
      if((this.shareData.getCurrentUpdatedPatientPID()!=this.pid) && this.view!='print'){
        this.getPatientSummary();
      }
    });
    this.subscribeUpdatePatientStatus();
    this.getCurrentPatient();

  }

  getPatientSummary(){

      var paramObj = {
        params : {
          pid :  this.pid,
        }
      }
      let selfObj = this;
      this.shareData.showHideLoader('show');
      this.billingService.getPatientSummary(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            this.PatientSummaryData.no_of_visits = response.data['patient_summary'].filter(p=>p.label=='no_of_visits')[0];
            this.PatientSummaryData.open_to_insurance = response.data['patient_summary'].filter(p=>p.label=='open_to_insurance')[0];
            this.PatientSummaryData.open_to_patient = response.data['patient_summary'].filter(p=>p.label=='open_to_patient')[0];
            this.PatientSummaryData.settled_by_insurance = response.data['patient_summary'].filter(p=>p.label=='settled_by_insurance')[0];

            this.PatientSummaryData.patient_summary_detail.advances = response.data['patient_summary_detail']['advances'];
            this.PatientSummaryData.patient_summary_detail.copay = response.data['patient_summary_detail']['copay'];
            this.PatientSummaryData.patient_summary_detail.settled_by_insurance = response.data['patient_summary_detail']['settled_by_insurance'];
            this.PatientSummaryData.patient_summary_detail.patient_payments = response.data['patient_summary_detail']['patient_payments'];
            this.PatientSummaryData.patient_summary_detail.open_to_insurance = response.data['patient_summary_detail']['open_to_insurance'];
            this.PatientSummaryData.patient_summary_detail.open_to_patient = response.data['patient_summary_detail']['open_to_patient'];
            selfObj.PatientSummaryData.patient_summary_detail.insurance_adjustment = response.data['patient_summary_detail']['insurance_adjustment']?response.data['patient_summary_detail']['insurance_adjustment']:[];
            selfObj.PatientSummaryData.patient_summary_detail.patient_adjustments = response.data['patient_summary_detail']['patient_adjustments']?response.data['patient_summary_detail']['patient_adjustments']:[];
            this.PatientSummaryData.patient_summary_detail.advances.forEach(element => {
              element['amount'] = element['amount_paid_credit']  > 0 ? element['amount_paid_credit']  : element['amount_paid_debit']; 
            });

            // this.PatientSummaryData.patient_summary_detail.copay.forEach(element => {
            //   element['amount'] = element['amount_paid_credit']  > 0 ? element['amount_paid_credit']  : element['amount_paid_debit']; 
            // });

            this.PatientSummaryData.patient_payments_totals.total_amount_paid = this.parse_float(this.PatientSummaryData.patient_summary_detail.patient_payments.map(x=>x.amount_paid).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.patient_payments_totals.total_balance = this.parse_float(this.PatientSummaryData.patient_summary_detail.patient_payments.map(x=>x.balance).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);

            this.PatientSummaryData.settled_by_insurance_totals.total_charge_amount = this.parse_float(this.PatientSummaryData.patient_summary_detail.settled_by_insurance.map(x=>x.charge_amount).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.settled_by_insurance_totals.total_paid = this.parse_float(this.PatientSummaryData.patient_summary_detail.settled_by_insurance.map(x=>x.paid).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.settled_by_insurance_totals.total_balance = this.parse_float(this.PatientSummaryData.patient_summary_detail.settled_by_insurance.map(x=>x.balance).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);

            this.PatientSummaryData.open_to_insurance_totals.total_charge_amount = this.parse_float(this.PatientSummaryData.patient_summary_detail.open_to_insurance.map(x=>x.charge_amount).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.open_to_insurance_totals.total_paid = this.parse_float(this.PatientSummaryData.patient_summary_detail.open_to_insurance.map(x=>x.paid).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.open_to_insurance_totals.total_balance = this.parse_float(this.PatientSummaryData.patient_summary_detail.open_to_insurance.map(x=>x.balance).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);

            this.PatientSummaryData.open_to_patient_totals.total_charge_amount = this.parse_float(this.PatientSummaryData.patient_summary_detail.open_to_patient.map(x=>x.charge_amount).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.open_to_patient_totals.total_paid = this.parse_float(this.PatientSummaryData.patient_summary_detail.open_to_patient.map(x=>x.paid).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.open_to_patient_totals.total_balance = this.parse_float(this.PatientSummaryData.patient_summary_detail.open_to_patient.map(x=>x.balance).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);

            this.PatientSummaryData.advance_payments_totals.total_amount_paid = this.parse_float(this.PatientSummaryData.patient_summary_detail.advances.map(x=>x.amount).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.advance_payments_totals.total_balance = this.parse_float(this.PatientSummaryData.patient_summary_detail.advances.map(x=>x.balance).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
  
            this.PatientSummaryData.copay_payments_totals.total_amount_paid = this.parse_float(this.PatientSummaryData.patient_summary_detail.copay.map(x=>x.amount).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            this.PatientSummaryData.copay_payments_totals.total_balance = this.parse_float(
            this.PatientSummaryData.patient_summary_detail.copay.filter(item => item.is_payment_voided != '1').map(x => this.parse_float(x.balance)).reduce((a, b) => a + b, 0)).toFixed(2); 
            selfObj.PatientSummaryData.patient_adjustment_totals.total_paid = this.parse_float(this.PatientSummaryData.patient_summary_detail.patient_adjustments.map(x=>x.amount_paid).reduce((a, b) => this.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
            selfObj.PatientSummaryData.insurance_adjustment_totals.total_paid = selfObj.parse_float(selfObj.PatientSummaryData.patient_summary_detail.insurance_adjustment.map(x=>x.paid).reduce((a, b) => selfObj.parse_float(a ) + selfObj.parse_float(b), 0)).toFixed(2);        
            selfObj.PatientSummaryData.insurance_adjustment_totals.total_charge_amount = selfObj.parse_float(selfObj.PatientSummaryData.patient_summary_detail.insurance_adjustment.map(x=>x.charge_amount).reduce((a, b) => selfObj.parse_float(a ) + this.parse_float(b), 0)).toFixed(2);
          }
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  }
  
  
  parse_float(a)
  {
    if(!isNaN(a))
       return parseFloat(a);
    else
       return 0;
  }

  ngOnDestroy(){
    if(this.paramSubscription)
       this.paramSubscription.unsubscribe();

    if(this.updatedPatientStatusSubscription){
      this.updatedPatientStatusSubscription.unsubscribe();
    }
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
  }
  subscribeUpdatePatientStatus(){
    this.updatedPatientStatusSubscription = this.shareData.updatedPatientPID$.subscribe(pid=>{
      if(pid){
        if(pid == this.pid){
          this.getPatientSummary();
        }
      }
    });
  }
  openPrintPopup(popupRef,printBtnRef){
    if(this.view!='print'){
      this.modalService.open(popupRef,{size:'lg'}).result.then(()=>{
        this.view = '';
      }).catch(()=>{
        this.view = '';
      });
    }
    setTimeout(() => {
      printBtnRef.click();
    }, 200);
  }
  getCurrentPatient(){
    this.patientSubscription = this.shareData.currentPatient.subscribe(res=>{
      this.currentPatient = res;
      console.log('summary patient:',this.currentPatient);
    });
 }
}
