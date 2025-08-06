import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PatientsInsurancesListingComponent } from './patients-insurances-listing/patients-insurances-listing.component';
import { SearchModule } from 'src/app/shared';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { ViewEDIFileModule } from 'src/app/shared/components/view-edi-file/view-edi-file.module';
import { InsuranceModule } from 'src/app/patient/insurance/insurance.module';
import { EditPatientInsuranceComponent } from './edit-patient-insurance/edit-patient-insurance.component';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';

@NgModule({
  imports: [
    CommonModule,
    SearchModule,
    NgbModule,
    FormsModule,
    PipeModule,
    ViewEDIFileModule,
    InsuranceModule,
    fullNameDirectiveModule
  ],
  declarations: [PatientsInsurancesListingComponent, EditPatientInsuranceComponent],
  exports : [PatientsInsurancesListingComponent]
})
export class PatientsInsurancesModule { }
