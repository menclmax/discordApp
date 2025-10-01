"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Settings,
  Server,
  Hash,
  CheckCircle,
  AlertCircle,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import WebhookDropdown from "./webhook-dropdown";

interface WebhookSettingsProps {
  onWebhookChange: (webhookUrl: string | null) => void;
}

interface WebhookInfo {
  webhook: {
    id: string;
    name: string;
    avatar: string | null;
  };
  server: {
    id: string;
    name: string;
    icon: string | null;
  };
  channel: {
    id: string;
    name: string;
    type: string;
  };
}

interface WebhookSetting {
  id: string;
  webhook_url: string;
  webhook_name: string | null;
  server_name: string | null;
  server_icon: string | null;
  channel_name: string | null;
  server_id: string | null;
  channel_id: string | null;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function WebhookSettings({
  onWebhookChange,
}: WebhookSettingsProps) {
  const [webhooks, setWebhooks] = useState<WebhookSetting[]>([]);
  const [activeWebhook, setActiveWebhook] = useState<WebhookSetting | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingWebhook, setIsAddingWebhook] = useState(false);
  const [newWebhookUrl, setNewWebhookUrl] = useState("");
  const [newWebhookName, setNewWebhookName] = useState("");
  const [webhookInfo, setWebhookInfo] = useState<WebhookInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load webhook settings from database on mount
  useEffect(() => {
    loadWebhookSettings();
  }, []);

  // Update parent component when active webhook changes
  useEffect(() => {
    onWebhookChange(activeWebhook?.webhook_url || null);
  }, [activeWebhook, onWebhookChange]);

  const loadWebhookSettings = async () => {
    try {
      const response = await fetch("/api/webhook-settings");
      const data = await response.json();

      if (data.success) {
        setWebhooks(data.webhookSettings || []);
        const active = data.webhookSettings?.find(
          (w: WebhookSetting) => w.is_active
        );
        setActiveWebhook(active || null);
      }
    } catch (error) {
      console.error("Error loading webhook settings:", error);
    }
  };

  // const loadActiveWebhook = async () => {
  //   try {
  //     const response = await fetch("/api/webhook-settings/active");
  //     const data = await response.json();

  //     if (data.success) {
  //       setActiveWebhook(data.activeWebhook);
  //     }
  //   } catch (error) {
  //     console.error("Error loading active webhook:", error);
  //   }
  // };

  const validateWebhookUrl = (url: string) => {
    return (
      url.startsWith("https://discord.com/api/webhooks/") && url.length > 50
    );
  };

