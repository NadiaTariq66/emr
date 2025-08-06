import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { FinancialSummaryComponent } from './financial-summary.component';
import { RouterModule } from '@angular/router';
import { BillingRoutes as routes } from '../../billing.routing';
import { NgxPrintModule } from 'ngx-print';
import { AmountFormatDirectiveModule } from 'src/app/shared/directives/amount-format.directive/amount-format.directive.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule.forChild(routes),
    NgxMaskModule.forRoot(),
    PipeModule,
    NgSelectModule,
    NgxPrintModule,
    AmountFormatDirectiveModule
  ],
  entryComponents: [],
  declarations: [FinancialSummaryComponent],
  exports : [FinancialSummaryComponent]
})
export class FinancialSummaryModule { }
