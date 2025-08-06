import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { NgxMaskModule } from 'ngx-mask';
import { SearchModule } from 'src/app/shared';
import { NgSelectModule } from '@ng-select/ng-select';
import { PipeModule } from 'src/app/shared/pipes/pipe.module';
import { UiCustomizationComponent } from './ui-customization.component';
import { ColorPickerModule } from 'ngx-color-picker';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    RouterModule,
    NgxMaskModule.forRoot(),
    SearchModule,
    PipeModule,
    NgSelectModule,
    ColorPickerModule
  ],
  declarations: [UiCustomizationComponent],
  exports : [UiCustomizationComponent]
})
export class UiCustomizationModule { }
