import { ReportFiltersComponent } from "./report-filters/report-filters.component";
import { UserSettingsTabsComponent } from "./user-settings-tabs/user-settings-tabs.component";

export const UserSettingsRoutes = [
  { path: '', data: { title: '' }, component: UserSettingsTabsComponent, 
    children: [
        { path : '',redirectTo:'report-filters',pathMatch:'full'},
        { path : 'report-filters', component: ReportFiltersComponent, data:{title:'Report Filters'}}
    ]
  }
];