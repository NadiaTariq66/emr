import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClinicalComponent } from './clinical.component';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [
    CommonModule,
    RouterModule
  ],
  declarations: [ClinicalComponent]
})
export class ClinicalModule { }
