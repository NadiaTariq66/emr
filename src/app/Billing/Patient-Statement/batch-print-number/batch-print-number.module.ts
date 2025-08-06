import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { SearchBatchPrintNumberComponent } from './search-batch-print-number/search-batch-print-number.component';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgSelectModule,
    PipeModule
  ],
  declarations: [ SearchBatchPrintNumberComponent],
  exports: [SearchBatchPrintNumberComponent],
  
})
export class BatchPrintNumberModule { }
