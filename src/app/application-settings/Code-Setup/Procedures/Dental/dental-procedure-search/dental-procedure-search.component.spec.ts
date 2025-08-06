import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DentalProcedureSearchComponent } from './dental-procedure-search.component';

describe('DentalProcedureSearchComponent', () => {
  let component: DentalProcedureSearchComponent;
  let fixture: ComponentFixture<DentalProcedureSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DentalProcedureSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DentalProcedureSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
