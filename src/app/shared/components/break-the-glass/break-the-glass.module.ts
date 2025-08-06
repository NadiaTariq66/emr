import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from '../../pipes/pipe.module';
import { fullNameDirectiveModule } from '../../directives/full-name/full-name.directive.module';
import { BreakTheGlassComponent } from './break-the-glass.component';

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
  declarations: [BreakTheGlassComponent],
  exports: [BreakTheGlassComponent]
})
export class BreakTheGlassModule { }
