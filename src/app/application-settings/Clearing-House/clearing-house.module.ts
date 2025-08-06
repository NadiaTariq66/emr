import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { RouterModule } from "@angular/router";
import { NgxMaskModule } from "ngx-mask";
import { SearchModule, ZipModule } from "src/app/shared";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { NgSelectModule } from "@ng-select/ng-select";
import { AddClearingHouseComponent } from "./add-clearing-house/add-clearing-house.component";
import { ClearingHouseListingComponent } from "./clearing-house-listing/clearing-house-listing.component";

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
  declarations: [ ClearingHouseListingComponent, AddClearingHouseComponent],
})
export class ClearingHouseModule { }
