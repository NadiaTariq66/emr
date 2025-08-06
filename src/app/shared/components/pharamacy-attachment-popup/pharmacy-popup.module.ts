import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { PharmacyAttachmentPopupComponent } from './pharmacy-attachment-popup/pharmacy-attachment-popup.component';
import { PharmacyListingComponent } from './pharmacy-listing/pharmacy-listing.component';
import { SearchModule } from '../search/search.module';
import { PipeModule } from '../../pipes/pipe.module';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    FormsModule,
    NgSelectModule,
    SearchModule,
    PipeModule
  ],
  declarations: [PharmacyAttachmentPopupComponent, PharmacyListingComponent],
  exports: [PharmacyAttachmentPopupComponent]
})
export class PharmacyPopupModule { }
