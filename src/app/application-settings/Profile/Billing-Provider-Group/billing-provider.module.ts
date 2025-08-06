import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { TitleBarModule, SearchModule, SpecialitiesModule, ZipModule } from '../../../shared';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { AddProviderGroupComponent } from './add-billing-provider/add-provider-group.component';
import { ProviderGroupListingComponent } from './billing-provider-listing/provider-group-listing.component';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { ScrollToFirstInvalidModule } from 'src/app/shared/directives/scroll-to-first-invalid/scroll-to-first-invalid-directive.module';
import { LoadOnScrollDirectiveModule } from 'src/app/shared/directives/load-on-scroll/load-on-scroll.directive.module';
import { ProviderGroupSearchComponent } from './provider-group-search/provider-group-search.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    PipeModule,
    NgxMaskModule.forRoot(),
    // TitleBarModule,
    SearchModule,
    SpecialitiesModule,
    ZipModule,
    NgSelectModule,
    ScrollToFirstInvalidModule,
    LoadOnScrollDirectiveModule
  ],
  declarations: [AddProviderGroupComponent, ProviderGroupListingComponent, ProviderGroupSearchComponent],
  exports:[AddProviderGroupComponent,ProviderGroupSearchComponent]
})
export class BillingProviderModule { }
