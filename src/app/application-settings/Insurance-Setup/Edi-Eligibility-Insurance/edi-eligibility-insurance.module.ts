import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { RouterModule } from "@angular/router";
import { NgxMaskModule } from "ngx-mask";
import { EdiEligibilityInsuranceListingComponent } from './edi-eligibility-insurance-listing/edi-eligibility-insurance-listing.component';
import { EdiEligibilityInsuranceAddComponent } from './edi-eligibility-insurance-add/edi-eligibility-insurance-add.component';
import { SearchModule } from "src/app/shared";
import { NgSelectModule } from "@ng-select/ng-select";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { EdiEligibilityInsuranceSearchComponent } from './edi-eligibility-insurance-search/edi-eligibility-insurance-search.component';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    SearchModule,
    NgxMaskModule.forRoot(),
    NgSelectModule,
    PipeModule
  ],
  declarations: [EdiEligibilityInsuranceListingComponent, EdiEligibilityInsuranceAddComponent, EdiEligibilityInsuranceSearchComponent],
  exports : [EdiEligibilityInsuranceSearchComponent,EdiEligibilityInsuranceAddComponent]
})
export class EdiEligibilityInsuranceModule { }
