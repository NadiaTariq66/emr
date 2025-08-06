import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditLogsListingComponent } from './audit-logs-listing/audit-logs-listing.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { DatepickerModule } from 'src/app/shared/components/datepicker/datepicker.module';

@NgModule({
  imports: [
    CommonModule,
    NgbModule,
    SearchModule,
    PipeModule,
    DatepickerModule
  ],
  declarations: [AuditLogsListingComponent],
  exports : [AuditLogsListingComponent],
})
export class AuditLogsModule { }
