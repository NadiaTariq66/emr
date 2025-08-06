import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EncounterListingComponent } from './encounter-listing.component';

describe('EncounterListingComponent', () => {
  let component: EncounterListingComponent;
  let fixture: ComponentFixture<EncounterListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EncounterListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EncounterListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
