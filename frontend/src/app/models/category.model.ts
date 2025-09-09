export interface Category {
  id: string;
  name: string;
  description?: string;
  parent_id?: string;
  metadata?: any;
  created_at: string;
  updated_at: string;
}

export interface CategoryCreate {
  name: string;
  description?: string;
  parent_id?: string;
  metadata?: any;
}

export interface CategoryUpdate {
  name?: string;
  description?: string;
  parent_id?: string;
  metadata?: any;
}

export interface CategoryTree extends Category {
  children?: CategoryTree[];
  level: number;
}
