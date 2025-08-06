import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { CopayComponent } from './copay.component';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { VoidRefundPaymentModule } from '../online-payment/void-refund-payment/void-refund-payment.module';
// import { AdvancePaymentModule } from 'src/app/patient/advance-payment/advance-payment.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    DemographicsModule,
    VoidRefundPaymentModule
  ],
  declarations: [CopayComponent],
  exports: [CopayComponent]
})
export class CopayModule { }
