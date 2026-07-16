import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function IsLngLat(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isLngLat',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (!Array.isArray(value) || value.length !== 2) return false;
          const [lng, lat] = value as [unknown, unknown];
          return (
            typeof lng === 'number' &&
            lng >= -180 &&
            lng <= 180 &&
            typeof lat === 'number' &&
            lat >= -90 &&
            lat <= 90
          );
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must be a valid GeoJSON coordinate array [longitude, latitude] where longitude is between -180 and 180, and latitude is between -90 and 90.`;
        },
      },
    });
  };
}
