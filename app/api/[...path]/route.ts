import { NextRequest, NextResponse } from 'next/server';
import { Nepse } from '@/lib/nepse';

// Set NODE_TLS_REJECT_UNAUTHORIZED for this API route
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Reuse Nepse instance to maintain authentication state
let nepseInstance: Nepse | null = null;
let tokenRefreshInterval: NodeJS.Timeout | null = null;

async function getNepseInstance() {
  if (!nepseInstance) {
    nepseInstance = new Nepse();
    await nepseInstance.init();
    
    // Set up automatic token refresh every 15 seconds
    if (tokenRefreshInterval) {
      clearInterval(tokenRefreshInterval);
    }
    
    tokenRefreshInterval = setInterval(async () => {
      try {
        console.log('Auto-refreshing NEPSE token...');
        await nepseInstance?.refreshToken();
      } catch (error) {
        console.error('Auto token refresh failed:', error);
      }
    }, 15000); // Refresh every 15 seconds
  }
  return nepseInstance;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const nepse = await getNepseInstance();
    const resolvedParams = await params;
    const path = '/' + resolvedParams.path.join('/');
    const searchParams = request.nextUrl.searchParams.toString();
    const fullPath = searchParams ? `${path}?${searchParams}` : path;
    
    const url = `https://nepalstock.com.np/api/nots${fullPath}`;
    const [responseText, statusCode] = await nepse.requestAPI(url);
    
    // Validate JSON response
    try {
      JSON.parse(responseText);
      //eslint-disable-next-line
    } catch (parseError) {
      console.error('Invalid JSON response:', responseText.substring(0, 200));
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
    console.error('API Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const nepse = await getNepseInstance();
    const resolvedParams = await params;
    const path = '/' + resolvedParams.path.join('/');
    const searchParams = request.nextUrl.searchParams.toString();
    const fullPath = searchParams ? `${path}?${searchParams}` : path;
    
    const url = `https://nepalstock.com.np/api/nots${fullPath}`;
    
    let postData = null;
    const contentType = request.headers.get('content-type');
    
    if (contentType?.includes('application/json')) {
      try {
        const body = await request.text();
        if (body.trim()) {
          postData = JSON.parse(body);
        }
      } catch (e) {
        console.warn('Failed to parse POST body as JSON:', e);
      }
    }
    
    const [responseText, statusCode] = await nepse.requestPOSTAPI(url, postData);
    
    // Validate JSON response
    try {
      JSON.parse(responseText);
      //eslint-disable-next-line
    } catch (parseError) {
      console.error('Invalid JSON response:', responseText.substring(0, 200));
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
    console.error('API Error:', error);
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

// Cleanup on process exit
process.on('SIGTERM', () => {
  if (tokenRefreshInterval) {
    clearInterval(tokenRefreshInterval);
  }
});

process.on('SIGINT', () => {
  if (tokenRefreshInterval) {
    clearInterval(tokenRefreshInterval);
  }
});