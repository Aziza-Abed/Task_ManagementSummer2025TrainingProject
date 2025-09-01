import
{ ComponentFixture, TestBed } from '@angular/core/testing';

import { SplashScreen } from './splash-screen';

describe('SplashScreen', () => {
  let component: SplashScreen;
  let fixture: ComponentFixture<SplashScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SplashScreen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SplashScreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
