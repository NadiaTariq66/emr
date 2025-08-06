import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ZipModule } from 'src/app/shared';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxMaskModule } from 'ngx-mask';
import { AddNDCComponent } from './add-ndc.component';
import { DrugsModule } from '../../Drugs/drugs.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    ZipModule,
    NgSelectModule,
    DrugsModule
  ],
  declarations: [AddNDCComponent],
  exports: [AddNDCComponent]
})
export class AddNDCModule { }
