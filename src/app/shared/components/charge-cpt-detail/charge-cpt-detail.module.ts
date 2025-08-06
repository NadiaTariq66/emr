import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ChargeCptDetailComponent } from './charge-cpt-detail.component';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { PipeModule } from '../../pipes/pipe.module';

@NgModule({
  imports: [
    CommonModule,
    NgbModule,
    PerfectScrollbarModule,
    PipeModule
  ],
  declarations: [ChargeCptDetailComponent],
  exports: [ChargeCptDetailComponent]
})
export class ChargeCptDetailModule { }
