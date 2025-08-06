import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraProblemListComponent } from './era-problem-list.component';

describe('EraProblemListComponent', () => {
  let component: EraProblemListComponent;
  let fixture: ComponentFixture<EraProblemListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraProblemListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraProblemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
