import { AdjustmentPaymentPopupComponent } from './adjustment-payment-popup.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
  ],
  declarations: [AdjustmentPaymentPopupComponent],
  exports: [AdjustmentPaymentPopupComponent]
})
export class AdjustmentPaymentPopupModule { }
