import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from '../../../shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { IcdsProceduresComponent } from './icds-procedures.component';
import { DiagnosisModule, ProceduresModule } from 'src/app/application-settings';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    DiagnosisModule,
    ProceduresModule
  ],
  declarations: [IcdsProceduresComponent],
  exports : [IcdsProceduresComponent]
})
export class icdsProceduresModule { }
