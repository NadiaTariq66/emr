import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkWriteOffsComponent } from './bulk-write-offs.component';

describe('BulkWriteOffsComponent', () => {
  let component: BulkWriteOffsComponent;
  let fixture: ComponentFixture<BulkWriteOffsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkWriteOffsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkWriteOffsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
