import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BillingRoutes as routes } from './billing.routing';
import { NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { SearchModule } from '../shared';
import { ChargesModule } from './Charges/charges.module';
import { eSuperBillsModule } from './eSuperBills/eSuperBills.module';
import { AdvanceSearchTemplatesComponent } from '../shared/components/advance-search-templates/advance-search-templates.component';
import { AdvanceSearchTemplateModule } from '../shared/components/advance-search-templates/advance-search-templates.module';
import { ElectronicClaimModule } from './Electronic-Claims/electronic-claims.module';
import { RejectedClaimsListingComponent } from './Rejected-Claims/rejected-claims-listing/rejected-claims-listing.component';
import { RejectedClaimDetailComponent } from './Rejected-Claims/rejected-claim-detail/rejected-claim-detail.component';
import { RebillRequiredClaimsListingComponent } from './Rebill-Required-Claims/rebill-required-claims-listing/rebill-required-claims-listing.component';
import { PaymentOverdueClaimsListingComponent } from './Payment-Overdue-Claims/payment-overdue-claims-listing/payment-overdue-claims-listing.component';
import { MissingResponsesClaimsListingComponent } from './Missing-Responses-Claims/missing-responses-claims-listing/missing-responses-claims-listing.component';
import { GenerateClaimModule } from '../shared/components/generate-claim/generate-claim.module';
import { ERAModule } from './ERA/era.module';
import { PatientPaymentProcedureModule } from '../shared/components/patient-payment-procedure/patient-payment-procedure.module';
import { PatientStatementModule } from './Patient-Statement/patient-statement.module';
import { FinancialSummaryModule } from './Financial-Summary/financial-summary/financial-summary.module';
import { PatientPaymentModule } from './Patient-Payments/patient-payment.module';
import { RebillProfessionalClaimsComponent } from './Rebill-Required-Claims/rebill-professional-claims/rebill-professional-claims.component';
import { RebillDentalClaimsComponent } from './Rebill-Required-Claims/rebill-dental-claims/rebill-dental-claims.component';
import { RebillClaimsComponent } from './Rebill-Required-Claims/rebill-claims/rebill-claims.component';
import { MissingClaimsComponent } from './Missing-Responses-Claims/missing-claims/missing-claims.component';
import { MissingDentalClaimsComponent } from './Missing-Responses-Claims/missing-dental-claims/missing-dental-claims.component';
import { MissingProfessionalClaimsComponent } from './Missing-Responses-Claims/missing-professional-claims/missing-professional-claims.component';
import { ViewEDIFileModule } from '../shared/components/view-edi-file/view-edi-file.module';
import { PaymentBatchModule } from './Payment-Batches/payment-batch.module';
import { AcceptedClaimsListingComponent } from './Accepted-Claims/accepted-claims-listing/accepted-claims-listing.component';
import { PaperCleanClaimsComponent } from './Paper-Claims/paper-clean-claims/paper-clean-claims.component';
import { HCFAModule } from '../shared/components/hcfa/hcfa.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { ChargeCptDetailModule } from '../shared/components/charge-cpt-detail/charge-cpt-detail.module';
import { EOBDetailModule } from './ERA/eob-detail/eob-detail.module';

import { RebillInstitutionalClaimsComponent } from './Rebill-Required-Claims/rebill-institutional-claims/rebill-institutional-claims.component';
import { MissingInstitutionalClaimsComponent } from './Missing-Responses-Claims/missing-institutional-claims/missing-institutional-claims.component';
import { ViewFeeScheduleListingComponent } from './View-Fee-Schedule/view-fee-schedule-listing/view-fee-schedule-listing.component';
import { FeeScheduleModule } from '../application-settings/Payment-Setup/Fee-Schedule/fee-schedule.module';
import { EncounterListingComponent } from './Encounters/encounter-listing/encounter-listing.component';
import { NgxPrintModule } from 'ngx-print';
import { fullNameDirectiveModule } from '../shared/directives/full-name/full-name.directive.module';
import { SubmittedLogClaimModule } from './Submitted-Log-Claim/submitted-log-claim.module';
import { HoldClaimsListingComponent } from './Hold-Claims/hold-claims-listing/hold-claims-listing.component';
import { FollowUpModule } from './FollowUp/follow-up.module';
import { BulkCreationModule } from './Bulk-charges-eSuperbills/bulk-creation.module';
import { PatientDetailPopupModule } from '../shared/components/patient-detail-popup/patient-detail-popup.module';
import { NoteModule } from './note/note.module';
import { BulkWriteOffsModule } from './Electronic-Claims/bulk-write-off/bulk-write-offs.module';
import { AddendenedEncountersListingModule } from './Encounters/addended-encounter-listing/addendened-encounters-listing.module';
import { OverPaymentClaimsListingComponent } from './over-payment-claims-listing/over-payment-claims-listing.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    NgbModule,
    // RouterModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    ChargesModule,
    eSuperBillsModule,
    ElectronicClaimModule,
    AdvanceSearchTemplateModule,
    GenerateClaimModule,
    ERAModule,
    PatientStatementModule,
    PatientPaymentProcedureModule,
    FinancialSummaryModule,
    PatientPaymentModule,
    ViewEDIFileModule,
    PaymentBatchModule,
    HCFAModule,
    PerfectScrollbarModule,
    ChargeCptDetailModule,
    EOBDetailModule,
    FeeScheduleModule,
    NgxPrintModule,
    fullNameDirectiveModule,
    SubmittedLogClaimModule,
    FollowUpModule,
    BulkCreationModule,
    PatientDetailPopupModule,
    NoteModule,
    BulkWriteOffsModule,
    AddendenedEncountersListingModule
  ],
  entryComponents: [AdvanceSearchTemplatesComponent],
  declarations: [ 
    RejectedClaimsListingComponent, 
    RejectedClaimDetailComponent, 
    RebillRequiredClaimsListingComponent, 
    PaymentOverdueClaimsListingComponent, 
    RebillProfessionalClaimsComponent, RebillDentalClaimsComponent, RebillClaimsComponent, MissingClaimsComponent, MissingDentalClaimsComponent, MissingProfessionalClaimsComponent, 
    MissingResponsesClaimsListingComponent, AcceptedClaimsListingComponent, PaperCleanClaimsComponent,RebillInstitutionalClaimsComponent,MissingInstitutionalClaimsComponent, ViewFeeScheduleListingComponent, EncounterListingComponent, HoldClaimsListingComponent, OverPaymentClaimsListingComponent,
    ],
  exports : [RejectedClaimsListingComponent]
})
export class BillingModule { }
