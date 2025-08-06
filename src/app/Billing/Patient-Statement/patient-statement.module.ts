import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { TitleBarModule, SearchModule, ZipModule } from 'src/app/shared';
import { ProviderModule, ReferringProviderModule } from 'src/app/application-settings';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { DatepickerModule } from 'src/app/shared/components/datepicker/datepicker.module';
import { PatientStatementListingComponent } from './patient-statement-listing/patient-statement-listing.component';
import { PatientStatementSettingsComponent } from './patient-statement-settings/patient-statement-settings.component';
import { PatientStatementPendingComponent } from './patient-statement-pending/patient-statement-pending.component';
import { PatientStatementSubmitedComponent } from './patient-statement-submited/patient-statement-submited.component';
import { PatientStatementInvoiceComponent } from './patient-statement-invoice/patient-statement-invoice.component';
import { NgxPrintModule } from 'ngx-print';
import { PatientStatementHistoryComponent } from './patient-statement-history/patient-statement-history.component';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { PatientStatementUploadComponent } from './patient-statement-upload/patient-statement-upload.component';
import { PlanModule } from 'src/app/application-settings/Insurance-Setup/Plan/plan.module';
import { ColorPickerModule } from 'ngx-color-picker';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { OnlinePaymentModule } from 'src/app/shared/components/online-payment/online-payment-popup/online-payment-popup/online-payment.module';
import { ChargeCptDetailModule } from 'src/app/shared/components/charge-cpt-detail/charge-cpt-detail.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    TitleBarModule,
    SearchModule,
    ZipModule,
    NgSelectModule,
    DemographicsModule,
    ProviderModule,
    ReferringProviderModule,
    PlanModule, 
    ScrollToFirstInvalidModule,
    AdvanceSearchTemplateModule, 
    PipeModule,
    DatepickerModule,
    NgxPrintModule,
    PerfectScrollbarModule,
    ColorPickerModule ,
    fullNameDirectiveModule,
    OnlinePaymentModule,
    ChargeCptDetailModule
  ],
  declarations: [ PatientStatementListingComponent, PatientStatementPendingComponent, PatientStatementSubmitedComponent, PatientStatementSettingsComponent, PatientStatementInvoiceComponent, PatientStatementHistoryComponent, PatientStatementUploadComponent],
  exports: [],
  
})
export class PatientStatementModule { }
