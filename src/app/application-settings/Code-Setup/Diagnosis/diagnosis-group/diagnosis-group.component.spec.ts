import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagnosisGroupComponent } from './diagnosis-group.component';

describe('DiagnosisGroupComponent', () => {
  let component: DiagnosisGroupComponent;
  let fixture: ComponentFixture<DiagnosisGroupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DiagnosisGroupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DiagnosisGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
