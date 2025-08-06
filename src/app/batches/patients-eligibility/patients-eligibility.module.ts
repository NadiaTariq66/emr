import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientsEligibilityListingComponent } from './patients-eligibility-listing/patients-eligibility-listing.component';
import { SearchModule } from 'src/app/shared';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ViewEDIFileModule } from 'src/app/shared/components/view-edi-file/view-edi-file.module';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { CheckEligibilityFormComponent } from './check-eligibility-form/check-eligibility-form.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProviderModule } from 'src/app/application-settings';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';
import { AuditLogsModule } from 'src/app/application-settings/Application-Setup/Audit-Logs/audit-logs.module';

@NgModule({
  imports: [
    CommonModule,
    SearchModule,
    ViewEDIFileModule,
    NgbModule,
    FormsModule,
    PipeModule,
    NgSelectModule,
    ReactiveFormsModule,
    ProviderModule,
    fullNameDirectiveModule,
    ListOptionsDropdownModule,
    AuditLogsModule
  ],
  declarations: [PatientsEligibilityListingComponent, CheckEligibilityFormComponent],
  exports : [PatientsEligibilityListingComponent,CheckEligibilityFormComponent]
})
export class PatientsEligibilityModule { }
