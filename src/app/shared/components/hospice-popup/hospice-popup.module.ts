import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { HospicePopupComponent } from './hospice-popup.component';
import { HospiceModule } from 'src/app/application-settings/Profile/Hospice/hospice.module';
import { PipeModule } from '../../pipes/pipe.module';
import { CommentsPopupModule } from '../comments-popup/comments-popup.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    HospiceModule,
    PipeModule,
    CommentsPopupModule
  ],
  declarations: [HospicePopupComponent],
  exports: [HospicePopupComponent]
})
export class HospicePopupModule { }
