import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchBatchPrintNumberComponent } from './search-batch-print-number.component';

describe('SearchBatchPrintNumberComponent', () => {
  let component: SearchBatchPrintNumberComponent;
  let fixture: ComponentFixture<SearchBatchPrintNumberComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SearchBatchPrintNumberComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchBatchPrintNumberComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
