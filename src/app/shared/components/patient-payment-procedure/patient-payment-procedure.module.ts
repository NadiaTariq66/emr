import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { PatientPaymentProcedureComponent } from './patient-payment-procedure.component';
import { PipeModule } from '../../pipes/pipe.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    PipeModule
  ],
  declarations: [PatientPaymentProcedureComponent],
  exports: [PatientPaymentProcedureComponent]
})
export class PatientPaymentProcedureModule { }
