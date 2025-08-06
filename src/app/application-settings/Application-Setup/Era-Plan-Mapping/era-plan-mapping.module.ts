import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { EraPlanMappingListingComponent } from './era-plan-mapping-listing/era-plan-mapping-listing.component';
import { AddEraPlanMappingComponent } from './add-era-plan-mapping/add-era-plan-mapping.component';
import { PlanModule } from '../../Insurance-Setup/Plan/plan.module';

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
    PlanModule
  ],
  declarations: [EraPlanMappingListingComponent,AddEraPlanMappingComponent],
  exports : [EraPlanMappingListingComponent , AddEraPlanMappingComponent]
})
export class EraPlanMappingModule { }