  const fetchWebhookInfo = async (url: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/discord/webhook-info", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ webhookUrl: url }),
      });

      const data = await response.json();

      if (data.success) {
        setWebhookInfo(data);
        return data;
      } else {
        setError(data.error || "Failed to fetch webhook information");
        return null;
      }
    } catch (error) {
      console.error("Error fetching webhook info:", error);
      setError("Failed to fetch webhook information");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const saveWebhook = async (
    url: string,
    webhookData?: WebhookInfo,
    webhookName?: string
  ) => {
    try {
      const response = await fetch("/api/webhook-settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          webhookUrl: url,
          webhookName: webhookName || webhookData?.webhook.name || null,
          serverName: webhookData?.server.name || null,
          serverIcon: webhookData?.server.icon || null,
          channelName: webhookData?.channel.name || null,
          serverId: webhookData?.server.id || null,
          channelId: webhookData?.channel.id || null,
          color: "#023020", // Default color
          isActive: true, // Set as active when adding
        }),
      });

      const data = await response.json();
      console.log("Save webhook response:", data);

      if (data.success) {
        await loadWebhookSettings();
        setNewWebhookUrl("");
        setNewWebhookName("");
        setIsAddingWebhook(false);
        setWebhookInfo(null);
        console.log("Webhook saved successfully");
      } else {
        console.error("Error saving webhook:", data.error);
        setError(data.error || "Failed to save webhook");
      }
    } catch (error) {
      console.error("Error saving webhook:", error);
      setError("Failed to save webhook");
    }
  };

  const handleAddWebhook = () => {
    setIsAddingWebhook(true);
    setError(null);
    setWebhookInfo(null);
  };

  const handleCancelAdd = () => {
    setIsAddingWebhook(false);
    setNewWebhookUrl("");
    setNewWebhookName("");
    setError(null);
    setWebhookInfo(null);
  };

  const handleWebhookUrlChange = async (value: string) => {
    setNewWebhookUrl(value);
    setError(null);
    setWebhookInfo(null);

    const valid = validateWebhookUrl(value);
    if (valid) {
      const webhookData = await fetchWebhookInfo(value);
      if (webhookData) {
        setNewWebhookName(webhookData.webhook.name || "");
      }
    }
  };

  const handleSaveWebhook = async () => {
    if (!newWebhookUrl || !validateWebhookUrl(newWebhookUrl)) {
      setError("Please enter a valid Discord webhook URL");
      return;
    }

    const webhookData = webhookInfo || (await fetchWebhookInfo(newWebhookUrl));
    if (webhookData) {
      await saveWebhook(newWebhookUrl, webhookData, newWebhookName);
    }
  };

  const handleWebhookSelect = async (webhook: WebhookSetting | null) => {
    if (webhook && !webhook.is_active) {
      try {
        const response = await fetch("/api/webhook-settings/active", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ webhookId: webhook.id }),
        });

        const data = await response.json();

        if (data.success) {
          setActiveWebhook(webhook);
          await loadWebhookSettings();
        } else {
          setError(data.error || "Failed to set active webhook");
        }
      } catch (error) {
        console.error("Error setting active webhook:", error);
        setError("Failed to set active webhook");
      }
    } else {
      setActiveWebhook(webhook);
    }
  };

  const handleDeleteWebhook = async (webhookId: string) => {
    try {
      const response = await fetch(`/api/webhook-settings/${webhookId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        await loadWebhookSettings();
        if (activeWebhook?.id === webhookId) {
          setActiveWebhook(null);
        }
      } else {
        setError(data.error || "Failed to delete webhook");
      }
    } catch (error) {
      console.error("Error deleting webhook:", error);
      setError("Failed to delete webhook");
    }
  };

  return (
    <Card className="bg-gray-800 border-gray-700 h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <span>Discord Webhook Settings</span>
        </CardTitle>
        <CardDescription className="text-gray-400">
          Manage your Discord webhooks for sending messages
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex-1 flex flex-col">
        {/* Webhook Selection */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-gray-300">
            Select Webhook
          </Label>
          <WebhookDropdown
            webhooks={webhooks}
            activeWebhook={activeWebhook}
            onWebhookSelect={handleWebhookSelect}
            onAddWebhook={handleAddWebhook}
            onDeleteWebhook={handleDeleteWebhook}
            isLoading={isLoading}
          />
        </div>

        {/* Add New Webhook Form */}
        {isAddingWebhook && (
          <div className="bg-gray-700 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-white">
                Add New Webhook
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelAdd}
                className="h-6 w-6 p-0 text-gray-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-3">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-300">
                  Webhook URL
                </Label>
                <Input
                  type="url"
                  placeholder="https://discord.com/api/webhooks/..."
                  value={newWebhookUrl}
                  onChange={(e) => handleWebhookUrlChange(e.target.value)}
                  className="bg-gray-600 border-gray-500 text-white placeholder-gray-400"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-300">
                  Display Name (Optional)
                </Label>
                <p className="text-xs text-gray-400">
                  This name will be shown in the webhook selection dropdown
                </p>
                <Input
                  placeholder="e.g., Announcements, Bot Commands, General Chat"
                  value={newWebhookName}
                  onChange={(e) => setNewWebhookName(e.target.value)}
                  className="bg-gray-600 border-gray-500 text-white placeholder-gray-400"
                />
              </div>

              {webhookInfo && (
                <div className="bg-gray-600 rounded p-3 space-y-2">
                  <div className="flex items-center space-x-2 text-sm text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span className="font-medium">Webhook Found</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <Server className="h-3 w-3 text-gray-400" />
                      <span className="text-sm text-gray-300">
                        <span className="text-gray-500">Server:</span>{" "}
                        {webhookInfo.server.name}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Hash className="h-3 w-3 text-gray-400" />
                      <span className="text-sm text-gray-300">
                        <span className="text-gray-500">Channel:</span>{" "}
                        {webhookInfo.channel.name}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex items-center space-x-2 text-xs text-blue-400">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Fetching webhook information...</span>
                </div>
              )}

              {error && (
                <div className="flex items-center space-x-2 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex space-x-2">
                <Button
                  onClick={handleSaveWebhook}
                  disabled={
                    !newWebhookUrl ||
                    !validateWebhookUrl(newWebhookUrl) ||
                    isLoading
                  }
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Webhook
                </Button>
                <Button
                  onClick={handleCancelAdd}
                  variant="outline"
                  className="border-gray-500 text-gray-300 hover:bg-gray-600"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="text-xs text-gray-500 space-y-1">
          <p>
            <strong>How to get a webhook URL:</strong>
          </p>
          <ol className="list-decimal list-inside space-y-1 ml-2">
            <li>Right-click on a Discord channel</li>
            <li>Select &quot;Edit Channel&quot;</li>
            <li>Go to &quot;Integrations&quot; → &quot;Webhooks&quot;</li>
            <li>Click &quot;Create Webhook&quot;</li>
            <li>Copy the webhook URL</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
