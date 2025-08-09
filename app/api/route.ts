import { NextRequest, NextResponse } from 'next/server';
import { Nepse } from '@/lib/nepse';

// Set NODE_TLS_REJECT_UNAUTHORIZED for this API route
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Create fresh Nepse instance for each request
async function getNepseInstance() {
  const nepseInstance = new Nepse();
  await nepseInstance.init();
  return nepseInstance;
}

export async function GET(request: NextRequest) {
  try {
    const nepse = await getNepseInstance();
    const url = 'https://nepalstock.com.np/api/nots';
    
    console.log('Making request to NEPSE root API:', url);
    const [responseText, statusCode] = await nepse.requestAPI(url);
    
    // Validate JSON response
    try {
      JSON.parse(responseText);
    } catch (parseError) {
      console.error('Invalid JSON response from root API:', responseText.substring(0, 200));
      return NextResponse.json(
        { 
          error: 'Invalid response format from NEPSE API',
          details: 'The API returned non-JSON data',
          statusCode 
        },
        { status: 502 }
      );
    }
    
    return new NextResponse(responseText, {
      status: statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  } catch (error) {
    console.error('Root API Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}