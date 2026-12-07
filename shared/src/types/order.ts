export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderRequestItem {
  productId: number;
  quantity: number;
}

export interface OrderRequest {
  customer: CustomerDetails;
  note: string;
  items: OrderRequestItem[];
  website: string;
}

export interface OrderResponseItem {
  productId: number;
  name: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
}

export interface OrderResponse {
  orderNumber: string;
  lookupToken?: string;
  status: 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  currency: string;
  items: OrderResponseItem[];
  subtotalPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  createdAt: string;
}

export interface ValidationErrorResponse {
  error: 'validation_error';
  fields: Record<string, string>;
}

export interface UnknownProductErrorResponse {
  error: 'unknown_product';
  productId: number;
}

export interface GenericErrorResponse {
  error: 'idempotency_conflict' | 'server_error';
}
