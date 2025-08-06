import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReferralModule } from './referral/referral.module';
import { batchesRoutingModule } from './batches-routing.module';
import { EraLogListingComponent } from './era/era-log-listing/era-log-listing.component';
import { SearchModule } from '../shared';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { PipeModule } from '../shared/pipes/pipe.module';
import { ViewEDIFileModule } from '../shared/components/view-edi-file/view-edi-file.module';
import { ERAModule } from '../Billing/ERA/era.module';
import { BillingModule } from '../Billing/billing.module';
import { FinancialSummaryModule } from '../Billing/Financial-Summary/financial-summary/financial-summary.module';
import { ChargesModule } from '../Billing/Charges/charges.module';
import { ClearingHouseReportComponent } from './clearing-house/clearing-house-report/clearing-house-report.component';
import { ClearingHouseReportDetailComponent } from './clearing-house/clearing-house-report-detail/clearing-house-report-detail.component';
import { PatientsInsurancesModule } from './patients-insurances/patients-insurances.module';
import { PatientsEligibilityModule } from './patients-eligibility/patients-eligibility.module';
import { ClaimSearchComponent } from './claim-search/claim-search.component';
import { ProviderPaymentModule } from './provider-payment/provider-payment.module';
import { EOBDetailModule } from '../Billing/ERA/eob-detail/eob-detail.module';
import { HCFAModule } from '../shared/components/hcfa/hcfa.module';
import { BillingDocumentsModule } from '../Billing/Documents/billing-documents.module';
import { fullNameDirectiveModule } from '../shared/directives/full-name/full-name.directive.module';
import { PatientsInsuranceCoverageModule } from './patients-insurance-coverage/patients-insurance-coverage.module';

@NgModule({
  imports: [
    CommonModule,
    batchesRoutingModule,
    ReferralModule,
    SearchModule,
    NgbModule,
    FormsModule,
    PipeModule,
    ViewEDIFileModule,
    ERAModule,
    BillingModule,
    FinancialSummaryModule,
    ChargesModule,
    PatientsInsurancesModule,
    PatientsEligibilityModule,
    ProviderPaymentModule,
    EOBDetailModule,
    HCFAModule,
    BillingDocumentsModule,
    fullNameDirectiveModule,
    PatientsInsuranceCoverageModule
  ],
  declarations: [EraLogListingComponent, ClearingHouseReportComponent, ClearingHouseReportDetailComponent, ClaimSearchComponent]
})
export class batchesModule { }
