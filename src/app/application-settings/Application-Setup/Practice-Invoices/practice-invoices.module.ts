import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientStatementInvoiceModule } from './Patient-Statement-Invoice/patient-statement-invoice.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
  imports: [
    CommonModule,
    PatientStatementInvoiceModule,
     NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    
  ],
  declarations: []
})
export class PracticeInvoicesModule { }
