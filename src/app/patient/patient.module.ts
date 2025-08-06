import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientDashboardComponent } from './patient-dashboard/patient-dashboard.component';
import { PatientsRoutes } from './patient.routing';
import { RouterModule } from '@angular/router';
import { ConsentsComponent } from './profile/consents/consents.component';
import { PatientSummaryComponent } from './patient-summary/patient-summary.component';
import { ProfileComponent } from './profile/profile.component';
import { PatientContactsComponent } from './profile/patient-contacts/patient-contacts.component';
import { ZipModule} from '../shared';
import { NgxMaskModule} from 'ngx-mask';
import { NgbModule } from '../../../node_modules/@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '../../../node_modules/@angular/forms';
import { SearchModule } from '../shared';
import { ProviderModule } from '../application-settings';
import { ReferringProviderModule } from '../application-settings';
import { PipeModule } from '../shared/pipes/pipe.module';
import { PlanModule } from '../application-settings/Insurance-Setup/Plan/plan.module';
import { AddPlanAddressModule } from '../application-settings/Insurance-Setup/Plan/add-plan-address-popup/add-plan-address.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { CopayModule } from '../shared/components/copay/copay.module';
import { ReferralModule } from '../batches/referral/referral.module';
import { PatientBillingComponent } from './patient-billing/patient-billing.component';
import { BillingModule } from '../Billing/billing.module';
import { AdmissionDischargeModule } from './admission-discharge/admission-discharge.module';

import { ImgFallbackModule } from '../shared/directives/img-fallback/img-fallback.directive.module';
import { ChargesModule } from '../Billing/Charges/charges.module';
import { DemographicsModule } from './demographics/demographics.module';
import { BulkPaymentsModule } from '../Billing/Patient-Payments/bulk-payments/bulk-payments.module';
import { HospicePopupModule } from '../shared/components/hospice-popup/hospice-popup.module';
import { FollowUpModule } from '../Billing/FollowUp/follow-up.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { AmountFormatDirectiveModule } from '../shared/directives/amount-format.directive/amount-format.directive.module';
import { NgxPrintModule } from 'ngx-print';
import { PatientPaymentModule } from '../Billing/Patient-Payments/patient-payment.module';
import { PatientPreviousBalancePopupModule } from './../shared/components/patient-previous-balance-popup/patient-previous-balance-popup.module';
import { fullNameDirectiveModule } from '../shared/directives/full-name/full-name.directive.module';
import { PatientBatchComponent } from './patient-batch/patient-batch.component';
import { batchesModule } from '../batches/batches.module';
import { AllocateAllAdvancesAndCopayModule } from '../shared/components/allocate-all-advances-and-copay/allocate-all-advances-and-copay.module';
import { NoteModule } from '../Billing/note/note.module';
import { NotesModule } from './notes/note.module';
import { BreakTheGlassModule } from '../shared/components/break-the-glass/break-the-glass.module';
import { BillingDocumentsModule } from '../Billing/Documents/billing-documents.module';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(PatientsRoutes),
    // ClinicalModule,
    // BillingModule,
    // AppointmentsModule,
    // ActivePatientModule,
    // TitleBarModule,

    NgxMaskModule.forRoot(),
    FormsModule,
    ReactiveFormsModule,
    SearchModule,
    PipeModule,
    ProviderModule,
    ReferringProviderModule,
    AddPlanAddressModule,
    PlanModule,
    ZipModule,
    NgSelectModule,
    NgbModule,
    CopayModule,
    DemographicsModule,
    // InsuranceModule,
    ReferralModule,
    BillingModule,
    AdmissionDischargeModule,
    ImgFallbackModule,
    ChargesModule,
    BulkPaymentsModule,
    HospicePopupModule,
    FollowUpModule,
    PerfectScrollbarModule,
    AmountFormatDirectiveModule,
    NgxPrintModule,
    PatientPaymentModule,
    PatientPreviousBalancePopupModule,
    fullNameDirectiveModule,
    batchesModule,
    AllocateAllAdvancesAndCopayModule,
    NoteModule,
    NotesModule,
    BreakTheGlassModule,
    BillingDocumentsModule],
  declarations: [
    PatientDashboardComponent, 
    ConsentsComponent, 
    PatientSummaryComponent, 
    ProfileComponent, 
    PatientContactsComponent, 
    PatientBillingComponent,
    PatientBatchComponent
  ],
  exports : []
})
export class PatientModule { }
