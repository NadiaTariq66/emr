import { NgModule } from '@angular/core';
import { EraComponent } from "../era/era.component";
import { EraPendingComponent } from "../era-pending/era-pending.component";
import { EraPostedComponent } from "../era-posted/era-posted.component";
import { EraProblemListComponent } from "../era-problem-list/era-problem-list.component";
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { EobDetailComponent } from './eob-detail.component';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';
import { EraListingComponent } from '../era-listing/era-listing.component';
import { ViewEDIFileModule } from 'src/app/shared/components/view-edi-file/view-edi-file.module';
import { FinancialSummaryModule } from '../../Financial-Summary/financial-summary/financial-summary.module';
import { ChargesModule } from '../../Charges/charges.module';
import { PatientPaymentModule } from '../../Patient-Payments/patient-payment.module';
import { EraPopupsComponent } from '../era-popups/era-popups.component';
import { AddPatientPaymentModule } from '../../Patient-Payments/add-patient-payment.module';
import { EraDeniedComponent } from '../era-denied/era-denied.component';
import { NgxPrintModule } from 'ngx-print';
import { BillingDocumentsModule } from '../../Documents/billing-documents.module';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';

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
        AdvanceSearchTemplateModule,
        AddPatientPaymentModule,
        NgxPrintModule,
        BillingDocumentsModule,
        fullNameDirectiveModule
    ],
    declarations: [EobDetailComponent],
    exports : [EobDetailComponent]
  })
  export class EOBDetailModule { }