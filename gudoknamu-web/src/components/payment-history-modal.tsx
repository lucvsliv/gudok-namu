"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { format } from "date-fns";
import { getApiHeaders } from "@/lib/utils";

interface PaymentLog {
  id: number;
  amount: number;
  paidAt: string;
}

interface PaymentHistoryModalProps {
  subscriptionId: number | null;
  serviceName: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PaymentHistoryModal({
  subscriptionId,
  serviceName,
  isOpen,
  onClose,
}: PaymentHistoryModalProps) {
  const { data: logs, isLoading } = useQuery<PaymentLog[]>({
    queryKey: ["payment-logs", subscriptionId],
    queryFn: async () => {
      if (!subscriptionId) return [];
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/subscriptions/${subscriptionId}/payments`,
        {
          headers: getApiHeaders(),
        }
      );
      return response.data;
    },
    enabled: !!subscriptionId && isOpen,
  });

  const chartData = logs
    ?.map((log) => ({
      date: format(new Date(log.paidAt), "MM월 dd일"),
      amount: log.amount,
    }))
    .reverse();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{serviceName} 결제 내역</DialogTitle>
        </DialogHeader>
        <div className="h-[300px] w-full mt-4">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : logs && logs.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Bar 
                  dataKey="amount" 
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]} 
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center text-muted-foreground">
              결제 내역이 없습니다.
            </div>
          )}
        </div>
        <div className="mt-6">
          <h4 className="text-sm font-semibold mb-2">최근 결제 내역</h4>
          <div className="space-y-2">
            {logs?.slice(0, 5).map((log) => (
              <div key={log.id} className="flex justify-between items-center text-sm p-2 bg-muted rounded-md">
                <span>{format(new Date(log.paidAt), "yyyy-MM-dd HH:mm")}</span>
                <span className="font-bold">₩{log.amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
