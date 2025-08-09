import axios from 'axios';
import https from 'https';
import { TokenParser } from './tokenParser';
import { 
  BASE_URL, 
  TOKEN_TTL_MS, 
  REQUEST_TIMEOUT_MS, 
  MAX_RETRIES, 
  RETRY_DELAY_MS,
  API_ENDPOINTS,
  DEFAULT_HEADERS,
  NEPAL_TIMEZONE_OFFSET_MS,
  PAYLOAD_CONSTANTS
} from './constants';

export class Nepse {
  private tokenParser: TokenParser;
  private baseUrl = BASE_URL;
  private tokenUrl: string;
  private refreshUrl: string;
  private apiEndPointAccessToken: [string | false, string | false] = [false, false];
  private salts: number[] = [];
  private postPayloadId: number | null = null;
  private payloadDay = 0;
  private payloadId = 0;
  private tokenTimestamp = 0;
  private tokenTTL = TOKEN_TTL_MS;

  private headers: Record<string, string> = {
    'Host': 'www.nepalstock.com.np',
    ...DEFAULT_HEADERS,
    'Referer': this.baseUrl,
  };

  constructor() {
    this.tokenParser = new TokenParser();
    this.tokenUrl = `${this.baseUrl}${API_ENDPOINTS.TOKEN}`;
    this.refreshUrl = `${this.baseUrl}${API_ENDPOINTS.REFRESH}`;
  }

  async init() {
    await this.tokenParser.init();
  }

