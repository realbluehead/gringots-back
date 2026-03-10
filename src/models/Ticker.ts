export interface Ticker {
  id?: number;
  symbol: string;
  name?: string;
  sector?: string;
  industry?: string;
  currency?: string;
  exchange?: string;
  country?: string;
  market_cap?: number;
  description?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface StockPrice {
  id?: number;
  ticker_id: number;
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  adj_close?: number;
  volume: number;
  created_at?: Date;
}

export interface Dividend {
  id?: number;
  ticker_id: number;
  date: Date;
  amount: number;
  created_at?: Date;
}

export interface StockSplit {
  id?: number;
  ticker_id: number;
  date: Date;
  numerator: number;
  denominator: number;
  split_ratio?: string;
  created_at?: Date;
}
