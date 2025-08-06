import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterPipe } from './filter.pipe';
import { PhoneNumberPipe } from './phone-number.pipe';
import { SortingPipe } from './sorting.pipe';
import { WraperDate } from './date.pipe';
import { SecToDaysPipe } from './secToDays.pipe';
import { RoundNumberPipe } from './round-number.pipe';
import { SafeUrlPipe } from './safe-url.pipe';
import { RemoveUnderscoreMakeCapitalsPipe } from './remove-underscore-and-make-capitals.pipe';
import { MinusSignToParens } from './MinusSignToParens';
import { LinebreaksPipe } from './linebreaks.pipe';
@NgModule({
  imports: [
    CommonModule
  ],
  declarations: [FilterPipe ,  PhoneNumberPipe , SortingPipe,WraperDate,SecToDaysPipe,RoundNumberPipe,SafeUrlPipe,RemoveUnderscoreMakeCapitalsPipe,MinusSignToParens,LinebreaksPipe],
  exports : [FilterPipe , SortingPipe,SecToDaysPipe,WraperDate,RoundNumberPipe, PhoneNumberPipe,SafeUrlPipe,RemoveUnderscoreMakeCapitalsPipe,MinusSignToParens,LinebreaksPipe]
})
export class PipeModule { }
