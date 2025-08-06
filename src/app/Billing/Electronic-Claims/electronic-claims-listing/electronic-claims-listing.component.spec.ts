import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ElectronicClaimsListingComponent } from './electronic-claims-listing.component';

describe('ElectronicClaimsListingComponent', () => {
  let component: ElectronicClaimsListingComponent;
  let fixture: ComponentFixture<ElectronicClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ElectronicClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ElectronicClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
