import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPatientBtnComponent } from './add-patient-btn.component';

describe('AddPatientBtnComponent', () => {
  let component: AddPatientBtnComponent;
  let fixture: ComponentFixture<AddPatientBtnComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddPatientBtnComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddPatientBtnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
