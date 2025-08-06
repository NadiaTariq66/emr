import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from '../../../shared';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { EsuperbillTemplateListingComponent } from './esuperbill-template-listing/esuperbill-template-listing.component';
import { AddEsuperbillTemplateComponent } from './add-esuperbill-template/add-esuperbill-template.component';
import { ProfessionalDentalDropdownModule } from 'src/app/shared/components/professional-dental-dropdown/professional-dental-dropdown.module';
import { icdsProceduresModule } from 'src/app/shared/components/icds-procedures/icds-procedures.module';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';
import { ProviderModule } from '../../Profile/Provider/provider.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { AdvanceSearchTemplatesComponent } from 'src/app/shared/components/advance-search-templates/advance-search-templates.component';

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
    NgSelectModule,
    ProfessionalDentalDropdownModule,
    icdsProceduresModule,
    AdvanceSearchTemplateModule,
    ProviderModule,
    ScrollToFirstInvalidModule
  ],
  declarations: [EsuperbillTemplateListingComponent, AddEsuperbillTemplateComponent],
  exports : [EsuperbillTemplateListingComponent, AddEsuperbillTemplateComponent],
  entryComponents:[AdvanceSearchTemplatesComponent]
})
export class eSuperbillTemplatesModule { }
