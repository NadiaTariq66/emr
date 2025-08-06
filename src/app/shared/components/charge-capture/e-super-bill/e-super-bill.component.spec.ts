import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ESuperBillComponent } from './e-super-bill.component';

describe('ESuperBillComponent', () => {
  let component: ESuperBillComponent;
  let fixture: ComponentFixture<ESuperBillComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ESuperBillComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ESuperBillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
