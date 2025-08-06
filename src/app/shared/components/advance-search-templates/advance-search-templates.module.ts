import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMaskModule } from 'ngx-mask';
import { AdvanceSearchTemplatesComponent } from './advance-search-templates.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { LocationModule, ProviderModule, ReferringProviderModule } from 'src/app/application-settings';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { BatchPrintNumberModule } from 'src/app/Billing/Patient-Statement/batch-print-number/batch-print-number.module';
import { PlanModule } from 'src/app/application-settings/Insurance-Setup/Plan/plan.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule, 
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule,
    NgSelectModule,
    PlanModule,
    LocationModule,
    ProviderModule,
    DemographicsModule,
    ReferringProviderModule,
    BatchPrintNumberModule
  ],
  declarations: [AdvanceSearchTemplatesComponent ],
  exports:[AdvanceSearchTemplatesComponent]
})
export class AdvanceSearchTemplateModule { }
