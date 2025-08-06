import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenerateClaimSummaryReportComponent } from './generate-claim-summary-report/generate-claim-summary-report.component';
import { SubmittedLogClaimListingComponent } from './submitted-log-claim-listing/submitted-log-claim-listing.component';
import { SubmittedLogClaimDetailComponent } from './submitted-log-claim-detail/submitted-log-claim-detail.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { NgxPrintModule } from 'ngx-print';
import { EOBDetailModule } from '../ERA/eob-detail/eob-detail.module';
import { HCFAModule } from 'src/app/shared/components/hcfa/hcfa.module';
import { ViewEDIFileModule } from 'src/app/shared/components/view-edi-file/view-edi-file.module';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    AdvanceSearchTemplateModule,
    ViewEDIFileModule,
    HCFAModule,
    EOBDetailModule,
    NgxPrintModule,
    fullNameDirectiveModule,
  ],
  declarations: [GenerateClaimSummaryReportComponent,SubmittedLogClaimListingComponent,SubmittedLogClaimDetailComponent]
})
export class SubmittedLogClaimModule { }
