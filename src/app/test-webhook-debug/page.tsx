"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function TestWebhookDebug() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [result, setResult] = useState<{
    summary?: {
      serverName?: string;
      channelName?: string;
    };
    [key: string]: unknown;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const testWebhook = async () => {
    if (!webhookUrl) return;

    setLoading(true);
    try {
      const response = await fetch("/api/test-webhook-debug", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ webhookUrl }),
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Error:", error);
      setResult({ error: "Failed to test webhook" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">
          Webhook Debug Test
        </h1>

        <div className="space-y-4 mb-6">
          <Label htmlFor="webhook-url" className="text-white">
            Webhook URL
          </Label>
          <Input
            id="webhook-url"
            type="url"
            placeholder="https://discord.com/api/webhooks/..."
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            className="bg-gray-700 border-gray-600 text-white"
          />
          <Button
            onClick={testWebhook}
            disabled={loading || !webhookUrl}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? "Testing..." : "Test Webhook"}
          </Button>
        </div>

        {result && (
          <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-white mb-4">
              Debug Results
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium text-gray-300 mb-2">
                  Summary
                </h3>
                <div className="bg-gray-700 p-3 rounded">
                  <p className="text-white">
                    <strong>Server Name:</strong> {result.summary?.serverName}
                  </p>
                  <p className="text-white">
                    <strong>Channel Name:</strong> {result.summary?.channelName}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-300 mb-2">
                  Raw Data
                </h3>
                <pre className="bg-gray-700 p-3 rounded text-sm text-gray-300 overflow-auto">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
