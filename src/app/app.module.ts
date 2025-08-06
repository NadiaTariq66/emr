import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { RouterModule, RouteReuseStrategy, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { SimpleLayoutComponent } from './layouts/simple-layout/simple-layout.component';
import { SidebarComponent } from './layouts/components/sidebar/sidebar.component';
import { HeaderComponent } from './layouts/components/header/header.component';
import { AppLayoutComponent } from './layouts/app-layout/app-layout.component';
import { TitleBarModule } from './shared';
import { LoginComponent } from './login/login.component';
import { AppRoutingModule, routes } from './app.routing';
import {HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {NgbModule, NgbDateParserFormatter, NgbTimeAdapter} from '@ng-bootstrap/ng-bootstrap';
import { ToastrModule } from 'ngx-toastr';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { CustomReuseStrategy } from './route-reuse.strategy';
import { RequestCache } from './shared/services/request-cache.service';
import { HttpConfig } from './shared/services/httpconfig.interceptor';
import { NgxMaskModule } from 'ngx-mask';
import { NgbDateCustomParserFormatter } from './shared/common/custom-date-parser';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbTimeStringAdapter } from './shared/common/custom-time-parser';

import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { PERFECT_SCROLLBAR_CONFIG } from 'ngx-perfect-scrollbar';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PinCodeVerificationComponent } from './pin-code-verification/pin-code-verification.component';
import { AppVersionUpdatePopupComponent } from './shared/components/app-version-update-popup/app-version-update-popup.component';
import { OnlinePaymentModule } from './shared/components/online-payment/online-payment-popup/online-payment-popup/online-payment.module';
import { fullNameDirectiveModule } from './shared/directives/full-name/full-name.directive.module';
import { TwoFactorAuthenticationModule } from './shared/components/two-factor-authentication/2fa-authentication.module';

const DEFAULT_PERFECT_SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
  suppressScrollX: true
};
@NgModule({
  declarations: [
    AppComponent,
    SimpleLayoutComponent,
    SidebarComponent,
    HeaderComponent,
    AppLayoutComponent,
    LoginComponent,
    PinCodeVerificationComponent,
    AppVersionUpdatePopupComponent
  ],
  imports: [
    TwoFactorAuthenticationModule,
    OnlinePaymentModule,
    BrowserModule,
    PerfectScrollbarModule,
    RouterModule,
    NgSelectModule,
    FormsModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    NgbModule.forRoot(),
    TitleBarModule,
    BrowserAnimationsModule,
    AngularFontAwesomeModule,
    fullNameDirectiveModule,
    NgxMaskModule.forRoot(),
    ToastrModule.forRoot({
      
     timeOut: 15000,
    //  extendedTimeOut : 0,
     positionClass: 'toast-bottom-left',
     tapToDismiss : true,
      // onSameUrlNavigation: 'reload',
    }),
  ],
  // HttpConfig
  providers: [
    //RequestCache,
    {multi : true,provide : HTTP_INTERCEPTORS , useClass : HttpConfig},
    {provide: PERFECT_SCROLLBAR_CONFIG, useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG},
    {provide: RouteReuseStrategy, useClass: CustomReuseStrategy},
    {provide: NgbDateParserFormatter, useClass: NgbDateCustomParserFormatter},
    // {provide: NgbTimeAdapter, useClass: NgbTimeStringAdapter}
  ],
  bootstrap: [AppComponent],
  entryComponents:[AppVersionUpdatePopupComponent]
})
export class AppModule { }
