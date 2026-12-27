import { TestBed } from '@angular/core/testing';
import { Tonight } from './tonight';

describe('Tonight', () => {
  beforeEach(() => {
    localStorage.clear();
    Element.prototype.scrollIntoView = () => undefined;
  });

  async function render() {
    const fixture = TestBed.createComponent(Tonight);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const button = (text: string) =>
      [...page.querySelectorAll('button')].find((item) => item.textContent?.includes(text));
    return { fixture, page, button };
  }

  it('says where to look for the chosen pass', async () => {
    const { fixture, page, button } = await render();

    button('Hubble')?.click();
    await fixture.whenStable();

    expect(page.querySelector('[aria-live]')?.textContent).toContain('Hubble telescope');
    expect(button('Hubble')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('turns on night vision and remembers it', async () => {
    const { fixture, button } = await render();

    button('Night vision')?.click();
    await fixture.whenStable();

    expect(document.documentElement.hasAttribute('data-night-vision')).toBe(true);
    expect(localStorage.getItem('night-vision')).toBe('on');
  });
});
