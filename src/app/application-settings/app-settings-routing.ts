
import { AddReferringProviderComponent } from "./Profile/Referring-Provider/add-referring-provider/add-referring-provider.component";
import { ReferringProviderListingComponent } from "./Profile/Referring-Provider/referring-provider-listing/referring-provider-listing.component";
import { LocationListingComponent } from "./Profile/Location/location-listing/location-listing.component";
import { AddLocationComponent } from "./Profile/Location/add-location/add-location.component";
import { ProviderListingComponent } from "./Profile/Provider/provider-listing/provider-listing.component";
import { AddProviderComponent } from "./Profile/Provider/add-provider/add-provider.component";
import { EditProviderComponent } from "./Profile/Provider/edit-provider/edit-provider.component";
import { PlanListingComponent } from "./Insurance-Setup/Plan/plan-listing/plan-listing.component";
import { AddPlanComponent } from "./Insurance-Setup/Plan/add-plan/add-plan.component";
import { EdiSubmitInsuranceListingComponent } from "./Insurance-Setup/Edi-Submit-Insurance/edi-submit-insurance-listing/edi-submit-insurance-listing.component";
import { AddEdiSubmitInsuranceComponent } from "./Insurance-Setup/Edi-Submit-Insurance/add-edi-submit-insurance/add-edi-submit-insurance.component";
import {EdiEligibilityInsuranceListingComponent} from './Insurance-Setup/Edi-Eligibility-Insurance/edi-eligibility-insurance-listing/edi-eligibility-insurance-listing.component';
import {EdiEligibilityInsuranceAddComponent} from './Insurance-Setup/Edi-Eligibility-Insurance/edi-eligibility-insurance-add/edi-eligibility-insurance-add.component';
import { DiagnosisListingComponent } from "./Code-Setup/Diagnosis/diagnosis-listing/diagnosis-listing.component";
import { AddDiagnosisComponent } from "./Code-Setup/Diagnosis/add-diagnosis/add-diagnosis.component";
import { DrugsListingComponent } from "./Code-Setup/Drugs/drugs-listing/drugs-listing.component";
import { AddDrugsComponent } from "./Code-Setup/Drugs/add-drugs/add-drugs.component";
import { ModifierListingComponent } from "./Code-Setup/Modifier/modifier-listing/modifier-listing.component";
import { AddModifierComponent } from "./Code-Setup/Modifier/add-modifier/add-modifier.component";
import { ICD10ProceduresListingComponent } from "./Code-Setup/ICD10-Procedures/icd10-procedures-listing/icd10-procedures-listing.component";
import { AddICD10ProcedureComponent } from "./Code-Setup/ICD10-Procedures/add-icd10-procedures/add-icd10-procedures.component";


