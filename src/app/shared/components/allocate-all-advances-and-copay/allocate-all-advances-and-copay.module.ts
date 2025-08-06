import { NgModule } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from '../../pipes/pipe.module';
import { fullNameDirectiveModule } from '../../directives/full-name/full-name.directive.module';
import { AllocateAllAdvacesAndCopayPopupComponent } from './allocate-all-advaces-and-copay-popup/allocate-all-advaces-and-copay-popup.component';
import { AmountFormatDirectiveModule } from '../../directives/amount-format.directive/amount-format.directive.module';
import { SearchModule } from '../search/search.module';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    PipeModule,
    fullNameDirectiveModule,
    AmountFormatDirectiveModule,
    SearchModule
  ],
  providers:[CurrencyPipe],
  declarations: [AllocateAllAdvacesAndCopayPopupComponent],
  exports: [AllocateAllAdvacesAndCopayPopupComponent]
})
export class AllocateAllAdvancesAndCopayModule { }

