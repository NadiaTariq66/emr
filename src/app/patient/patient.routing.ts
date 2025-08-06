import { PatientDashboardComponent } from "./patient-dashboard/patient-dashboard.component";
import { PatientSummaryComponent } from "./patient-summary/patient-summary.component";
import { ProfileComponent } from "./profile/profile.component";
import { PatientContactsComponent } from './profile/patient-contacts/patient-contacts.component';
import { ConsentsComponent } from "./profile/consents/consents.component";
// import { BillingComponent } from '../common';
import { ClinicalComponent } from '../common';
import { PatientListingComponent } from "./demographics/patient-listing/patient-listing.component";
import { DemographicsComponent } from "./demographics/demographics.component";
import { InsuranceComponent } from "./insurance/insurance.component";
import { ReferralListingComponent } from "../batches/referral/referral-listing/referral-listing.component";
import { AddReferralComponent } from "../batches/referral/add-referral/add-referral.component";
import { PatientBillingComponent } from "./patient-billing/patient-billing.component";
import { ESuperBillComponent } from "../shared/components/charge-capture/e-super-bill/e-super-bill.component";
import { ESuperBillListingComponent } from "../Billing/eSuperBills/esuper-bill-listing/esuper-bill-listing.component";
import { AddEsuperBillComponent } from "../Billing/eSuperBills/add-esuper-bill/add-esuper-bill.component";
import { AddChargeComponent } from "../Billing/Charges/add-charge/add-charge.component";
import { ChargeListingComponent } from "../Billing/Charges/charge-listing/charge-listing.component";
import { AddPatientPaymentComponent } from "../Billing/Patient-Payments/add-patient-payment/add-patient-payment.component";
import { PatientPaymentListingComponent } from "../Billing/Patient-Payments/patient-payment-listing/patient-payment-listing.component";
import { FinancialSummaryComponent } from "../Billing/Financial-Summary/financial-summary/financial-summary.component";
import { PatientStatementListingComponent } from "../Billing/Patient-Statement/patient-statement-listing/patient-statement-listing.component";
import { PatientStatementPendingComponent } from "../Billing/Patient-Statement/patient-statement-pending/patient-statement-pending.component";
import { PatientStatementSubmitedComponent } from "../Billing/Patient-Statement/patient-statement-submited/patient-statement-submited.component";
import { PatientStatementUploadComponent } from "../Billing/Patient-Statement/patient-statement-upload/patient-statement-upload.component";
import { AdmissionDischargeListingComponent } from "./admission-discharge/admission-discharge-listing/admission-discharge-listing.component";
import { AddAdmissionDischargeComponent } from "./admission-discharge/add-admission-discharge/add-admission-discharge.component";
import { OnlinePaymentLogsComponent } from "../Billing/Patient-Payments/online-payment-logs/online-payment-logs.component";
import { UnchargedAppointmentListingComponent } from "../Billing/Uncharged-Appointments/uncharged-appointment-listing/uncharged-appointment-listing.component";
import { PatientBatchComponent } from "./patient-batch/patient-batch.component";
import { ClaimSearchComponent } from "../batches/claim-search/claim-search.component";
import { AdmissionComponent } from "./admission-discharge/admission/admission.component";
import { OtherDatesComponent } from "./admission-discharge/other-dates/other-dates.component";
import { NoteListingComponent } from "./notes/note-listing/note-listing.component";
import { BillingDocumentsListComponent } from "../Billing/Documents/billing-documents-list/billing-documents-list.component";
import { TaskListComponent } from "../shared/components/task-popup/task-list/task-list.component";

