import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { InsuranceComponent } from "./insurance.component";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { NgxMaskModule } from "ngx-mask";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { SharedModule } from "src/app/shared/shared.module";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { ProviderModule } from "src/app/application-settings";
import { AddPlanAddressModule } from "src/app/application-settings/Insurance-Setup/Plan/add-plan-address-popup/add-plan-address.module";
import { NgSelectModule } from "@ng-select/ng-select";
import { ZipModule } from "src/app/shared";
import { CopayModule } from "src/app/shared/components/copay/copay.module";
import { InsuranceSearchComponent } from './insurance-search/insurance-search.component';
import { ScrollToFirstInvalidModule } from "src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module";
import { ViewEDIFileModule } from "src/app/shared/components/view-edi-file/view-edi-file.module";
import { ProfessionalDentalDropdownModule } from "src/app/shared/components/professional-dental-dropdown/professional-dental-dropdown.module";
import { PatientsEligibilityModule } from "src/app/batches/patients-eligibility/patients-eligibility.module";
import { PlanModule } from "src/app/application-settings/Insurance-Setup/Plan/plan.module";
import { ListOptionsDropdownModule } from "src/app/shared/components/list-options-dropdown/list-options-dropdown.module";
import { SyncBillingChargeInsuranceModule } from "src/app/shared/components/sync-billing-charge-insurance/sync-billing-charge-insurance.module";
import { AuditLogsModule } from "src/app/application-settings/Application-Setup/Audit-Logs/audit-logs.module";
import { PolicyNumberFormatDirectiveModule } from "src/app/shared/directives/policy-number-format.directive/policy-number-format.directive.module";

@NgModule({
    imports: [
        CommonModule,
        NgSelectModule,
        ReactiveFormsModule,
        NgxMaskModule.forRoot(),
        NgbModule,
        FormsModule,
        SharedModule,
        PipeModule,
        PlanModule,
        AddPlanAddressModule,
        ZipModule,
        ProviderModule,
        CopayModule,
        ScrollToFirstInvalidModule,
        ViewEDIFileModule,
        ProfessionalDentalDropdownModule,
        PatientsEligibilityModule,
        ListOptionsDropdownModule,
        SyncBillingChargeInsuranceModule,
        AuditLogsModule,
        PolicyNumberFormatDirectiveModule
    ],
    declarations: [
      InsuranceComponent,
      InsuranceSearchComponent,
    ],
    exports : [InsuranceComponent,InsuranceSearchComponent]
  })
export class InsuranceModule { }