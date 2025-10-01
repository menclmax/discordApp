"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, RefreshCw } from "lucide-react";

interface MessageComposerProps {
  webhookUrl: string | null;
}

interface EmbedData {
  title: string;
  description: string;
  footer: string;
  color: string;
}

export default function MessageComposer({ webhookUrl }: MessageComposerProps) {
  console.log("MessageComposer received webhookUrl:", webhookUrl);

  const [embed, setEmbed] = useState<EmbedData>({
    title: "",
    description: "",
    footer: "",
    color: "#045720", // Default Discord blue
  });
  const [isSending, setIsSending] = useState(false);

  const handleInputChange = (field: keyof EmbedData, value: string) => {
    setEmbed((prev) => ({
      ...prev,
      [field]: field === "color" ? value || "#5865F2" : value,
    }));
  };

  const handleSend = async () => {
    if (!webhookUrl) {
      alert(
        "Please configure a Discord webhook first in the settings on the left."
      );
      return;
    }

    if (!embed.title && !embed.description && !embed.footer) {
      alert(
        "Please fill in at least one field (title, description, or footer)."
      );
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch("/api/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          webhookUrl: webhookUrl,
          embed: embed,
        }),
      });

      let result;
      try {
        result = await response.json();
      } catch {
        result = { error: `HTTP ${response.status}: ${response.statusText}` };
      }

      if (response.ok) {
        alert(`✅ ${result.message || "Message sent successfully!"}`);
        // Reset form after sending
        setEmbed({ title: "", description: "", footer: "", color: "#023020" });
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      alert("❌ Failed to send message. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleReset = () => {
    setEmbed({ title: "", description: "", footer: "", color: "#5865F2" });
  };

  if (!webhookUrl) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-300 mb-2">
              Configure Webhook First
            </h3>
            <p className="text-gray-400 text-center max-w-md">
              Please enter a Discord webhook URL in the settings on the left to
              start sending messages.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <Card className="bg-gray-800 border-gray-700 flex-1 flex flex-col">
        <CardHeader>
          <CardTitle className="text-xl text-white flex items-center space-x-2">
            <Send className="h-5 w-5" />
            <span>Send Discord Message</span>
          </CardTitle>
          <CardDescription className="text-gray-400">
            Create and send a rich embed message to your Discord channel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 flex-1 flex flex-col">
          {/* Title Input */}
          <div className="space-y-2">
            <Label
              htmlFor="title"
              className="text-sm font-medium text-gray-300"
            >
              Title
            </Label>
            <Input
              id="title"
              placeholder="Enter embed title..."
              value={embed.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500"
              maxLength={256}
            />
            <div className="text-xs text-gray-500">
              {embed.title.length}/256 characters
            </div>
          </div>

          {/* Description Input */}
          <div className="space-y-2">
            <Label
              htmlFor="description"
              className="text-sm font-medium text-gray-300"
            >
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Enter embed description..."
              value={embed.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 min-h-[100px]"
              maxLength={4096}
            />
            <div className="text-xs text-gray-500">
              {embed.description.length}/4096 characters
            </div>
          </div>

          {/* Footer Input */}
          <div className="space-y-2">
            <Label
              htmlFor="footer"
              className="text-sm font-medium text-gray-300"
            >
              Footer
            </Label>
            <Input
              id="footer"
              placeholder="Enter embed footer..."
              value={embed.footer}
              onChange={(e) => handleInputChange("footer", e.target.value)}
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500"
              maxLength={2048}
            />
            <div className="text-xs text-gray-500">
              {embed.footer.length}/2048 characters
            </div>
          </div>

          {/* Color Input */}
          <div className="space-y-2">
            <Label
              htmlFor="color"
              className="text-sm font-medium text-gray-300"
            >
              Embed Color
            </Label>
            <div className="flex items-center space-x-3">
              <Input
                id="color"
                type="color"
                value={embed.color || "#5865F2"}
                onChange={(e) => handleInputChange("color", e.target.value)}
                className="w-16 h-10 bg-gray-700 border-gray-600 rounded cursor-pointer"
              />
              <Input
                placeholder="#5865F2"
                value={embed.color || ""}
                onChange={(e) => handleInputChange("color", e.target.value)}
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500"
                maxLength={7}
              />
            </div>
            <div className="text-xs text-gray-500">
              Choose a color for the embed border
            </div>
          </div>

          {/* Preview Section */}
          <div className="space-y-2 flex-1">
            <Label className="text-sm font-medium text-gray-300">Preview</Label>
            <div className="bg-gray-900 border border-gray-600 rounded-lg p-4 h-full">
              <div
                className="bg-gray-800 border-l-4 rounded-r-lg p-3"
                style={{ borderLeftColor: embed.color || "#5865F2" }}
              >
                {embed.title && (
                  <div className="text-white font-semibold text-lg mb-2">
                    {embed.title}
                  </div>
                )}
                {embed.description && (
                  <div className="text-gray-300 text-sm mb-2 whitespace-pre-wrap">
                    {embed.description}
                  </div>
                )}
                {embed.footer && (
                  <div className="text-gray-400 text-xs mt-2 pt-2 border-t border-gray-700">
                    {embed.footer}
                  </div>
                )}
                {(embed.title || embed.description || embed.footer) && (
                  <div className="text-gray-500 text-xs mt-2">
                    {new Date().toLocaleString()}
                  </div>
                )}
                {!embed.title && !embed.description && !embed.footer && (
                  <div className="text-gray-500 text-sm italic">
                    Enter content above to see preview...
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4 mt-auto">
            <Button
              onClick={handleSend}
              disabled={
                isSending ||
                (!embed.title && !embed.description && !embed.footer)
              }
              className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
            >
              {isSending ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              {isSending ? "Sending..." : "Send Message"}
            </Button>

            <Button
              onClick={handleReset}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
