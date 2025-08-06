import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddTaskComponent } from './add-task/add-task.component';
import { DemographicsModule } from 'src/app/patient/demographics/demographics.module';
import { UserGroupPopupModule } from '../user-group-popup/user-group-popup.module';
import { PipeModule } from '../../pipes/pipe.module';
import { TaskListComponent } from './task-list/task-list.component';
import { SearchModule } from '../search/search.module';
import { SmartPhrasesModule } from '../smart-phrases/smart-phrases.module';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    DemographicsModule,
    UserGroupPopupModule,
    PipeModule,
    SearchModule,
    SmartPhrasesModule
  ],
  declarations: [AddTaskComponent, TaskListComponent],
  exports: [AddTaskComponent,TaskListComponent]
})
export class UserTaskModule { }
