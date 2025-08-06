import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DentalProcedureListingComponent } from './dental-procedure-listing.component';

describe('DentalProcedureListingComponent', () => {
  let component: DentalProcedureListingComponent;
  let fixture: ComponentFixture<DentalProcedureListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DentalProcedureListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DentalProcedureListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
