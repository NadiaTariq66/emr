import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AddPatientBtnComponent } from './add-patient-btn/add-patient-btn.component';
import { NgbModule, NgbDropdownModule, NgbModalModule, NgbDatepickerModule, NgbDateParserFormatter, NgbTooltipModule } from '../../../../../node_modules/@ng-bootstrap/ng-bootstrap';
import { ReactiveFormsModule } from '../../../../../node_modules/@angular/forms';
//import { NgbDateCustomParserFormatter } from '../../common/custom-date-parser';
import { PracticeLocationSearchComponent } from './practice-location-search/practice-location-search.component';
import { TitlebarComponent } from './titlebar/titlebar.component';
import { BreadcrumbComponent } from '../breadcrumb/breadcrumb.component';
import { RouterModule } from '@angular/router';
import { ActivePatientsComponent } from './active-patients/active-patients.component';
import { NgbDateCustomParserFormatter } from '../../common/custom-date-parser';

@NgModule({
  imports: [
    CommonModule,
    NgbDropdownModule,
    NgbModalModule,
    NgbDatepickerModule,
    ReactiveFormsModule,
    RouterModule,
    NgbTooltipModule
  ],
  // , LocationSearchComponent ,  ,
  declarations: [PracticeLocationSearchComponent, AddPatientBtnComponent, TitlebarComponent , BreadcrumbComponent, ActivePatientsComponent],
  exports: [PracticeLocationSearchComponent, AddPatientBtnComponent,TitlebarComponent , BreadcrumbComponent,ActivePatientsComponent],
  providers : [ {provide: NgbDateParserFormatter, useClass: NgbDateCustomParserFormatter}]

})
export class TitleBarModule { }
