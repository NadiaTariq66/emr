import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { NgSelectModule } from '@ng-select/ng-select';
import { NoteComponent } from './note.component';
import { AddNoteComponent } from './add-note/add-note.component';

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
  declarations: [NoteComponent, AddNoteComponent],
  exports : [NoteComponent,AddNoteComponent]
})
export class NoteModule { }
