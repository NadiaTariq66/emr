import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProviderPaymentListingComponent } from './provider-payment-listing/provider-payment-listing.component';
import { AddProviderPaymentComponent } from './add-provider-payment/add-provider-payment.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ProviderModule } from 'src/app/application-settings';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { CopayAndAdvanceInvoiceModule } from 'src/app/shared/components/copay_and_advance_invoice/copay_and_advance_invoice.module';
import { NgxPrintModule } from 'ngx-print';
import { NgxMaskModule } from 'ngx-mask';
import { OnlinePaymentModule } from 'src/app/shared/components/online-payment/online-payment-popup/online-payment-popup/online-payment.module';
import { BillingProviderModule } from 'src/app/application-settings/Profile/Billing-Provider-Group/billing-provider.module';
import { AmountFormatDirectiveModule } from 'src/app/shared/directives/amount-format.directive/amount-format.directive.module';
import { ViewEDIFileModule } from 'src/app/shared/components/view-edi-file/view-edi-file.module';
import { EOBDetailModule } from 'src/app/Billing/ERA/eob-detail/eob-detail.module';
import { PlanModule } from 'src/app/application-settings/Insurance-Setup/Plan/plan.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    FormsModule,
    ProviderModule,
    SearchModule,
    PipeModule,
    NgSelectModule,
    CopayAndAdvanceInvoiceModule,
    NgxMaskModule.forRoot(),
    OnlinePaymentModule,
    PlanModule,
    BillingProviderModule,
    AmountFormatDirectiveModule,
    EOBDetailModule,
    ViewEDIFileModule
  ],
  declarations: [ProviderPaymentListingComponent, AddProviderPaymentComponent],
  exports:[AddProviderPaymentComponent],
  entryComponents: [AddProviderPaymentComponent],
})
export class ProviderPaymentModule { }
