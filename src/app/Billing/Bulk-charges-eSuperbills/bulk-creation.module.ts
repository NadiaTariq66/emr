import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { NgSelectModule } from "@ng-select/ng-select";
import { NgxMaskModule } from "ngx-mask";
import { PerfectScrollbarModule } from "ngx-perfect-scrollbar";
import { DiagnosisModule, ProviderModule, ReferringProviderModule, ICD10ProceduresModule } from "src/app/application-settings";
import { DemographicsModule } from "src/app/patient/demographics/demographics.module";
import { AdvanceSearchTemplatesComponent } from "src/app/shared/components/advance-search-templates/advance-search-templates.component";
import { AdvanceSearchTemplateModule } from "src/app/shared/components/advance-search-templates/advance-search-templates.module";
import { icdsProceduresModule } from "src/app/shared/components/icds-procedures/icds-procedures.module";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { ChargeProcedureModule } from "../Charges/charge-procedure/charge-procedure.module";
import { ESuperbillTemplateModule } from "../Charges/esuperbill-template/esuperbill-template.module";
import { BulkCreationComponent } from "./bulk-creation/bulk-creation.component";
import { BulkCreationTemplateComponent } from './bulk-creation-template/bulk-creation-template.component';
import { InsuranceModule } from "src/app/patient/insurance/insurance.module";
import { SpecialitiesModule } from "src/app/shared";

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
      ChargeProcedureModule,
      ReferringProviderModule,
      icdsProceduresModule,
      ESuperbillTemplateModule,
      InsuranceModule,
      SpecialitiesModule,
      ICD10ProceduresModule
   
    ],
    entryComponents: [AdvanceSearchTemplatesComponent],
    declarations: [BulkCreationComponent, BulkCreationTemplateComponent ],
    exports : [BulkCreationComponent]
  })
  export class BulkCreationModule { }