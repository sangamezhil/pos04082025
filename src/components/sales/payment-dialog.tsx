"use client";

import { useState } from "react";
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
import { CreditCard, DollarSign } from "lucide-react";
import type { CartItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handlePayment = () => {
    if (!paymentMethod) {
      toast({
        title: "Payment method required",
        description: "Please select a payment method.",
        variant: "destructive",
      });
      return;
    }
    
    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      dispatch({
        type: "ADD_SALE",
        payload: {
          sale: {
            id: new Date().toISOString(),
            items: cart,
            total,
            paymentMethod,
            date: new Date(),
          },
          cart
        },
      });

      toast({
        title: "Payment Successful",
        description: `Sale of $${total.toFixed(2)} processed via ${paymentMethod}.`,
      });
      
      setIsProcessing(false);
      setIsOpen(false);
      setPaymentMethod(null);
      onSuccess();

    }, 1000);
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!isProcessing) {
      setIsOpen(open);
      setPaymentMethod(null);
    }
  }


  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>Select a payment method to finalize this sale.</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="text-center mb-6">
            <p className="text-sm text-muted-foreground">Total Amount</p>
            <p className="text-4xl font-bold tracking-tight">${total.toFixed(2)}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              className={cn("h-24 flex-col gap-2", paymentMethod === 'cash' && 'border-primary ring-2 ring-primary')}
              onClick={() => setPaymentMethod('cash')}
            >
              <DollarSign className="h-8 w-8" />
              <span>Cash</span>
            </Button>
            <Button
              variant="outline"
              className={cn("h-24 flex-col gap-2", paymentMethod === 'card' && 'border-primary ring-2 ring-primary')}
              onClick={() => setPaymentMethod('card')}
            >
              <CreditCard className="h-8 w-8" />
              <span>Card</span>
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button 
            type="button" 
            className="w-full" 
            size="lg"
            onClick={handlePayment}
            disabled={!paymentMethod || isProcessing}
          >
            {isProcessing ? "Processing..." : `Pay $${total.toFixed(2)}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
