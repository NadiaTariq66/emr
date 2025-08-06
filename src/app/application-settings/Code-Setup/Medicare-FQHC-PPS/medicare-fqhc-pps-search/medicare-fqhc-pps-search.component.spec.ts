import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicareFqhcPpsSearchComponent } from './medicare-fqhc-pps-search.component';

describe('MedicareFqhcPpsSearchComponent', () => {
  let component: MedicareFqhcPpsSearchComponent;
  let fixture: ComponentFixture<MedicareFqhcPpsSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MedicareFqhcPpsSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MedicareFqhcPpsSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
