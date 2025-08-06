import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddValueCodeComponent } from './add-value-code.component';

describe('AddValueCodeComponent', () => {
  let component: AddValueCodeComponent;
  let fixture: ComponentFixture<AddValueCodeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddValueCodeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddValueCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
