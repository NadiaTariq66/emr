import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { NgSelectModule } from "@ng-select/ng-select";
import { NgxMaskModule } from "ngx-mask";
import { PerfectScrollbarModule } from "ngx-perfect-scrollbar";
import { DiagnosisModule, ProviderModule, ReferringProviderModule } from "src/app/application-settings";
import { DemographicsModule } from "src/app/patient/demographics/demographics.module";
import { AdvanceSearchTemplatesComponent } from "src/app/shared/components/advance-search-templates/advance-search-templates.component";
import { AdvanceSearchTemplateModule } from "src/app/shared/components/advance-search-templates/advance-search-templates.module";
import { icdsProceduresModule } from "src/app/shared/components/icds-procedures/icds-procedures.module";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { InsuranceModule } from "src/app/patient/insurance/insurance.module";
import { SpecialitiesModule } from "src/app/shared";
import { BulkPaymentsCreationComponent } from './bulk-payments-creation/bulk-payments-creation.component';
import { BulkPaymentsTemplateComponent } from './bulk-payments-template/bulk-payments-template.component';
import { PaymentBatchModule } from "../../Payment-Batches/payment-batch.module";
import { AddPatientPaymentModule } from "../add-patient-payment.module";
import { fullNameDirectiveModule } from "src/app/shared/directives/full-name/full-name.directive.module";

@NgModule({
    imports: [
      CommonModule,
      FormsModule,
      ReactiveFormsModule,
      NgbModule,
      NgxMaskModule.forRoot(),
      PipeModule,
      NgSelectModule,
      AdvanceSearchTemplateModule,
      PerfectScrollbarModule,
      DemographicsModule,
      ProviderModule,
      DiagnosisModule,
      ReferringProviderModule,
      icdsProceduresModule,
      InsuranceModule,
      SpecialitiesModule,
      PaymentBatchModule,
      AddPatientPaymentModule,
      fullNameDirectiveModule,
    ],
    entryComponents: [AdvanceSearchTemplatesComponent],
    declarations: [ BulkPaymentsCreationComponent, BulkPaymentsTemplateComponent],
    exports : [BulkPaymentsCreationComponent]
  })
  export class BulkPaymentsModule { }