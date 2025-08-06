import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRevenueCodeComponent } from './add-revenue-code.component';

describe('AddRevenueCodeComponent', () => {
  let component: AddRevenueCodeComponent;
  let fixture: ComponentFixture<AddRevenueCodeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddRevenueCodeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddRevenueCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
