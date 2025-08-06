import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModalModule, NgbPaginationModule, NgbTooltipModule} from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PipeModule } from '../../pipes/pipe.module';
import { ESuperbillReviewPopupComponent } from './e-superbill-review-popup/e-superbill-review-popup.component';
import { ProviderModule } from 'src/app/application-settings';

@NgModule({
  imports: [
    CommonModule,
    FormsModule ,
    ReactiveFormsModule,
    NgbModalModule,
    NgbTooltipModule,
    PipeModule,
    ProviderModule,
    NgbPaginationModule
  ],
  declarations: [ ESuperbillReviewPopupComponent],
  exports: [ESuperbillReviewPopupComponent],
})
export class eSuperbillReviewModule { }
