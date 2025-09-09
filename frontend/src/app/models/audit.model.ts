export interface AuditLog {
  id: string;
  user_id: string;
  entity_type: string;
  entity_id: string;
  action: 'create' | 'update' | 'delete';
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface AuditSearch {
  user_id?: string;
  entity_type?: string;
  entity_id?: string;
  action?: 'create' | 'update' | 'delete';
  start_date?: string;
  end_date?: string;
}
