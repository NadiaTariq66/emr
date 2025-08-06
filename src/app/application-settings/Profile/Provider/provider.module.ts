import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { ProviderSearchComponent } from './provider-search/provider-search.component';
import { ProviderListingComponent } from './provider-listing/provider-listing.component';
import { AddProviderComponent } from './add-provider/add-provider.component';
import { TitleBarModule, SearchModule, SpecialitiesModule, ZipModule } from '../../../shared';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { EditProviderComponent } from './edit-provider/edit-provider.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { OrderingProviderListingComponent } from '../Ordering-Provider/ordering-provider-listing/ordering-provider-listing.component';
import { AddOrderingProviderComponent } from '../Ordering-Provider/add-ordering-provider/add-ordering-provider.component';
import { OrderingProviderSearchComponent } from '../Ordering-Provider/ordering-provider-search/ordering-provider-search.component';
import { ListOptionsDropdownModule } from 'src/app/shared/components/list-options-dropdown/list-options-dropdown.module';
import { ReferringProviderSearchComponent } from '../Referring-Provider/referring-provider-search/referring-provider-search.component';
import { ReferringProviderListingComponent } from '../Referring-Provider/referring-provider-listing/referring-provider-listing.component';
import { AddReferringProviderComponent } from '../Referring-Provider/add-referring-provider/add-referring-provider.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    PipeModule,
    NgxMaskModule.forRoot(),
    TitleBarModule,
    SearchModule,
    SpecialitiesModule,
    ZipModule,
    NgSelectModule,
    ScrollToFirstInvalidModule,
    ListOptionsDropdownModule,
  ],
  declarations: [ProviderSearchComponent, ProviderListingComponent, AddProviderComponent, EditProviderComponent,
    OrderingProviderListingComponent,
    AddOrderingProviderComponent, 
    OrderingProviderSearchComponent,
    ReferringProviderSearchComponent,
    ReferringProviderListingComponent,
    AddReferringProviderComponent,
  ],
  exports:[ProviderSearchComponent,ProviderListingComponent, AddProviderComponent, EditProviderComponent,
    OrderingProviderListingComponent,
    AddOrderingProviderComponent, 
    OrderingProviderSearchComponent,
    ReferringProviderSearchComponent,
    ReferringProviderListingComponent,
    AddReferringProviderComponent,
  ]
})
export class ProviderModule { }
