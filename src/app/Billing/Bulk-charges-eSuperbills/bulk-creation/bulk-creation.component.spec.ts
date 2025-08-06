import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkCreationComponent } from './bulk-creation.component';

describe('BulkCreationComponent', () => {
  let component: BulkCreationComponent;
  let fixture: ComponentFixture<BulkCreationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkCreationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkCreationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
