import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcedureListingComponent } from './procedure-listing.component';

describe('ProcedureListingComponent', () => {
  let component: ProcedureListingComponent;
  let fixture: ComponentFixture<ProcedureListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProcedureListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcedureListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
