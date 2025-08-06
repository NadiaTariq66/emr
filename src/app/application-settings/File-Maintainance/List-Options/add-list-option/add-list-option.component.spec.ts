import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddListOptionComponent } from './add-list-option.component';

describe('AddListOptionComponent', () => {
  let component: AddListOptionComponent;
  let fixture: ComponentFixture<AddListOptionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddListOptionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddListOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
