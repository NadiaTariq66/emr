import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { OnlinePaymentPopupComponent } from './online-payment-popup.component';
import { NgxMaskModule } from 'ngx-mask';
import { ZipModule } from '../../../zip/zip.module';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { ProviderModule } from 'src/app/application-settings';
import { OnlinePaymentScreenComponent } from '../../online-payment-screen/online-payment-screen.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { BillingProviderModule } from 'src/app/application-settings/Profile/Billing-Provider-Group/billing-provider.module';
import { PlanModule } from 'src/app/application-settings/Insurance-Setup/Plan/plan.module';
import { OnlinePaymentByPatientComponent } from '../../online-payment-by-patient/online-payment-by-patient.component';
import { DatepickerModule } from '../../../datepicker/datepicker.module';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    ZipModule,
    PipeModule,
    ProviderModule,
    NgSelectModule,
    BillingProviderModule,
    PlanModule,
    DatepickerModule
    
  ],
  declarations: [OnlinePaymentPopupComponent,OnlinePaymentScreenComponent,OnlinePaymentByPatientComponent],
  exports: [OnlinePaymentPopupComponent,OnlinePaymentScreenComponent,OnlinePaymentByPatientComponent]
})
export class OnlinePaymentModule { }
