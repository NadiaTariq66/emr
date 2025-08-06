import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfessionalElectronicClaimTabsComponent } from './professional-electronic-claim-tabs.component';

describe('ProfessionalElectronicClaimTabsComponent', () => {
  let component: ProfessionalElectronicClaimTabsComponent;
  let fixture: ComponentFixture<ProfessionalElectronicClaimTabsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProfessionalElectronicClaimTabsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfessionalElectronicClaimTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
