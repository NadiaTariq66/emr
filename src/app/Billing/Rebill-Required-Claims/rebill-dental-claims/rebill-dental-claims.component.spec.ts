import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RebillDentalClaimsComponent } from './rebill-dental-claims.component';

describe('RebillDentalClaimsComponent', () => {
  let component: RebillDentalClaimsComponent;
  let fixture: ComponentFixture<RebillDentalClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RebillDentalClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RebillDentalClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
