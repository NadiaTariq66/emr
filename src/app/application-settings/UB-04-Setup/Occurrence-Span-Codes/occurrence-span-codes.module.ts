import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OccurrenceSpanCodesListingComponent } from '../../UB-04-Setup/Occurrence-Span-Codes/occurrence-span-codes-listing/occurrence-span-codes-listing.component';
import { AddOccurrenceSpanCodeComponent } from '../../UB-04-Setup/Occurrence-Span-Codes/add-occurrence-span-code/add-occurrence-span-code.component';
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
  declarations: [OccurrenceSpanCodesListingComponent, AddOccurrenceSpanCodeComponent],
  exports: [OccurrenceSpanCodesListingComponent, AddOccurrenceSpanCodeComponent]
})
export class OccurrenceSpanCodesModule { }
