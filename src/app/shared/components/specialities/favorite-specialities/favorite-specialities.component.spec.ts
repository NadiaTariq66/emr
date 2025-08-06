import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FavoriteSpecialitiesComponent } from './favorite-specialities.component';

describe('FavoriteSpecialitiesComponent', () => {
  let component: FavoriteSpecialitiesComponent;
  let fixture: ComponentFixture<FavoriteSpecialitiesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FavoriteSpecialitiesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoriteSpecialitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
