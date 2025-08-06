import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PipeModule } from '../../pipes/pipe.module';
import { SyncBillingChargeInsuranceComponent } from './sync-billing-charge-insurance.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    FormsModule,
    PipeModule,
  ],
  declarations: [SyncBillingChargeInsuranceComponent],
  exports: [SyncBillingChargeInsuranceComponent]
})
export class SyncBillingChargeInsuranceModule { }
