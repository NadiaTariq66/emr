import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from '../../../shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { MedicareFQHCPPSListingComponent } from './medica-fqhc-pps-listing/medicare-fqhc-pps-listing.component';
import { AddMedicareFQHCPPSComponent } from './add-medicare-fqhc-pps/add-medicare-fqhc-pps.component';
import { MedicareFQHCRowComponent } from './medicare-fqhc-row/medicare-fqhc-row.component';
import { MedicareFqhcPpsSearchComponent } from './medicare-fqhc-pps-search/medicare-fqhc-pps-search.component';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { ProceduresModule } from '../Procedures/procedure.module';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    FormsModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    PerfectScrollbarModule,
    ProceduresModule
  ],
  declarations: [MedicareFQHCPPSListingComponent,AddMedicareFQHCPPSComponent, MedicareFQHCRowComponent, MedicareFqhcPpsSearchComponent],
  exports : [MedicareFQHCPPSListingComponent,MedicareFqhcPpsSearchComponent]
})
export class MedicareFQHCPPSModule { }
