import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { HcfaComponent } from './hcfa.component';
import { PipeModule } from '../../pipes/pipe.module';
import { HcfaStatusAlertComponent } from './hcfa-status-alert/hcfa-status-alert.component';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';

@NgModule({
  imports: [
    CommonModule,
    NgbModule,
    PipeModule,
    PerfectScrollbarModule
  ],
  declarations: [HcfaComponent, HcfaStatusAlertComponent],
  exports: [HcfaComponent,HcfaStatusAlertComponent]
})
export class HCFAModule { }
