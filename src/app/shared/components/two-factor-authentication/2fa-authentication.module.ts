import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PipeModule } from '../../pipes/pipe.module';
import { CommentsPopupModule } from '../comments-popup/comments-popup.module';
import { TwoFaAuthenticationComponent } from './two-fa-authentication/two-fa-authentication.component';
import { NgxMaskModule } from 'ngx-mask';
import { NgxQrcodeStylingModule } from 'ngx-qrcode-styling';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    FormsModule,
    PipeModule,
    CommentsPopupModule,
    NgxMaskModule,
    NgxQrcodeStylingModule
  ],
  declarations: [TwoFaAuthenticationComponent],
  exports: [TwoFaAuthenticationComponent]
})
export class TwoFactorAuthenticationModule { }
