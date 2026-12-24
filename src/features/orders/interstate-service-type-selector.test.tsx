import { fireEvent, render } from '@testing-library/react-native';
import { DEFAULT_INTERSTATE_SERVICE_TYPE } from './interstate-service-type';
import { InterstateServiceTypeSelector } from './interstate-service-type-selector';

describe('InterstateServiceTypeSelector', () => {
  it('renders all four options with promises and no client-side prices', async () => {
    const screen = await render(
      <InterstateServiceTypeSelector
        value={DEFAULT_INTERSTATE_SERVICE_TYPE}
        onChange={jest.fn()}
      />,
    );
    expect(screen.getByText('Interstate Service Type')).toBeTruthy();
    expect(screen.getByText('Standard Package')).toBeTruthy();
    expect(screen.getByText('Standard Express')).toBeTruthy();
    expect(screen.getByText('Prime Package')).toBeTruthy();
    expect(screen.getByText('Prime Express')).toBeTruthy();
    expect(
      screen.getByText(
        'Within 2–4 days; recipient collects at a designated spot.',
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Within 12 working hours; delivered to the recipient’s doorstep.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText(/₦|NGN|\$/)).toBeNull();
  });

  it('marks Standard Package selected by default', async () => {
    const screen = await render(
      <InterstateServiceTypeSelector
        value={DEFAULT_INTERSTATE_SERVICE_TYPE}
        onChange={jest.fn()}
      />,
    );
    const standard = screen.getByRole('radio', {
      name: /Standard Package/,
    });
    const primeExpress = screen.getByRole('radio', {
      name: /Prime Express/,
    });
    expect(standard.props.accessibilityState).toEqual({ selected: true });
    expect(primeExpress.props.accessibilityState).toEqual({
      selected: false,
    });
  });

  it('reports the picked service type', async () => {
    const onChange = jest.fn();
    const screen = await render(
      <InterstateServiceTypeSelector
        value={DEFAULT_INTERSTATE_SERVICE_TYPE}
        onChange={onChange}
      />,
    );
    await fireEvent.press(screen.getByRole('radio', { name: /Prime Express/ }));
    expect(onChange).toHaveBeenCalledWith('prime_express');
    await fireEvent.press(
      screen.getByRole('radio', { name: /Standard Express/ }),
    );
    expect(onChange).toHaveBeenCalledWith('standard_express');
  });
});
