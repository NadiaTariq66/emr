import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { NgSelectModule } from '@ng-select/ng-select';
import { NoteListingComponent } from './note-listing/note-listing.component';
import { NoteModule } from 'src/app/Billing/note/note.module';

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
    NgSelectModule,
    NoteModule
  ],
  declarations: [ NoteListingComponent],
  exports : [NoteListingComponent]
})
export class NotesModule { }
