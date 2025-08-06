import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PatientAgingReportComponent } from './Billing-Reports/patient-aging-report/patient-aging-report.component';
import { PlanAgingReportComponent } from './Billing-Reports/plan-aging-report/plan-aging-report.component';
import { DailyChargesReportComponent } from './Billing-Reports/daily-charges-report/daily-charges-report.component';
import { DailyPaymentsReportComponent } from './Billing-Reports/daily-payments-report/daily-payments-report.component';
import { CptAnalysisReportComponent } from './Billing-Reports/cpt-analysis-report/cpt-analysis-report.component';
import { CopayReportComponent } from './Billing-Reports/copay-report/copay-report.component';
import { RevenueByProviderReportComponent } from './Billing-Reports/revenue-by-provider-report/revenue-by-provider-report.component';
import { ChequeSummaryReportComponent } from './Billing-Reports/cheque-summary-report/cheque-summary-report.component';
import { ClaimLevelAgingReportComponent } from './Billing-Reports/claim-level-aging-report/claim-level-aging-report.component';
import { ChargesVerificationReportComponent } from './Billing-Reports/charges-verification-report/charges-verification-report.component';
import { ArAnalysisReportComponent } from './Billing-Reports/ar-analysis-report/ar-analysis-report.component';
import { PatientPaymentsReportComponent } from './Billing-Reports/patient-payments-report/patient-payments-report.component';
import { PracticeSummaryReportComponent } from './Billing-Reports/Charges-Reports/practice-summary-report/practice-summary-report.component';
import { PatientAdjustmentsReportComponent } from './Billing-Reports/patient-adjustments-report/patient-adjustments-report.component';
import { PatientDemographicsReportComponent } from './Billing-Reports/patient-demographics-report/patient-demographics-report.component';
import { RevenueByFinancialClassReportComponent } from './Billing-Reports/revenue-by-financial-class-report/revenue-by-financial-class-report.component';
import { AgingByLineItemReportComponent } from './Billing-Reports/aging-by-line-item-report/aging-by-line-item-report.component';
import { TransactionReportComponent } from './Billing-Reports/transaction-report/transaction-report.component';
import { NetCollectionByFinancialClassReportComponent } from './Billing-Reports/net-collection-by-financial-class-report/net-collection-by-financial-class-report.component';
import { ChargesCountByFinancialClassReportComponent } from './Billing-Reports/charges-count-by-financial-class-report/charges-count-by-financial-class-report.component';
import { AgingByFinancialClassReportComponent } from './Billing-Reports/aging-by-financial-class-report/aging-by-financial-class-report.component';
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

