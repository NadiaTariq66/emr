import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProfessionalDentalDropdownComponent } from './professional-dental-dropdown/professional-dental-dropdown.component';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    FormsModule,
    NgSelectModule,
  ],
  declarations: [ProfessionalDentalDropdownComponent],
  exports: [ProfessionalDentalDropdownComponent]
})
export class ProfessionalDentalDropdownModule { }
