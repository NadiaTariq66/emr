import { UserDashboardComponent } from "./user-dashboard/user-dashboard.component";
import { DemographicsComponent } from "../patient/demographics/demographics.component";

export const UserRoutes = [
  { path: '', component: UserDashboardComponent,data:{title:'Dashboard'}},
  // { path: 'patients', component: PatientListingComponent,data:{title:'Patients',key:'patients'} },
  { path: 'add-patient', component: DemographicsComponent,data:{title:'Add Patient',key:'add-patient'}},
  { path : 'settings', data: { title: 'Settings' }, loadChildren:'./user-settings/user-settings.module#UserSettingsModule'},  
];