import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsRoutingModule } from './reports-routing.module';
import { PatientAgingReportComponent } from './Billing-Reports/patient-aging-report/patient-aging-report.component';
import { PlanAgingReportComponent } from './Billing-Reports/plan-aging-report/plan-aging-report.component';
import { SearchModule } from '../shared';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { AdvanceSearchTemplateModule } from '../shared/components/advance-search-templates/advance-search-templates.module';
import { AdvanceSearchTemplatesComponent } from '../shared/components/advance-search-templates/advance-search-templates.component';
import { MainReportComponent } from './Billing-Reports/main-report/main-report.component';
import { PipeModule } from '../shared/pipes/pipe.module';
import { DailyChargesReportComponent } from './Billing-Reports/daily-charges-report/daily-charges-report.component';
import { DailyPaymentsReportComponent } from './Billing-Reports/daily-payments-report/daily-payments-report.component';
import { CptAnalysisReportComponent } from './Billing-Reports/cpt-analysis-report/cpt-analysis-report.component';
import { CopayReportComponent } from './Billing-Reports/copay-report/copay-report.component';
import { RevenueByProviderReportComponent } from './Billing-Reports/revenue-by-provider-report/revenue-by-provider-report.component';
import { ChequeSummaryReportComponent } from './Billing-Reports/cheque-summary-report/cheque-summary-report.component';
import { ClaimLevelAgingReportComponent } from './Billing-Reports/claim-level-aging-report/claim-level-aging-report.component';
import { ChargesVerificationReportComponent } from './Billing-Reports/charges-verification-report/charges-verification-report.component';
import { ArAnalysisReportComponent } from './Billing-Reports/ar-analysis-report/ar-analysis-report.component';
import { PracticeBasedControlsModule } from '../shared/directives/practice-based-controls/practice-based-controls.module';
import { PatientPaymentsReportComponent } from './Billing-Reports/patient-payments-report/patient-payments-report.component';
import { PracticeSummaryReportComponent } from './Billing-Reports/Charges-Reports/practice-summary-report/practice-summary-report.component';
import { PatientDemographicsReportComponent } from './Billing-Reports/patient-demographics-report/patient-demographics-report.component';
import { DemographicsModule } from '../patient/demographics/demographics.module';
import { ChargesModule } from '../Billing/Charges/charges.module';
import { BillingModule } from '../Billing/billing.module';
import { AddPatientPaymentModule } from '../Billing/Patient-Payments/add-patient-payment.module';
import { PatientAdjustmentsReportComponent } from './Billing-Reports/patient-adjustments-report/patient-adjustments-report.component';
import { RevenueByFinancialClassReportComponent } from './Billing-Reports/revenue-by-financial-class-report/revenue-by-financial-class-report.component';
import { AgingByLineItemReportComponent } from './Billing-Reports/aging-by-line-item-report/aging-by-line-item-report.component';
import { TransactionReportComponent } from './Billing-Reports/transaction-report/transaction-report.component';
import { NetCollectionByFinancialClassReportComponent } from './Billing-Reports/net-collection-by-financial-class-report/net-collection-by-financial-class-report.component';
import { ChargesCountByFinancialClassReportComponent } from './Billing-Reports/charges-count-by-financial-class-report/charges-count-by-financial-class-report.component';
import { AgingByFinancialClassReportComponent } from './Billing-Reports/aging-by-financial-class-report/aging-by-financial-class-report.component';
import { DefaultReportFiltersComponent } from './default-report-filters/default-report-filters.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ReportFiltersModule } from '../user/user-settings/report-filters/report-filters.module';
import { DailyCollectionReportComponent } from './Billing-Reports/daily-collection-report/daily-collection-report.component';
import { ConsolidatedBillingReportComponent } from './Billing-Reports/consolidated-billing-report/consolidated-billing-report.component';
import { UserActivityReportComponent } from './Billing-Reports/Charges-Reports/user-activity-report/user-activity-report.component';
import { DosAgingReportComponent } from './Billing-Reports/dos-aging-report/dos-aging-report.component';
import { CcmPaymentsReportComponent } from './Billing-Reports/ccm-payments-report/ccm-payments-report.component';
import { ClaimSummaryReportComponent } from './Billing-Reports/claim-summary-report/claim-summary-report.component';
import { FparFinancialReportComponent } from './Billing-Reports/Charges-Reports/fpar-financial-report/fpar-financial-report.component';
import { ProcedureLevelReportComponent } from './Billing-Reports/procedure-level-report/procedure-level-report.component';
import { TotalAdjustmentReportComponent } from './Billing-Reports/total-adjustment-report/total-adjustment-report.component';
import { PatientActiveAdmissionReportComponent } from './Billing-Reports/patient-active-admission-report/patient-active-admission-report.component';

@NgModule({
  imports: [
    CommonModule,
    ReportsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    SearchModule,
    AdvanceSearchTemplateModule, 
    PipeModule,
    PracticeBasedControlsModule,
    DemographicsModule,
    BillingModule,
    ChargesModule,
    AddPatientPaymentModule,
    NgSelectModule,
    ReportFiltersModule
  ],
  declarations: [PatientAgingReportComponent, PlanAgingReportComponent, MainReportComponent, DailyChargesReportComponent, DailyPaymentsReportComponent, CptAnalysisReportComponent,CopayReportComponent, RevenueByProviderReportComponent,ChequeSummaryReportComponent,RevenueByProviderReportComponent,ClaimLevelAgingReportComponent,ChargesVerificationReportComponent, ArAnalysisReportComponent, PatientPaymentsReportComponent, PracticeSummaryReportComponent, PatientAdjustmentsReportComponent,PatientDemographicsReportComponent, RevenueByFinancialClassReportComponent, AgingByLineItemReportComponent, TransactionReportComponent, NetCollectionByFinancialClassReportComponent,ChargesCountByFinancialClassReportComponent, AgingByFinancialClassReportComponent, DefaultReportFiltersComponent, DailyCollectionReportComponent, ConsolidatedBillingReportComponent, UserActivityReportComponent, DosAgingReportComponent, CcmPaymentsReportComponent, ClaimSummaryReportComponent, FparFinancialReportComponent, TotalAdjustmentReportComponent, ProcedureLevelReportComponent, PatientActiveAdmissionReportComponent],
  entryComponents: [AdvanceSearchTemplatesComponent],

})
export class reportsModule { }
