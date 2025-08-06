import { PaymentBatchListingComponent } from "./payment-batch-listing/payment-batch-listing.component";
import { AddPaymentBatchComponent } from "./add-payment-batch/add-payment-batch.component";
import { AdvanceSearchTemplatesComponent } from "src/app/shared/components/advance-search-templates/advance-search-templates.component";
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { NgxMaskModule } from "ngx-mask";
import { SearchModule } from "src/app/shared";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { ViewEDIFileModule } from "src/app/shared/components/view-edi-file/view-edi-file.module";
import { AdvanceSearchTemplateModule } from "src/app/shared/components/advance-search-templates/advance-search-templates.module";
import { NgSelectModule } from "@ng-select/ng-select";
import { PaymentBatchSearchComponent } from './payment-batch-search/payment-batch-search.component';
import { PlanModule } from "src/app/application-settings/Insurance-Setup/Plan/plan.module";
import { fullNameDirectiveModule } from "src/app/shared/directives/full-name/full-name.directive.module";
import { BillingDocumentsModule } from "../Documents/billing-documents.module";

@NgModule({
    imports: [
      CommonModule,
      FormsModule,
      ReactiveFormsModule,
      NgbModule,
      NgxMaskModule.forRoot(),
      SearchModule,
      PipeModule,
      ViewEDIFileModule,
      AdvanceSearchTemplateModule,
      NgSelectModule,
      PlanModule,
      fullNameDirectiveModule,
      BillingDocumentsModule
    ],
    entryComponents: [AdvanceSearchTemplatesComponent],
    declarations: [PaymentBatchListingComponent,AddPaymentBatchComponent, PaymentBatchSearchComponent,],
    exports : [PaymentBatchListingComponent,AddPaymentBatchComponent,PaymentBatchSearchComponent]
  })
  export class PaymentBatchModule { }