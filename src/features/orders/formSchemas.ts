import { requiredText } from '@/lib/formFields';
import { z } from 'zod';

export const ShippingFormSchema = z.object({
  fullName: requiredText('Enter the name for delivery.'),
  address: requiredText('Enter the street address.'),
  city: requiredText('Enter the city.'),
  postalCode: requiredText('Enter the postal code.').regex(
    /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/,
    'Enter a valid postal code.',
  ),
});