import { ProcedureListingComponent } from "./Code-Setup/Procedures/procedure-listing/procedure-listing.component";
import { AddProcedureComponent } from "./Code-Setup/Procedures/add-procedure/add-procedure.component";
import { AddProviderGroupComponent } from "./Profile/Billing-Provider-Group/add-billing-provider/add-provider-group.component";
import { LedgerAccountListingComponent } from "./Payment-Setup/Ledger-Accounts/ledger-account-listing/ledger-account-listing.component";
import { AddLedgerAccountComponent } from "./Payment-Setup/Ledger-Accounts/add-ledger-account/add-ledger-account.component";
import { ProviderGroupListingComponent } from './Profile/Billing-Provider-Group/billing-provider-listing/provider-group-listing.component';
import { FeeScheduleListingComponent } from "./Payment-Setup/Fee-Schedule/fee-schedule-listing/fee-schedule-listing.component";
import { AddFeeScheduleComponent } from "./Payment-Setup/Fee-Schedule/add-fee-schedule/add-fee-schedule.component";
import { OrganizationListingComponent } from "./Profile/Hospice/organization-listing/organization-listing.component";
import { AddOrganizationComponent } from "./Profile/Hospice/add-organization/add-organization.component";
import { PatientStatementSettingsComponent } from "../Billing/Patient-Statement/patient-statement-settings/patient-statement-settings.component";
import { PracticeListingComponent } from "./Profile/Practice/practice-listing/practice-listing.component";
import { AddPracticeComponent } from "./Profile/Practice/add-practice/add-practice.component";
import { ReportSettingsComponent } from "./Application-Setup/report-settings/report-settings.component";
import { DentalProcedureListingComponent } from "./Code-Setup/Procedures/Dental/dental-procedure-listing/dental-procedure-listing.component";
import { AddDentalProcedureComponent } from "./Code-Setup/Procedures/Dental/add-dental-procedure/add-dental-procedure.component";
import { DentalGuard } from "../shared/guards/dental.guard";
import { X12SetupListingComponent } from "./X12-Setup/x12-setup-listing/x12-setup-listing.component";
import { AddX12SetupComponent } from "./X12-Setup/add-x12-setup/add-x12-setup.component";
import { ClearingHouseListingComponent } from "./Clearing-House/clearing-house-listing/clearing-house-listing.component";
import { AddClearingHouseComponent } from "./Clearing-House/add-clearing-house/add-clearing-house.component";
import { SuperAdminGuard } from "../shared/guards/super-admin-guard";
import { EsuperbillTemplateListingComponent } from "./Application-Setup/eSuperbill-templates/esuperbill-template-listing/esuperbill-template-listing.component";
import { AddEsuperbillTemplateComponent } from "./Application-Setup/eSuperbill-templates/add-esuperbill-template/add-esuperbill-template.component";
import { AddOrderingProviderComponent } from "./Profile/Ordering-Provider/add-ordering-provider/add-ordering-provider.component";
import { OrderingProviderListingComponent } from "./Profile/Ordering-Provider/ordering-provider-listing/ordering-provider-listing.component";
import { PatientStatementInvoiceListingComponent } from "./Application-Setup/Practice-Invoices/Patient-Statement-Invoice/patient-statement-invoice-listing/patient-statement-invoice-listing.component";
import { PatientStatementInvoiceDetailComponent } from "./Application-Setup/Practice-Invoices/Patient-Statement-Invoice/patient-statement-invoice-detail/patient-statement-invoice-detail.component";
import { RevenueCodeListingComponent } from "./Code-Setup/Revenue-Codes/revenue-code-listing/revenue-code-listing.component";
import { AddRevenueCodeComponent } from "./Code-Setup/Revenue-Codes/add-revenue-code/add-revenue-code.component";
import { ConditionCodesListingComponent } from "./UB-04-Setup/Condition-Codes/condition-codes-listing/condition-codes-listing.component";
import { AddConditionCodeComponent } from "./UB-04-Setup/Condition-Codes/add-condition-code/add-condition-code.component";
import { OccurrenceCodesListingComponent } from "./UB-04-Setup/Occurrence-Codes/occurrence-codes-listing/occurrence-codes-listing.component";
import { AddOccurrenceCodeComponent } from "./UB-04-Setup/Occurrence-Codes/add-occurrence-code/add-occurrence-code.component";
import { OccurrenceSpanCodesListingComponent } from "./UB-04-Setup/Occurrence-Span-Codes/occurrence-span-codes-listing/occurrence-span-codes-listing.component";
import { AddOccurrenceSpanCodeComponent } from "./UB-04-Setup/Occurrence-Span-Codes/add-occurrence-span-code/add-occurrence-span-code.component";
import { ValueCodesListingComponent } from "./UB-04-Setup/Value-Codes/value-codes-listing/value-codes-listing.component";
import { AddValueCodeComponent } from "./UB-04-Setup/Value-Codes/add-value-code/add-value-code.component";
import { AdjustmentCodeListingComponent } from "./Payment-Setup/Adjustment-Codes/adjustment-code-listing/adjustment-code-listing.component";
import { AddAdjustmentCodeComponent } from "./Payment-Setup/Adjustment-Codes/add-adjustment-code/add-adjustment-code.component";
import { InstitutionalGuard } from "../shared/guards/institutional.guard";
import { AddPaymentCodeComponent } from "./Payment-Setup/Adjustment-Codes copy/add-payment-code/add-payment-code.component";
import { PaymentCodeListingComponent } from "./Payment-Setup/Adjustment-Codes copy/payment-code-listing/payment-code-listing.component";
import { DentalPlanListingComponent } from "./Insurance-Setup/Plan/dental-plan-listing/dental-plan-listing.component";
import { MedicareFQHCPPSListingComponent } from "./Code-Setup/Medicare-FQHC-PPS/medica-fqhc-pps-listing/medicare-fqhc-pps-listing.component";
import { AddMedicareFQHCPPSComponent } from "./Code-Setup/Medicare-FQHC-PPS/add-medicare-fqhc-pps/add-medicare-fqhc-pps.component";
import { PlanHcfaSettingListingComponent } from "./Insurance-Setup/Plan/Plan-HCFA-Settings/plan-hcfa-setting-listing/plan-hcfa-setting-listing.component";
import { AddPlanHcfaSettingComponent } from "./Insurance-Setup/Plan/Plan-HCFA-Settings/add-plan-hcfa-setting/add-plan-hcfa-setting.component";
import { ListOptionsListingComponent } from "./File-Maintainance/List-Options/list-options-listing/list-options-listing.component";
import { AddListOptionComponent } from "./File-Maintainance/List-Options/add-list-option/add-list-option.component";
import { PracticeBasedCheckGuard } from "../shared/guards/practice-based-check-guard";
import { EraPlanMappingListingComponent } from "./Application-Setup/Era-Plan-Mapping/era-plan-mapping-listing/era-plan-mapping-listing.component";
import { AddEraPlanMappingComponent } from "./Application-Setup/Era-Plan-Mapping/add-era-plan-mapping/add-era-plan-mapping.component";
import { AuditLogsListingComponent } from "./Application-Setup/Audit-Logs/audit-logs-listing/audit-logs-listing.component";
import { AuditLogGuard } from "../shared/guards/audit-log.guard";
import { PatientInvoiceSettingComponent } from "./Application-Setup/Practice-Invoices/Patient-Statement-Invoice/patient-invoice-setting/patient-invoice-setting.component";
import { InsurancePolicyNumberFormatListingComponent } from "./Insurance-Setup/insurance-policy-number-format/insurance-policy-number-format-listing/insurance-policy-number-format-listing.component";
import { AddInsurancePolicyNumberFormatComponent } from "./Insurance-Setup/insurance-policy-number-format/add-insurance-policy-number-format/add-insurance-policy-number-format.component";
import { BillingSettingsComponent } from "./Application-Setup/billing-settings/billing-settings/billing-settings.component";
import { UiCustomizationComponent } from "./Application-Setup/UI-Customization/ui-customization/ui-customization.component";
import { TwoFaAuthenticationComponent } from "../shared/components/two-factor-authentication/two-fa-authentication/two-fa-authentication.component";
import { HoldChargeRulesListingComponent } from "./Application-Setup/Hold-Charge-Rules/hold-charge-rules-listing/hold-charge-rules-listing.component";
import { AddHoldChargeRuleComponent } from "./Application-Setup/Hold-Charge-Rules/add-hold-charge-rule/add-hold-charge-rule.component";

