import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InsurancePolicyNumberFormatListingComponent } from './insurance-policy-number-format-listing/insurance-policy-number-format-listing.component';
import { AddInsurancePolicyNumberFormatComponent } from './add-insurance-policy-number-format/add-insurance-policy-number-format.component';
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
  declarations: [InsurancePolicyNumberFormatListingComponent, AddInsurancePolicyNumberFormatComponent],
  exports: [InsurancePolicyNumberFormatListingComponent, AddInsurancePolicyNumberFormatComponent]
})
export class InsurancePolicyNumberFormatModule { }
