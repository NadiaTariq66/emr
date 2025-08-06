import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { Ub04CodesSearchComponent } from './ub04-codes-search.component';

describe('Ub04CodesSearchComponent', () => {
  let component: Ub04CodesSearchComponent;
  let fixture: ComponentFixture<Ub04CodesSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ Ub04CodesSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(Ub04CodesSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
