// API Response Types
//eslint-disable-next-line
export interface ApiResponse<T = any> {
  data: T;
  status: number;
  error?: string;
  timestamp: number;
}

export interface MarketStatus {
  isOpen: string;
  asOf: string;
  id: number;
}

export interface SecurityInfo {
  id: number;
  symbol: string;
  securityName: string;
  activeStatus: string;
  listingDate: string;
  instrumentType: string;
}

export interface MarketSummary {
  detail: string;
  value: number;
}

export interface TopPerformer {
  securityId: string;
  symbol: string;
  securityName: string;
  ltp: number;
  pointChange: number;
  percentageChange: number;
}

export interface FloorSheetEntry {
  contractId: number;
  stockSymbol: string;
  buyerMemberId: number;
  sellerMemberId: number;
  contractQuantity: number;
  contractRate: number;
  contractAmount: number;
  businessDate: string;
}

export interface GraphDataPoint {
  timestamp: number;
  value: number;
}

export interface CompanyInfo {
  id: number;
  companyName: string;
  symbol: string;
  registrationNumber: string;
  listingDate: string;
  paidUpCapital: number;
  issuedCapital: number;
  marketCapitalization: number;
}

export interface BrokerInfo {
  id: number;
  memberName: string;
  memberCode: string;
  contactPerson: string;
  contactNumber: string;
  address: string;
}

// Request Types
export interface MemberSearchRequest {
  memberName: string;
  contactPerson: string;
  contactNumber: string;
  memberCode: string;
  provinceId: number;
  districtId: number;
  municipalityId: number;
  isDealer: string;
}

// Error Types
export interface ApiError {
  error: string;
  details?: string;
  statusCode?: number;
}