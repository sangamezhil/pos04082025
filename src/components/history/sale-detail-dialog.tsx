
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { Sale } from "@/lib/types";
import { format } from "date-fns";

interface SaleDetailDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  sale: Sale | null;
}

export function SaleDetailDialog({ isOpen, setIsOpen, sale }: SaleDetailDialogProps) {
  if (!sale) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Receipt</DialogTitle>
          <DialogDescription>
            Sale ID: {sale.id}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4 text-sm">
            <div className="flex justify-between">
                <span>Date:</span>
                <span>{format(sale.date, "dd MMM yyyy")}</span>
            </div>
             <div className="flex justify-between">
                <span>Time:</span>
                <span>{format(sale.date, "hh:mm a")}</span>
            </div>
            <Separator />
            <div className="space-y-2">
                {sale.items.map(item => (
                    <div key={item.productId} className="flex">
                        <div className="flex-1">
                            <p>{item.name}</p>
                            <p className="text-muted-foreground">{item.quantity} x ₹{item.price.toFixed(2)}</p>
                        </div>
                        <p>₹{(item.quantity * item.price).toFixed(2)}</p>
                    </div>
                ))}
            </div>
            <Separator />
            <div className="space-y-1 font-medium">
                <div className="flex justify-between">
                    <span>Total</span>
                    <span>₹{sale.total.toFixed(2)}</span>
                </div>
            </div>
             <Separator />
             <div className="space-y-2">
                <h4 className="font-medium">Payments</h4>
                {sale.payments.map((p, i) => (
                    <div key={i} className="flex justify-between">
                        <span className="capitalize">{p.method}</span>
                        <span>₹{p.amount.toFixed(2)}</span>
                    </div>
                ))}
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
