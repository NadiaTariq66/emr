import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from '../../pipes/pipe.module';
import { PatientDetailPopupComponent } from './patient-detail-popup.component';
import { FinancialSummaryModule } from 'src/app/Billing/Financial-Summary/financial-summary/financial-summary.module';
import { fullNameDirectiveModule } from '../../directives/full-name/full-name.directive.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    PipeModule,
    FinancialSummaryModule,
    fullNameDirectiveModule
  ],
  declarations: [PatientDetailPopupComponent],
  exports: [PatientDetailPopupComponent]
})
export class PatientDetailPopupModule { }
