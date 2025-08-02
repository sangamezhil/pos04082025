
"use client";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { usePOS } from "@/contexts/pos-context";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Sale, Payment } from "@/lib/types";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface SaleDetailDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  sale: Sale | null;
}

export function SaleDetailDialog({ isOpen, setIsOpen, sale }: SaleDetailDialogProps) {
  const { dispatch } = usePOS();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editedPayments, setEditedPayments] = useState<Payment[]>([]);

  useEffect(() => {
    if (sale) {
      setEditedPayments(sale.payments);
      setIsEditing(false); // Reset editing state when a new sale is selected
    }
  }, [sale]);

  if (!sale) return null;

  const handlePaymentMethodChange = (index: number, newMethod: 'cash' | 'upi') => {
    if(!newMethod) return;
    const newPayments = [...editedPayments];
    newPayments[index] = { ...newPayments[index], method: newMethod };
    setEditedPayments(newPayments);
  };
  
  const handleSaveChanges = () => {
    dispatch({
      type: 'UPDATE_SALE_PAYMENTS',
      payload: { saleId: sale.id, payments: editedPayments }
    });
    toast({ title: "Payment method updated successfully." });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedPayments(sale.payments);
    setIsEditing(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Receipt</DialogTitle>
          <DialogDescription>
            Sale ID: {sale.id.slice(-8)}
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
                <div className="flex items-center justify-between">
                   <h4 className="font-medium">Payments</h4>
                   {!isEditing && (
                     <Button variant="link" className="h-auto p-0" onClick={() => setIsEditing(true)}>Edit</Button>
                   )}
                </div>

                {isEditing ? (
                  <div className="space-y-3">
                    {editedPayments.map((p, i) => (
                      <div key={i} className="flex justify-between items-center">
                          <ToggleGroup type="single" value={p.method} onValueChange={(value: 'cash' | 'upi') => handlePaymentMethodChange(i, value)} className="gap-1">
                            <ToggleGroupItem value="cash" size="sm" className="text-xs px-2">Cash</ToggleGroupItem>
                            <ToggleGroupItem value="upi" size="sm" className="text-xs px-2">UPI</ToggleGroupItem>
                          </ToggleGroup>
                        <span>₹{p.amount.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  editedPayments.map((p, i) => (
                      <div key={i} className="flex justify-between">
                          <span className="capitalize">{p.method}</span>
                          <span>₹{p.amount.toFixed(2)}</span>
                      </div>
                  ))
                )}
            </div>
        </div>
        {isEditing && (
            <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="outline" onClick={handleCancel}>Cancel</Button>
                <Button onClick={handleSaveChanges}>Save Changes</Button>
            </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
