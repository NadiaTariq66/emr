import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargeCptDetailComponent } from './charge-cpt-detail.component';

describe('ChargeCptDetailComponent', () => {
  let component: ChargeCptDetailComponent;
  let fixture: ComponentFixture<ChargeCptDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChargeCptDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargeCptDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
