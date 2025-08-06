import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditLogsListingComponent } from './audit-logs-listing.component';

describe('AuditLogsListingComponent', () => {
  let component: AuditLogsListingComponent;
  let fixture: ComponentFixture<AuditLogsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AuditLogsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AuditLogsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
