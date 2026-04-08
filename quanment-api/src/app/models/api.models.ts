// ── Enums matching backend exactly ──────────────────────────────────────────

export type MeasurementType = 'LengthUnit' | 'VolumeUnit' | 'WeightUnit' | 'Temperature';

export type UnitEnum =
  | 'FEET' | 'INCHES' | 'YARD' | 'CENTIMETRE'       // LengthUnit
  | 'LITRE' | 'MILLILITRE' | 'GALLON'                // VolumeUnit
  | 'GRAM' | 'KILOGRAM' | 'POUND'                    // WeightUnit
  | 'CELSIUS' | 'FAHRENHEIT' | 'KELVIN';             // Temperature

export type OperationType = 'ADD' | 'SUBTRACT' | 'MULTIPLY' | 'DIVIDE' | 'COMPARE' | 'CONVERT';

// ── Request DTOs ─────────────────────────────────────────────────────────────

export interface QuantityDTO {
  value: number;
  unit: UnitEnum;
  measurementType: MeasurementType;
}

export interface QuantityInputDTO {
  thisQuantityDTO: QuantityDTO;
  thatQuantityDTO: QuantityDTO;
  targetQuantityDTO?: QuantityDTO;
}

export interface ConversionDTO {
  thisQuantityDTO: QuantityDTO;
  targetQuantityDTO: QuantityDTO;
}

// ── Response DTO ─────────────────────────────────────────────────────────────

export interface QuantityMeasurementDTO {
  thisValue: number;
  thisUnit: string;
  thisMeasurementType: string;
  thatValue: number;
  thatUnit: string;
  thatMeasurementType: string;
  operation: string;
  resultString: string;
  resultValue: number;
  resultUnit: string;
  resultMeasurementType: string;
  errorMessage: string;
  error: boolean;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface UserRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  message?: string;
}

// ── UI helper maps ────────────────────────────────────────────────────────────

export const UNIT_BY_TYPE: Record<string, UnitEnum[]> = {
  LengthUnit:  ['FEET', 'INCHES', 'YARD', 'CENTIMETRE'],
  VolumeUnit:  ['LITRE', 'MILLILITRE', 'GALLON'],
  WeightUnit:  ['GRAM', 'KILOGRAM', 'POUND'],
  Temperature: ['CELSIUS', 'FAHRENHEIT', 'KELVIN'],
};

export const UNIT_LABELS: Record<UnitEnum, string> = {
  FEET: 'Feet', INCHES: 'Inches', YARD: 'Yard', CENTIMETRE: 'Centimetre',
  LITRE: 'Litre', MILLILITRE: 'Millilitre', GALLON: 'Gallon',
  GRAM: 'Gram', KILOGRAM: 'Kilogram', POUND: 'Pound',
  CELSIUS: 'Celsius', FAHRENHEIT: 'Fahrenheit', KELVIN: 'Kelvin',
};

export const UNIT_ABBREV: Record<UnitEnum, string> = {
  FEET: 'ft', INCHES: 'in', YARD: 'yd', CENTIMETRE: 'cm',
  LITRE: 'L', MILLILITRE: 'mL', GALLON: 'gal',
  GRAM: 'g', KILOGRAM: 'kg', POUND: 'lb',
  CELSIUS: '°C', FAHRENHEIT: '°F', KELVIN: 'K',
};

export const TYPE_LABELS: Record<string, string> = {
  LengthUnit: 'Length', VolumeUnit: 'Volume', WeightUnit: 'Weight', Temperature: 'Temperature',
};

export const TYPE_ICONS: Record<string, string> = {
  LengthUnit: '📏', VolumeUnit: '🧪', WeightUnit: '⚖️', Temperature: '🌡️',
};
