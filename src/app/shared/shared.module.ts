import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {AppointmentsModule} from './components/appointments/appointments.module';
import {ChargeCaptureModule} from './components/charge-capture/charge-capture.module';
import { CanDeactivatePopupModule } from './components/can-deactivate-popup/can-deactivate-popup.module';

@NgModule({
  imports: [
    CommonModule,
    AppointmentsModule,
    ChargeCaptureModule,
    CanDeactivatePopupModule
  ],
  exports: [AppointmentsModule],
  declarations: []
})
export class SharedModule { }
