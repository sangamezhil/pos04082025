
"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { usePOS } from "@/contexts/pos-context";
import { CreditCard, DollarSign, Plus, Trash2 } from "lucide-react";
import type { CartItem, Payment } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";

interface PaymentDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  total: number;
  cart: CartItem[];
  onSuccess: () => void;
}

export function PaymentDialog({
  isOpen,
  setIsOpen,
  total,
  cart,
  onSuccess
}: PaymentDialogProps) {
  const { dispatch } = usePOS();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [currentPaymentMethod, setCurrentPaymentMethod] = useState<'cash' | 'upi'>('cash');
  const [currentAmount, setCurrentAmount] = useState<number | string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);

  const paidAmount = useMemo(() => {
    return payments.reduce((acc, p) => acc + p.amount, 0);
  }, [payments]);

  const remainingAmount = useMemo(() => {
    // Use a small tolerance for floating point comparisons
    const diff = total - paidAmount;
    return diff < 0.001 ? 0 : diff;
  }, [total, paidAmount]);

  useEffect(() => {
    if (isOpen) {
      // When dialog opens, reset state
      setPayments([]);
      setCurrentPaymentMethod('cash');
      setCurrentAmount(total > 0 ? total : "");
      setIsProcessing(false);
    }
  }, [isOpen, total]);
  
  useEffect(() => {
    if (isOpen && remainingAmount > 0) {
       setCurrentAmount(remainingAmount);
       amountInputRef.current?.focus();
       amountInputRef.current?.select();
    }
  }, [isOpen, remainingAmount]);
  
  useEffect(() => {
     if (currentAmount && addButtonRef.current) {
      addButtonRef.current.focus();
    }
  }, [currentAmount]);


  const handleAddPayment = () => {
    const amount = Number(currentAmount);
    if (!currentPaymentMethod) {
      toast({ title: "Select a payment method", variant: "destructive" });
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "Enter a valid amount", variant: "destructive" });
      return;
    }
    if (amount > remainingAmount + 0.001) { // Add tolerance for float precision
      toast({ title: "Amount exceeds remaining balance", description: `Remaining: ₹${remainingAmount.toFixed(2)}`, variant: "destructive" });
      return;
    }

    setPayments([...payments, { method: currentPaymentMethod, amount }]);
    setCurrentPaymentMethod('cash');
  };
  
  const removePayment = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index));
  }

  const handleFinalizeSale = () => {
    if (remainingAmount > 0.001) {
       toast({
        title: "Payment Incomplete",
        description: `₹${remainingAmount.toFixed(2)} is still due.`,
        variant: "destructive",
      });
      return;
    }
    
    setIsProcessing(true);

    setTimeout(() => {
      dispatch({
        type: "ADD_SALE",
        payload: {
          sale: {
            id: new Date().toISOString(),
            items: cart,
            total,
            payments: payments,
            date: new Date(),
          },
          cart
        },
      });

      toast({
        title: "Payment Successful",
        description: `Sale of ₹${total.toFixed(2)} processed.`,
      });
      
      setIsProcessing(false);
      setIsOpen(false);
      onSuccess();

    }, 1000);
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!isProcessing) {
      setIsOpen(open);
    }
  }

  const handleAmountKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddPayment();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>Add one or more payments to complete the sale.</DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-6">
          <div className="text-center">
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-4xl font-bold tracking-tight">₹{total.toFixed(2)}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Paid</p>
                  <p className="text-2xl font-bold text-green-600">₹{paidAmount.toFixed(2)}</p>
              </div>
              <div className="p-4 border rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Remaining</p>
                  <p className={cn("text-2xl font-bold", remainingAmount > 0 ? "text-red-600" : "text-muted-foreground")}>
                    ₹{remainingAmount.toFixed(2)}
                  </p>
              </div>
          </div>
          
          {payments.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Payments Added</h4>
              <div className="space-y-2 rounded-md border p-2">
                {payments.map((p, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <Badge variant="secondary" className="capitalize">{p.method}</Badge>
                       <p>₹{p.amount.toFixed(2)}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removePayment(i)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {remainingAmount > 0.001 && (
            <div className="space-y-4">
               <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant="outline"
                    className={cn("h-16 flex-col gap-1", currentPaymentMethod === 'cash' && 'border-primary ring-2 ring-primary')}
                    onClick={() => setCurrentPaymentMethod('cash')}
                  >
                    <DollarSign className="h-6 w-6" />
                    <span>Cash</span>
                  </Button>
                  <Button
                    variant="outline"
                    className={cn("h-16 flex-col gap-1", currentPaymentMethod === 'upi' && 'border-primary ring-2 ring-primary')}
                    onClick={() => setCurrentPaymentMethod('upi')}
                  >
                    <CreditCard className="h-6 w-6" />
                    <span>UPI</span>
                  </Button>
              </div>

              <div className="flex gap-2">
                <Input 
                  ref={amountInputRef}
                  type="number"
                  placeholder="Amount"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  onKeyDown={handleAmountKeyDown}
                  className="text-lg h-12"
                />
                <Button
                  ref={addButtonRef}
                  size="icon" 
                  className="h-12 w-12"
                  onClick={handleAddPayment}
                  disabled={!currentPaymentMethod || !currentAmount || Number(currentAmount) <= 0}
                >
                  <Plus />
                </Button>
              </div>
            </div>
          )}

        </div>
        <DialogFooter>
          <Button 
            type="button" 
            className="w-full" 
            size="lg"
            onClick={handleFinalizeSale}
            disabled={isProcessing || remainingAmount > 0.001}
          >
            {isProcessing ? "Processing..." : `Finalize Sale`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
