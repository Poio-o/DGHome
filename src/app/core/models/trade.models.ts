export type TradeStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface TradeTotalStats {
  totalHp: number;
  totalSp: number;
  totalAtk: number;
  totalDef: number;
  totalInt: number;
  totalSpi: number;
  totalSpd: number;
}

export interface TradeDigimonPreview {
  id: string;
  speciesId: string;
  speciesName: string;
  nickname: string;
  level: number;
  generation: string;
  attribute: string;
  type: string;
  spriteUrl: string;
  totalStats: TradeTotalStats;
}

export interface TradeUserRef {
  id: string;
  username: string;
}

export interface TradeOfferView {
  id: string;
  status: TradeStatus;
  tradeType: string;
  createdAt: string;
  completedAt: string | null;
  senderUser: TradeUserRef;
  receiverUser: TradeUserRef;
  senderDigimon: TradeDigimonPreview | null;
  receiverDigimon: TradeDigimonPreview | null;
}

export interface PendingTradesResponse {
  monthlyWebTradesLeft: number;
  monthlyWebTradesLimit: number;
  incoming: TradeOfferView[];
  outgoing: TradeOfferView[];
  history: TradeOfferView[];
}

export interface CreateTradeOfferRequest {
  receiverUserId: string;
  senderDigimonId: string;
  receiverDigimonId: string;
}

export interface TradePartner {
  id: string;
  username: string;
  digimons: TradeDigimonPreview[];
}