  async requestAPI(url: string, skipAuth = false): Promise<[string, number]> {
    //eslint-disable-next-line
    let lastError: any;
    
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        let headers: Record<string, string> = { ...this.headers };
        
        if (!skipAuth) {
          const [accessToken] = await this.getToken();
          headers = { 
            ...headers, 
            'Authorization': `Salter ${accessToken}` 
          };
        }

        const response = await axios.get(url, { 
          headers,
          httpsAgent: new https.Agent({ rejectUnauthorized: false }),
          timeout: REQUEST_TIMEOUT_MS
        });
        
        return [JSON.stringify(response.data), response.status];
        //eslint-disable-next-line
      } catch (error: any) {
        lastError = error;
        
        // If 401 error, force token refresh and retry once
        if (error.response?.status === 401 && !skipAuth && attempt === 1) {
          console.log('401 error detected, forcing token refresh...');
          this.apiEndPointAccessToken = [false, false]; // Force token refresh
          continue; // Retry with fresh token
        }
        
        // Don't retry on other authentication errors
        if (error.response?.status === 401 || error.response?.status === 403) {
          break;
        }
        
        // Wait before retrying (exponential backoff)
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS * attempt));
        }
      }
    }
    
    return [JSON.stringify({ error: lastError.message }), lastError.response?.status || 500];
  }
  //eslint-disable-next-line
  async requestPOSTAPI(url: string, postData?: any): Promise<[string, number]> {
    //eslint-disable-next-line
    let lastError: any;
    
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        // Get fresh token which also initializes salts
        const [accessToken] = await this.getToken();
        
        const headers: Record<string, string> = {
          ...this.headers,
          'Content-Type': 'application/json',
          'Authorization': `Salter ${accessToken}`
        };

        let data;
        if (postData) {
          data = postData;
        } else {
          // Ensure salts are available for payload generation
          if (this.salts.length === 0) {
            throw new Error('Salts not initialized for POST payload generation');
          }
          
          let id;
          if (url.includes('/graph/index/')) {
            id = await this.getPOSTPayloadIDForNepseIndex();
          } else if (url.includes('/nepse-data/floorsheet') || url.includes('/nepse-data/today-price')) {
            id = await this.getPOSTPayloadIDForFloorSheet();
          } else {
            id = await this.getPOSTPayloadID();
          }
          data = { id };
        }

        const response = await axios.post(url, data, { 
          headers,
          httpsAgent: new https.Agent({ rejectUnauthorized: false }),
          timeout: REQUEST_TIMEOUT_MS
        });
        
        return [JSON.stringify(response.data), response.status];
        //eslint-disable-next-line
      } catch (error: any) {
        lastError = error;
        
        // If 401 error, force token refresh and retry once
        if (error.response?.status === 401 && attempt === 1) {
          console.log('401 error on POST detected, forcing token refresh...');
          this.apiEndPointAccessToken = [false, false]; // Force token refresh
          this.salts = []; // Clear salts to force regeneration
          continue; // Retry with fresh token
        }
        
        // Don't retry on other authentication errors
        if (error.response?.status === 401 || error.response?.status === 403) {
          break;
        }
        
        // Wait before retrying (exponential backoff)
        if (attempt < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS * attempt));
        }
      }
    }
    
    return [JSON.stringify({ error: lastError.message }), lastError.response?.status || 500];
  }

  async getToken(forceRefresh = false): Promise<[string, string]> {
    const now = Date.now();
    
    // Generate fresh token if we don't have one, if it's expired, or if forced
    if (forceRefresh || this.apiEndPointAccessToken[0] === false || (now - this.tokenTimestamp) > this.tokenTTL) {
      console.log('Refreshing NEPSE authentication token...');
      const tokenResponse = await this.getValidToken();
      this.apiEndPointAccessToken = tokenResponse;
      this.tokenTimestamp = now;
    }
    
    return this.apiEndPointAccessToken as [string, string];
  }

  // Method to force token refresh
  async refreshToken(): Promise<void> {
    await this.getToken(true);
  }

  private async getValidToken(): Promise<[string, string]> {
    const [responseText] = await this.requestAPI(this.tokenUrl, true);
    const tokenResponse = JSON.parse(responseText);
    return this.getValidTokenFromJSON(tokenResponse);
  }
  //eslint-disable-next-line
  private getValidTokenFromJSON(tokenResponse: any): [string, string] {
    this.salts = [];
    for (let saltIndex = 1; saltIndex <= 5; saltIndex++) {
      const val = parseInt(tokenResponse[`salt${saltIndex}`]);
      tokenResponse[`salt${saltIndex}`] = val;
      this.salts.push(val);
    }
    
    return this.tokenParser.parseTokenResponse(tokenResponse);
  }

  private async getMarketID(): Promise<number> {
    const now = new Date();
    const npTime = new Date(now.getTime() + NEPAL_TIMEZONE_OFFSET_MS);
    const currentDay = npTime.getDate();
    
    if (this.payloadDay === currentDay) {
      return this.payloadId;
    }
    
    this.payloadDay = currentDay;
    const [responseText] = await this.requestAPI(`${this.baseUrl}${API_ENDPOINTS.NOTS_BASE}/nepse-data/market-open`);
    const response = JSON.parse(responseText);
    this.payloadId = response.id;
    return this.payloadId;
  }

  private getPayloadConstants(): readonly number[] {
    return PAYLOAD_CONSTANTS;
  }

  async getPOSTPayloadIDForNepseIndex(): Promise<number> {
    const marketId = await this.getMarketID();
    const now = new Date();
    const npTime = new Date(now.getTime() + NEPAL_TIMEZONE_OFFSET_MS);
    const currentDay = npTime.getDate();
    
    const e = this.getPayloadConstants()[marketId] + marketId + 2 * currentDay;
    const n = e + this.salts[e % 10 < 5 ? 3 : 1] * currentDay - this.salts[(e % 10 < 5 ? 3 : 1) - 1];
    this.postPayloadId = n;
    return this.postPayloadId;
  }

  async getPOSTPayloadIDForFloorSheet(): Promise<number> {
    const marketId = await this.getMarketID();
    const now = new Date();
    const npTime = new Date(now.getTime() + NEPAL_TIMEZONE_OFFSET_MS);
    const currentDay = npTime.getDate();
    
    const e = this.getPayloadConstants()[marketId] + marketId + 2 * currentDay;
    const n = e + this.salts[e % 10 < 4 ? 1 : 3] * currentDay - this.salts[(e % 10 < 4 ? 1 : 3) - 1];
    this.postPayloadId = n;
    return this.postPayloadId;
  }

  async getPOSTPayloadID(): Promise<number> {
    const marketId = await this.getMarketID();
    const now = new Date();
    const npTime = new Date(now.getTime() + NEPAL_TIMEZONE_OFFSET_MS);
    const currentDay = npTime.getDate();
    
    this.postPayloadId = this.getPayloadConstants()[marketId] + marketId + 2 * currentDay;
    return this.postPayloadId;
  }
}