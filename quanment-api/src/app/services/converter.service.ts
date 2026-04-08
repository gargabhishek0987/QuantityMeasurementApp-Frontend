import { Injectable } from '@angular/core';

export type MeasurementType = 'length' | 'temperature' | 'volume';

export interface HistoryEntry {
  type: MeasurementType;
  expr: string;
  time: string;
}

export const UNITS: Record<MeasurementType, string[]> = {
  length: ['Metres','Centimetres','Kilometres','Millimetres','Inches','Feet','Yards','Miles'],
  temperature: ['Celsius','Fahrenheit','Kelvin'],
  volume: ['Litres','Millilitres','Cubic Metres','Gallons (US)','Pints','Fluid Ounces','Cups']
};

export const ABBREV: Record<string, string> = {
  'Metres':'m','Centimetres':'cm','Kilometres':'km','Millimetres':'mm',
  'Inches':'in','Feet':'ft','Yards':'yd','Miles':'mi',
  'Celsius':'°C','Fahrenheit':'°F','Kelvin':'K',
  'Litres':'L','Millilitres':'mL','Cubic Metres':'m³',
  'Gallons (US)':'gal','Pints':'pt','Fluid Ounces':'fl oz','Cups':'cup'
};

const TO_METRES: Record<string,number> = {
  'Metres':1,'Centimetres':0.01,'Kilometres':1000,'Millimetres':0.001,
  'Inches':0.0254,'Feet':0.3048,'Yards':0.9144,'Miles':1609.344
};

const TO_LITRES: Record<string,number> = {
  'Litres':1,'Millilitres':0.001,'Cubic Metres':1000,
  'Gallons (US)':3.78541,'Pints':0.473176,'Fluid Ounces':0.0295735,'Cups':0.236588
};

@Injectable({ providedIn: 'root' })
export class ConverterService {
  history: HistoryEntry[] = [];

  convert(value: number, from: string, to: string, type: MeasurementType): number {
    if (from === to) return +value.toFixed(4);

    if (type === 'length') {
      return +(value * TO_METRES[from] / TO_METRES[to]).toFixed(6);
    }

    if (type === 'temperature') {
      let c = value;
      if (from === 'Fahrenheit') c = (value - 32) * 5 / 9;
      if (from === 'Kelvin')     c = value - 273.15;
      if (to === 'Fahrenheit')   return +(c * 9 / 5 + 32).toFixed(4);
      if (to === 'Kelvin')       return +(c + 273.15).toFixed(4);
      return +c.toFixed(4);
    }

    if (type === 'volume') {
      return +(value * TO_LITRES[from] / TO_LITRES[to]).toFixed(6);
    }

    return value;
  }

  abbrev(unit: string): string {
    return ABBREV[unit] || unit;
  }

  saveHistory(fromVal: number, fromUnit: string, toVal: number, toUnit: string, type: MeasurementType) {
    this.history.unshift({
      type,
      expr: `${fromVal} ${this.abbrev(fromUnit)} → ${toVal} ${this.abbrev(toUnit)}`,
      time: new Date().toLocaleTimeString()
    });
  }
}
