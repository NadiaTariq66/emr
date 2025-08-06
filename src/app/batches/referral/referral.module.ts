import { NgModule } from '@angular/core';
import { AddReferralComponent } from './add-referral/add-referral.component';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { InsuranceModule } from '../../patient/insurance/insurance.module';
import { SearchModule, SpecialitiesModule } from 'src/app/shared';
import { 
  ProviderModule,
  LocationModule,
  DiagnosisModule,
  ProceduresModule,
 } from '../../application-settings';
import { ReferringProviderModule } from '../../application-settings/Profile/Referring-Provider/referring-provider.module';
import { ReferralListingComponent } from './referral-listing/referral-listing.component';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { SearchReferralComponent } from './search-referral/search-referral.component';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';
import { AdvanceSearchTemplatesComponent } from 'src/app/shared/components/advance-search-templates/advance-search-templates.component';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { FollowupReferralComponent } from './followup-referral/followup-referral.component';
import { PlanModule } from 'src/app/application-settings/Insurance-Setup/Plan/plan.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    PipeModule,
    NgSelectModule,
    PlanModule,
    ReferringProviderModule,
    ProviderModule,
    LocationModule,
    DiagnosisModule,
    ProceduresModule,
    DemographicsModule,
    InsuranceModule,
    SearchModule,
    AdvanceSearchTemplateModule,
    ScrollToFirstInvalidModule,
    SpecialitiesModule
  ],
  declarations: [AddReferralComponent, ReferralListingComponent, SearchReferralComponent, FollowupReferralComponent],
  exports: [AddReferralComponent, ReferralListingComponent, SearchReferralComponent , FollowupReferralComponent],
  entryComponents:[AdvanceSearchTemplatesComponent]
})
export class ReferralModule { }
