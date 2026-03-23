export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type ID = number;

export interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export interface PaginationOptions {
  limit: number;
  offset: number;
}

export interface DateRange {
  startMs: number;
  endMs: number;
}
