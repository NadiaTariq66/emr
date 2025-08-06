import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { NgSelectModule } from "@ng-select/ng-select";
import { SearchModule } from "src/app/shared";
import { AdvanceSearchTemplatesComponent } from "src/app/shared/components/advance-search-templates/advance-search-templates.component";
import { AdvanceSearchTemplateModule } from "src/app/shared/components/advance-search-templates/advance-search-templates.module";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { ReportFiltersComponent } from "./report-filters.component";


@NgModule({
  imports: [
      CommonModule,
      NgbModule,
      NgSelectModule,
      FormsModule,
      ReactiveFormsModule,
      SearchModule,
      AdvanceSearchTemplateModule,
      PipeModule
  ],
  declarations: [ReportFiltersComponent],
  exports: [ReportFiltersComponent],
  entryComponents: [AdvanceSearchTemplatesComponent]
})
export class ReportFiltersModule { }
