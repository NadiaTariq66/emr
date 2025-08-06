import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { NgSelectModule } from "@ng-select/ng-select";
import { UserSettingsRoutes as routes } from './user-settings.routing';
import { UserSettingsTabsComponent } from './user-settings-tabs/user-settings-tabs.component';
import { ReportFiltersModule } from "./report-filters/report-filters.module";


@NgModule({
  imports: [
      CommonModule,
      FormsModule,
      RouterModule.forChild(routes),
      NgbModule,
      NgSelectModule,
      FormsModule,
      ReactiveFormsModule,
      ReportFiltersModule
  ],
  declarations: [UserSettingsTabsComponent],
})
export class UserSettingsModule { }