export const PatientsRoutes = [
  
  { path: 'list', data: { title: 'Patients', key: 'patients' }, component: PatientListingComponent },
  { path: '', data: { title: 'Patient', key: 'patient-dashboard' },
      component: PatientDashboardComponent, children: [
        { path: '', redirectTo: 'summary', pathMatch: 'full' },
        { path: 'summary', component: PatientSummaryComponent, data: { title: 'Summary', key: 'patient-summary' } },
        { path: 'profile', data: { title: 'Profile' }, 
              component: ProfileComponent, children: [
                { path: '', redirectTo: 'demographics', pathMatch: 'full' },
                { path: 'demographics', component: DemographicsComponent, data: { title: 'Demographics', key: 'demographics' } },
                { path: 'insurance', component: InsuranceComponent, data: { title: 'Insurance', key: 'insurance' } },
                { path: 'referrals', component: ReferralListingComponent, data: { title: 'Referrals', key: 'patient_referrals' } },
                { path:'add-referral',component:AddReferralComponent,data:{title:'Add Referral' , key: 'add_patient_referral'}},
                { path:'edit-referral',component:AddReferralComponent,data:{title:'Edit Referral' , key: 'edit_patient_referral'}},
                { path: 'contacts', component: PatientContactsComponent, data: { title: 'Contacts' } },
                { path: 'consents', component: ConsentsComponent, data: { title: 'Consent' } },
                { path: 'admission', data: { title: 'Admission' }, 
                  component: AdmissionComponent, children: [
                      { path: '', redirectTo: 'admission-discharge', pathMatch: 'full' },
                      { path: 'admission-discharge', component: AdmissionDischargeListingComponent, data: { title: 'Admission/Discharge', key: 'admission_discharge' } },
                      { path: 'add-admission', component: AddAdmissionDischargeComponent,data:{title:'Add Admission'} },
                      { path: 'edit-admission', component: AddAdmissionDischargeComponent,data:{title:'Edit Admission'} },
                      { path: 'discharge-admission', component: AddAdmissionDischargeComponent,data:{title:'Discharge Admission'} },
                      { path: 'other-dates',component: OtherDatesComponent,data:{title:'Other Dates'}}
                  ]
                },
                { path: 'notes', component: NoteListingComponent, data: { title: 'Notes' } },
                { path: 'tasks', component: TaskListComponent, data: { title: 'Tasks & Alerts' } },
                { path: 'documents', component: BillingDocumentsListComponent, data: { title: 'Documents' } },
              ]
        },
        { path: 'billing', data: { title: 'Billing' }, 
              component: PatientBillingComponent, children: [
                { path: '', redirectTo: 'esuperbills', pathMatch: 'full' },
                { path: 'uncharged-appointments', component: UnchargedAppointmentListingComponent,data:{title:'Uncharged Appointments'} },
                { path: 'create-uncharged-appointment', component:AddChargeComponent,data:{title:'Add Charge'}},
                { path: 'add-uncharged-appointment', component:AddChargeComponent,data:{title:'Add Charge'}},
                { path: 'esuperbills', component: ESuperBillListingComponent, data: { title: 'eSuperBills', key: 'patient_esuperbills' } },
                { path: 'add-esuperbill', component:AddEsuperBillComponent,data:{title:'Add eSuperBill'}},
                { path: 'add-esuperbill', component:AddEsuperBillComponent,data:{title:'Add eSuperBill'}},
                { path: 'edit-esuperbill', component:AddEsuperBillComponent,data:{title:'Edit eSuperBill'}},
                { path: 'view-esuperbill', component:AddEsuperBillComponent,data:{title:'View eSuperBill',action:'View'}},
                { path: 'charges', component: ChargeListingComponent,data:{title:'Charges'} },
                { path: 'add-charge', component:AddChargeComponent,data:{title:'Add Charge'}},
                { path: 'edit-charge', component: AddChargeComponent,data:{title:'Edit Charge'} },
                { path: 'add-institutional-charge', component: AddChargeComponent,data:{title:'Add Institutional Charge',isInstitutionalCharge : true} },
                { path: 'edit-institutional-charge', component: AddChargeComponent,data:{title:'Edit Institutional Charge',isInstitutionalCharge : true} },
                { path: 'create-charge', component: AddChargeComponent,data:{title:'Add Charge'} },
                { path: 'patient-payment',component: AddPatientPaymentComponent,data:{title:'Payment'}},
                { path: 'payments',component: PatientPaymentListingComponent,data:{title:'Payments'}},
                { path: 'financial-summary',component: FinancialSummaryComponent,data:{title:'Financial Summary'}},
                { path: 'online-payment-logs',component: OnlinePaymentLogsComponent,data:{title:'Online Payment Logs'}},
                { path: 'statements', data: { title: 'Statements' }, 
                  component: PatientStatementListingComponent, children: [
                    { path: '', redirectTo: 'pending', pathMatch: 'full' },
                    { path: 'pending', component: PatientStatementPendingComponent, data: { title: 'Pending', key: 'statements/pending' } },
                    { path: 'upload', component: PatientStatementUploadComponent, data: { title: 'Upload', key: 'statements/upload' } },
                    { path: 'submitted', component: PatientStatementSubmitedComponent, data: { title: 'Submitted', key: 'statements/submitted' } },
                ]},
              ]
        },
        { path: 'batch', data: { title: 'Batch' }, 
          component: PatientBatchComponent, children: [
            { path: '', redirectTo: 'claims-search', pathMatch: 'full' },
            {path:'claims-search',component:ClaimSearchComponent,data:{title:'Claims'}},
          ]
        },
        // { path: 'clinical', data: { title: 'Clinical' }, component: ClinicalComponent,
        //   children: [
        //           { path: '', redirectTo: 'referrals', pathMatch: 'full' },
        //           { path: 'referrals', component: ReferralListingComponent, data: { title: 'Referrals', key: 'referrals' } },
        //           { path:'add-referral',component:AddReferralComponent,data:{title:'Add Referral' , key: 'add referral'}},
        //           { path:'edit-referral',component:AddReferralComponent,data:{title:'Edit Referral' , key: 'edit referral'}},
        //         ]
        // },
      ]
  },

];