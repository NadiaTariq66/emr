import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValueCodesListingComponent } from '../../UB-04-Setup/Value-Codes/value-codes-listing/value-codes-listing.component';
import { AddValueCodeComponent } from '../../UB-04-Setup/Value-Codes/add-value-code/add-value-code.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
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
    NgSelectModule
  ],
  declarations: [ValueCodesListingComponent, AddValueCodeComponent],
  exports: [ValueCodesListingComponent, AddValueCodeComponent]
})
export class ValueCodesModule { }
