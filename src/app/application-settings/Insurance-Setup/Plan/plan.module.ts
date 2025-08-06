import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { PlanListingComponent } from './plan-listing/plan-listing.component';
import { AddPlanComponent } from './add-plan/add-plan.component';
import { SearchModule, ZipModule } from '../../../shared';
import { PlanSearchComponent } from './plan-search/plan-search.component';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddPlanAddressModule } from './add-plan-address-popup/add-plan-address.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { ProfessionalDentalDropdownModule } from 'src/app/shared/components/professional-dental-dropdown/professional-dental-dropdown.module';
import { EdiSubmitInsuranceModule } from '../Edi-Submit-Insurance/edi-submit-insurance.module';
import { EdiEligibilityInsuranceModule } from '../Edi-Eligibility-Insurance/edi-eligibility-insurance.module';
import { BillingProviderModule } from '../../Profile/Billing-Provider-Group/billing-provider.module';
import { ProviderModule } from '../..';
import { BillingDocumentsModule } from 'src/app/Billing/Documents/billing-documents.module';
import { DentalPlanListingComponent } from './dental-plan-listing/dental-plan-listing.component';
import { MedicareFQHCPPSModule } from '../../Code-Setup/Medicare-FQHC-PPS/medicare-fqhc-pps.module';
import { PlanHcfaSettingListingComponent } from './Plan-HCFA-Settings/plan-hcfa-setting-listing/plan-hcfa-setting-listing.component';
import { AddPlanHcfaSettingComponent } from './Plan-HCFA-Settings/add-plan-hcfa-setting/add-plan-hcfa-setting.component';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';
import { FeeScheduleSearchModule } from '../../Payment-Setup/Fee-Schedule/fee-schedule-search/fee-schedule-search.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    AddPlanAddressModule,
    SearchModule,
    PipeModule,
    NgSelectModule,
    ScrollToFirstInvalidModule,
    ProfessionalDentalDropdownModule,
    EdiSubmitInsuranceModule,
    EdiEligibilityInsuranceModule,
    BillingProviderModule,
    ProviderModule,
    BillingDocumentsModule,
    MedicareFQHCPPSModule,
    ListOptionsDropdownModule,
    ZipModule,
    FeeScheduleSearchModule,
  ],
  declarations: [PlanListingComponent , AddPlanComponent, PlanSearchComponent, DentalPlanListingComponent,PlanHcfaSettingListingComponent, AddPlanHcfaSettingComponent],
  exports : [PlanSearchComponent,AddPlanComponent,PlanListingComponent]
})
export class PlanModule { }
