import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EdiSubmitInsuranceSearchComponent } from './edi-submit-insurance-search.component';

describe('EdiSubmitInsuranceSearchComponent', () => {
  let component: EdiSubmitInsuranceSearchComponent;
  let fixture: ComponentFixture<EdiSubmitInsuranceSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EdiSubmitInsuranceSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EdiSubmitInsuranceSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
