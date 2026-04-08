import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  QuantityInputDTO, ConversionDTO,
  QuantityMeasurementDTO, OperationType
} from '../models/api.models';

const BASE = 'http://localhost:8080/api/quantities';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // POST /api/quantities/conversion
  convert(body: ConversionDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${BASE}/conversion`, body);
  }

  // POST /api/quantities/add
  add(body: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${BASE}/add`, body);
  }

  // POST /api/quantities/subtract
  subtract(body: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${BASE}/subtract`, body);
  }

  // POST /api/quantities/divide
  divide(body: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${BASE}/divide`, body);
  }

  // POST /api/quantities/compare
  compare(body: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${BASE}/compare`, body);
  }

  // GET /api/quantities/history/operation/{operation}
  getHistory(operation: OperationType): Observable<QuantityMeasurementDTO[]> {
    return this.http.get<QuantityMeasurementDTO[]>(`${BASE}/history/operation/${operation}`);
  }
}
