import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { SearchModule } from 'src/app/shared';
import { AdvanceSearchTemplateModule } from 'src/app/shared/components/advance-search-templates/advance-search-templates.module';
import { fullNameDirectiveModule } from 'src/app/shared/directives/full-name/full-name.directive.module';
import { AdvanceSearchTemplatesComponent } from 'src/app/shared/components/advance-search-templates/advance-search-templates.component';
import { AddendedEncounterListingComponent } from './addended-encounter-listing.component';
import { eSuperbillReviewModule } from 'src/app/shared/components/eSuperbill-review/eSuperbill-review.module';
import { NgxPrintModule } from 'ngx-print';
import { ProviderNotesComponent } from '../provider-notes/provider-notes.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    AdvanceSearchTemplateModule,
    PerfectScrollbarModule,
    fullNameDirectiveModule,
    eSuperbillReviewModule,
    NgxPrintModule
  ],
  entryComponents: [AdvanceSearchTemplatesComponent],
  declarations: [AddendedEncounterListingComponent,ProviderNotesComponent],
  exports : [AddendedEncounterListingComponent,ProviderNotesComponent]
})
export class AddendenedEncountersListingModule { }
