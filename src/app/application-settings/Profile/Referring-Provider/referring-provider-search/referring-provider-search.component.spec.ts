import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferringProviderSearchComponent } from './referring-provider-search.component';

describe('ReferringProviderSearchComponent', () => {
  let component: ReferringProviderSearchComponent;
  let fixture: ComponentFixture<ReferringProviderSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReferringProviderSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReferringProviderSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
