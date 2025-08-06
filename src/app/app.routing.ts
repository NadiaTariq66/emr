import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SimpleLayoutComponent } from "./layouts/simple-layout/simple-layout.component";
import { LoginComponent } from "./login/login.component";
import { AppLayoutComponent } from "./layouts/app-layout/app-layout.component";
import { RedirectGuard } from "./shared/guards/redirect.guard";
import { AuthGuard } from "./shared/guards/auth.guard";
import { AdminGuard } from "./shared/guards/admin-guard";
import { OnlinePaymentScreenComponent } from "./shared/components/online-payment/online-payment-screen/online-payment-screen.component";
import { OnlinePaymentByPatientComponent } from "./shared/components/online-payment/online-payment-by-patient/online-payment-by-patient.component";

export const routes: Routes = [
    {   path: '', 
        component:SimpleLayoutComponent, 
        children: [
            { path : '', component : LoginComponent, canActivate:[RedirectGuard] },   
            { path : 'login', component : LoginComponent  , canActivate:[RedirectGuard] },   
            { path : 'payment', component : OnlinePaymentScreenComponent },   
            { path : 'patient-online-pay', component : OnlinePaymentByPatientComponent },   
    ]},
    {
        path:'',
        component:AppLayoutComponent,
        canActivate:[AuthGuard],
        children: [
            {
                path : 'user', 
                data: { title: 'User' },
                loadChildren:'./user/user.module#UserModule',
                // canLoad:[LoadGuard]
            },  
            {
                path : 'patient/:id', 
                loadChildren:'./patient/patient.module#PatientModule',
                // canLoad:[LoadGuard]
            }, 
            {
                path : 'patients', 
                loadChildren:'./patient/patient.module#PatientModule',
                // canLoad:[LoadGuard]
            },   
            {
                path: 'setting', 
                loadChildren:'./application-settings/app-settings.module#AppSettingsModule',
                data: { title: 'Settings' }
            },
        
            {
                path: 'billing', 
                loadChildren:'./Billing/billing.module#BillingModule',
                // canLoad:[LoadGuard],
                data: { title: 'Billing' }
            },
            {
                path: 'batch', 
                loadChildren:'./batches/batches.module#batchesModule',
                // canLoad:[LoadGuard],
                data: { title: 'Batch'}
            },
            {
                path: 'report', 
                loadChildren:'./reports/reports.module#reportsModule',
                // canLoad:[LoadGuard],
                data: { title: 'Reports'}
            },
            { path:'**',redirectTo:'user',pathMatch:'full'}, 
        ]
    },
  ];

@NgModule({
    imports: [RouterModule.forRoot(routes,
        //{onSameUrlNavigation: 'reload'}
         )],
    exports: [ RouterModule ]
  })
  export class AppRoutingModule {}