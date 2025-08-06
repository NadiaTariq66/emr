import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListOptionsDropdownComponent } from './list-options-dropdown/list-options-dropdown.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule, 
    FormsModule,
    NgSelectModule,
    NgbModule
  ],
  declarations: [ListOptionsDropdownComponent],
  exports: [ListOptionsDropdownComponent],
})
export class ListOptionsDropdownModule { }
