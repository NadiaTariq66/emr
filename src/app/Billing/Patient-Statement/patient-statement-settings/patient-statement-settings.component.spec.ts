import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementSettingsComponent } from './patient-statement-settings.component';

describe('PatientStatementSettingsComponent', () => {
  let component: PatientStatementSettingsComponent;
  let fixture: ComponentFixture<PatientStatementSettingsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementSettingsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
