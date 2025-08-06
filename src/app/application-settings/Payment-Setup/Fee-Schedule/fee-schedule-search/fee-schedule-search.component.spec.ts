import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FeeScheduleSearchComponent } from './fee-schedule-search.component';

describe('FeeScheduleSearchComponent', () => {
  let component: FeeScheduleSearchComponent;
  let fixture: ComponentFixture<FeeScheduleSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FeeScheduleSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FeeScheduleSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
