import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdmissionDischargeListingComponent } from './admission-discharge-listing/admission-discharge-listing.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AddAdmissionDischargeComponent } from './add-admission-discharge/add-admission-discharge.component';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { SearchModule } from 'src/app/shared';
import { NgSelectModule } from '@ng-select/ng-select';
import { AdmissionComponent } from './admission/admission.component';
import { OtherDatesComponent } from './other-dates/other-dates.component';
import { PatientsRoutes } from '../patient.routing';
import { RouterModule } from '@angular/router';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(PatientsRoutes),
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    PipeModule,
    SearchModule,
    NgSelectModule,
  ],
  declarations: [AdmissionDischargeListingComponent, AddAdmissionDischargeComponent, AdmissionComponent, OtherDatesComponent],
  exports : [AdmissionDischargeListingComponent,AddAdmissionDischargeComponent]
})
export class AdmissionDischargeModule { }
