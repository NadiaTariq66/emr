import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DentalElectronicClaimTabsComponent } from './dental-electronic-claim-tabs.component';

describe('DentalElectronicClaimTabsComponent', () => {
  let component: DentalElectronicClaimTabsComponent;
  let fixture: ComponentFixture<DentalElectronicClaimTabsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DentalElectronicClaimTabsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DentalElectronicClaimTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
