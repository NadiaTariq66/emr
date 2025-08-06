import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MissingDentalClaimsComponent } from './missing-dental-claims.component';

describe('MissingDentalClaimsComponent', () => {
  let component: MissingDentalClaimsComponent;
  let fixture: ComponentFixture<MissingDentalClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MissingDentalClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MissingDentalClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
