import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProviderGroupSearchComponent } from './provider-group-search.component';

describe('ProviderGroupSearchComponent', () => {
  let component: ProviderGroupSearchComponent;
  let fixture: ComponentFixture<ProviderGroupSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProviderGroupSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProviderGroupSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
