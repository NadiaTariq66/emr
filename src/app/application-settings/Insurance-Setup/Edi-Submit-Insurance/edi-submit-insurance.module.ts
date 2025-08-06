import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { RouterModule } from "@angular/router";
import { NgxMaskModule } from "ngx-mask";
import { EdiSubmitInsuranceListingComponent } from './edi-submit-insurance-listing/edi-submit-insurance-listing.component';
import { AddEdiSubmitInsuranceComponent } from './add-edi-submit-insurance/add-edi-submit-insurance.component';
import { SearchModule } from "src/app/shared";
import { NgSelectModule } from "@ng-select/ng-select";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { EdiSubmitInsuranceSearchComponent } from './edi-submit-insurance-search/edi-submit-insurance-search.component';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    NgSelectModule,
    PipeModule
  ],
  declarations: [EdiSubmitInsuranceListingComponent, AddEdiSubmitInsuranceComponent, EdiSubmitInsuranceSearchComponent],
  exports : [EdiSubmitInsuranceSearchComponent,AddEdiSubmitInsuranceComponent]
})
export class EdiSubmitInsuranceModule { }
