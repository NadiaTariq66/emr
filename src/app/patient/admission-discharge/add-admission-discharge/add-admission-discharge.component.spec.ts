import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddAdmissionDischargeComponent } from './add-admission-discharge.component';

describe('AddAdmissionDischargeComponent', () => {
  let component: AddAdmissionDischargeComponent;
  let fixture: ComponentFixture<AddAdmissionDischargeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddAdmissionDischargeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddAdmissionDischargeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
