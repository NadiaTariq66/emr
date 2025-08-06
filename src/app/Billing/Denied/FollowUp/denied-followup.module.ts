import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { DeniedFollowUpComponent } from './denied-follow-up/denied-follow-up.component';
import { FormsModule } from '@angular/forms';

@NgModule({
    imports: [
        CommonModule,
        NgbModule,
        FormsModule,
        RouterModule,
        NgxMaskModule.forRoot(),
        PipeModule,
        PerfectScrollbarModule,
    ],
    declarations: [DeniedFollowUpComponent],
    exports : [DeniedFollowUpComponent]
  })
  export class DeniedFollowUpModule { }