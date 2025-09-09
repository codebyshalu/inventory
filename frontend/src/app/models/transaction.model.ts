export interface StockTransaction {
  id: string;
  item_id: string;
  user_id: string;
  transaction_type: 'in' | 'out';
  quantity: number;
  reference_number?: string;
  notes?: string;
  transaction_date: string;
  created_at: string;
  reference?: string;
}

export interface TransactionCreate {
  item_id: string;
  transaction_type: 'in' | 'out';
  quantity: number;
  reference_number?: string;
  notes?: string;
}

export interface TransactionUpdate {
  quantity?: number;
  reference_number?: string;
  notes?: string;
}

export interface TransactionSearch {
  item_id?: string;
  user_id?: string;
  transaction_type?: 'in' | 'out';
  start_date?: string;
  end_date?: string;
  reference_number?: string;
}
