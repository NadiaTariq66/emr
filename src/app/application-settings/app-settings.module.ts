import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppSettingRoutes as routes } from './app-settings-routing';
import { RouterModule } from '@angular/router';
import { ReferringProviderModule } from './index';
import { EdiSubmitInsuranceModule } from './Insurance-Setup/Edi-Submit-Insurance/edi-submit-insurance.module';
import {EdiEligibilityInsuranceModule} from './Insurance-Setup/Edi-Eligibility-Insurance/edi-eligibility-insurance.module';
import { DiagnosisModule } from './Code-Setup/Diagnosis/diagnosis.module';
import { DrugsModule } from './Code-Setup/Drugs/drugs.module';
import { ModifierModule } from './Code-Setup/Modifier/modifier.module';
import { BillingProviderModule } from './Profile/Billing-Provider-Group/billing-provider.module';
import { LedgerAccountModule } from './Payment-Setup/Ledger-Accounts/ledger-account.module';
import { FeeScheduleModule } from './Payment-Setup/Fee-Schedule/fee-schedule.module';
import { HospiceModule } from './Profile/Hospice/hospice.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { ReactiveFormsModule } from '@angular/forms';
import { NgxMaskModule } from 'ngx-mask';
import { ScrollToFirstInvalidModule } from '../shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { PatientStatementModule } from '../Billing/Patient-Statement/patient-statement.module';
import { PracticeModule } from './Profile/Practice/practice.module';
import { ReportSettingsComponent } from './Application-Setup/report-settings/report-settings.component';
import { X12SetupModule } from './X12-Setup/x12-setup.module';
import { ClearingHouseModule } from './Clearing-House/clearing-house.module';
import { eSuperbillTemplatesModule } from './Application-Setup/eSuperbill-templates/esuperbill-templates.module';
import { PracticeInvoicesModule } from './Application-Setup/Practice-Invoices/practice-invoices.module';
import { RevenueCodesModule } from './Code-Setup/Revenue-Codes/revenue-codes.module';
import { ICD10ProceduresModule } from './Code-Setup/ICD10-Procedures/icd10-procedures.module';
import { Ub04SetupModule } from './UB-04-Setup/ub-04-setup.module';
import { AdjustmentCodesModule } from './Payment-Setup/Adjustment-Codes/adjustment-codes.module';
import { PaymentCodesModule } from './Payment-Setup/Adjustment-Codes copy/payment-codes.module';
import { MedicareFQHCPPSModule } from './Code-Setup/Medicare-FQHC-PPS/medicare-fqhc-pps.module';
import { ListOptionsModule } from './File-Maintainance/List-Options/list-options.module';
import { AuditLogsModule } from './Application-Setup/Audit-Logs/audit-logs.module';
import { EraPlanMappingModule } from './Application-Setup/Era-Plan-Mapping/era-plan-mapping.module';
import { InsurancePolicyNumberFormatModule } from './Insurance-Setup/insurance-policy-number-format/insurance-policy-number-format.module';
import { BillingSettingsComponent } from './Application-Setup/billing-settings/billing-settings/billing-settings.component';
import { UiCustomizationModule } from './Application-Setup/UI-Customization/ui-customization/ui-customization.module';
import { TwoFactorAuthenticationModule } from '../shared/components/two-factor-authentication/2fa-authentication.module';
import { HoldChargeRulesModule } from './Application-Setup/Hold-Charge-Rules/hold-charge-rules.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    EdiSubmitInsuranceModule,
    EdiEligibilityInsuranceModule,
    DiagnosisModule,
    DrugsModule,
    NgSelectModule,
    ModifierModule,
    BillingProviderModule,
    LedgerAccountModule,
    FeeScheduleModule,
    HospiceModule,
    ReferringProviderModule,
    ReactiveFormsModule,
    NgxMaskModule,
    ScrollToFirstInvalidModule,
    PatientStatementModule,
    PracticeModule,
    X12SetupModule,
    ClearingHouseModule,
    eSuperbillTemplatesModule,
    PracticeInvoicesModule,
    RevenueCodesModule,
    ICD10ProceduresModule,
    Ub04SetupModule,
    AdjustmentCodesModule,
    PaymentCodesModule,
    MedicareFQHCPPSModule,
    ListOptionsModule,
    AuditLogsModule,
    EraPlanMappingModule,
    InsurancePolicyNumberFormatModule,
    UiCustomizationModule,
    TwoFactorAuthenticationModule,
    HoldChargeRulesModule
  ],
  declarations: [ 
    ReportSettingsComponent, BillingSettingsComponent
  ],
})
export class AppSettingsModule { }
