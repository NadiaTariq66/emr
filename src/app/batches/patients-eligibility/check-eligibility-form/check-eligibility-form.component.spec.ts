import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckEligibilityFormComponent } from './check-eligibility-form.component';

describe('CheckEligibilityFormComponent', () => {
  let component: CheckEligibilityFormComponent;
  let fixture: ComponentFixture<CheckEligibilityFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CheckEligibilityFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckEligibilityFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
