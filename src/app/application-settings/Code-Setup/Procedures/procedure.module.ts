import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from '../../../shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddProcedureComponent } from './add-procedure/add-procedure.component';
import { ProcedureListingComponent } from './procedure-listing/procedure-listing.component';
import { AddNDCModule } from './add-ndc-popup/add-ndc.module';
import { ProcedureSearchComponent } from './procedure-search/procedure-search.component';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { DentalProcedureListingComponent } from './Dental/dental-procedure-listing/dental-procedure-listing.component';
import { AddDentalProcedureComponent } from './Dental/add-dental-procedure/add-dental-procedure.component';
import { DentalProcedureSearchComponent } from './Dental/dental-procedure-search/dental-procedure-search.component';
import { RevenueCodesModule } from '../Revenue-Codes/revenue-codes.module';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';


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
    AddNDCModule,
    ScrollToFirstInvalidModule,
    RevenueCodesModule,
    ListOptionsDropdownModule
  ],
  declarations: [AddProcedureComponent, ProcedureListingComponent, ProcedureSearchComponent, DentalProcedureListingComponent, AddDentalProcedureComponent,DentalProcedureSearchComponent],
  exports: [AddProcedureComponent, ProcedureListingComponent, ProcedureSearchComponent, DentalProcedureListingComponent, AddDentalProcedureComponent,DentalProcedureSearchComponent],
})
export class ProceduresModule { }
