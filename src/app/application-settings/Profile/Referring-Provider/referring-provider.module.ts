import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TitleBarModule } from '../../../shared';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { RouterModule } from '@angular/router';
import { ReferringProviderListingComponent } from './referring-provider-listing/referring-provider-listing.component';
import { AddReferringProviderComponent } from './add-referring-provider/add-referring-provider.component';
import { ReferringProviderSearchComponent } from './referring-provider-search/referring-provider-search.component';
import { ProviderModule } from '../Provider/provider.module';
import { SpecialitiesModule, SearchModule, ZipModule } from '../../../shared';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';

@NgModule({
  imports: [
    CommonModule,
    // TitleBarModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    PipeModule,
    SpecialitiesModule,
    NgxMaskModule,
    RouterModule,
    SearchModule,
    ProviderModule,
    ZipModule,
    NgSelectModule,
    ScrollToFirstInvalidModule,
    ListOptionsDropdownModule
  ],
  declarations: [
    // ReferringProviderListingComponent,
    // AddReferringProviderComponent,
    //ReferringProviderSearchComponent
  ],
  exports: [
    // ReferringProviderListingComponent,
    // AddReferringProviderComponent,
    // ReferringProviderSearchComponent
  ]
})
export class ReferringProviderModule { }
