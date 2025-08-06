import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from '../../../shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { RevenueCodeListingComponent } from './revenue-code-listing/revenue-code-listing.component';
import { AddRevenueCodeComponent } from './add-revenue-code/add-revenue-code.component';
import { RevenueCodeSearchComponent } from './revenue-code-search/revenue-code-search.component';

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
  declarations: [RevenueCodeListingComponent, AddRevenueCodeComponent, RevenueCodeSearchComponent],
  exports : [RevenueCodeSearchComponent]
})
export class RevenueCodesModule { }
