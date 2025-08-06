import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialBulkOperationComponent } from './denial-bulk-operation.component';

describe('DenialBulkOperationComponent', () => {
  let component: DenialBulkOperationComponent;
  let fixture: ComponentFixture<DenialBulkOperationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialBulkOperationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialBulkOperationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
