import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from '../../../shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddDrugsComponent } from './add-drugs/add-drugs.component';
import { DrugsListingComponent } from './drugs-listing/drugs-listing.component';
import { DrugsSearchComponent } from './drugs-search/drugs-search.component';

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
  declarations: [AddDrugsComponent, DrugsListingComponent, DrugsSearchComponent],
  exports : [DrugsSearchComponent]
})
export class DrugsModule { }
