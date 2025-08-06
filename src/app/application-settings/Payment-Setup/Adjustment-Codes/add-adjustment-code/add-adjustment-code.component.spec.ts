import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddAdjustmentCodeComponent } from './add-adjustment-code.component';

describe('AddAdjustmentCodeComponent', () => {
  let component: AddAdjustmentCodeComponent;
  let fixture: ComponentFixture<AddAdjustmentCodeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddAdjustmentCodeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddAdjustmentCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
