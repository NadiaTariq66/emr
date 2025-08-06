import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SpecialityLookupComponent } from './speciality-lookup/speciality-lookup.component';
import { FavoriteSpecialitiesComponent } from './favorite-specialities/favorite-specialities.component';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NgbModule,
    ReactiveFormsModule,
    NgSelectModule,
    
  ],
  declarations: [SpecialityLookupComponent, FavoriteSpecialitiesComponent],
  exports:[FavoriteSpecialitiesComponent, SpecialityLookupComponent]
})
export class SpecialitiesModule { }
