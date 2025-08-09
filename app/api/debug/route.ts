import { NextRequest, NextResponse } from 'next/server';
import { Nepse } from '@/lib/nepse';

// Set NODE_TLS_REJECT_UNAUTHORIZED for this API route
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

export async function GET() {
  try {
    const nepse = new Nepse();
    await nepse.init();
    
    // Test token generation
    const [accessToken, refreshToken] = await nepse.getToken();
    
    // Test basic GET endpoint
    const [marketOpenResponse, marketOpenStatus] = await nepse.requestAPI(
      'https://nepalstock.com.np/api/nots/nepse-data/market-open'
    );
    
    // Get market data for payload ID generation
    const marketData = JSON.parse(marketOpenResponse);
    
    // Test payload ID generation methods
    let payloadIds = {};
    try {
      const floorsheetId = await nepse.getPOSTPayloadIDForFloorSheet();
      const indexId = await nepse.getPOSTPayloadIDForNepseIndex();
      const generalId = await nepse.getPOSTPayloadID();
      
      payloadIds = {
        floorsheet: floorsheetId,
        index: indexId,
        general: generalId
      };
    } catch (error) {
      payloadIds = {
        error: error instanceof Error ? error.message : 'Payload ID generation failed'
      };
    }
    
    // Test POST endpoint with detailed logging
    console.log('Testing POST endpoint with payload ID:', payloadIds);
    const [todayPriceResponse, todayPriceStatus] = await nepse.requestPOSTAPI(
      'https://nepalstock.com.np/api/nots/nepse-data/today-price'
    );
    console.log('POST response status:', todayPriceStatus);
    console.log('POST response preview:', todayPriceResponse.substring(0, 200));
    
    // Test graph endpoint
    const [graphResponse, graphStatus] = await nepse.requestPOSTAPI(
      'https://nepalstock.com.np/api/nots/graph/index/58'
    );
    
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      marketStatus: {
        isOpen: marketData.isOpen,
        marketId: marketData.id,
        asOf: marketData.asOf
      },
      authentication: {
        accessToken: accessToken ? 'Generated successfully' : 'Failed to generate',
        refreshToken: refreshToken ? 'Generated successfully' : 'Failed to generate',
        tokenLength: accessToken ? accessToken.length : 0,
        tokenPreview: accessToken ? `${accessToken.substring(0, 20)}...` : 'N/A'
      },
      payloadGeneration: payloadIds,
      testResults: {
        marketOpen: {
          status: marketOpenStatus,
          success: marketOpenStatus >= 200 && marketOpenStatus < 300,
          dataPreview: marketData
        },
        todayPrice: {
          status: todayPriceStatus,
          success: todayPriceStatus >= 200 && todayPriceStatus < 300,
          dataPreview: JSON.parse(todayPriceResponse)
        },
        graphData: {
          status: graphStatus,
          success: graphStatus >= 200 && graphStatus < 300,
          dataPreview: JSON.parse(graphResponse)
        }
      },
      diagnostics: {
        wasmLoaded: true,
        sslBypass: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0',
        currentTime: new Date().toISOString(),
        nepalTime: new Date(Date.now() + 5.75 * 60 * 60 * 1000).toISOString(),
        tokenTTL: '20 seconds (aggressive refresh)',
        autoRefresh: 'Every 15 seconds'
      },
      recommendations: [
        marketOpenStatus !== 200 ? 'GET endpoints failing - check network connectivity' : 'GET endpoints working',
        todayPriceStatus === 401 ? 'POST endpoints failing with 401 - authentication or payload issue' : 
        todayPriceStatus !== 200 ? 'POST endpoints failing - check payload generation' : 'POST endpoints working',
        graphStatus === 401 ? 'Graph endpoints failing with 401 - authentication issue' : 
        graphStatus !== 200 ? 'Graph endpoints failing - may require market hours' : 'Graph endpoints working',
        marketData.isOpen === 'CLOSE' ? 'Market is currently closed - some endpoints may not work' : 'Market is open',
        'If all POST endpoints fail with 401, the authentication mechanism may need updating'
      ].filter(Boolean)
    });
  } catch (error) {
    return NextResponse.json({
      error: 'Debug test failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      recommendations: [
        'Check if WASM file is properly loaded',
        'Verify network connectivity to NEPSE servers',
        'Ensure SSL bypass is working',
        'Check if token generation is functioning',
        'Verify payload ID generation is working'
      ]
    }, { status: 500 });
  }
}