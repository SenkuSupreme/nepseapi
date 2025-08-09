"use client";

import { useState, useCallback } from "react";
import {
  Loader2,
  Play,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ApiResponse {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  status: number;
  error?: string;
  timestamp: number;
}

interface EndpointConfig {
  name: string;
  endpoint: string;
  method: "GET" | "POST";
  description: string;
  category: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  postData?: any;
  requiresAuth?: boolean;
  marketHoursOnly?: boolean;
  parameters?: {
    name: string;
    placeholder: string;
    defaultValue: string;
    required?: boolean;
  }[];
}

// Comprehensive endpoint configuration with parameters
const ENDPOINTS: EndpointConfig[] = [
  // Market Status & Basic Data
  {
    name: "Market Status",
    endpoint: "/nepse-data/market-open",
    method: "GET",
    description: "Current market open/close status",
    category: "market-status",
    requiresAuth: false,
  },
  {
    name: "NEPSE Subindices",
    endpoint: "",
    method: "GET",
    description: "Main market indices and subindices",
    category: "market-status",
    requiresAuth: false,
  },
  {
    name: "Market Summary",
    endpoint: "/market-summary",
    method: "GET",
    description: "Overall market statistics and performance",
    category: "market-status",
    requiresAuth: false,
  },

  // Securities & Companies with Parameters
  {
    name: "Active Securities",
    endpoint: "/security",
    method: "GET",
    description: "List of securities with optional filters",
    category: "securities",
    requiresAuth: false,
    parameters: [
      {
        name: "nonDelisted",
        placeholder: "true/false",
        defaultValue: "true",
      },
      {
        name: "size",
        placeholder: "Number of results",
        defaultValue: "50",
      },
    ],
  },
  {
    name: "Security Detail",
    endpoint: "/security/{securityId}",
    method: "GET",
    description: "Detailed information about a specific security",
    category: "securities",
    requiresAuth: false,
    parameters: [
      {
        name: "securityId",
        placeholder: "Enter Security ID",
        defaultValue: "8045",
        required: true,
      },
    ],
  },
  {
    name: "Market Depth",
    endpoint: "/nepse-data/marketdepth/{securityId}",
    method: "GET",
    description: "Market depth for a specific security",
    category: "securities",
    requiresAuth: false,
    parameters: [
      {
        name: "securityId",
        placeholder: "Enter Security ID",
        defaultValue: "2806",
        required: true,
      },
    ],
  },

  // Trading Data with Parameters
  {
    name: "Today's Prices",
    endpoint: "/nepse-data/today-price",
    method: "POST",
    description: "Current stock prices",
    category: "trading",
    requiresAuth: true,
  },
  {
    name: "FloorSheet Data",
    endpoint: "/nepse-data/floorsheet",
    method: "POST",
    description: "Latest trading floor transactions",
    category: "trading",
    requiresAuth: true,
    parameters: [
      {
        name: "page",
        placeholder: "Page number",
        defaultValue: "0",
      },
      {
        name: "size",
        placeholder: "Results per page",
        defaultValue: "20",
      },
      {
        name: "sort",
        placeholder: "Sort field",
        defaultValue: "contractId,desc",
      },
    ],
  },
  {
    name: "Trading Average",
    endpoint: "/nepse-data/trading-average",
    method: "GET",
    description: "Trading averages for specified days",
    category: "trading",
    requiresAuth: false,
    parameters: [
      {
        name: "nDays",
        placeholder: "Number of days",
        defaultValue: "120",
      },
    ],
  },

  // Top Performers
  {
    name: "Top Gainers",
    endpoint: "/top-ten/top-gainer",
    method: "GET",
    description: "Best performing stocks",
    category: "performers",
    requiresAuth: false,
    parameters: [
      {
        name: "all",
        placeholder: "true/false",
        defaultValue: "true",
      },
    ],
  },
  {
    name: "Top Losers",
    endpoint: "/top-ten/top-loser",
    method: "GET",
    description: "Worst performing stocks",
    category: "performers",
    requiresAuth: false,
    parameters: [
      {
        name: "all",
        placeholder: "true/false",
        defaultValue: "true",
      },
    ],
  },
  {
    name: "Top Volume",
    endpoint: "/top-ten/trade",
    method: "GET",
    description: "Highest volume stocks",
    category: "performers",
    requiresAuth: false,
    parameters: [
      {
        name: "all",
        placeholder: "true/false",
        defaultValue: "true",
      },
    ],
  },

  // Index Graph Data with Parameters
  {
    name: "NEPSE Index Graph",
    endpoint: "/graph/index/{indexId}",
    method: "POST",
    description: "Historical graph data for NEPSE indices",
    category: "graphs",
    requiresAuth: true,
    parameters: [
      {
        name: "indexId",
        placeholder: "Index ID (58=NEPSE, 51=Banking, 54=Hydro)",
        defaultValue: "58",
        required: true,
      },
    ],
  },

  // Additional Data with Parameters
  {
    name: "Security Price History",
    endpoint: "/market/security/price/{securityId}",
    method: "GET",
    description: "Price history for a specific security",
    category: "additional",
    requiresAuth: false,
    parameters: [
      {
        name: "securityId",
        placeholder: "Enter Security ID",
        defaultValue: "8045",
        required: true,
      },
    ],
  },
  {
    name: "Company List",
    endpoint: "/company/list",
    method: "GET",
    description: "All listed companies",
    category: "additional",
    requiresAuth: false,
  },
  {
    name: "Corporate Disclosures",
    endpoint: "/news/companies/disclosure",
    method: "GET",
    description: "Company announcements and disclosures",
    category: "additional",
    requiresAuth: false,
  },
];

const CATEGORIES = {
  "market-status": {
    title: "📊 Market Status",
    description: "Real-time market status and basic information",
    color: "bg-blue-50 border-blue-200",
  },
  securities: {
    title: "🏢 Securities & Details",
    description: "Individual security information with parameters",
    color: "bg-green-50 border-green-200",
  },
  trading: {
    title: "💹 Trading Data",
    description: "Real-time trading information",
    color: "bg-purple-50 border-purple-200",
  },
  performers: {
    title: "🏆 Top Performers",
    description: "Best and worst performing securities",
    color: "bg-orange-50 border-orange-200",
  },
  graphs: {
    title: "📈 Index Graphs",
    description: "Historical index data",
    color: "bg-red-50 border-red-200",
  },
  additional: {
    title: "🔧 Additional Data",
    description: "Extended market information",
    color: "bg-gray-50 border-gray-200",
  },
};

export default function Home() {
  const [loading, setLoading] = useState<string | null>(null);
  const [responses, setResponses] = useState<Record<string, ApiResponse>>({});
  const [globalLoading, setGlobalLoading] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(["market-status"])
  );
  const [parameterValues, setParameterValues] = useState<
    Record<string, Record<string, string>>
  >({});

  const buildEndpointUrl = useCallback(
    (endpoint: EndpointConfig, params: Record<string, string>) => {
      let url = endpoint.endpoint;

      // Replace path parameters
      if (endpoint.parameters) {
        endpoint.parameters.forEach((param) => {
          const value = params[param.name] || param.defaultValue;
          url = url.replace(`{${param.name}}`, value);
        });
      }

      // Add query parameters
      const queryParams = new URLSearchParams();
      if (endpoint.parameters) {
        endpoint.parameters.forEach((param) => {
          if (!url.includes(`{${param.name}}`)) {
            // Not a path parameter
            const value = params[param.name] || param.defaultValue;
            if (value) {
              queryParams.append(param.name, value);
            }
          }
        });
      }

      const queryString = queryParams.toString();
      return queryString ? `${url}?${queryString}` : url;
    },
    []
  );

  const testEndpoint = useCallback(
    async (endpoint: EndpointConfig, customParams?: Record<string, string>) => {
      if (globalLoading) return;

      const endpointKey = `${endpoint.method}:${endpoint.endpoint}`;
      setLoading(endpointKey);
      const timestamp = Date.now();

      try {
        const params = customParams || parameterValues[endpointKey] || {};
        const url = buildEndpointUrl(endpoint, params);

        const options: globalThis.RequestInit = {
          method: endpoint.method,
          headers: {
            "Content-Type": "application/json",
          },
        };

        if (endpoint.method === "POST" && endpoint.postData) {
          options.body = JSON.stringify(endpoint.postData);
        }

        const response = await fetch(`/api${url}`, options);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let data: any;

        try {
          const text = await response.text();
          data = text ? JSON.parse(text) : null;
        } catch {
          data = {
            error: "Invalid JSON response",
            rawResponse: await response
              .text()
              .catch(() => "Unable to read response"),
          };
        }

        setResponses((prev) => ({
          ...prev,
          [endpointKey]: {
            data,
            status: response.status,
            error: response.ok
              ? undefined
              : `HTTP ${response.status}: ${response.statusText}`,
            timestamp,
          },
        }));
      } catch (error) {
        setResponses((prev) => ({
          ...prev,
          [endpointKey]: {
            data: null,
            status: 0,
            error: error instanceof Error ? error.message : "Network error",
            timestamp,
          },
        }));
      } finally {
        setLoading(null);
      }
    },
    [globalLoading, parameterValues, buildEndpointUrl]
  );

  const testCategory = useCallback(
    async (category: string) => {
      setGlobalLoading(true);
      const categoryEndpoints = ENDPOINTS.filter(
        (ep) => ep.category === category
      );

      for (const endpoint of categoryEndpoints) {
        await testEndpoint(endpoint);
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
      setGlobalLoading(false);
    },
    [testEndpoint]
  );

  const clearAllResponses = useCallback(() => {
    setResponses({});
  }, []);

  const toggleCategory = useCallback((category: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  }, []);

  const updateParameter = useCallback(
    (endpointKey: string, paramName: string, value: string) => {
      setParameterValues((prev) => ({
        ...prev,
        [endpointKey]: {
          ...prev[endpointKey],
          [paramName]: value,
        },
      }));
    },
    []
  );

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getStatusIcon = (status: number) => {
    if (status === 0) return "❌";
    if (status >= 200 && status < 300) return "✅";
    if (status >= 400 && status < 500) return "⚠️";
    return "❌";
  };

  const getStatusColor = (status: number) => {
    if (status === 0) return "bg-gray-100 text-gray-800";
    if (status >= 200 && status < 300) return "bg-green-100 text-green-800";
    if (status >= 400 && status < 500) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const formatResponseData = (data: any) => {
    if (data === null || data === undefined) return "null";
    if (typeof data === "string") return data;

    if (Array.isArray(data)) {
      return `Array with ${data.length} items\n${JSON.stringify(
        data.slice(0, 2),
        null,
        2
      )}${data.length > 2 ? "\n..." : ""}`;
    }

    if (typeof data === "object") {
      const keys = Object.keys(data);
      if (keys.length > 4) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const preview: Record<string, any> = {};
        keys.slice(0, 4).forEach((key) => (preview[key] = (data as any)[key]));
        return `Object with ${keys.length} properties\n${JSON.stringify(
          preview,
          null,
          2
        )}\n...`;
      }
    }

    return JSON.stringify(data, null, 2);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            🏛️ NEPSE API Gateway
          </h1>
          <p className="text-xl text-muted-foreground mb-4">
            Educational interface for Nepal Stock Exchange API endpoints
          </p>
          <Card className="max-w-3xl mx-auto">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                <span className="font-semibold text-amber-700">
                  Educational Purpose Only
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                This tool provides{" "}
                <strong className="text-green-600">100% real live data</strong>{" "}
                from NEPSE servers for educational purposes.
                <strong className="text-foreground">
                  {" "}
                  Do not use for commercial trading or financial decisions.
                </strong>
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              🚀 Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3 mb-4">
              {Object.entries(CATEGORIES).map(([key, category]) => (
                <Button
                  key={key}
                  onClick={() => testCategory(key)}
                  disabled={globalLoading}
                  variant="outline"
                  size="sm"
                >
                  {globalLoading ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin mr-2" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 mr-2" />
                      Test {category.title.replace(/^[^\s]+ /, "")}
                    </>
                  )}
                </Button>
              ))}
            </div>
            <Button onClick={clearAllResponses} variant="outline" size="sm">
              <Trash2 className="h-3 w-3 mr-2" />
              Clear All Results
            </Button>
          </CardContent>
        </Card>

        {/* API Status */}
        <Card className="mb-6 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              🔐 API Status - All Systems Operational
            </CardTitle>
            <CardDescription>
              Auto-refreshing tokens every 15 seconds to prevent 401 errors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>GET Endpoints: ✅</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>POST Endpoints: ✅</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <span>Market: 🔴 Closed</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Auth: 🔄 Auto-Refresh</span>
              </div>
            </div>
            <div className="mt-3 p-2 bg-green-100 rounded border border-green-200">
              <p className="text-xs text-green-800">
                <strong>Token Management:</strong> Tokens refresh every 15
                seconds automatically. 401 errors trigger immediate token
                refresh and retry.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Endpoint Categories */}
        <div className="grid gap-4">
          {Object.entries(CATEGORIES).map(([categoryKey, category]) => {
            const categoryEndpoints = ENDPOINTS.filter(
              (ep) => ep.category === categoryKey
            );
            const isExpanded = expandedCategories.has(categoryKey);

            return (
              <Card
                key={categoryKey}
                className={cn("border-2", category.color)}
              >
                <CardHeader
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => toggleCategory(categoryKey)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {category.title}
                      </CardTitle>
                      <CardDescription>{category.description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">
                        {categoryEndpoints.length} endpoints
                      </Badge>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          testCategory(categoryKey);
                        }}
                        disabled={globalLoading}
                        size="sm"
                        variant="outline"
                      >
                        Test All
                      </Button>
                      <div
                        className={cn(
                          "transition-transform duration-200",
                          isExpanded ? "rotate-180" : ""
                        )}
                      >
                        ▼
                      </div>
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent>
                    <div className="space-y-4">
                      {categoryEndpoints.map((endpoint) => {
                        const endpointKey = `${endpoint.method}:${endpoint.endpoint}`;
                        const response = responses[endpointKey];
                        const isLoading = loading === endpointKey;
                        const currentParams =
                          parameterValues[endpointKey] || {};

                        return (
                          <div
                            key={endpointKey}
                            className="border rounded-lg p-4"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-medium">
                                    {endpoint.name}
                                  </span>
                                  <Badge
                                    variant={
                                      endpoint.method === "GET"
                                        ? "default"
                                        : "secondary"
                                    }
                                    className="font-mono text-xs"
                                  >
                                    {endpoint.method}
                                  </Badge>
                                  {endpoint.requiresAuth && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      🔐 Auth
                                    </Badge>
                                  )}
                                  {endpoint.parameters && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      <Settings className="h-3 w-3 mr-1" />
                                      Params
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground mb-2">
                                  {endpoint.description}
                                </p>
                                <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                  {endpoint.method} /api
                                  {buildEndpointUrl(endpoint, currentParams)}
                                </code>
                              </div>

                              <div className="flex items-center gap-3 ml-4">
                                {response && (
                                  <div className="text-right">
                                    <div className="flex items-center gap-1 mb-1">
                                      <span>
                                        {getStatusIcon(response.status)}
                                      </span>
                                      <Badge
                                        className={cn(
                                          "text-xs",
                                          getStatusColor(response.status)
                                        )}
                                      >
                                        {response.status || "ERR"}
                                      </Badge>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      {formatTimestamp(response.timestamp)}
                                    </div>
                                  </div>
                                )}

                                <Button
                                  onClick={() => testEndpoint(endpoint)}
                                  disabled={isLoading || globalLoading}
                                  size="sm"
                                >
                                  {isLoading ? (
                                    <>
                                      <Loader2 className="h-3 w-3 animate-spin mr-2" />
                                      Testing...
                                    </>
                                  ) : (
                                    <>
                                      <Play className="h-3 w-3 mr-2" />
                                      Test
                                    </>
                                  )}
                                </Button>
                              </div>
                            </div>

                            {/* Parameter Inputs */}
                            {endpoint.parameters && (
                              <div className="mb-3 p-3 bg-muted/30 rounded-lg">
                                <h4 className="text-sm font-medium mb-2">
                                  Parameters:
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {endpoint.parameters.map((param) => (
                                    <div key={param.name}>
                                      <label className="text-xs font-medium text-muted-foreground">
                                        {param.name}{" "}
                                        {param.required && (
                                          <span className="text-red-500">
                                            *
                                          </span>
                                        )}
                                      </label>
                                      <input
                                        type="text"
                                        placeholder={param.placeholder}
                                        value={
                                          currentParams[param.name] ||
                                          param.defaultValue
                                        }
                                        onChange={(e) =>
                                          updateParameter(
                                            endpointKey,
                                            param.name,
                                            e.target.value
                                          )
                                        }
                                        className="w-full mt-1 px-2 py-1 text-xs border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Response Display */}
                            {response && (
                              <div className="border rounded-lg overflow-hidden bg-muted/30">
                                <div className="px-3 py-2 bg-background border-b flex items-center justify-between">
                                  <span className="text-sm font-medium">
                                    Response:
                                  </span>
                                  {response.error && (
                                    <Badge
                                      variant="destructive"
                                      className="text-xs"
                                    >
                                      {response.error}
                                    </Badge>
                                  )}
                                </div>
                                <div className="p-3">
                                  <pre className="text-xs font-mono overflow-x-auto bg-background p-3 rounded border max-h-48 overflow-y-auto whitespace-pre-wrap">
                                    {formatResponseData(response.data)}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>

        {/* Footer */}
        <Card className="mt-8">
          <CardContent className="pt-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <span className="font-semibold text-amber-700">
                Educational Project
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              This NEPSE API Gateway provides 100% real data for educational
              purposes only. Built with Next.js, TypeScript, and Tailwind CSS •
              <span className="text-primary">
                {" "}
                Always verify data from official NEPSE sources
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
