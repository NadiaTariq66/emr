import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModalModule } from '../../../../../node_modules/@ng-bootstrap/ng-bootstrap';
import { DeactivateRoutePopupComponent } from './deactivate-route-popup.component';

@NgModule({
  imports: [
    CommonModule,
    NgbModalModule
  ],
  declarations: [DeactivateRoutePopupComponent],
  exports: [DeactivateRoutePopupComponent]

})
export class CanDeactivatePopupModule { }
