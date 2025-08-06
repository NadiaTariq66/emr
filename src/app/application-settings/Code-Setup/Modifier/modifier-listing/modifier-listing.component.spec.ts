import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ModifierListingComponent } from './modifier-listing.component';

describe('ModifierListingComponent', () => {
  let component: ModifierListingComponent;
  let fixture: ComponentFixture<ModifierListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ModifierListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModifierListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
