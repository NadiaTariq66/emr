import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementUploadComponent } from './patient-statement-upload.component';

describe('PatientStatementUploadComponent', () => {
  let component: PatientStatementUploadComponent;
  let fixture: ComponentFixture<PatientStatementUploadComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementUploadComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
