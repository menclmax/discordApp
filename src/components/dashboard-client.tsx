"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import WebhookSettings from "./webhook-settings";
import MessageComposer from "./message-composer";

interface User {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    name?: string;
    avatar_url?: string;
  };
  app_metadata?: {
    provider?: string;
  };
  email_confirmed_at?: string;
  last_sign_in_at?: string;
}

interface Profile {
  username?: string;
  discriminator?: string;
  avatar_url?: string;
  email?: string;
}

interface DashboardClientProps {
  user: User;
  profile: Profile | null;
}

export default function DashboardClient({
  user,
  profile,
}: DashboardClientProps) {
  const [webhookUrl, setWebhookUrl] = useState<string | null>(null);

  const handleWebhookChange = (url: string | null) => {
    console.log("DashboardClient received webhook change:", url);
    setWebhookUrl(url);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Left Sidebar - User Info and Webhook Settings */}
        <div className="lg:col-span-1 space-y-6 flex flex-col h-full">
          {/* User Information Card */}
          <Card className="bg-gray-800 border-gray-700 flex-1">
            <CardHeader>
              <CardTitle className="text-white">User Information</CardTitle>
              <CardDescription className="text-gray-400">
                Your Discord account details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage
                    src={profile?.avatar_url || user.user_metadata?.avatar_url}
                    alt="Discord Avatar"
                  />
                  <AvatarFallback className="bg-gray-700 text-white">
                    {profile?.username?.charAt(0) ||
                      user.user_metadata?.full_name?.charAt(0) ||
                      user.email?.charAt(0) ||
                      "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-white">
                    {profile?.username ||
                      user.user_metadata?.full_name ||
                      user.user_metadata?.name ||
                      "Unknown User"}
                  </h3>
                  <p className="text-gray-400">
                    {profile?.email || user.email}
                  </p>
                  {profile?.discriminator && profile.discriminator !== "0" && (
                    <p className="text-sm text-gray-500">
                      #{profile.discriminator}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-3 pt-4">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-300">User ID</h4>
                  <p className="text-sm text-gray-400 font-mono bg-gray-700 p-2 rounded">
                    {user.id}
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-300">
                    Email Verified
                  </h4>
                  <p className="text-sm text-gray-400">
                    {user.email_confirmed_at ? "Yes" : "No"}
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-300">
                    Last Sign In
                  </h4>
                  <p className="text-sm text-gray-400">
                    {user.last_sign_in_at
                      ? new Date(user.last_sign_in_at)
                          .toISOString()
                          .replace("T", " ")
                          .substring(0, 19)
                      : "Unknown"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Webhook Settings */}
          <div className="flex-1">
            <WebhookSettings onWebhookChange={handleWebhookChange} />
          </div>
        </div>

        {/* Right Side - Message Composer */}
        <div className="lg:col-span-2">
          <MessageComposer webhookUrl={webhookUrl} />
        </div>
      </div>
    </div>
  );
}
