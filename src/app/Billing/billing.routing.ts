import { AddChargeComponent } from "./Charges/add-charge/add-charge.component";
import { ChargeListingComponent } from "./Charges/charge-listing/charge-listing.component";
import { ESuperBillListingComponent } from "./eSuperBills/esuper-bill-listing/esuper-bill-listing.component";
import { AddEsuperBillComponent } from "./eSuperBills/add-esuper-bill/add-esuper-bill.component";
import { UnchargedAppointmentListingComponent } from "./Uncharged-Appointments/uncharged-appointment-listing/uncharged-appointment-listing.component";
import { PatientPaymentListingComponent } from "./Patient-Payments/patient-payment-listing/patient-payment-listing.component";
import { AddPatientPaymentComponent } from "./Patient-Payments/add-patient-payment/add-patient-payment.component";
import { ElectronicClaimsListingComponent } from "./Electronic-Claims/electronic-claims-listing/electronic-claims-listing.component";
import { SubmittedLogClaimListingComponent } from "./Submitted-Log-Claim/submitted-log-claim-listing/submitted-log-claim-listing.component";
import { SubmittedLogClaimDetailComponent } from "./Submitted-Log-Claim/submitted-log-claim-detail/submitted-log-claim-detail.component";
import { IncompleteClaimsComponent } from "./Electronic-Claims/incomplete-claims/incomplete-claims.component";
import { ClaimFilesComponent } from "./Electronic-Claims/claim-files/claim-files.component";
import { CleanClaimsComponent } from "./Electronic-Claims/clean-claims/clean-claims.component";
import { RejectedClaimsListingComponent } from "./Rejected-Claims/rejected-claims-listing/rejected-claims-listing.component";
import { RebillRequiredClaimsListingComponent } from "./Rebill-Required-Claims/rebill-required-claims-listing/rebill-required-claims-listing.component";
import { MissingResponsesClaimsListingComponent } from "./Missing-Responses-Claims/missing-responses-claims-listing/missing-responses-claims-listing.component";
import { PaymentOverdueClaimsListingComponent } from "./Payment-Overdue-Claims/payment-overdue-claims-listing/payment-overdue-claims-listing.component";
import { FinancialSummaryComponent } from "./Financial-Summary/financial-summary/financial-summary.component";
import { RejectedClaimDetailComponent } from "./Rejected-Claims/rejected-claim-detail/rejected-claim-detail.component";
import { EraComponent } from "./ERA/era/era.component";
import { EraPendingComponent } from "./ERA/era-pending/era-pending.component";
import { EraPostedComponent } from "./ERA/era-posted/era-posted.component";
import { EraProblemListComponent } from "./ERA/era-problem-list/era-problem-list.component";
import { EobDetailComponent } from "./ERA/eob-detail/eob-detail.component";
import { PatientStatementListingComponent } from "./Patient-Statement/patient-statement-listing/patient-statement-listing.component";
import { PatientStatementPendingComponent } from "./Patient-Statement/patient-statement-pending/patient-statement-pending.component";
import { PatientStatementSubmitedComponent } from "./Patient-Statement/patient-statement-submited/patient-statement-submited.component";
import { PatientStatementInvoiceComponent } from "./Patient-Statement/patient-statement-invoice/patient-statement-invoice.component";
import { ProfessionalElectronicClaimTabsComponent } from "./Electronic-Claims/professional-electronic-claim-tabs/professional-electronic-claim-tabs.component";
import { DentalElectronicClaimTabsComponent } from "./Electronic-Claims/dental-electronic-claim-tabs/dental-electronic-claim-tabs.component";
import { RebillProfessionalClaimsComponent } from "./Rebill-Required-Claims/rebill-professional-claims/rebill-professional-claims.component";
import { RebillDentalClaimsComponent } from "./Rebill-Required-Claims/rebill-dental-claims/rebill-dental-claims.component";
import { MissingProfessionalClaimsComponent } from "./Missing-Responses-Claims/missing-professional-claims/missing-professional-claims.component";
import { MissingDentalClaimsComponent } from "./Missing-Responses-Claims/missing-dental-claims/missing-dental-claims.component";
import { DentalGuard } from "../shared/guards/dental.guard";
import { PaymentBatchListingComponent } from "./Payment-Batches/payment-batch-listing/payment-batch-listing.component";
import { AddPaymentBatchComponent } from "./Payment-Batches/add-payment-batch/add-payment-batch.component";
import { AcceptedClaimsListingComponent } from "./Accepted-Claims/accepted-claims-listing/accepted-claims-listing.component";
import { PaperCleanClaimsComponent } from "./Paper-Claims/paper-clean-claims/paper-clean-claims.component";
import { PatientStatementUploadComponent } from "./Patient-Statement/patient-statement-upload/patient-statement-upload.component";
import { DenialClaimsListingComponent } from "./Denied/Claimsv2/denial-claims-listing/denial-claims-listing.component";
import { DenialProfessionalClaimsComponent } from "./Denied/Claimsv2/denial-professional-claims/denial-professional-claims.component";
import { DenialDentalClaimsComponent } from "./Denied/Claimsv2/denial-dental-claims/denial-dental-claims.component";
import { EraDeniedComponent } from "./ERA/era-denied/era-denied.component";
import { InstitutionalElectronicClaimTabsComponent } from "./Electronic-Claims/institutional-electronic-claim-tabs/institutional-electronic-claim-tabs.component";
import { RebillInstitutionalClaimsComponent } from "./Rebill-Required-Claims/rebill-institutional-claims/rebill-institutional-claims.component";
import { MissingInstitutionalClaimsComponent } from "./Missing-Responses-Claims/missing-institutional-claims/missing-institutional-claims.component";
import { DenialClaimsPendingComponent } from "./Denied/Claimsv2/denial-claims-pending/denial-claims-pending.component";
import { DenialClaimsResolvedComponent } from "./Denied/Claimsv2/denial-claims-resolved/denial-claims-resolved.component";
import { DenialClaimsHistoryComponent } from "./Denied/Claimsv2/denial-claims-history/denial-claims-history.component";
import { DenialInstitutionalClaimComponent } from "./Denied/Claimsv2/denial-institutional-claim/denial-institutional-claim.component";
import { EraPlbComponent } from "./ERA/era-plb/era-plb.component";
import { InstitutionalGuard } from "../shared/guards/institutional.guard";
import { ViewFeeScheduleListingComponent } from "./View-Fee-Schedule/view-fee-schedule-listing/view-fee-schedule-listing.component";
import { AddFeeScheduleComponent } from "../application-settings/Payment-Setup/Fee-Schedule/add-fee-schedule/add-fee-schedule.component";
import { EncounterListingComponent } from "./Encounters/encounter-listing/encounter-listing.component";
import { CcmClaimsComponent } from "./Electronic-Claims/ccm-claims/ccm-claims.component";
import { HoldClaimsListingComponent } from "./Hold-Claims/hold-claims-listing/hold-claims-listing.component";
import { BulkWriteOffsComponent } from "./Electronic-Claims/bulk-write-off/bulk-write-offs/bulk-write-offs.component";
import { AddendedEncounterListingComponent } from "./Encounters/addended-encounter-listing/addended-encounter-listing.component";
import { ProviderNotesComponent } from "./Encounters/provider-notes/provider-notes.component";
import { OverPaymentClaimsListingComponent } from "./over-payment-claims-listing/over-payment-claims-listing.component";



