import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEdiSubmitInsuranceComponent } from './add-edi-submit-insurance.component';

describe('AddEdiSubmitInsuranceComponent', () => {
  let component: AddEdiSubmitInsuranceComponent;
  let fixture: ComponentFixture<AddEdiSubmitInsuranceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEdiSubmitInsuranceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEdiSubmitInsuranceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
