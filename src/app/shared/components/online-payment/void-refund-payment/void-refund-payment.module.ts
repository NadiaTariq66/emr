import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { VoidRefundPaymentPopupComponent } from './void-refund-payment-popup/void-refund-payment-popup.component';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
  ],
  declarations: [VoidRefundPaymentPopupComponent],
  exports: [VoidRefundPaymentPopupComponent]
})
export class VoidRefundPaymentModule { }
