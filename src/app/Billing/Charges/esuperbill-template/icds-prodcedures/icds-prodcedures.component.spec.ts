import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IcdsProdceduresComponent } from './icds-prodcedures.component';

describe('IcdsProdceduresComponent', () => {
  let component: IcdsProdceduresComponent;
  let fixture: ComponentFixture<IcdsProdceduresComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IcdsProdceduresComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IcdsProdceduresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
