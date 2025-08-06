import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HoldChargeRulesListingComponent } from './hold-charge-rules-listing/hold-charge-rules-listing.component';
import { AddHoldChargeRuleComponent } from './add-hold-charge-rule/add-hold-charge-rule.component';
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
  declarations: [HoldChargeRulesListingComponent, AddHoldChargeRuleComponent]
})
export class HoldChargeRulesModule { }
