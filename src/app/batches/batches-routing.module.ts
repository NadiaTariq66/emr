import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AddReferralComponent } from './referral/add-referral/add-referral.component';
import { ReferralListingComponent } from './referral/referral-listing/referral-listing.component';
import { AdvancePaymentListingComponent } from '../patient/demographics/advance-payment/advance-payment-listing/advance-payment-listing.component';
import { AddAdvancePaymentComponent } from '../patient/demographics/advance-payment/add-advance-payment/add-advance-payment.component';
import { EraLogListingComponent } from './era/era-log-listing/era-log-listing.component';
import { AdminGuard } from '../shared/guards/admin-guard';
import { ClearingHouseReportComponent } from './clearing-house/clearing-house-report/clearing-house-report.component';
import { PatientsInsurancesListingComponent } from './patients-insurances/patients-insurances-listing/patients-insurances-listing.component';
import { PatientsEligibilityListingComponent } from './patients-eligibility/patients-eligibility-listing/patients-eligibility-listing.component';
import { CopayPaymentListingComponent } from '../patient/demographics/copay-payment/copay-payment-listing/copay-payment-listing.component';
import { ClaimSearchComponent } from './claim-search/claim-search.component';
import { ProviderPaymentListingComponent } from './provider-payment/provider-payment-listing/provider-payment-listing.component';
import { AddProviderPaymentComponent } from './provider-payment/add-provider-payment/add-provider-payment.component';
import { OnlinePaymentLogsComponent } from '../Billing/Patient-Payments/online-payment-logs/online-payment-logs.component';
import { EditPatientInsuranceComponent } from './patients-insurances/edit-patient-insurance/edit-patient-insurance.component';
import { PatientsInsuranceCoverageListingComponent } from './patients-insurance-coverage/patients-insurance-coverage-listing/patients-insurance-coverage-listing.component';

const routes: Routes = [
  {path:'referrals',component:ReferralListingComponent,data:{title:'Referrals', key: 'batch_referrals'}},
  {path:'add-referral',component:AddReferralComponent,data:{title:'Add Referral', key: 'batch_add_referrals'}},
  {path:'edit-referral',component:AddReferralComponent,data:{title:'Edit Referral', key: 'batch_edit_referrals'}},
  {path:'advance-payments',component:AdvancePaymentListingComponent,data:{title:'Advance Payments'}},
  {path:'add-advance-payment',component:AddAdvancePaymentComponent,data:{title:'Add Advance Payment'}},
  {path:'edit-advance-payment',component:AddAdvancePaymentComponent,data:{title:'Edit Advance Payment'}},
  {path:'patient-payments',component:AdvancePaymentListingComponent,data:{title:'Patient Payments'}},
  {path:'add-patient-payment',component:AddAdvancePaymentComponent,data:{title:'Add Patient Payment'}},
  {path:'edit-patient-payment',component:AddAdvancePaymentComponent,data:{title:'Edit Patient Payment'}},
  {path:'copay-payments',component:CopayPaymentListingComponent,data:{title:'Copay Payments'}},
  {path:'add-copay-payment',component:AddAdvancePaymentComponent,data:{title:'Add Copay Payment',copayData:{paymentComponentType:'copay',isCopay:true},}},
  {path:'edit-copay-payment',component:AddAdvancePaymentComponent,data:{title:'Edit Copay Payment',copayData:{paymentComponentType:'copay',isCopay:true},}},
  {path:'era-log',component:EraLogListingComponent,data:{title:'ERA Log'}},
  {path: 'clearing-house-report',component: ClearingHouseReportComponent, data: { title: 'Clearing House Reports' }},
  {path: 'patients-insurances',component: PatientsInsurancesListingComponent, data: { title: 'Patient Insurances' }},
  {path:'patients-eligibility',component:PatientsEligibilityListingComponent,data:{title:'Patients Eligibility'}},
  {path:'claims-search',component:ClaimSearchComponent,data:{title:'Claims'}},
  {path:'provider-payments',component:ProviderPaymentListingComponent,data:{title:'Provider Payments',isManualProviderPayment:true}},
  {path:'online-provider-payments',component:ProviderPaymentListingComponent,data:{title:'Online Provider Payments',isManualProviderPayment:false}},
  {path:'add-provider-payment',component:AddProviderPaymentComponent,data:{title:'Add Provider Payment'}},
  {path:'edit-provider-payment',component:AddProviderPaymentComponent,data:{title:'Edit Provider Payment'}},
  {path:'online-payment-logs',component:OnlinePaymentLogsComponent,data:{title:'Online Payment Logs'}},
  { path: 'edit-insurance', component: EditPatientInsuranceComponent, data: { title: 'Edit Insurance', key: 'insurance' } },
  {path:'patients-insurance-coverage',component:PatientsInsuranceCoverageListingComponent,data:{title:'Patients Insurance Coverage'}},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class batchesRoutingModule { }
