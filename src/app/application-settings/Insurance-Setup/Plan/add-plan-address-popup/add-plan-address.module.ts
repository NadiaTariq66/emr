import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AddPlanAddressComponent } from './add-plan-address.component';
import { ZipModule } from 'src/app/shared';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxMaskModule } from 'ngx-mask';
import { AddAddressModule } from '../add-address/add-address.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    ZipModule,
    NgSelectModule,
    AddAddressModule
  ],
  declarations: [AddPlanAddressComponent],
  exports: [AddPlanAddressComponent]
})
export class AddPlanAddressModule { }
