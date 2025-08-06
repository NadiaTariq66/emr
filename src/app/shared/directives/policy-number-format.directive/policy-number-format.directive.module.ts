import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PolicyNumberFormatDirective } from './policy-number-format.directive';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [PolicyNumberFormatDirective],
  exports: [PolicyNumberFormatDirective]
})
export class PolicyNumberFormatDirectiveModule { }
