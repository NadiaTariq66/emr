import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { FinancialSummaryModule } from '../Financial-Summary/financial-summary/financial-summary.module';
import { AddPatientPaymentComponent } from './add-patient-payment/add-patient-payment.component';
import { PaymentRoutes as routes } from './patient-payment.routing';
import { FollowUpModule } from '../FollowUp/follow-up.module';
import { PaymentBatchModule } from '../Payment-Batches/payment-batch.module';
import { AmountFormatDirectiveModule } from 'src/app/shared/directives/amount-format.directive/amount-format.directive.module';
import { BillingDocumentsModule } from '../Documents/billing-documents.module';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { AuditLogsModule } from 'src/app/application-settings/Application-Setup/Audit-Logs/audit-logs.module';
import { UserTaskModule } from 'src/app/shared/components/task-popup/user-task.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    PipeModule,
    NgSelectModule,
    FinancialSummaryModule,
    FollowUpModule,
    PaymentBatchModule,
    AmountFormatDirectiveModule,
    BillingDocumentsModule,
    fullNameDirectiveModule,
    AuditLogsModule,
    UserTaskModule
  ],
  declarations: [AddPatientPaymentComponent],
  exports : [AddPatientPaymentComponent]
})
export class AddPatientPaymentModule { }
