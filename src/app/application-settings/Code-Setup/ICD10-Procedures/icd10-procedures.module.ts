import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from '../../../shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { ICD10ProceduresListingComponent } from './icd10-procedures-listing/icd10-procedures-listing.component';
import { AddICD10ProcedureComponent } from './add-icd10-procedures/add-icd10-procedures.component';
import { Icd10ProceduresSearchComponent } from '../../Code-Setup/ICD10-Procedures/icd10-procedures-search/icd10-procedures-search.component';
// import { DiagnosisSearchComponent } from '../../Code-Setup/Diagnosis/diagnosis-search/diagnosis-search.component';
// import { DiagnosisGroupComponent } from '../../Code-Setup/Diagnosis/diagnosis-group/diagnosis-group.component';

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
  declarations: [ICD10ProceduresListingComponent , AddICD10ProcedureComponent, Icd10ProceduresSearchComponent],
  exports : [ICD10ProceduresListingComponent , AddICD10ProcedureComponent,Icd10ProceduresSearchComponent]
})
export class ICD10ProceduresModule { }
