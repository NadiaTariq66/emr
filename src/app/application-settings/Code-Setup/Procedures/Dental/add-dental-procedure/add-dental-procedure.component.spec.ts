import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddDentalProcedureComponent } from './add-dental-procedure.component';

describe('AddDentalProcedureComponent', () => {
  let component: AddDentalProcedureComponent;
  let fixture: ComponentFixture<AddDentalProcedureComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddDentalProcedureComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddDentalProcedureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
