import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouteReuseStrategy } from '@angular/router';
import { UserComponent } from './user.component';
import { UserDashboardComponent } from './user-dashboard/user-dashboard.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { UserRoutes as routes } from './user.routing';
import { AppointmentsModule, TitleBarModule } from '../shared';
import { NgbTooltipModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchModule } from '../shared/components/search/search.module';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { PipeModule } from '../shared/pipes/pipe.module';
import { DemographicsModule } from '../patient/demographics/demographics.module';
import { ChartsModule } from 'ng2-charts';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { UserTaskModule } from '../shared/components/task-popup/user-task.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProviderModule } from '../application-settings';
import { BillingModule } from '../Billing/billing.module';
import { UnchargedAppointmentModule } from '../Billing/Uncharged-Appointments/uncharged-appointment.module';
import { NgxPrintModule } from 'ngx-print';
import { BillingProviderModule } from '../application-settings/Profile/Billing-Provider-Group/billing-provider.module';

@NgModule({
  imports: [
    CommonModule,
     FormsModule,
    RouterModule.forChild(routes),
    // ReactiveFormsModule,
    AppointmentsModule,
    NgbTooltipModule,
    // NgbPaginationModule,
    // SearchModule,
     NgbModule,
    // TitleBarModule,
    DemographicsModule,
    ChartsModule,
    PerfectScrollbarModule,
    UserTaskModule,
    PipeModule,
    NgSelectModule,
    FormsModule,
    ProviderModule,
    ReactiveFormsModule,
    UnchargedAppointmentModule,
    BillingModule,
    NgxPrintModule,
    BillingProviderModule
  ],
  declarations: [
    UserDashboardComponent,
    UserComponent, 
    ],
})
export class UserModule { }
