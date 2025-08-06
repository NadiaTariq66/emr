import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgSelectModule } from "@ng-select/ng-select";
import { NgxMaskModule } from "ngx-mask";
import { SearchModule } from "src/app/shared";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { BillingDocumentsListComponent } from './billing-documents-list/billing-documents-list.component';
import { AddBillingDocumentComponent } from './add-billing-document/add-billing-document.component';
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { ProviderModule } from "src/app/application-settings";



@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    NgbModule,
    ProviderModule
  ],
  declarations: [BillingDocumentsListComponent, AddBillingDocumentComponent],
  exports : [BillingDocumentsListComponent, AddBillingDocumentComponent]
})
export class BillingDocumentsModule { }
