import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PaperCleanClaimsComponent } from './paper-clean-claims.component';

describe('PaperCleanClaimsComponent', () => {
  let component: PaperCleanClaimsComponent;
  let fixture: ComponentFixture<PaperCleanClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PaperCleanClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PaperCleanClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
