import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddReferringProviderComponent } from './add-referring-provider.component';

describe('AddReferringProviderComponent', () => {
  let component: AddReferringProviderComponent;
  let fixture: ComponentFixture<AddReferringProviderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddReferringProviderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddReferringProviderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
