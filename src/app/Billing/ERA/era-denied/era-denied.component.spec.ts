import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraDeniedComponent } from './era-denied.component';

describe('EraDeniedComponent', () => {
  let component: EraDeniedComponent;
  let fixture: ComponentFixture<EraDeniedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraDeniedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraDeniedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
