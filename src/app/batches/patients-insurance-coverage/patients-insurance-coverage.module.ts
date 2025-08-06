import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientsInsuranceCoverageListingComponent } from './patients-insurance-coverage-listing/patients-insurance-coverage-listing.component';
import { ChargesModule } from 'src/app/Billing/Charges/charges.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { GenerateClaimModule } from 'src/app/shared/components/generate-claim/generate-claim.module';
import { FollowUpModule } from 'src/app/Billing/FollowUp/follow-up.module';
import { HCFAModule } from 'src/app/shared/components/hcfa/hcfa.module';
import { ChargeCptDetailModule } from 'src/app/shared/components/charge-cpt-detail/charge-cpt-detail.module';
import { NgxPrintModule } from 'ngx-print';
import { BulkCreationModule } from 'src/app/Billing/Bulk-charges-eSuperbills/bulk-creation.module';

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
    fullNameDirectiveModule,
    GenerateClaimModule,
    FollowUpModule,
    HCFAModule,
    ChargeCptDetailModule,
    NgxPrintModule,
    BulkCreationModule,
    ChargesModule
  ],
  declarations: [PatientsInsuranceCoverageListingComponent]
})
export class PatientsInsuranceCoverageModule { }
