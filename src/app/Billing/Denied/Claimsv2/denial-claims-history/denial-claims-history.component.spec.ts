import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialClaimsHistoryComponent } from './denial-claims-history.component';

describe('DenialClaimsHistoryComponent', () => {
  let component: DenialClaimsHistoryComponent;
  let fixture: ComponentFixture<DenialClaimsHistoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialClaimsHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialClaimsHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
