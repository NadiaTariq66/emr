import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { SearchModule } from 'src/app/shared';
import { AddFeeScheduleComponent } from './add-fee-schedule/add-fee-schedule.component';
import { FeeScheduleListingComponent } from './fee-schedule-listing/fee-schedule-listing.component';
import { PlanModule } from '../../Insurance-Setup/Plan/plan.module';
import { ProviderModule } from '../../Profile/Provider/provider.module';
import { LocationModule } from '../../Profile/Location/location.module';
import { ProceduresModule } from '../../Code-Setup/Procedures/procedure.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { SharedCptChargeRowComponent } from './shared-cpt-charge-row/shared-cpt-charge-row.component';
import { FeeScheduleDetailComponent } from './fee-schedule-detail/fee-schedule-detail.component';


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
    NgSelectModule,
    PlanModule,
    ProviderModule,
    LocationModule,
    ProceduresModule,
    ScrollToFirstInvalidModule
  ],
  declarations: [AddFeeScheduleComponent, FeeScheduleListingComponent, SharedCptChargeRowComponent, FeeScheduleDetailComponent],
  exports : [FeeScheduleListingComponent],
  entryComponents: [
    FeeScheduleListingComponent
  ]
})
export class FeeScheduleModule { }
