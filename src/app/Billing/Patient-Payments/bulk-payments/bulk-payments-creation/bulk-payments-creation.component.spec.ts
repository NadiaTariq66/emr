import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkPaymentsCreationComponent } from './bulk-payments-creation.component';

describe('BulkPaymentsCreationComponent', () => {
  let component: BulkPaymentsCreationComponent;
  let fixture: ComponentFixture<BulkPaymentsCreationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkPaymentsCreationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkPaymentsCreationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
