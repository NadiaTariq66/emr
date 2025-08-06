import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { TitleBarModule, SearchModule, SpecialitiesModule, ZipModule } from '../../../shared';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddLocationComponent } from './add-location/add-location.component';
import { LocationListingComponent } from './location-listing/location-listing.component';
import { LocationSearchComponent } from './location-search/location-search.component';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { ProviderModule } from '../Provider/provider.module';
import { PharmacyPopupModule } from 'src/app/shared/components/pharamacy-attachment-popup/pharmacy-popup.module';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    // TitleBarModule,
    SearchModule,
    SpecialitiesModule,
    ZipModule,
    NgSelectModule,
    PipeModule,
    ScrollToFirstInvalidModule,
    ProviderModule,
    PharmacyPopupModule,
    ListOptionsDropdownModule
  ],
  declarations: [AddLocationComponent, LocationListingComponent, LocationSearchComponent],
  exports: [AddLocationComponent, LocationListingComponent, LocationSearchComponent],
  
})
export class LocationModule { }
