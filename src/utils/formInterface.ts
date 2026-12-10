export interface EventTicket {
  id?: number;
  ticket_type: string;
  ticket_category_id: number;
  ticket_category: "Seated" | "Festival";
  starting_time?: string;
  ending_time?: string;
  seatnumber_ticket?: string;
  name: string;
  ticket_date: string | null;
  ticket_end: string | null;
  event_schedule_date: string | null;
  qty: number;
  price: number;
  description: string;
  available_seat?: string[];
  reserved_seat?: string[];
  taken_seat?: string[];
  seat_color?: string;
  seat_number?: string[];
  subtotal_price?: number;
  event_ticket_id?: number;
  qty_ticket?: number;
  is_promo?: number;
  promo_title?: string;
  promo_price?: number;
  is_bundling?: number;
  bundling_qty?: number;
  is_soldout?: number;
  is_finish?: number;
  is_ready?: number;
  is_fullbook?: number;
  ticket_sold?: number;
  sold_qty?: number;
  is_ots?: number;
  is_show?: number;
  is_address?: number;
  is_size?: number;
  has_ordered_seatnumber?: OrderedSeat[];
  // Session fields (added when is_session is enabled)
  is_session_ticket?: number;
  session_name?: string;
  session_date?: string;
  start_time?: string;
  end_time?: string;
}

export interface OrderedSeat {
  id: number;
  transaction_id: string;
  payment_status?: string;
  transaction_status_id?: number;
  qty_ticket?: number;
}

export interface FormEvent {
  creator_id: number;
  name: string;
  image: string;
  event_format_id: number;
  event_topic_id: number;
  tag: string;
  event_type_id: number;
  start_date: string | null;
  end_date: string | null;
  start_time: string;
  end_time: string;
  zone_time: string;
  organization_method: string;
  location_name: string;
  location_city: string;
  location_address: string;
  location_map: string;
  longitude: string;
  latitude: string;
  is_name: boolean;
  is_phone_number: boolean;
  is_birthdate: boolean;
  is_email: boolean;
  is_noidentity: boolean;
  is_gender: boolean;
  max_buy_ticket: number;
  one_email_ticket: boolean;
  one_id_one_ticket: boolean;
  description: string;
  term_condition: string;
  save_as_draft: boolean;
  is_promo?: number;
  is_bundling?: number;
  is_assistant?: boolean;
  is_profession?: boolean;
  is_company?: boolean;
  is_kelas?: boolean;
  is_merch?: boolean;
  is_session?: number;
  tickets: EventTicket[];
  seatmap?: string;
}

export type SeatmapData = {
  type?: string;
  text?: string;
  row?: number;
  prefix?: string;
  col?: number;
  cols_left?: number;
  gap?: number;
  position: [number, number];
  size?: [number, number];
  rotation?: number;
  background?: string;
  seatcolor?: string;
  seat?: string[][];
  radius?: [number, number, number, number];
  starting_seat?: number;
  seat_label?: string;
  label_seat?: string;
  is_show_code?: boolean;
};
