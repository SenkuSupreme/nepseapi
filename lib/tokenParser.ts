import fs from 'fs';
import path from 'path';

export class TokenParser {
  //eslint-disable-next-line
  private wasmModule: any = null;

  async init() {
    if (this.wasmModule) return;
    
    try {
      const wasmPath = path.join(process.cwd(), 'public', 'css.wasm');
      const wasmBuffer = fs.readFileSync(wasmPath);
      const wasmModule = await WebAssembly.instantiate(wasmBuffer);
      this.wasmModule = wasmModule.instance.exports;
    } catch (error) {
      console.error('Failed to load WASM module:', error);
      throw error;
    }
  }
  //eslint-disable-next-line
  parseTokenResponse(tokenResponse: any): [string, string] {
    if (!this.wasmModule) {
      throw new Error('WASM module not initialized');
    }

    const { salt1, salt2, salt3, salt4, salt5, accessToken, refreshToken } = tokenResponse;

    // Execute WASM functions for access token parsing
    const n = this.wasmModule.cdx(salt1, salt2, salt3, salt4, salt5);
    const l = this.wasmModule.rdx(salt1, salt2, salt4, salt3, salt5);
    const o = this.wasmModule.bdx(salt1, salt2, salt4, salt3, salt5);
    const p = this.wasmModule.ndx(salt1, salt2, salt4, salt3, salt5);
    const q = this.wasmModule.mdx(salt1, salt2, salt4, salt3, salt5);

    // Execute WASM functions for refresh token parsing
    const a = this.wasmModule.cdx(salt2, salt1, salt3, salt5, salt4);
    const b = this.wasmModule.rdx(salt2, salt1, salt3, salt4, salt5);
    const c = this.wasmModule.bdx(salt2, salt1, salt4, salt3, salt5);
    const d = this.wasmModule.ndx(salt2, salt1, salt4, salt3, salt5);
    const e = this.wasmModule.mdx(salt2, salt1, salt4, salt3, salt5);

    // Parse tokens
    const parsedAccessToken = 
      accessToken.substring(0, n) +
      accessToken.substring(n + 1, l) +
      accessToken.substring(l + 1, o) +
      accessToken.substring(o + 1, p) +
      accessToken.substring(p + 1, q) +
      accessToken.substring(q + 1);

    const parsedRefreshToken = 
      refreshToken.substring(0, a) +
      refreshToken.substring(a + 1, b) +
      refreshToken.substring(b + 1, c) +
      refreshToken.substring(c + 1, d) +
      refreshToken.substring(d + 1, e) +
      refreshToken.substring(e + 1);

    return [parsedAccessToken, parsedRefreshToken];
  }
}