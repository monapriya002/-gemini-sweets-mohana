"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Mail, Eye, Trash2, CheckCheck } from "lucide-react";
import { toast } from "sonner";

interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailMsg, setDetailMsg] = useState<Message | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/contact");
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error("Failed to fetch:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleViewMessage = async (msg: Message) => {
    setDetailMsg(msg);
    setDetailOpen(true);
    if (!msg.is_read) {
      try {
        await fetch(`/api/contact/${msg.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_read: true }),
        });
        fetchMessages();
      } catch {
        // silent fail
      }
    }
  };

  const handleMarkRead = async (id: number) => {
    try {
      const res = await fetch(`/api/contact/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_read: true }),
      });
      if (res.ok) {
        toast.success("Marked as read");
        fetchMessages();
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this message permanently?")) return;
    try {
      const res = await fetch(`/api/contact/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Message deleted");
        setDetailOpen(false);
        fetchMessages();
      } else {
        toast.error("Failed to delete");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const unread = messages.filter((m) => !m.is_read).length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-white"
        >
          Contact Messages
        </motion.h1>
        {unread > 0 && (
          <Badge className="bg-red-600/30 text-red-400 border-red-600" variant="outline">
            {unread} unread
          </Badge>
        )}
      </div>

      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Mail className="h-5 w-5" /> All Messages ({messages.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-gray-400 py-8 text-center">Loading...</p>
          ) : messages.length === 0 ? (
            <p className="text-gray-400 py-8 text-center">No messages yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800 hover:bg-transparent">
                    <TableHead className="text-gray-400 w-8"></TableHead>
                    <TableHead className="text-gray-400">From</TableHead>
                    <TableHead className="text-gray-400">Subject</TableHead>
                    <TableHead className="text-gray-400">Date</TableHead>
                    <TableHead className="text-gray-400">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {messages.map((msg) => (
                    <TableRow
                      key={msg.id}
                      className={`border-gray-800 hover:bg-gray-800/50 cursor-pointer ${
                        !msg.is_read ? "bg-gray-800/30" : ""
                      }`}
                      onClick={() => handleViewMessage(msg)}
                    >
                      <TableCell>
                        {!msg.is_read && (
                          <div className="h-2 w-2 rounded-full bg-blue-500" />
                        )}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className={`text-sm ${!msg.is_read ? "text-white font-semibold" : "text-gray-300"}`}>
                            {msg.name}
                          </p>
                          <p className="text-gray-500 text-xs">{msg.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className={`${!msg.is_read ? "text-white font-medium" : "text-gray-300"}`}>
                        {msg.subject || "(No subject)"}
                      </TableCell>
                      <TableCell className="text-gray-400 text-sm">
                        {new Date(msg.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button size="sm" variant="ghost" onClick={() => handleViewMessage(msg)} className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10">
                            <Eye className="h-4 w-4" />
                          </Button>
                          {!msg.is_read && (
                            <Button size="sm" variant="ghost" onClick={() => handleMarkRead(msg.id)} className="text-green-400 hover:text-green-300 hover:bg-green-500/10">
                              <CheckCheck className="h-4 w-4" />
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => handleDelete(msg.id)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Message Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>{detailMsg?.subject || "(No subject)"}</DialogTitle>
          </DialogHeader>
          {detailMsg && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <div>
                  <p className="text-white font-medium">{detailMsg.name}</p>
                  <p className="text-gray-400">{detailMsg.email}</p>
                </div>
                <p className="text-gray-500 text-xs">
                  {new Date(detailMsg.created_at).toLocaleString()}
                </p>
              </div>
              <div className="bg-gray-800 p-4 rounded-lg">
                <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {detailMsg.message}
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(detailMsg.id)}
                  className="border-red-600 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4 mr-1" /> Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
