import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargeDentalProcedureComponent } from './charge-dental-procedure.component';

describe('ChargeDentalProcedureComponent', () => {
  let component: ChargeDentalProcedureComponent;
  let fixture: ComponentFixture<ChargeDentalProcedureComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChargeDentalProcedureComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargeDentalProcedureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
