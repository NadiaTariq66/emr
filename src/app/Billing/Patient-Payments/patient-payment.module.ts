import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { SearchModule } from 'src/app/shared';
import { ChargesModule } from '../Charges/charges.module';
import { UnchargedAppointmentModule } from '../Uncharged-Appointments/uncharged-appointment.module';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';
import { GenerateClaimModule } from 'src/app/shared/components/generate-claim/generate-claim.module';
import { AdvanceSearchTemplatesComponent } from 'src/app/shared/components/advance-search-templates/advance-search-templates.component';
import { PatientPaymentListingComponent } from './patient-payment-listing/patient-payment-listing.component';
import { PaymentRoutes as routes } from './patient-payment.routing';
import { FollowUpModule } from '../FollowUp/follow-up.module';
import { OnlinePaymentLogsComponent } from './online-payment-logs/online-payment-logs.component';
import { OnlinePaymentModule } from 'src/app/shared/components/online-payment/online-payment-popup/online-payment-popup/online-payment.module';
import { VoidRefundPaymentModule } from 'src/app/shared/components/online-payment/void-refund-payment/void-refund-payment.module';
import { ChargeCptDetailModule } from 'src/app/shared/components/charge-cpt-detail/charge-cpt-detail.module';
import { CopayAndAdvanceInvoiceModule } from 'src/app/shared/components/copay_and_advance_invoice/copay_and_advance_invoice.module';
import { AddPatientPaymentModule } from './add-patient-payment.module';
import { BulkPaymentsModule } from './bulk-payments/bulk-payments.module';
import { AmountFormatDirectiveModule } from 'src/app/shared/directives/amount-format.directive/amount-format.directive.module';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    ChargesModule,
    UnchargedAppointmentModule,
    AdvanceSearchTemplateModule,
    GenerateClaimModule,
    FollowUpModule,
    OnlinePaymentModule,
    VoidRefundPaymentModule,
    AmountFormatDirectiveModule,
    ChargeCptDetailModule,
    CopayAndAdvanceInvoiceModule,
    AddPatientPaymentModule,
    BulkPaymentsModule,
    fullNameDirectiveModule
  ],
  entryComponents: [AdvanceSearchTemplatesComponent],
  declarations: [PatientPaymentListingComponent, OnlinePaymentLogsComponent],
  exports : [PatientPaymentListingComponent,OnlinePaymentLogsComponent]
})
export class PatientPaymentModule { }
