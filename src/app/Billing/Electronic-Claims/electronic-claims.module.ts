import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { TitleBarModule, SearchModule, SpecialitiesModule, ZipModule } from 'src/app/shared';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { ElectronicClaimsListingComponent } from './electronic-claims-listing/electronic-claims-listing.component';
import { CleanClaimsComponent } from './clean-claims/clean-claims.component';
import { IncompleteClaimsComponent } from './incomplete-claims/incomplete-claims.component';
import { ClaimFilesComponent } from './claim-files/claim-files.component';
import { GenerateClaimModule } from 'src/app/shared/components/generate-claim/generate-claim.module';
import { IncompleteClaimDetailComponent } from './incomplete-claim-detail/incomplete-claim-detail.component';
import { InsuranceModule } from 'src/app/patient/insurance/insurance.module';
import { ProviderModule, LocationModule, ReferringProviderModule } from 'src/app/application-settings';
import { ChargesModule } from '../Charges/charges.module';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { BillingProviderModule } from 'src/app/application-settings/Profile/Billing-Provider-Group/billing-provider.module';
import { AddAddressModule } from 'src/app/application-settings/Insurance-Setup/Plan/add-address/add-address.module';
import { ViewEDIFileModule } from 'src/app/shared/components/view-edi-file/view-edi-file.module';
import { ProfessionalElectronicClaimTabsComponent } from './professional-electronic-claim-tabs/professional-electronic-claim-tabs.component';
import { DentalElectronicClaimTabsComponent } from './dental-electronic-claim-tabs/dental-electronic-claim-tabs.component';
import { EdiSubmitInsuranceModule } from 'src/app/application-settings/Insurance-Setup/Edi-Submit-Insurance/edi-submit-insurance.module';
import { ChargeCptDetailModule } from 'src/app/shared/components/charge-cpt-detail/charge-cpt-detail.module';
import { AddPatientPaymentModule } from '../Patient-Payments/add-patient-payment.module';
import { InstitutionalElectronicClaimTabsComponent } from './institutional-electronic-claim-tabs/institutional-electronic-claim-tabs.component';
import { PlanModule } from 'src/app/application-settings/Insurance-Setup/Plan/plan.module';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { CcmClaimsComponent } from './ccm-claims/ccm-claims.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    TitleBarModule,
    SearchModule,
    SpecialitiesModule,
    ZipModule,
    NgSelectModule,
    AdvanceSearchTemplateModule,
    PipeModule,
    GenerateClaimModule,
    InsuranceModule,
    PlanModule,
    ChargesModule,
    ProviderModule,
    DemographicsModule,
    LocationModule,
    ReferringProviderModule,
    BillingProviderModule,
    AddAddressModule,
    ViewEDIFileModule,
    EdiSubmitInsuranceModule,
    ChargeCptDetailModule,
    AddPatientPaymentModule,
    fullNameDirectiveModule
  ],
  declarations: [ElectronicClaimsListingComponent, CleanClaimsComponent, IncompleteClaimsComponent, ClaimFilesComponent, IncompleteClaimDetailComponent, ProfessionalElectronicClaimTabsComponent, DentalElectronicClaimTabsComponent, InstitutionalElectronicClaimTabsComponent, CcmClaimsComponent],
  exports: [IncompleteClaimDetailComponent],
  
})
export class ElectronicClaimModule { }
