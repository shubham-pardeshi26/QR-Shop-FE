// API types mirroring the backend schemas.

export type Role = "super_admin" | "shop_admin" | "staff";
export type PrizeStrategy = "random" | "skill";
export type DiscountType = "percent" | "amount" | "free_item";

export interface Profile {
  id: string;
  name: string;
  email: string | null;
  role: Role;
  shop_id: string | null;
  status: string;
}

export interface Shop {
  id: string;
  name: string;
  slug: string;
  currency: string;
  timezone: string;
  branding: Record<string, unknown>;
  status: string;
  max_coupons_per_phone: number;
  coupon_window_hours: number;
  coupon_valid_days: number;
}

export interface CatalogItem {
  slug: string;
  name: string;
  default_prize_strategy: PrizeStrategy;
  is_placeholder: boolean;
  description: string;
}

export interface Game {
  id: string;
  type_slug: string;
  name: string;
  enabled: boolean;
  sort_order: number;
  config: Record<string, unknown>;
  prize_strategy: PrizeStrategy;
}

export interface PrizeTier {
  id: string;
  game_id: string | null;
  label: string;
  discount_type: DiscountType;
  value: number;
  weight: number;
  min_score: number | null;
  max_score: number | null;
  stock_limit: number | null;
  issued_count: number;
  active: boolean;
}

// ---- Public / customer flow ----
export interface ShopPublic {
  name: string;
  slug: string;
  currency: string;
  branding: Record<string, unknown>;
}

export interface GamePublic {
  id: string;
  type_slug: string;
  name: string;
}

export interface ShopWithGames {
  shop: ShopPublic;
  games: GamePublic[];
}

export interface Segment {
  label: string;
}

export interface StartOut {
  session_id: string;
  game: GamePublic;
  segments: Segment[];
}

export interface CouponPublic {
  code: string;
  discount_type: DiscountType;
  value: number;
  status: string;
  expires_at: string | null;
}

export interface PlayResult {
  coupon: CouponPublic | null;
  prize_label: string | null;
  message: string | null;
}

// ---- Staff (counter) ----
export interface StaffCoupon {
  id: string;
  code: string;
  discount_type: DiscountType;
  value: number;
  status: string;
  expires_at: string | null;
  redeemed_at: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  prize_label: string | null;
  valid: boolean;
  reason: string | null;
}

export interface Activity {
  plays_today: number;
  coupons_today: number;
  redeemed_today: number;
  recent: StaffCoupon[];
}

// ---- Analytics ----
export interface GameStat {
  game: string;
  plays: number;
}

export interface DayStat {
  date: string;
  coupons: number;
}

export interface Analytics {
  total_customers: number;
  total_plays: number;
  coupons_issued: number;
  coupons_redeemed: number;
  redemption_rate: number;
  plays_by_game: GameStat[];
  coupons_last_7_days: DayStat[];
}
