import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from '../../pipes/pipe.module';
import { CommentsDetailComponent } from './comments-detail/comments-detail.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    PipeModule
  ],
  declarations: [CommentsDetailComponent],
  exports: [CommentsDetailComponent]
})
export class CommentsPopupModule { }
