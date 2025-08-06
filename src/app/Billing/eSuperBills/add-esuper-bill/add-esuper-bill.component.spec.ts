import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEsuperBillComponent } from './add-esuper-bill.component';

describe('AddEsuperBillComponent', () => {
  let component: AddEsuperBillComponent;
  let fixture: ComponentFixture<AddEsuperBillComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEsuperBillComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEsuperBillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
