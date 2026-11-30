export interface ChartPoint {
  value: number;
  dataPointText: string;
  date: string;
  label?: string;
  labelTextStyle?: {
    color: string;
    fontSize: number;
    width: number;
  };
}
