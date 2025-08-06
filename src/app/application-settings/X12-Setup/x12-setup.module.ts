import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { RouterModule } from "@angular/router";
import { NgxMaskModule } from "ngx-mask";
import { SearchModule, ZipModule } from "src/app/shared";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { NgSelectModule } from "@ng-select/ng-select";
import { X12SetupListingComponent } from "./x12-setup-listing/x12-setup-listing.component";
import { AddX12SetupComponent } from "./add-x12-setup/add-x12-setup.component";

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
    ZipModule
  ],
  declarations: [X12SetupListingComponent, AddX12SetupComponent],
})
export class X12SetupModule { }
