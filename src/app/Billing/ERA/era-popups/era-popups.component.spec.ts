import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraPopupsComponent } from './era-popups.component';

describe('EraPopupsComponent', () => {
  let component: EraPopupsComponent;
  let fixture: ComponentFixture<EraPopupsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraPopupsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraPopupsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
