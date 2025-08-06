import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivatePatientComponent } from './activate-patient.component';

describe('ActivatePatientComponent', () => {
  let component: ActivatePatientComponent;
  let fixture: ComponentFixture<ActivatePatientComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ActivatePatientComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ActivatePatientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
