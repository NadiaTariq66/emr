import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ZipModule } from 'src/app/shared';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxMaskModule } from 'ngx-mask';
import { AddAddressComponent } from './add-address.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    ZipModule,
    NgSelectModule
  ],
  declarations: [AddAddressComponent],
  exports: [AddAddressComponent]
})
export class AddAddressModule { }
