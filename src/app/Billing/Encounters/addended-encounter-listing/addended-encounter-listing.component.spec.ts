import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddendedEncounterListingComponent } from './addended-encounter-listing.component';

describe('AddendedEncounterListingComponent', () => {
  let component: AddendedEncounterListingComponent;
  let fixture: ComponentFixture<AddendedEncounterListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddendedEncounterListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddendedEncounterListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
