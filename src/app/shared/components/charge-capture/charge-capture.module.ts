import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChargeCaptureComponent } from './charge-capture.component';
import { ESuperBillComponent } from './e-super-bill/e-super-bill.component';
import { ChargeComponent } from './charge/charge.component';

@NgModule({
  imports: [
    CommonModule
  ],
  declarations: [ChargeCaptureComponent, ESuperBillComponent, ChargeComponent]
})
export class ChargeCaptureModule { }
