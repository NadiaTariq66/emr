import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModalModule, NgbTooltipModule} from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CopayAndAdvanceInvoicePopupComponent } from './copay-and-advance-invoice-popup/copay-and-advance-invoice-popup.component';
import { PipeModule } from '../../pipes/pipe.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule ,
    ReactiveFormsModule,
    NgbModalModule,
    NgbTooltipModule,
    PipeModule
  ],
  declarations: [ CopayAndAdvanceInvoicePopupComponent],
  exports: [CopayAndAdvanceInvoicePopupComponent],
})
export class CopayAndAdvanceInvoiceModule { }
