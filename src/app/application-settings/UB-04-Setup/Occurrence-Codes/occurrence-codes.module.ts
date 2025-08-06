import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OccurrenceCodesListingComponent } from '../../UB-04-Setup/Occurrence-Codes/occurrence-codes-listing/occurrence-codes-listing.component';
import { AddOccurrenceCodeComponent } from '../../UB-04-Setup/Occurrence-Codes/add-occurrence-code/add-occurrence-code.component';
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
  declarations: [OccurrenceCodesListingComponent, AddOccurrenceCodeComponent],
  exports: [OccurrenceCodesListingComponent, AddOccurrenceCodeComponent]
})
export class OccurrenceCodesModule { }
