import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddConditionCodeComponent } from './add-condition-code.component';

describe('AddConditionCodeComponent', () => {
  let component: AddConditionCodeComponent;
  let fixture: ComponentFixture<AddConditionCodeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddConditionCodeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddConditionCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
