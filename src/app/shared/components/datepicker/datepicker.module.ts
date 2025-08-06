import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatepickComponent } from './datepick/datepick.component';
import { NgbDatepickerModule, NgbPopoverModule, NgbTimepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DatepickerComponent } from './datepicker/datepicker.component';
import { DatetimepickerComponent } from './datetimepicker/datetimepicker.component';
import { NgxMaskModule } from 'ngx-mask';

@NgModule({
  imports: [
    CommonModule,
    NgbDatepickerModule,
    FormsModule ,
    ReactiveFormsModule,
    NgbPopoverModule,
    NgbTimepickerModule,
    NgxMaskModule
  ],
  declarations: [ DatepickerComponent,DatepickComponent,DatetimepickerComponent],
  exports: [DatepickerComponent,DatetimepickerComponent],
// DatepickComponent,
// DatepickComponent,
})
export class DatepickerModule { }
