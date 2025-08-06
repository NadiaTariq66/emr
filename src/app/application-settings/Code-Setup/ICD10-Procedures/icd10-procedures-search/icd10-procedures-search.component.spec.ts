import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { Icd10ProceduresSearchComponent } from './icd10-procedures-search.component';

describe('Icd10ProceduresSearchComponent', () => {
  let component: Icd10ProceduresSearchComponent;
  let fixture: ComponentFixture<Icd10ProceduresSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ Icd10ProceduresSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(Icd10ProceduresSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
