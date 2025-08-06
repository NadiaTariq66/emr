import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ViewEdiFileComponent } from './view-edi-file.component';

@NgModule({
  imports: [
    CommonModule,
    NgbModule,
  ],
  declarations: [ViewEdiFileComponent ],
  exports:[ViewEdiFileComponent]
})
export class ViewEDIFileModule { }
