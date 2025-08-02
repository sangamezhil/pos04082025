"use client";

import { useState } from "react";
import Image from "next/image";
import { usePOS } from "@/contexts/pos-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Plus, Minus, Trash2, XCircle } from "lucide-react";
import type { Product, CartItem } from "@/lib/types";
import { PaymentDialog } from "./payment-dialog";
import { useToast } from "@/hooks/use-toast";

export default function SalesView() {
  const { state } = usePOS();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const { toast } = useToast();

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item.productId === product.id
      );
      if (existingItem) {
        if (existingItem.quantity < product.stock) {
          return prevCart.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          toast({
            title: "Stock limit reached",
            description: `You cannot add more of ${product.name}.`,
            variant: "destructive"
          });
          return prevCart;
        }
      }
      return [
        ...prevCart,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    if (newQuantity > 0 && newQuantity <= product.stock) {
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.productId === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    } else if (newQuantity > product.stock) {
       toast({
        title: "Stock limit reached",
        description: `Only ${product.stock} of ${product.name} available.`,
        variant: "destructive"
      });
    } else {
      removeFromCart(productId);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.productId !== productId)
    );
  };
  
  const clearCart = () => {
    setCart([]);
  }

  const subtotal = cart.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + tax;

  return (
    <div className="grid md:grid-cols-[1fr_350px] gap-8 h-[calc(100vh-theme(spacing.28))]">
      <div className="flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold tracking-tight">Products</h2>
          <p className="text-muted-foreground">Select products to add to the cart.</p>
        </div>
        <ScrollArea className="flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pr-4">
            {state.products.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-200 flex flex-col"
                onClick={() => addToCart(product)}
              >
                <div className="relative aspect-square">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover"
                    data-ai-hint={`${product.category} ${product.name}`}
                  />
                </div>
                <CardContent className="p-3 flex-1">
                  <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                  <p className="text-sm text-muted-foreground">₹{product.price.toFixed(2)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      <Card className="flex flex-col h-full">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Current Sale</CardTitle>
          <Button variant="ghost" size="icon" onClick={clearCart} disabled={cart.length === 0} className="h-8 w-8">
            <XCircle className="h-5 w-5"/>
            <span className="sr-only">Clear Cart</span>
          </Button>
        </CardHeader>
        <ScrollArea className="flex-1">
          <CardContent className="p-4">
            {cart.length === 0 ? (
              <p className="text-center text-muted-foreground py-16">
                Your cart is empty
              </p>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.productId} className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className="font-medium truncate">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        ₹{item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span>{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="font-medium w-16 text-right">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeFromCart(item.productId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </ScrollArea>
        <CardFooter className="flex-col mt-auto p-4">
          <Separator className="mb-4" />
          <div className="w-full space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (8%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>
          <Button
            className="w-full mt-4"
            size="lg"
            disabled={cart.length === 0}
            onClick={() => setIsPaymentDialogOpen(true)}
          >
            Process Payment
          </Button>
        </CardFooter>
      </Card>
      <PaymentDialog
        isOpen={isPaymentDialogOpen}
        setIsOpen={setIsPaymentDialogOpen}
        total={total}
        cart={cart}
        onSuccess={clearCart}
      />
    </div>
  );
}
