import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { TitleBarModule, SearchModule, ZipModule } from '../../../shared';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { OrganizationListingComponent } from './organization-listing/organization-listing.component';
import { AddOrganizationComponent } from './add-organization/add-organization.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    PipeModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    ZipModule,
    NgSelectModule
  ],
  declarations: [OrganizationListingComponent, AddOrganizationComponent],
  exports:[AddOrganizationComponent]
})
export class HospiceModule { }
