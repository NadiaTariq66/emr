import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraPendingComponent } from './era-pending.component';

describe('EraPendingComponent', () => {
  let component: EraPendingComponent;
  let fixture: ComponentFixture<EraPendingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraPendingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraPendingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
