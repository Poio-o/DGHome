import { TestBed } from '@angular/core/testing';
import { FarmBackgroundSelectorComponent } from './farm-background-selector';
import { FarmService } from '../../../core/services/farm.service';

describe('FarmBackgroundSelectorComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FarmBackgroundSelectorComponent],
    }).compileComponents();
  });

  it('debe abrir el popover con los 4 escenarios y cambiar el tema al seleccionar uno', async () => {
    const fixture = TestBed.createComponent(FarmBackgroundSelectorComponent);
    const farmService = TestBed.inject(FarmService);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('.selector-trigger') as HTMLButtonElement;
    expect(trigger).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.selector-popover')).toBeNull();

    trigger.click();
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('.theme-card') as NodeListOf<HTMLButtonElement>;
    expect(cards.length).toBe(4);

    cards[3].click();
    fixture.detectChanges();

    expect(farmService.activeThemeId()).toBe('dragon');
    expect(fixture.nativeElement.querySelector('.selector-popover')).toBeNull();
  });
});
