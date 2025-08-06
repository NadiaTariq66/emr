import { SearchModule } from "src/app/shared";
import { RouterModule } from "@angular/router";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { NgxMaskModule } from "ngx-mask";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { NgSelectModule } from "@ng-select/ng-select";
import { UnchargedAppointmentListingComponent } from './uncharged-appointment-listing/uncharged-appointment-listing.component';
import { DemographicsModule } from "src/app/patient/demographics/demographics.module";
import { ProviderModule, LocationModule } from "src/app/application-settings";
import { AdvanceSearchTemplateModule } from "src/app/shared/components/advance-search-templates/advance-search-templates.module";
import { ChargesModule } from "../Charges/charges.module";
import { PlanModule } from "src/app/application-settings/Insurance-Setup/Plan/plan.module";

@NgModule({
    imports: [
      CommonModule,
      FormsModule,
      ReactiveFormsModule,
      NgbModule,
      RouterModule,
      NgxMaskModule.forRoot(),
      SearchModule,
      PipeModule,
      NgSelectModule,
      DemographicsModule,
      PlanModule,
      ProviderModule,
      LocationModule,
      AdvanceSearchTemplateModule,
      ChargesModule
    ],
    declarations: [UnchargedAppointmentListingComponent],
    exports : [UnchargedAppointmentListingComponent]
  })
  export class UnchargedAppointmentModule { }