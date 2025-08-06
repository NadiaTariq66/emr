import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { ZipComponent } from './zip.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule, 
    FormsModule,
    NgSelectModule,
  ],
  declarations: [ZipComponent],
  exports: [ZipComponent],
})
export class ZipModule { }
