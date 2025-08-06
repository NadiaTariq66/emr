import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialDentalClaimsComponent } from './denial-dental-claims.component';

describe('DenialDentalClaimsComponent', () => {
  let component: DenialDentalClaimsComponent;
  let fixture: ComponentFixture<DenialDentalClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialDentalClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialDentalClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
