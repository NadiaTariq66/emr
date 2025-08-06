import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { SearchModule, ZipModule } from 'src/app/shared';
import { PracticeListingComponent } from './practice-listing/practice-listing.component';
import { AddPracticeComponent } from './add-practice/add-practice.component';
import { NgxMaskModule } from 'ngx-mask';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    SearchModule,
    ZipModule,
    NgSelectModule,
    PipeModule,
    ScrollToFirstInvalidModule,
    NgxMaskModule

  ],
  declarations: [PracticeListingComponent, AddPracticeComponent],
  exports: [],
  
})
export class PracticeModule { }
