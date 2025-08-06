import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProviderModule, DiagnosisModule, ProceduresModule } from 'src/app/application-settings';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { ChargeProcedureComponent } from './charge-procedure.component';
import { RevenueCodesModule } from 'src/app/application-settings/Code-Setup/Revenue-Codes/revenue-codes.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    NgSelectModule,
    ProviderModule,
    DiagnosisModule,
    ProceduresModule,
    PerfectScrollbarModule,
    RevenueCodesModule
  ],
  declarations: [
    ChargeProcedureComponent,
  ],
  exports: [ChargeProcedureComponent],
  
})
export class ChargeProcedureModule { }
