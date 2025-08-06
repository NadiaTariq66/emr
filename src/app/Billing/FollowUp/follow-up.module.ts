import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { FollowUpNotesComponent } from './follow-up-notes/follow-up-notes.component';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        NgbModule,
        RouterModule,
        NgxMaskModule.forRoot(),
        PipeModule,
        PerfectScrollbarModule,
        NgSelectModule
    ],
    declarations: [FollowUpNotesComponent],
    exports : [FollowUpNotesComponent]
  })
  export class FollowUpModule { }