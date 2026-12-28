import { fireEvent, render } from '@testing-library/react-native';
import { DEFAULT_DELIVERY_OPTION } from './delivery-option';
import { DeliveryOptionSelector } from './delivery-option-selector';

describe('DeliveryOptionSelector', () => {
  it('renders hub vs doorstep with no client-side prices or service types', async () => {
    const screen = await render(
      <DeliveryOptionSelector
        value={DEFAULT_DELIVERY_OPTION}
        onChange={jest.fn()}
      />,
    );
    expect(screen.getByText('How should the recipient get it?')).toBeTruthy();
    expect(screen.getByText('Hub collection')).toBeTruthy();
    expect(screen.getByText('Doorstep delivery')).toBeTruthy();
    expect(screen.queryByText(/Standard Package|Prime/)).toBeNull();
    expect(screen.queryByText(/₦|NGN|\$/)).toBeNull();
  });

  it('marks hub collection selected by default', async () => {
    const screen = await render(
      <DeliveryOptionSelector
        value={DEFAULT_DELIVERY_OPTION}
        onChange={jest.fn()}
      />,
    );
    expect(
      screen.getByRole('radio', { name: /Hub collection/ }).props
        .accessibilityState,
    ).toMatchObject({ selected: true });
    expect(
      screen.getByRole('radio', { name: /Doorstep delivery/ }).props
        .accessibilityState,
    ).toMatchObject({ selected: false });
  });

  it('reports the picked option', async () => {
    const onChange = jest.fn();
    const screen = await render(
      <DeliveryOptionSelector
        value={DEFAULT_DELIVERY_OPTION}
        onChange={onChange}
      />,
    );
    await fireEvent.press(
      screen.getByRole('radio', { name: /Doorstep delivery/ }),
    );
    expect(onChange).toHaveBeenCalledWith('last_mile');
  });

  it('disables doorstep when the parcel is hub-collection only', async () => {
    const screen = await render(
      <DeliveryOptionSelector value="hub" onChange={jest.fn()} hubOnly />,
    );
    expect(
      screen.getByRole('radio', { name: /Doorstep delivery/ }).props
        .accessibilityState,
    ).toMatchObject({ selected: false, disabled: true });
    expect(
      screen.getByText(
        'Not available for parcels over 50 kg; hub collection only.',
      ),
    ).toBeTruthy();
  });
});
