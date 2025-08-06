import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxMaskModule } from 'ngx-mask';
import { NgSelectModule } from '@ng-select/ng-select';
import { SmartPhrasesPopupComponent } from './smart-phrases-popup/smart-phrases-popup.component';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    NgxMaskModule.forRoot(),
    FormsModule,
    NgSelectModule,
  ],
  declarations: [SmartPhrasesPopupComponent],
  exports: [SmartPhrasesPopupComponent]
})
export class SmartPhrasesModule { }
