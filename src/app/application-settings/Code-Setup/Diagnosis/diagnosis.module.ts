import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from '../../../shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { DiagnosisListingComponent } from './diagnosis-listing/diagnosis-listing.component';
import { AddDiagnosisComponent } from './add-diagnosis/add-diagnosis.component';
import { DiagnosisSearchComponent } from '../../Code-Setup/Diagnosis/diagnosis-search/diagnosis-search.component';
import { DiagnosisGroupComponent } from '../../Code-Setup/Diagnosis/diagnosis-group/diagnosis-group.component';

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
  declarations: [DiagnosisListingComponent , AddDiagnosisComponent, DiagnosisSearchComponent, DiagnosisGroupComponent],
  exports : [DiagnosisListingComponent , AddDiagnosisComponent, DiagnosisSearchComponent,DiagnosisGroupComponent]
})
export class DiagnosisModule { }
