import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConditionCodesListingComponent } from '../../UB-04-Setup/Condition-Codes/condition-codes-listing/condition-codes-listing.component';
import { AddConditionCodeComponent } from '../../UB-04-Setup/Condition-Codes/add-condition-code/add-condition-code.component';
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
  declarations: [ConditionCodesListingComponent, AddConditionCodeComponent],
  exports: [ConditionCodesListingComponent, AddConditionCodeComponent]
})
export class ConditionCodesModule { }
