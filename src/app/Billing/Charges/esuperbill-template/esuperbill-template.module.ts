import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { TitleBarModule, SearchModule, SpecialitiesModule, ZipModule } from 'src/app/shared';
import { ProviderModule, ReferringProviderModule, DiagnosisModule, ProceduresModule } from 'src/app/application-settings';
import { CopayModule } from 'src/app/shared/components/copay/copay.module';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { DatepickerModule } from 'src/app/shared/components/datepicker/datepicker.module';
import { GenerateClaimModule } from 'src/app/shared/components/generate-claim/generate-claim.module';
import { ViewEDIFileModule } from 'src/app/shared/components/view-edi-file/view-edi-file.module';
import { icdsProceduresModule } from 'src/app/shared/components/icds-procedures/icds-procedures.module';
import { VoidRefundPaymentModule } from 'src/app/shared/components/online-payment/void-refund-payment/void-refund-payment.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { ChargeCptDetailModule } from 'src/app/shared/components/charge-cpt-detail/charge-cpt-detail.module';
import { IcdsProdceduresComponent } from './icds-prodcedures/icds-prodcedures.component';
import { EsuperBillTemplatesComponent } from './esuper-bill-templates/esuper-bill-templates.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    NgSelectModule,
    PipeModule,
  ],
  declarations: [
    IcdsProdceduresComponent,
    EsuperBillTemplatesComponent
  ],
  exports: [IcdsProdceduresComponent,EsuperBillTemplatesComponent],
  
})
export class ESuperbillTemplateModule { }
