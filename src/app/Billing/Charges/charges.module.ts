import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { TitleBarModule, SearchModule, SpecialitiesModule, ZipModule } from 'src/app/shared';
import { ChargeListingComponent } from './charge-listing/charge-listing.component';
import { AddChargeComponent } from './add-charge/add-charge.component';
import { ProviderModule, ReferringProviderModule, DiagnosisModule, ProceduresModule} from 'src/app/application-settings';
import { CopayModule } from 'src/app/shared/components/copay/copay.module';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { ReferralModule } from '../../batches/referral/referral.module';
import { InsuranceModule } from 'src/app/patient/insurance/insurance.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { DatepickerModule } from 'src/app/shared/components/datepicker/datepicker.module';
import { GenerateClaimModule } from 'src/app/shared/components/generate-claim/generate-claim.module';
import { ViewEDIFileModule } from 'src/app/shared/components/view-edi-file/view-edi-file.module';
import { ChargeDentalProcedureComponent } from './charge-dental-procedure/charge-dental-procedure.component';
import { ToothChartComponent } from './tooth-chart/tooth-chart.component';
import { FollowUpModule } from '../FollowUp/follow-up.module';
import { HCFAModule } from 'src/app/shared/components/hcfa/hcfa.module';
import { ClaimDetailComponent } from './claim-detail/claim-detail.component';
import { icdsProceduresModule } from 'src/app/shared/components/icds-procedures/icds-procedures.module';
import { VoidRefundPaymentModule } from 'src/app/shared/components/online-payment/void-refund-payment/void-refund-payment.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { FinancialSummaryModule } from '../Financial-Summary/financial-summary/financial-summary.module';
import { ChargeCptDetailModule } from 'src/app/shared/components/charge-cpt-detail/charge-cpt-detail.module';
import { DeniedFollowUpModule } from '../Denied/FollowUp/denied-followup.module';
import { BulkCreationModule } from '../Bulk-charges-eSuperbills/bulk-creation.module';
import { ChargeProcedureModule } from './charge-procedure/charge-procedure.module';
import { ESuperbillTemplateModule } from './esuperbill-template/esuperbill-template.module';
import { PatientLedgerComponent } from '../Patient-Ledger/patient-ledger.component';
import { PatientLedgerAccountsComponent } from '../Patient-Ledger/patient-ledger-accounts/patient-ledger-accounts.component';
import { LedgerPrintComponent } from '../Patient-Ledger/ledger-print/ledger-print.component';
import { NgxPrintModule } from 'ngx-print';
import { AddPatientPaymentModule } from '../Patient-Payments/add-patient-payment.module';
import { PatientsEligibilityModule } from 'src/app/batches/patients-eligibility/patients-eligibility.module';
import { PracticeBasedControlsModule } from 'src/app/shared/directives/practice-based-controls/practice-based-controls.module';
import { Ub04SetupModule } from 'src/app/application-settings/UB-04-Setup/ub-04-setup.module';
import { ICD10ProceduresModule } from 'src/app/application-settings/Code-Setup/ICD10-Procedures/icd10-procedures.module';
import { DenialClaimsListingComponent } from '../Denied/Claimsv2/denial-claims-listing/denial-claims-listing.component';
import { DenialClaimsPendingComponent } from '../Denied/Claimsv2/denial-claims-pending/denial-claims-pending.component';
import { DenialDentalClaimsComponent } from '../Denied/Claimsv2/denial-dental-claims/denial-dental-claims.component';
import { DenialClaimsResolvedComponent } from '../Denied/Claimsv2/denial-claims-resolved/denial-claims-resolved.component';
import { DenialProfessionalClaimsComponent } from '../Denied/Claimsv2/denial-professional-claims/denial-professional-claims.component';
import { DenialClaimsHistoryComponent } from '../Denied/Claimsv2/denial-claims-history/denial-claims-history.component';
import { DeniedAdditionalDetailComponent } from '../Denied/Claims/denied-additional-detail/denied-additional-detail.component';
import { DenialClaimsComponent } from '../Denied/Claimsv2/denial-claims/denial-claims.component';
import { DeniedClaimsComponent } from '../Denied/Claims/denied-claims/denied-claims.component';
import { DeniedAssigneeToComponent } from '../Denied/Claims/denied-assignee-to/denied-assignee-to.component';
import { DenialBulkOperationComponent } from '../Denied/Claimsv2/denial-bulk-operation/denial-bulk-operation.component';
import { EOBDetailModule } from '../ERA/eob-detail/eob-detail.module';
import { DenialInstitutionalClaimComponent } from '../Denied/Claimsv2/denial-institutional-claim/denial-institutional-claim.component';
import { BillingDocumentsModule } from '../Documents/billing-documents.module';
import { SplitChargeComponent } from './split-charge/split-charge.component';
import { AmountFormatDirectiveModule } from 'src/app/shared/directives/amount-format.directive/amount-format.directive.module';
import { eSuperbillReviewModule } from 'src/app/shared/components/eSuperbill-review/eSuperbill-review.module';
import { NgbModalDraggableModule } from 'ngb-modal-draggable';
import { DndModule } from 'ngx-drag-drop';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';
import { SyncBillingChargeInsuranceModule } from 'src/app/shared/components/sync-billing-charge-insurance/sync-billing-charge-insurance.module';
import { AuditLogsModule } from 'src/app/application-settings/Application-Setup/Audit-Logs/audit-logs.module';
import { UserTaskModule } from 'src/app/shared/components/task-popup/user-task.module';
import { PatientDetailPopupModule } from 'src/app/shared/components/patient-detail-popup/patient-detail-popup.module';
@NgModule({
  imports: [
    CommonModule,
    ReferralModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    TitleBarModule,
    SearchModule,
    SpecialitiesModule,
    ZipModule,
    NgSelectModule,
    DemographicsModule,
    ProviderModule,
    ReferringProviderModule,
    DiagnosisModule,
    CopayModule,
    ProceduresModule,
    InsuranceModule,
    // PlanModule, //Export from Referral Module that's why commented
    // LocationModule,
    ScrollToFirstInvalidModule,
    // AdvanceSearchTemplateModule, //Export from Referral Module that's why commented
    PipeModule,
    DatepickerModule,
    GenerateClaimModule,
    ViewEDIFileModule,
    FollowUpModule,
    HCFAModule,
    icdsProceduresModule,
    VoidRefundPaymentModule,
    PerfectScrollbarModule,
    FinancialSummaryModule,
    PerfectScrollbarModule,
    ChargeCptDetailModule,
    DeniedFollowUpModule,
    BulkCreationModule,
    ChargeProcedureModule,
    ESuperbillTemplateModule,
    NgxPrintModule,
    AddPatientPaymentModule,
    PatientsEligibilityModule,
    PracticeBasedControlsModule,
    Ub04SetupModule,
    ICD10ProceduresModule,
    EOBDetailModule,
    BillingDocumentsModule,
    AmountFormatDirectiveModule,
    eSuperbillReviewModule,
    NgbModalDraggableModule,
    DndModule,
    fullNameDirectiveModule,
    ListOptionsDropdownModule,
    SyncBillingChargeInsuranceModule,
    AuditLogsModule,
    UserTaskModule,
    PatientDetailPopupModule
  ],
  declarations: [
    ChargeListingComponent,
    AddChargeComponent,
    ChargeDentalProcedureComponent,
    ToothChartComponent,
    ClaimDetailComponent,
    PatientLedgerComponent,
    PatientLedgerAccountsComponent,
    LedgerPrintComponent,
    DeniedClaimsComponent,
    DeniedAdditionalDetailComponent, DeniedAssigneeToComponent,
    DenialClaimsListingComponent, DenialDentalClaimsComponent, DenialProfessionalClaimsComponent, DenialClaimsComponent, DenialBulkOperationComponent,
    DenialClaimsPendingComponent, DenialClaimsResolvedComponent, DenialClaimsHistoryComponent,DenialInstitutionalClaimComponent,SplitChargeComponent
  ],
  exports: [AddChargeComponent,PatientLedgerComponent,PatientLedgerAccountsComponent,LedgerPrintComponent,ClaimDetailComponent,DemographicsModule,FormsModule,ReactiveFormsModule,PipeModule,RouterModule,NgxMaskModule,NgbModule],
})
export class ChargesModule { }
