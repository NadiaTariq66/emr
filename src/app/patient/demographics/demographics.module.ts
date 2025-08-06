import { AdjustmentPaymentPopupModule } from './../../shared/components/online-payment/adjustment-payment-popup/adjustment-payment-popup.module';
import { TransferBalanceModule } from './../../shared/components/transfer-balance/transfer-balance.module';
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { NgxMaskModule } from "ngx-mask";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { PipeModule } from "src/app/shared/pipes/pipe.module";
import { SearchModule, ZipModule } from "src/app/shared";
import { NgbModule } from "@ng-bootstrap/ng-bootstrap";
import { DemographicsComponent } from "./demographics.component";
import { PatientSearchComponent } from "./patient-search/patient-search.component";
import { PatientListingComponent } from "./patient-listing/patient-listing.component";
import { AdvancePaymentListingComponent } from "./advance-payment/advance-payment-listing/advance-payment-listing.component";
import { AddAdvancePaymentComponent } from "./advance-payment/add-advance-payment/add-advance-payment.component";
import { SharedModule } from "src/app/shared/shared.module";
import { ReferringProviderModule, ProviderModule,LocationModule } from "src/app/application-settings";
import { ActivePatientModule } from "src/app/shared/components/mark-patient-active-popup/activate-patient.module";
import { NgSelectModule } from "@ng-select/ng-select";
import { ScrollToFirstInvalidModule } from "src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module";
import { ContactListingComponent } from './contacts/contact-listing/contact-listing.component';
import { AddContactComponent } from './contacts/add-contact/add-contact.component';
import { PharmacyPopupModule } from "src/app/shared/components/pharamacy-attachment-popup/pharmacy-popup.module";
import { OnlinePaymentModule } from "src/app/shared/components/online-payment/online-payment-popup/online-payment-popup/online-payment.module";
import { VoidRefundPaymentModule } from "src/app/shared/components/online-payment/void-refund-payment/void-refund-payment.module";
import { CopayPaymentListingComponent } from './copay-payment/copay-payment-listing/copay-payment-listing.component';
import { ImgFallbackModule } from "src/app/shared/directives/img-fallback/img-fallback.directive.module";
import { CopayAndAdvanceInvoiceModule } from "src/app/shared/components/copay_and_advance_invoice/copay_and_advance_invoice.module";
import { NgxPrintModule } from "ngx-print";
import { ViewEDIFileModule } from "src/app/shared/components/view-edi-file/view-edi-file.module";
import { FamilyListingComponent } from "./family/family-listing/family-listing.component";
import { AddFamilyComponent } from "./family/add-family/add-family.component";
import { PatientFamilyComponent } from './family/patient-family/patient-family.component';
import { IncomeListingComponent } from './family/income-listing/income-listing.component';
import { AmountFormatDirectiveModule } from "src/app/shared/directives/amount-format.directive/amount-format.directive.module";
import { AddIncomeComponent } from './family/add-income/add-income.component';
import { PlanModule } from "src/app/application-settings/Insurance-Setup/Plan/plan.module";
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { AddAddressModule } from 'src/app/application-settings/Insurance-Setup/Plan/add-address/add-address.module';
import { AddPlanAddressModule } from 'src/app/application-settings/Insurance-Setup/Plan/add-plan-address-popup/add-plan-address.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';
import { AuditLogsModule } from 'src/app/application-settings/Application-Setup/Audit-Logs/audit-logs.module';
import { PatientAcoEnrollmentComponent } from './patient-aco-enrollment/patient-aco-enrollment.component';
@NgModule({
    imports: [
        CommonModule,
        ReactiveFormsModule,
        NgxMaskModule.forRoot(),
        NgbModule,
        FormsModule,
        ActivePatientModule,
        ReferringProviderModule,
        ProviderModule,
        SearchModule,
        PipeModule,
        SharedModule,
        ZipModule,
        NgSelectModule,
        PlanModule,
        LocationModule,
        ScrollToFirstInvalidModule,
        OnlinePaymentModule,
        ImgFallbackModule,
        VoidRefundPaymentModule,
        CopayAndAdvanceInvoiceModule,
        NgxPrintModule,
        ViewEDIFileModule,
        AmountFormatDirectiveModule,
        TransferBalanceModule,
        AdjustmentPaymentPopupModule,
        fullNameDirectiveModule,
        AddAddressModule,
        AddPlanAddressModule,
        PerfectScrollbarModule,
        // PharmacyPopupModule
        ListOptionsDropdownModule,
        AuditLogsModule
    ],
    declarations: [
      DemographicsComponent, 
      PatientSearchComponent, 
      PatientListingComponent, 
      AdvancePaymentListingComponent, 
      AddAdvancePaymentComponent, ContactListingComponent, AddContactComponent, CopayPaymentListingComponent,FamilyListingComponent,AddFamilyComponent, PatientFamilyComponent, IncomeListingComponent, AddIncomeComponent, PatientAcoEnrollmentComponent
    ],
    exports : [DemographicsComponent,PatientSearchComponent,PatientListingComponent,AdvancePaymentListingComponent,AddAdvancePaymentComponent,ContactListingComponent,CopayPaymentListingComponent,FamilyListingComponent,AddFamilyComponent,PatientFamilyComponent,IncomeListingComponent,AddIncomeComponent,PatientAcoEnrollmentComponent]
  })

  export class DemographicsModule { }