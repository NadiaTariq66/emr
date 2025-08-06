import {NgModule} from '@angular/core';
import { fullNameDirective } from './full-name.directive';

@NgModule({
  imports: [],
  declarations: [fullNameDirective],
  exports: [fullNameDirective]
})
export class fullNameDirectiveModule {
}
