import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from '../../../../../node_modules/ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { ManageUserGroupComponent } from './manage-user-group/manage-user-group.component';
import { ProviderModule } from 'src/app/application-settings';
import { PipeModule } from '../../pipes/pipe.module';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
    ProviderModule,
    PipeModule,
  ],
  declarations: [ManageUserGroupComponent],
  exports: [ManageUserGroupComponent]
})
export class UserGroupPopupModule { }
