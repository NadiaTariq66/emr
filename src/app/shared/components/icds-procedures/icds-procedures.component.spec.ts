import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IcdsProceduresComponent } from './icds-procedures.component';

describe('IcdsProceduresComponent', () => {
  let component: IcdsProceduresComponent;
  let fixture: ComponentFixture<IcdsProceduresComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IcdsProceduresComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IcdsProceduresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
