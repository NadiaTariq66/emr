import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddHoldChargeRuleComponent } from './add-hold-charge-rule.component';

describe('AddHoldChargeRuleComponent', () => {
  let component: AddHoldChargeRuleComponent;
  let fixture: ComponentFixture<AddHoldChargeRuleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddHoldChargeRuleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddHoldChargeRuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