const routes: Routes = [
    { path: 'patient-reports', data: { title: 'Patient Reports' }, children: [
      { path: '', redirectTo: 'patient-aging-report', pathMatch: 'full' },
      { path: 'patient-aging-report', component: PatientAgingReportComponent, data: { title: 'Patient Aging Report'}},
      { path: 'patient-payments-report', component: PatientPaymentsReportComponent, data: { title: 'Patient Payments Report'}},
      { path: 'copay-report', component: CopayReportComponent, data: { title: 'Copay Report'}},
      { path: 'patient-adjustments-report', component: PatientAdjustmentsReportComponent, data: { title: 'Patient Adjustments Report'}},
      { path: 'demographics-report', component: PatientDemographicsReportComponent, data: { title: 'Demographics Report'}},
      { path: 'transaction-report', component: TransactionReportComponent, data: { title: 'Transaction Report'}},
      { path: 'daily-collection-report', component: DailyCollectionReportComponent, data: { title: 'Daily Collection Report'}},
      { path: 'patient-active-admission-report', component: PatientActiveAdmissionReportComponent, data: { title: 'Patient Active Admission Report'}}
      ]
    },
    { path: 'ar-reports', data: { title: 'AR Reports' }, children: [
      { path: '', redirectTo: 'plan-aging-report', pathMatch: 'full' },
      { path: 'plan-aging-report', component: PlanAgingReportComponent, data: { title: 'Plan Aging Report'}},
      { path: 'ar-analysis-report', component: ArAnalysisReportComponent, data: { title: 'AR Analysis Report'}},
      { path: 'cpt-analysis-report', component: CptAnalysisReportComponent, data: { title: 'CPT Analysis Report'}},
      { path: 'claim-level-aging', component: ClaimLevelAgingReportComponent, data: { title: 'Claim Level Aging Report'}},
      { path: 'procedure-level-aging', component: ProcedureLevelReportComponent, data: { title: 'Procedure Level Aging Report'}},
      { path: 'aging-by-cpt-codes', component: AgingByLineItemReportComponent, data: { title: 'Aging By CPT Codes Report'}},
      { path: 'dos-aging-report', component: DosAgingReportComponent, data: { title: 'Aging By DOS Report'}},
      ]
    },
    { path: 'charges-reports', data: { title: 'Charges Reports' }, children: [
      { path: '', redirectTo: 'daily-charges-report', pathMatch: 'full' },
      { path: 'daily-charges-report', component: DailyChargesReportComponent, data: { title: 'Daily Charges Report'}},
      { path: 'charges-verification-report', component: ChargesVerificationReportComponent, data: { title: 'Charges Verification Report'}},
      { path: 'practice-summary-report', component: PracticeSummaryReportComponent, data: { title: 'Practice Summary Report'}},
      { path: 'charges-count-by-financial-class', component: ChargesCountByFinancialClassReportComponent, data: { title: 'Charges Count By Financial Class Report'}},
      { path: 'user-activity-report', component: UserActivityReportComponent, data: { title: 'User Activity Report'}},
      { path: 'fpar-financial-report', component: FparFinancialReportComponent, data: { title: 'FPAR Financial Report'}},
      ]
    },
    { path: 'insurance-reports', data: { title: 'Insurance Reports' }, children: [
      { path: '', redirectTo: 'check-summary-report', pathMatch: 'full' },
      { path: 'check-summary-report', component: ChequeSummaryReportComponent, data: { title: 'Check Summary Report'}},
      { path: 'insurance-payments-report', component: DailyPaymentsReportComponent, data: { title: 'Insurance Payments Report'}},
      { path: 'revenue-by-provider', component: RevenueByProviderReportComponent, data: { title: 'Revenue By Provider Report'}},
      { path: 'consolidated-billing-report', component: ConsolidatedBillingReportComponent, data: { title: 'Consolidated Billing Report'}},
      { path: 'ccm-consolidated-report', component: CcmPaymentsReportComponent, data: { title: 'CCM Consolidated Report'}},
      { path: 'total-adjustment-report', component: TotalAdjustmentReportComponent, data: { title: 'Total Adjustment Report'}},
      ]
    },
    { path: 'financial-class-reports', data: { title: 'Reports By Financial Class' }, children: [
      { path: '', redirectTo: 'revenue-by-fc-report', pathMatch: 'full' },
      { path: 'revenue-by-fc-report', component: RevenueByFinancialClassReportComponent, data: { title: 'Revenue By FC Report'}},
      { path: 'aging-by-fc-report', component: AgingByFinancialClassReportComponent, data: { title: 'Aging By FC Report'}},
      { path: 'net-collection-by-fc-report', component: NetCollectionByFinancialClassReportComponent, data: { title: 'Net Collection By FC Report'}},
      { path: 'charges-count-by-fc-report', component: ChargesCountByFinancialClassReportComponent, data: { title: 'Charges Count By FC Report'}},
      ]
    },
    { path: 'claim-submission-reports', data: { title: 'Claim Submission Reports' }, children: [
      { path: '', redirectTo: 'claim-summary-report', pathMatch: 'full' },
      { path: 'claim-summary-report', component: ClaimSummaryReportComponent, data: { title: 'Claim Summary Report'}},
      ]
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }
