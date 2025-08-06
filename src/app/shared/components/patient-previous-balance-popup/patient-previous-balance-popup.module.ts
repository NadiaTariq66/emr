import { NgModule } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { PatientPreviousBalancePopupComponent } from './patient-previous-balance-popup.component';
import { PipeModule } from '../../pipes/pipe.module';
import { fullNameDirectiveModule } from '../../directives/full-name/full-name.directive.module';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    PipeModule,
    fullNameDirectiveModule
  ],
  providers:[CurrencyPipe],
  declarations: [PatientPreviousBalancePopupComponent],
  exports: [PatientPreviousBalancePopupComponent]
})
export class PatientPreviousBalancePopupModule { }

