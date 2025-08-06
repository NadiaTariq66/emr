import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Ub04CodesSearchComponent } from '../UB-04-Setup/ub04-codes-search/ub04-codes-search.component';
import { ConditionCodesModule } from './Condition-Codes/condition-codes.module';
import { OccurrenceCodesModule } from './Occurrence-Codes/occurrence-codes.module';
import { OccurrenceSpanCodesModule } from './Occurrence-Span-Codes/occurrence-span-codes.module';
import { ValueCodesModule } from './Value-Codes/value-codes.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
  imports: [
    CommonModule,
    ConditionCodesModule,
    OccurrenceCodesModule,
    OccurrenceSpanCodesModule,
    ValueCodesModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule
  ],
  declarations: [Ub04CodesSearchComponent],
  exports: [Ub04CodesSearchComponent]
})
export class Ub04SetupModule { }
