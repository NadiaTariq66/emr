import { SearchModule } from "src/app/shared";
import { RouterModule } from "@angular/router";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { NgxMaskModule } from "ngx-mask";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { NgSelectModule } from "@ng-select/ng-select";
import { ChargesModule } from "../Charges/charges.module";
import { DemographicsModule } from "src/app/patient/demographics/demographics.module";
import { ProviderModule, LocationModule } from "src/app/application-settings";
import { AddEsuperBillComponent } from './add-esuper-bill/add-esuper-bill.component';
import { ESuperBillListingComponent } from "./esuper-bill-listing/esuper-bill-listing.component";
import { ShareEsuperBillComponent } from './share-esuper-bill/share-esuper-bill.component';
import { BulkCreationModule } from "../Bulk-charges-eSuperbills/bulk-creation.module";
import { NgxPrintModule } from "ngx-print";
import { PlanModule } from "src/app/application-settings/Insurance-Setup/Plan/plan.module";
import { eSuperbillReviewModule } from "src/app/shared/components/eSuperbill-review/eSuperbill-review.module";
import { fullNameDirectiveModule } from "src/app/shared/directives/full-name/full-name.directive.module";
import { FollowUpModule } from "../FollowUp/follow-up.module";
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
      ChargesModule,
      DemographicsModule,
      ProviderModule,
      LocationModule,
      PlanModule,
      BulkCreationModule,
      NgxPrintModule,
      eSuperbillReviewModule,
      fullNameDirectiveModule,
      FollowUpModule
    ],
    declarations: [ESuperBillListingComponent, AddEsuperBillComponent, ShareEsuperBillComponent ],
    exports : [ShareEsuperBillComponent,ESuperBillListingComponent ]
  })
  export class eSuperBillsModule { }