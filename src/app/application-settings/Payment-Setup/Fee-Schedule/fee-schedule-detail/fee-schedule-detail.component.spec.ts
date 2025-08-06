import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FeeScheduleDetailComponent } from './fee-schedule-detail.component';

describe('FeeScheduleDetailComponent', () => {
  let component: FeeScheduleDetailComponent;
  let fixture: ComponentFixture<FeeScheduleDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FeeScheduleDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FeeScheduleDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
