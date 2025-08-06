import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFeeScheduleComponent } from './add-fee-schedule.component';

describe('AddFeeScheduleComponent', () => {
  let component: AddFeeScheduleComponent;
  let fixture: ComponentFixture<AddFeeScheduleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddFeeScheduleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFeeScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
