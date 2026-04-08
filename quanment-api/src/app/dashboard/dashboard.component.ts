import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { ToastService } from '../shared/toast/toast.service';
import {
  MeasurementType, UnitEnum, QuantityMeasurementDTO,
  UNIT_BY_TYPE, UNIT_LABELS, UNIT_ABBREV, TYPE_LABELS, TYPE_ICONS,
  QuantityInputDTO, ConversionDTO
} from '../models/api.models';

type OperationMode = 'convert' | 'add' | 'subtract' | 'divide' | 'compare';

interface TypeCard {
  key: string;
  label: string;
  icon: string;
  cssClass: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  // ── UI State ──────────────────────────────────────────────────────────────
  currentType = signal<string>('LengthUnit');
  activeOperation = signal<OperationMode>('convert');
  showHistory = signal(false);
  showUserMenu = signal(false);
  isLoading = signal(false);

  // ── Form Fields ───────────────────────────────────────────────────────────
  thisValue = 1;
  thisUnit: UnitEnum = 'FEET';
  thatValue = 1;
  thatUnit: UnitEnum = 'INCHES';
  targetUnit: UnitEnum = 'CENTIMETRE';   // used for convert

  // ── Results ───────────────────────────────────────────────────────────────
  result = signal<QuantityMeasurementDTO | null>(null);
  historyList = signal<QuantityMeasurementDTO[]>([]);
  historyLoading = signal(false);

  // ── Static data ───────────────────────────────────────────────────────────
  readonly typeCards: TypeCard[] = [
    { key: 'LengthUnit',  label: 'Length',      icon: '📏', cssClass: 'length' },
    { key: 'VolumeUnit',  label: 'Volume',       icon: '🧪', cssClass: 'volume' },
    { key: 'WeightUnit',  label: 'Weight',       icon: '⚖️', cssClass: 'weight' },
    { key: 'Temperature', label: 'Temperature',  icon: '🌡️', cssClass: 'temperature' },
  ];

  readonly operations: { key: OperationMode; label: string; icon: string; desc: string }[] = [
    { key: 'convert',  label: 'Convert',   icon: '🔄', desc: 'Unit conversion'  },
    { key: 'add',      label: 'Add',        icon: '➕', desc: 'Add two quantities' },
    { key: 'subtract', label: 'Subtract',   icon: '➖', desc: 'Subtract quantities' },
    { key: 'divide',   label: 'Divide',     icon: '➗', desc: 'Divide quantities' },
    { key: 'compare',  label: 'Compare',    icon: '⚖️', desc: 'Compare quantities' },
  ];

  UNIT_LABELS = UNIT_LABELS;
  UNIT_ABBREV = UNIT_ABBREV;

  get user() { return this.auth.user(); }
  get userInitial() { return this.user?.username?.charAt(0).toUpperCase() || 'U'; }

  get currentUnits(): UnitEnum[] {
    return (UNIT_BY_TYPE[this.currentType()] || []) as UnitEnum[];
  }

  get showThatRow(): boolean {
    return this.activeOperation() !== 'convert';
  }

  get showTargetUnit(): boolean {
    return this.activeOperation() === 'convert';
  }

  constructor(
    public auth: AuthService,
    private api: ApiService,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.resetUnits();
  }

  // ── Type & Operation Selection ─────────────────────────────────────────────
  selectType(type: string) {
    this.currentType.set(type);
    this.resetUnits();
    this.result.set(null);
  }

  selectOperation(op: OperationMode) {
    this.activeOperation.set(op);
    this.result.set(null);
  }

  resetUnits() {
    const units = this.currentUnits;
    this.thisUnit = units[0];
    this.thatUnit = units[1] ?? units[0];
    this.targetUnit = units[1] ?? units[0];
    this.thisValue = 1;
    this.thatValue = 1;
  }

  // ── API Calls ─────────────────────────────────────────────────────────────
  calculate() {
    this.isLoading.set(true);
    this.result.set(null);
    const type = this.currentType() as MeasurementType;
    const op = this.activeOperation();

    if (op === 'convert') {
      const body: ConversionDTO = {
        thisQuantityDTO:    { value: this.thisValue,   unit: this.thisUnit,   measurementType: type },
        targetQuantityDTO:  { value: 0,                unit: this.targetUnit, measurementType: type }
      };
      this.api.convert(body).subscribe({
        next: (res) => this.handleResult(res),
        error: (err) => this.handleError(err)
      });
    } else {
      const body: QuantityInputDTO = {
        thisQuantityDTO: { value: this.thisValue, unit: this.thisUnit, measurementType: type },
        thatQuantityDTO: { value: this.thatValue, unit: this.thatUnit, measurementType: type }
      };
      const call$ =
        op === 'add'      ? this.api.add(body) :
        op === 'subtract' ? this.api.subtract(body) :
        op === 'divide'   ? this.api.divide(body) :
                            this.api.compare(body);

      call$.subscribe({
        next: (res) => this.handleResult(res),
        error: (err) => this.handleError(err)
      });
    }
  }

  private handleResult(res: QuantityMeasurementDTO) {
    this.isLoading.set(false);
    if (res.error) {
      this.toast.show('❌ ' + (res.errorMessage || 'Operation failed'));
    } else {
      this.result.set(res);
    }
  }

  private handleError(err: any) {
    this.isLoading.set(false);
    const msg = err?.error?.message || err?.error || 'API error. Is the backend running?';
    this.toast.show('❌ ' + msg);
  }

  // ── History ────────────────────────────────────────────────────────────────
  toggleHistory() {
    const next = !this.showHistory();
    this.showHistory.set(next);
    if (next) this.loadHistory();
  }

  loadHistory() {
    this.historyLoading.set(true);
    const opMap: Record<OperationMode, string> = {
      convert: 'CONVERT', add: 'ADD', subtract: 'SUBTRACT', divide: 'DIVIDE', compare: 'COMPARE'
    };
    const op = opMap[this.activeOperation()] as any;
    this.api.getHistory(op).subscribe({
      next: (list) => { this.historyList.set(list); this.historyLoading.set(false); },
      error: () => { this.historyList.set([]); this.historyLoading.set(false); }
    });
  }

  // ── Swap ───────────────────────────────────────────────────────────────────
  swapUnits() {
    if (this.activeOperation() === 'convert') {
      [this.thisUnit, this.targetUnit] = [this.targetUnit, this.thisUnit];
    } else {
      [this.thisUnit, this.thatUnit] = [this.thatUnit, this.thisUnit];
      [this.thisValue, this.thatValue] = [this.thatValue, this.thisValue];
    }
    this.result.set(null);
  }

  // ── User menu ──────────────────────────────────────────────────────────────
  toggleUserMenu() { this.showUserMenu.update(v => !v); }

  logout() {
    this.showUserMenu.set(false);
    this.auth.logout();
    this.toast.show('👋 Logged out successfully');
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  formatResult(res: QuantityMeasurementDTO): string {
    return res.resultString || `${res.resultValue} ${res.resultUnit}`;
  }

  getOperationSymbol(): string {
    const map: Record<OperationMode, string> = {
      convert: '→', add: '+', subtract: '−', divide: '÷', compare: '≈'
    };
    return map[this.activeOperation()];
  }
}
