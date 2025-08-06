import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientStatementInvoiceListingComponent } from '../../../Application-Setup/Practice-Invoices/Patient-Statement-Invoice/patient-statement-invoice-listing/patient-statement-invoice-listing.component';
import { PatientStatementInvoiceDetailComponent } from '../../../Application-Setup/Practice-Invoices/Patient-Statement-Invoice/patient-statement-invoice-detail/patient-statement-invoice-detail.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';
import { StatementInvoicePopupComponent } from '../../../Application-Setup/Practice-Invoices/Patient-Statement-Invoice/statement-invoice-popup/statement-invoice-popup.component';
import { PatientInvoiceSettingComponent } from './patient-invoice-setting/patient-invoice-setting.component';
import { ColorPickerModule } from 'ngx-color-picker';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    ReactiveFormsModule,
    AdvanceSearchTemplateModule,
    ColorPickerModule
  ],
  declarations: [PatientStatementInvoiceListingComponent, PatientStatementInvoiceDetailComponent, StatementInvoicePopupComponent, PatientInvoiceSettingComponent],
  exports: [PatientStatementInvoiceListingComponent, PatientStatementInvoiceDetailComponent,StatementInvoicePopupComponent, PatientInvoiceSettingComponent]
})
export class PatientStatementInvoiceModule { }
