"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Server, Hash, ChevronDown, Plus, Check, Trash2 } from "lucide-react";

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

interface WebhookDropdownProps {
  webhooks: WebhookSetting[];
  activeWebhook: WebhookSetting | null;
  onWebhookSelect: (webhook: WebhookSetting | null) => void;
  onAddWebhook: () => void;
  onDeleteWebhook: (webhookId: string) => void;
  isLoading?: boolean;
}

export default function WebhookDropdown({
  webhooks,
  activeWebhook,
  onWebhookSelect,
  onAddWebhook,
  onDeleteWebhook,
  isLoading = false,
}: WebhookDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleWebhookSelect = (webhook: WebhookSetting) => {
    onWebhookSelect(webhook);
    setIsOpen(false);
  };

  const handleDeleteWebhook = (e: React.MouseEvent, webhookId: string) => {
    e.stopPropagation();
    onDeleteWebhook(webhookId);
  };

  const getDisplayText = (webhook: WebhookSetting) => {
    // Prioritize the custom webhook name that the user sets
    if (webhook.webhook_name) {
      return webhook.webhook_name;
    }
    // Fallback to server > channel format if no custom name
    if (webhook.server_name && webhook.channel_name) {
      return `${webhook.server_name} > ${webhook.channel_name}`;
    }
    return "Unnamed Webhook";
  };

  const getBreadcrumbs = (webhook: WebhookSetting) => {
    // Always show server > channel info as breadcrumbs for context
    if (webhook.server_name && webhook.channel_name) {
      return (
        <div className="flex items-center space-x-1 text-sm">
          {webhook.server_icon ? (
            <img
              src={webhook.server_icon}
              alt={webhook.server_name}
              className="h-3 w-3 rounded-full flex-shrink-0"
            />
          ) : (
            <Server className="h-3 w-3 text-gray-400" />
          )}
          <span className="text-gray-500">{webhook.server_name}</span>
          <span className="text-gray-400">{">"}</span>
          <Hash className="h-3 w-3 text-gray-400" />
          <span className="text-gray-500">{webhook.channel_name}</span>
        </div>
      );
    }
    return null;
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
          style={{
            borderLeftColor: activeWebhook?.color || "#023020",
            borderLeftWidth: "4px",
          }}
          disabled={isLoading}
        >
          <div className="flex items-center space-x-2 min-w-0 flex-1">
            {activeWebhook ? (
              <>
                <div className="flex items-center space-x-2 min-w-0 flex-1">
                  {activeWebhook.server_icon ? (
                    <img
                      src={activeWebhook.server_icon}
                      alt={activeWebhook.server_name || "Server"}
                      className="h-4 w-4 rounded-full flex-shrink-0"
                    />
                  ) : (
                    <Server className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  )}
                  <span className="truncate text-white font-medium">
                    {getDisplayText(activeWebhook)}
                  </span>
                </div>
              </>
            ) : (
              <span className="text-gray-400">Select a webhook...</span>
            )}
          </div>
          <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-full min-w-[300px] bg-gray-800 border-gray-700">
        {webhooks.length === 0 ? (
          <div className="p-4 text-center text-gray-400">
            <p className="text-sm">No webhooks configured</p>
            <p className="text-xs text-gray-500 mt-1">
              Add a webhook to get started
            </p>
          </div>
        ) : (
          webhooks.map((webhook) => (
            <DropdownMenuItem
              key={webhook.id}
              onClick={() => handleWebhookSelect(webhook)}
              className="flex items-center justify-between p-3 hover:bg-gray-700 focus:bg-gray-700"
              style={{
                borderLeftColor: webhook.color || "#023020",
                borderLeftWidth: "3px",
                borderLeftStyle: "solid",
              }}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  {webhook.is_active && (
                    <Check className="h-4 w-4 text-green-400 flex-shrink-0" />
                  )}
                  <span className="text-white font-medium truncate">
                    {getDisplayText(webhook)}
                  </span>
                </div>
                {getBreadcrumbs(webhook)}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => handleDeleteWebhook(e, webhook.id)}
                className="h-6 w-6 p-0 text-gray-400 hover:text-red-400 hover:bg-red-900/20"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </DropdownMenuItem>
          ))
        )}

        <DropdownMenuSeparator className="bg-gray-700" />

        <DropdownMenuItem
          onClick={onAddWebhook}
          className="flex items-center space-x-2 p-3 hover:bg-gray-700 focus:bg-gray-700 text-blue-400"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Webhook</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
