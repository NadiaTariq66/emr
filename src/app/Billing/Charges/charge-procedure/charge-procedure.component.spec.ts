import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargeProcedureComponent } from './charge-procedure.component';

describe('ChargeProcedureComponent', () => {
  let component: ChargeProcedureComponent;
  let fixture: ComponentFixture<ChargeProcedureComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChargeProcedureComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargeProcedureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