export const AppSettingRoutes = [
  { path: 'profile',data:{title : ''}, children: [
    { path: 'billing-providers-group', component: ProviderGroupListingComponent,data:{title:'Billing Providers Group',provider_type:'billing'} },
    { path: 'add-billing-providers-group', component: AddProviderGroupComponent,data:{title:'Add Billing Providers Group',provider_type:'billing'} },
    { path: 'edit-billing-providers-group', component: AddProviderGroupComponent,data:{title:'Edit Billing Providers Group',provider_type:'billing'} },
    { path: 'payto-providers-group', component: ProviderGroupListingComponent,data:{title:'Pay to Providers Group',provider_type:'payto'} },
    { path: 'add-payto-providers-group', component: AddProviderGroupComponent,data:{title:'Add Pay to Providers Group',provider_type:'payto'} },
    { path: 'edit-payto-providers-group', component: AddProviderGroupComponent,data:{title:'Edit Pay to Providers Group',provider_type:'billing'} },
    { path: 'add-referring-provider', component: AddReferringProviderComponent,data:{title:'Add Referring Provider'} },
    { path: 'edit-referring-provider', component: AddReferringProviderComponent,data:{title:'Edit Referring Provider'} },
    { path: 'referring-provider', component: ReferringProviderListingComponent,data:{title:'Referring Providers'}},
    { path: 'locations', component: LocationListingComponent,data:{title:'Locations'}},
    { path: 'add-location', component: AddLocationComponent,data:{title:'Add Location'}},
    { path: 'edit-location', component: AddLocationComponent,data:{title:'Edit Location'}},
    { path: 'providers', component: ProviderListingComponent,data:{title:'Providers'}},
    { path: 'add-provider', component: AddProviderComponent,data:{title:'Add Provider'}},
    { path: 'provider-detail', component: EditProviderComponent,data:{title:'Provider Detail'}},
    { path: 'provider-details', component: EditProviderComponent,data:{title:'User Detail'}},
    // users
    { path: 'users', component: ProviderListingComponent,data:{title:'Users'}},
    { path: 'add-user', component: AddProviderComponent,data:{title:'Add User'}},
    { path: 'user-detail', component: EditProviderComponent,data:{title:'User Detail'}},

    { path: 'organizations', component: OrganizationListingComponent,data:{title:'Hospice'}},
    { path: 'add-organization', component: AddOrganizationComponent,data:{title:'Add Organization'}},
    { path: 'edit-organization', component: AddOrganizationComponent,data:{title:'Edit Orgganization'}},
    { path: 'practices', component: PracticeListingComponent,data:{title:'Practices'}},
    { path: 'add-practice', component: AddPracticeComponent,data:{title:'Add Practice'}},
    { path: 'edit-practice', component: AddPracticeComponent,data:{title:'Edit Practice'}},
    { path: 'add-ordering-provider', component: AddOrderingProviderComponent,data:{title:'Add Ordering Provider'} },
    { path: 'edit-ordering-provider', component: AddOrderingProviderComponent,data:{title:'Edit Ordering Provider'} },
    { path: 'ordering-provider', component: OrderingProviderListingComponent,data:{title:'Ordering Providers'}},
    ]
  },
  // ,
  { path: 'code-setup',data:{title : ''}, children: [
    { path: 'diagnosis', component: DiagnosisListingComponent,data:{title:'Diagnosis'} },
    { path: 'add-diagnosis', component: AddDiagnosisComponent,data:{title:'Add Diagnosis'} },
    { path: 'edit-diagnosis', component: AddDiagnosisComponent,data:{title:'Edit Diagnosis'} },
    
    { path: 'drugs', component: DrugsListingComponent,data:{title:'NDC Codes / Drugs'} },
    { path: 'add-drugs', component: AddDrugsComponent,data:{title:'Add NDC Codes / Drugs'} },
    { path: 'edit-drugs', component: AddDrugsComponent,data:{title:'Edit NDC Codes / Drugs'} },

    { path: 'modifiers', component: ModifierListingComponent,data:{title:'Modifiers'} },
    { path: 'add-modifier', component: AddModifierComponent,data:{title:'Add Modifier'} },
    { path: 'edit-modifier', component: AddModifierComponent,data:{title:'Edit Modifier'} },

    { path: 'medicare-fqhc-pps', component: MedicareFQHCPPSListingComponent,data:{title:'FQHC PPS Rate/Other'} },
    { path: 'add-medicare-fqhc-pps', component: AddMedicareFQHCPPSComponent,data:{title:'Add FQHC PPS Rate/Other'} },
    { path: 'edit-medicare-fqhc-pps', component: AddMedicareFQHCPPSComponent,data:{title:'Edit FQHC PPS Rate/Other'} },



    { canActivate:[InstitutionalGuard], path: 'icd10procedures', component: ICD10ProceduresListingComponent,data:{title:'ICD-10 Procedures'} },
    { canActivate:[InstitutionalGuard], path: 'add-icd10procedures', component: AddICD10ProcedureComponent,data:{title:'Add ICD-10 Procedures'} },
    { canActivate:[InstitutionalGuard], path: 'edit-icd10procedures', component: AddICD10ProcedureComponent,data:{title:'Edit ICD-10 Procedures'} },
    /**************************************************************************************
                          IF DENTAL IS NOT ENABLED
     ***************************************************************************************/
    { path: 'procedures', component: ProcedureListingComponent,data:{title:'Procedures'} },
    { path: 'add-procedure', component: AddProcedureComponent,data:{title:'Add Procedure'} },
    { path: 'edit-procedure', component: AddProcedureComponent,data:{title:'Edit Procedure'} },
    /*************************************************************************************/

    /**************************************************************************************
                          IF DENTAL IS ENABLED
     ***************************************************************************************/
    { path: 'procedures',data:{title:'Procedures'},children:[
      { path: '', component: ProcedureListingComponent,data:{title:''}},
      { canActivate:[DentalGuard]  , path: 'dental',data:{title:'Dental'}, children:[
        { path: '', component: DentalProcedureListingComponent,data:{title:''}},
        { path: 'add', component: AddDentalProcedureComponent,data:{title:'Add'}},
        { path: 'edit', component: AddDentalProcedureComponent,data:{title:'Edit'}},
      ]},
      { path: 'professional',data:{title:'Professional'},children:[
        { path: '', component: ProcedureListingComponent,data:{title:''}},
        { path: 'add', component: AddProcedureComponent,data:{title:'Add'}},
        { path: 'edit', component: AddProcedureComponent,data:{title:'Edit'}},
      ]},

    ]},
    /****************************************************************************************/
    ]
  },
  { path: 'insurance-setup',data:{title : ''}, children: [
    { path: 'plan', component: PlanListingComponent,data :{title:'Plans / Payers'}},
    { path: 'dental-plan', component: DentalPlanListingComponent,data :{title:'Dental Plans / Payers'}},
    { path: 'add-plan', component: AddPlanComponent,data:{title:'Add Plan / Payer'}},
    { path: 'edit-plan', component: AddPlanComponent,data:{title:'Edit Plan / Payer'}},
    { path: 'add-edi-submit-insurance', component: AddEdiSubmitInsuranceComponent,data:{title:'Add EDI Submit Insurance'}},
    { path: 'edit-edi-submit-insurance', component: AddEdiSubmitInsuranceComponent,data:{title:'Edit EDI Submit Insurance'}},
    { path: 'edi-submit-insurance-listing', component: EdiSubmitInsuranceListingComponent,data:{title:'EDI Submit Insurances'}},
    { path: 'edi-eligibility-insurance-listing', component: EdiEligibilityInsuranceListingComponent,data:{title:'EDI Eligibility Insurance'}},
    { path: 'add-edi-eligibility-insurance', component: EdiEligibilityInsuranceAddComponent,data:{title:'EDI Eligibility Insurance Add'}},
    { path: 'edit-edi-eligibility-insurance', component: EdiEligibilityInsuranceAddComponent,data:{title:'Edit EDI Eligibility Insurance'}},
    { path: 'plan-hcfa-settings', component: PlanHcfaSettingListingComponent,data:{title:'Plan HCFA Settings'}},
    { path: 'add-plan-hcfa-settings', component: AddPlanHcfaSettingComponent,data:{title:'Add Plan HCFA Settings'}},
    { path: 'edit-plan-hcfa-settings', component: AddPlanHcfaSettingComponent,data:{title:'Edit Plan HCFA Settings'}},
    { path: 'insurance-policy-id-format', component: InsurancePolicyNumberFormatListingComponent,data:{title:'Insurance Policy ID Format'}},
    { path: 'add-insurance-policy-id-format', component: AddInsurancePolicyNumberFormatComponent,data:{title:'Add Insurance Policy ID Format'}},
    { path: 'edit-insurance-policy-id-format', component: AddInsurancePolicyNumberFormatComponent,data:{title:'Edit Insurance Policy ID Format'}},
    ]
  },
  { path: 'payment-setup',data:{title : ''}, children: [
    { path: 'ledger-accounts', component: LedgerAccountListingComponent,data :{title:'Ledger Accounts'}},
    { path: 'add-ledger-account', component: AddLedgerAccountComponent,data:{title:'Add Ledger Account'}},
    { path: 'edit-ledger-account', component: AddLedgerAccountComponent,data:{title:'Edit Ledger Account'}},
    
    /**************************************************************************************
                          IF DENTAL IS NOT ENABLED
     ***************************************************************************************/
    
    
    { path: 'fee-schedules', component: FeeScheduleListingComponent,data :{title:'Fee Schedules'}},
    { path: 'add-fee-schedule', component: AddFeeScheduleComponent,data:{title:'Add Fee Schedule'}},
    { path: 'edit-fee-schedule', component: AddFeeScheduleComponent,data:{title:'Edit Fee Schedule'}},


    /**************************************************************************************
                          IF DENTAL IS ENABLED
     ***************************************************************************************/

    { path: 'fee-schedules',data:{title:'Fee Schedules'},children:[
      { path: '', component: FeeScheduleListingComponent,data:{title:''}},
      { canActivate:[DentalGuard]  , path: 'dental',data:{title:'Dental', action:'isDental'}, children:[
        { path: '', component: FeeScheduleListingComponent,data:{title:'', action:'isDental'}},
        { path: 'add', component: AddFeeScheduleComponent,data:{title:'Add'  }},
        { path: 'edit', component: AddFeeScheduleComponent,data:{title:'Edit'}},
      ]},
      { path: 'professional',data:{title:'Professional'},children:[
        { path: '', component: FeeScheduleListingComponent,data:{title:''}},
        { path: 'add', component: AddFeeScheduleComponent,data:{title:'Add'}},
        { path: 'edit', component: AddFeeScheduleComponent,data:{title:'Edit'}},
      ]},

    ]},
	
    { path: 'adjustment-codes', component: AdjustmentCodeListingComponent,data:{title:'Adjustment Codes'}},
    { path: 'add-adjustment-code', component: AddAdjustmentCodeComponent,data:{title:'Add Adjustment Code'}},
    { path: 'edit-adjustment-code', component: AddAdjustmentCodeComponent,data:{title:'Edit Adjustment Code'}},

    { path: 'payment-codes', component: PaymentCodeListingComponent,data:{title:'Payment Codes'}},
    { path: 'add-payment-code', component: AddPaymentCodeComponent,data:{title:'Add Payment Code'}},
    { path: 'edit-payment-code', component: AddPaymentCodeComponent,data:{title:'Edit Payment Code'}},

    ]
  },
  { path: 'application-setup',data:{title : ''}, children: [
    { path: 'patient-statement', component: PatientStatementSettingsComponent,data :{title:'Patient Statement'}},
    { path: 'reports', component: ReportSettingsComponent,data :{title:'Billing / Reports'}},
    { path: 'x12-setup-listing', component: X12SetupListingComponent,data :{title:'X12 Setup'} ,canActivate:[SuperAdminGuard]},
    { path: 'add-x12-setup', component: AddX12SetupComponent,data :{title:'Add X12 Setup'} ,canActivate:[SuperAdminGuard]},
    { path: 'edit-x12-setup', component: AddX12SetupComponent,data :{title:'Edit X12 Setup'} ,canActivate:[SuperAdminGuard]},
    { path: 'clearing-houses', component: ClearingHouseListingComponent,data :{title:'Clearing Houses'} ,canActivate:[SuperAdminGuard]},
    { path: 'add-clearing-house', component: AddClearingHouseComponent,data :{title:'Add Clearing House'} ,canActivate:[SuperAdminGuard]},
    { path: 'edit-clearing-house', component: AddClearingHouseComponent,data :{title:'Edit Clearing House'} ,canActivate:[SuperAdminGuard]},
    { path: 'audit-logs',canActivate:[AuditLogGuard], component: AuditLogsListingComponent,data :{title:'Audit Logs'}},

    { path: 'eSuperbill-templates', component: EsuperbillTemplateListingComponent,data :{title:'eSuperbill Templates'}},
    { path: 'add-eSuperbill-template', component: AddEsuperbillTemplateComponent,data :{title:'Add eSuperbill Template'}},
    { path: 'edit-eSuperbill-template', component: AddEsuperbillTemplateComponent,data :{title:'Edit eSuperbill Template'}},
    { path: 'practice-invoices',data :{title:'Practice Invoices'}, children: [
      { path: 'statement-invoices', component: PatientStatementInvoiceListingComponent,data :{title:'Statement Invoices'}},
      { path: 'statement-invoices-detail', component: PatientStatementInvoiceDetailComponent,data :{title:'Statement Invoices Detail'}},
      { path: 'invoice-settings', component: PatientInvoiceSettingComponent,data :{title:'Invoice Settings'}},
    ]},
    { path: 'era-plan-mapping', component: EraPlanMappingListingComponent,data:{title:'ERA Insurance Plan Mapping'} },
    { path: 'add-era-plan-mapping', component: AddEraPlanMappingComponent,data:{title:'Add ERA Insurance Plan Mapping'} },
    { path: 'edit-era-plan-mapping', component: AddEraPlanMappingComponent,data:{title:'Edit ERA Insurance Plan Mapping'} },
    { path: 'billing-settings', component: BillingSettingsComponent,data :{title:'Billing Settings'}},
    { path: 'ui-customization', component: UiCustomizationComponent,data :{title:'Theme Settings'}},
    { path: 'security', component: TwoFaAuthenticationComponent,data :{title:'Security'}},
    { path: 'hold-charge-rules', component: HoldChargeRulesListingComponent,data :{title:'Hold Charge Rules'}},
    { path: 'add-hold-charge-rule', component: AddHoldChargeRuleComponent,data :{title:'Add Hold Charge Rule'}},
    { path: 'edit-hold-charge-rule', component: AddHoldChargeRuleComponent,data :{title:'Edit Hold Charge Rule'}},
  ]
  },
  { path: 'file-maintainance',data:{title : ''}, children: [
    { path: 'list-options', component: ListOptionsListingComponent,data :{title:'List Options'},canActivate:[PracticeBasedCheckGuard]},
    { path: 'add-list-option', component: AddListOptionComponent,data :{title:'Add List Option'},canActivate:[PracticeBasedCheckGuard]},
    { path: 'edit-list-option', component: AddListOptionComponent,data :{title:'Edit List Option'},canActivate:[PracticeBasedCheckGuard]},
    ]
  },
  { canActivate:[InstitutionalGuard], path: 'ub-04-setup',data:{title : ''}, children: [
    { path: 'condition-codes', component: ConditionCodesListingComponent,data :{title:'Condition Codes'}},
    { path: 'add-condition-code', component: AddConditionCodeComponent,data:{title:'Add Condition Code'}},
    { path: 'edit-condition-code', component: AddConditionCodeComponent,data:{title:'Edit Condition Code'}},
    { path: 'occurrence-codes', component: OccurrenceCodesListingComponent,data :{title:'Occurrence Codes'}},
    { path: 'add-occurrence-code', component: AddOccurrenceCodeComponent,data:{title:'Add Occurrence Code'}},
    { path: 'edit-occurrence-code', component: AddOccurrenceCodeComponent,data:{title:'Edit Occurrence Code'}},
    { path: 'occurrence-span-codes', component: OccurrenceSpanCodesListingComponent,data :{title:'Occurrence Span Codes'}},
    { path: 'add-occurrence-span-code', component: AddOccurrenceSpanCodeComponent,data:{title:'Add Occurrence Span Code'}},
    { path: 'edit-occurrence-span-code', component: AddOccurrenceSpanCodeComponent,data:{title:'Edit Occurrence Span Code'}},
    { path: 'value-codes', component: ValueCodesListingComponent,data :{title:'Value Codes'}},
    { path: 'add-value-code', component: AddValueCodeComponent,data:{title:'Add Value Code'}},
    { path: 'edit-value-code', component: AddValueCodeComponent,data:{title:'Edit Value Code'}},
    { path: 'revenue-codes', component: RevenueCodeListingComponent,data:{title:'Revenue Codes'} },
    { path: 'add-revenue-code', component: AddRevenueCodeComponent,data:{title:'Add Revenue Code'} },
    { path: 'edit-revenue-code', component: AddRevenueCodeComponent,data:{title:'Edit Revenue Code'} },
    ]
  },

];
