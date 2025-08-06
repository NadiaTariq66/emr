import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxMaskModule } from 'ngx-mask';

import { SearchComponent } from './search.component';
import { SearchOptionsComponent } from './search-options/search-options.component';
import { SearchFormComponent } from './search-form/search-form.component';
import { SpecialitiesModule } from '../specialities/specialities.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { ZipModule } from '../zip/zip.module';
import { CptAyalysisReportFilterComponent } from './cpt-ayalysis-report-filter/cpt-ayalysis-report-filter.component';
import { DatepickerModule } from '../datepicker/datepicker.module';
@NgModule({
  imports: [
    CommonModule,
    FormsModule, 
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule,
    SpecialitiesModule,
    NgSelectModule,
    ZipModule,
    DatepickerModule
  ],
  declarations: [SearchComponent, SearchOptionsComponent, SearchFormComponent, CptAyalysisReportFilterComponent],
  exports:[SearchComponent, SearchOptionsComponent, SearchFormComponent]
})
export class SearchModule { }
