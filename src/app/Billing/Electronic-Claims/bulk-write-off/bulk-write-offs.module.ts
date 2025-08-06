import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { AmountFormatDirectiveModule } from 'src/app/shared/directives/amount-format.directive/amount-format.directive.module';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { BulkWriteOffsComponent } from './bulk-write-offs/bulk-write-offs.component';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { ProviderModule, ReferringProviderModule } from 'src/app/application-settings';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    PipeModule,
    NgSelectModule,
    AmountFormatDirectiveModule,
    fullNameDirectiveModule,
    DemographicsModule,
    ReferringProviderModule,
    ProviderModule,
    PerfectScrollbarModule

  ],
  declarations: [BulkWriteOffsComponent],
  exports : [BulkWriteOffsComponent]
})
export class BulkWriteOffsModule { }