export const BillingRoutes = [
  { path: 'edit-charge', component: AddChargeComponent,data:{title:'Edit Charge'} },
  { path: 'add-charge', component: AddChargeComponent,data:{title:'Add Charge'} },
  { path: 'add-institutional-charge',canActivate:[InstitutionalGuard], component: AddChargeComponent,data:{title:'Add Institutional Charge',isInstitutionalCharge : true} },
  { path: 'edit-institutional-charge',canActivate:[InstitutionalGuard], component: AddChargeComponent,data:{title:'Edit Institutional Charge',isInstitutionalCharge : true} },
  { path: 'create-charge', component: AddChargeComponent,data:{title:'Add Charge'} },
  { path: 'charges', component: ChargeListingComponent,data:{title:'Charges'} },
  { path: 'edit-esuperbill',component:AddEsuperBillComponent,data:{title:'Edit eSuperBill'}},
  { path: 'view-esuperbill',component:AddEsuperBillComponent,data:{title:'View eSuperBill',action:'View'}},
  { path: 'add-esuperbill',component:AddEsuperBillComponent,data:{title:'Add eSuperBill'}},
  { path: 'esuperbills',component:ESuperBillListingComponent,data:{title:'eSuperBills'}},
  { path: 'uncharged-appointments',component:UnchargedAppointmentListingComponent,data:{title:'Uncharged Appointments'}},
  { path: 'patient-payments',component: PatientPaymentListingComponent,data:{title:'Payments'}},
  { path: 'invoice', component: PatientStatementInvoiceComponent, data: { title: 'invoice', key: 'invoice' } },
  { path: 'encounters', component: EncounterListingComponent, data: { title: 'Encounters'} },
  { path: 'addended-encounters', component: AddendedEncounterListingComponent, data: { title: 'Addended Encounters'} },
  { path: 'provider-notes',component: ProviderNotesComponent,data:{title:'Provider Notes'}},
  { path: 'patient-payment',component: AddPatientPaymentComponent,data:{title:'Payment'}},
  // { path: 'add-patient-payment',component: AddPatientPaymentComponent,data:{title:'Add Patient Payment'}},
  // { path: 'edit-patient-payment',component: AddPatientPaymentComponent,data:{title:'Edit Patient Payment'}},
  /****************************************************************
      Electronic Claims Routes If Dental is disabled
   ***************************************************************/
  { path: 'electronic-claims', data: { title: 'New Claims' }, 
      component: ElectronicClaimsListingComponent, children: [
        { path: '', redirectTo: 'clean', pathMatch: 'full' },
        { path: 'clean', component: CleanClaimsComponent, data: { title: 'Clean', key: 'clean' } },
        { path: 'incomplete', component: IncompleteClaimsComponent, data: { title: 'Incomplete', key: 'incomplete' } },
        { path: 'claim-files', component: ClaimFilesComponent, data: { title: 'Claim Files', key: 'claim-files' } },
      ]
  },

  /****************************************************************
      Electronic Claims Routes If Dental is Enabled
   ***************************************************************/
  { path: 'electronic-claims', data: { title: 'New Claims' }, children: [
        { path : '',redirectTo:'professional',pathMatch:'full'},
        { path: 'professional', component: ProfessionalElectronicClaimTabsComponent, data: { title: 'Professional', key: 'professional-clean' },children:[
          { path: '', redirectTo: 'clean', pathMatch: 'full' },
          { path: 'clean', component: CleanClaimsComponent, data: { title: 'Clean', key: 'clean' } },
          { path: 'incomplete', component: IncompleteClaimsComponent, data: { title: 'Incomplete', key: 'incomplete' } },
          { path: 'claim-files', component: ClaimFilesComponent, data: { title: 'Claim Files', key: 'claim-files' } },
        ]},
        { canActivate:[DentalGuard]  , path: 'dental',component:DentalElectronicClaimTabsComponent, data: { title: 'Dental', key: 'dental-clean' },children:[
          { path: '', redirectTo: 'clean', pathMatch: 'full' },
          { path: 'clean', component: CleanClaimsComponent, data: { title: 'Clean', key: 'clean' } },
          { path: 'incomplete', component: IncompleteClaimsComponent, data: { title: 'Incomplete', key: 'incomplete' } },
          { path: 'claim-files', component: ClaimFilesComponent, data: { title: 'Claim Files', key: 'claim-files' } },
        ]},
        { canActivate:[InstitutionalGuard], path: 'institutional',component:InstitutionalElectronicClaimTabsComponent, data: { title: 'Institutional', key: 'institutional-clean' },children:[
          { path: '', redirectTo: 'clean', pathMatch: 'full' },
          { path: 'clean', component: CleanClaimsComponent, data: { title: 'Clean', key: 'clean' } },
          { path: 'incomplete', component: IncompleteClaimsComponent, data: { title: 'Incomplete', key: 'incomplete' } },
          { path: 'claim-files', component: ClaimFilesComponent, data: { title: 'Claim Files', key: 'claim-files' } },
        ]},
        { path: 'ccm-claims', data: { title: 'CCM' }, component: CcmClaimsComponent, children: [
          { path: '', redirectTo: 'clean', pathMatch: 'full' },
          { path: 'clean', component: CleanClaimsComponent, data: { title: 'Clean', key: 'clean' } },
          { path: 'incomplete', component: IncompleteClaimsComponent, data: { title: 'Incomplete', key: 'incomplete' } },
          { path: 'claim-files', component: ClaimFilesComponent, data: { title: 'Claim Files', key: 'claim-files' } },
        ]},
    ]
  },
  /****************************************************************
      Paper Claims Routes If Dental is disabled
   ***************************************************************/
  { path: 'paper-claims', data: { title: 'New Claims' }, 
      component: PaperCleanClaimsComponent, children: [
        { path: '', redirectTo: 'clean', pathMatch: 'full' },
        { path: 'clean', component: PaperCleanClaimsComponent, data: { title: 'Clean', key: 'clean' } },
      ]
  },
  /****************************************************************
      Paper Claims Routes If Dental is Enabled
   ***************************************************************/
  { path: 'paper-claims', data: { title: 'New Claims' }, children: [
      { path : '',redirectTo:'professional',pathMatch:'full'},
      { path: 'professional', component: PaperCleanClaimsComponent, data: { title: 'Professional', key: 'paper-professional-clean' }},
      { canActivate:[DentalGuard]  , path: 'dental',component:PaperCleanClaimsComponent, data: { title: 'Dental', key: 'paper-dental-clean' }},
      { canActivate:[InstitutionalGuard],path: 'institutional', component: PaperCleanClaimsComponent, data: { title: 'Institutional', key: 'paper-institutional-clean' }},
  ]},
  { path: 'paper-submission-log',component: SubmittedLogClaimListingComponent,data:{title:'Paper Submission Log'}},
  { path: 'era', data: { title: 'ERA' }, 
      component: EraComponent, children: [
        { path: '', redirectTo: 'pending', pathMatch: 'full' },
        { path: 'pending', component: EraPendingComponent, data: { title: 'Pending', key: 'pending' } },
        { path: 'posted', component: EraPostedComponent, data: { title: 'Posted', key: 'posted' } },
        { path: 'problem-list', component: EraProblemListComponent, data: { title: 'Problem List', key: 'problem-list' } },
        { path: 'denied', component: EraDeniedComponent, data: { title: 'Denied', key: 'denied' } },
        { path: 'plb', component: EraPlbComponent, data: { title: 'PLB', key: 'plb' } },
        
      ]
  },
  { path: 'patient-statements', data: { title: 'Patient Statement' }, 
   component: PatientStatementListingComponent, children: [
    { path: '', redirectTo: 'pending', pathMatch: 'full' },
    { path: 'pending', component: PatientStatementPendingComponent, data: { title: 'Pending', key: 'patient-statements/pending' } },
    { path: 'upload', component: PatientStatementUploadComponent, data: { title: 'Upload', key: 'patient-statements/upload' } },
    { path: 'submitted', component: PatientStatementSubmitedComponent, data: { title: 'Submitted', key: 'patient-statements/submitted' } },
  ],
},


  
  { path: 'eob-detail', component: EobDetailComponent, data: { title: 'EOB Details', key: 'problem-list' } },
  { path: 'claim-submission-log',component: SubmittedLogClaimListingComponent,data:{title:'Claim Submission Log'}},
  { path: 'submitted-batch-detail',component: SubmittedLogClaimDetailComponent,data:{title:'Submitted Batch Detail'}},
  { path: 'rejected-claims',component: RejectedClaimsListingComponent,data:{title:'Rejected Claims'}},
  { path: 'rejected-claim-detail',component: RejectedClaimDetailComponent,data:{title:'Rejected Claim Details'}},
  { path: 'rebill-required-claims', data: { title: 'Rebill Required Claims' }, 
    component: RebillRequiredClaimsListingComponent, children: [
      { path: '', redirectTo: 'professional', pathMatch: 'full' },
      { path: 'professional', component: RebillProfessionalClaimsComponent, data: { title: 'Professional', key: 'rebill-required-claims/professional' } },
      { canActivate:[InstitutionalGuard],path: 'institutional', component: RebillInstitutionalClaimsComponent, data: { title: 'Institutional', key: 'rebill-required-claims/institutional' } },
      { canActivate:[DentalGuard]  , path: 'dental', component: RebillDentalClaimsComponent, data: { title: 'Dental', key: 'rebill-required-claims/dental' } },
      
    ]
  },
  { path: 'missing-responses-claims', data: { title: 'Missing Responses Claims' }, 
    component: MissingResponsesClaimsListingComponent, children: [
      { path: '', redirectTo: 'professional', pathMatch: 'full' },
      { path: 'professional', component: MissingProfessionalClaimsComponent, data: { title: 'Professional', key: 'missing-responses-claims/professional' } },
      { canActivate:[InstitutionalGuard],path: 'institutional', component: MissingInstitutionalClaimsComponent, data: { title: 'Institutional', key: 'missing-responses-claims/institutional' } },
      { canActivate:[DentalGuard]  , path: 'dental', component: MissingDentalClaimsComponent, data: { title: 'Dental', key: 'missing-responses-claims/dental' } },
      
    ]
  },
  { path: 'denied-claims', data: { title: 'Denied Claims' }, 
      component: DenialClaimsListingComponent, children: [
        { path: '', redirectTo: 'professional/pending', pathMatch: 'full' },
        { path: 'professional', component: DenialProfessionalClaimsComponent, data: { title: 'Professional', key: 'denied-claims/professional' },children:[
          { path: 'pending', component: DenialClaimsPendingComponent, data: { title: 'Pending', key: 'denied-claims/professional/pending' } },
          { path: 'resolved', component: DenialClaimsResolvedComponent, data: { title: 'Resolved', key: 'denied-claims/professional/resolved' } },
          { path: 'history', component: DenialClaimsHistoryComponent, data: { title: 'History', key: 'denied-claims/professional/history' } },
        ] },
        { canActivate:[DentalGuard]  , path: 'dental', component: DenialDentalClaimsComponent, data: { title: 'Dental', key: 'denied-claims/dental' }, children:[
          { path: '', redirectTo: 'pending', pathMatch: 'full' },
          { path: 'pending', component: DenialClaimsPendingComponent, data: { title: 'Pending', key: 'denied-claims/dental/pending' } },
          { path: 'resolved', component: DenialClaimsResolvedComponent, data: { title: 'Resolved', key: 'denied-claims/dental/resolved' } },
          { path: 'history', component: DenialClaimsHistoryComponent, data: { title: 'History', key: 'denied-claims/dental/history' } },
        ] },
        { canActivate:[InstitutionalGuard], path: 'institutional', component: DenialInstitutionalClaimComponent, data: { title: 'Institutional', key: 'denied-claims/institutional' },children:[
          { path: '', redirectTo: 'pending', pathMatch: 'full' },
          { path: 'pending', component: DenialClaimsPendingComponent, data: { title: 'Pending', key: 'denied-claims/institutional/pending' } },
          { path: 'resolved', component: DenialClaimsResolvedComponent, data: { title: 'Resolved', key: 'denied-claims/institutional/resolved' } },
          { path: 'history', component: DenialClaimsHistoryComponent, data: { title: 'History', key: 'denied-claims/institutional/history' } },
        ] },
      ]
  },
  { path: 'payment-overdue-claims',component: PaymentOverdueClaimsListingComponent,data:{title:'Payment Overdue Claims'}},
  { path: 'financial-summary',component: FinancialSummaryComponent,data:{title:'Financial Summary'}},
  { path: 'payment-batches',component: PaymentBatchListingComponent, data: { title: 'Payment Batches' }},
  { path: 'add-payment-batch',component: AddPaymentBatchComponent, data: { title: 'Add Payment Batch' }},
  { path: 'edit-payment-batch',component: AddPaymentBatchComponent, data: { title: 'Edit Payment Batch' }},
  { path: 'bulk-write-offs',component: BulkWriteOffsComponent,data:{title:'Bulk Write Offs'}},
  { path: 'accepted-claims',component: AcceptedClaimsListingComponent,data:{title:'Accepted Claims'}},
  { path: 'batch-detail',component: SubmittedLogClaimDetailComponent,data:{title:'Batch Detail'}},
  { path: 'hold-claims',component: HoldClaimsListingComponent,data:{title:'Hold Claims'}},
  { path: 'overpayment-claims',component: OverPaymentClaimsListingComponent,data:{title:'Overpayment Claims'}},

  /**************************************************************************************
                          IF DENTAL IS NOT ENABLED
     ***************************************************************************************/
    
    
  { path: 'fee-schedules', component: ViewFeeScheduleListingComponent,data :{title:'Fee Schedules'}},
  { path: 'view-fee-schedule', component: AddFeeScheduleComponent,data:{title:'View Fee Schedule', action:'View'}},


  /**************************************************************************************
                        IF DENTAL IS ENABLED
    ***************************************************************************************/

  { path: 'fee-schedules',data:{title:'Fee Schedules'},children:[
    { path: '', component: ViewFeeScheduleListingComponent,data:{title:''}},
    { canActivate:[DentalGuard]  , path: 'dental',data:{title:'Dental', action:'isDental'}, children:[
      { path: '', component: ViewFeeScheduleListingComponent,data:{title:'', action:'isDental'}},
      { path: 'view-fee-schedule', component: AddFeeScheduleComponent,data:{title:'View Fee Schedule', action:'View'}},
    ]},
    { path: 'professional',data:{title:'Professional'},children:[
      { path: '', component: ViewFeeScheduleListingComponent,data:{title:''}},
      { path: 'view-fee-schedule', component: AddFeeScheduleComponent,data:{title:'View Fee Schedule', action:'View'}},
    ]},

  ]},
]

