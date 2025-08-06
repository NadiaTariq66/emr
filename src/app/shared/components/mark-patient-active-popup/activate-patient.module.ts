import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { ActivatePatientComponent } from './activate-patient.component';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule

    
  ],
  declarations: [ActivatePatientComponent],
  exports: [ActivatePatientComponent]
})
export class ActivePatientModule { }
