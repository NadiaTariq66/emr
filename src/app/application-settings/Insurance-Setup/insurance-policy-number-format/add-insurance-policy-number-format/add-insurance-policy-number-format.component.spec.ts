import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddInsurancePolicyNumberFormatComponent } from './add-insurance-policy-number-format.component';

describe('AddInsurancePolicyNumberFormatComponent', () => {
  let component: AddInsurancePolicyNumberFormatComponent;
  let fixture: ComponentFixture<AddInsurancePolicyNumberFormatComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddInsurancePolicyNumberFormatComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddInsurancePolicyNumberFormatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
