import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueCodeSearchComponent } from './revenue-code-search.component';

describe('RevenueCodeSearchComponent', () => {
  let component: RevenueCodeSearchComponent;
  let fixture: ComponentFixture<RevenueCodeSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueCodeSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueCodeSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
