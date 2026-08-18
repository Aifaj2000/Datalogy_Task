import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EarbudsDetectPage } from './earbuds-detect.page';

describe('EarbudsDetectPage', () => {
  let component: EarbudsDetectPage;
  let fixture: ComponentFixture<EarbudsDetectPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(EarbudsDetectPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
