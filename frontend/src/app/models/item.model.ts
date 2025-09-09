export interface Item {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category_id: string;
  price: number;
  minimum_stock: number;
  image_url?: string;
  metadata?: any;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  current_stock?: number;
}

export interface ItemCreate {
  sku: string;
  name: string;
  description?: string;
  category_id: string;
  price: number;
  minimum_stock: number;
  image_url?: string;
  metadata?: any;
}

export interface ItemUpdate {
  sku?: string;
  name?: string;
  description?: string;
  category_id?: string;
  price?: number;
  minimum_stock?: number;
  image_url?: string;
  metadata?: any;
}

export interface ItemSearch {
  search?: string;
  category_id?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  low_stock?: boolean;
}
