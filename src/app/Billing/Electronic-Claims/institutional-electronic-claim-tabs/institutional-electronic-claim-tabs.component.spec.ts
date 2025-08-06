import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InstitutionalElectronicClaimTabsComponent } from './institutional-electronic-claim-tabs.component';

describe('InstitutionalElectronicClaimTabsComponent', () => {
  let component: InstitutionalElectronicClaimTabsComponent;
  let fixture: ComponentFixture<InstitutionalElectronicClaimTabsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InstitutionalElectronicClaimTabsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InstitutionalElectronicClaimTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
