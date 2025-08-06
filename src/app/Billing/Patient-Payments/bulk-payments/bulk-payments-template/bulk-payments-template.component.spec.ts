import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkPaymentsTemplateComponent } from './bulk-payments-template.component';

describe('BulkPaymentsTemplateComponent', () => {
  let component: BulkPaymentsTemplateComponent;
  let fixture: ComponentFixture<BulkPaymentsTemplateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkPaymentsTemplateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkPaymentsTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
