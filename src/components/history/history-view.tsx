
"use client";

import { useState } from "react";
import { usePOS } from "@/contexts/pos-context";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import type { Sale } from "@/lib/types";
import { SaleDetailDialog } from "./sale-detail-dialog";

export default function HistoryView() {
  const { state } = usePOS();
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  // This is a bit of a hack to force the dialog to re-render when the sale data changes
  // A better solution might involve a more robust state management approach or key prop manipulation
  const findLatestSaleData = (saleId: string) => {
    return state.sales.find(s => s.id === saleId) || null;
  }

  const handleSetSelectedSale = (sale: Sale | null) => {
    if (sale) {
      setSelectedSale(findLatestSaleData(sale.id));
    } else {
      setSelectedSale(null);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sales History</h2>
          <p className="text-muted-foreground">
            View all your past transactions.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Completed Sales</CardTitle>
          <CardDescription>
            A log of all sales transactions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sale ID</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.sales.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No sales history found.
                  </TableCell>
                </TableRow>
              )}
              {state.sales.slice().reverse().map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-mono text-xs">{sale.id.slice(-8)}</TableCell>
                  <TableCell>
                    {format(sale.date, "dd MMM yyyy, hh:mm a")}
                  </TableCell>
                  <TableCell>{sale.items.reduce((acc, item) => acc + item.quantity, 0)}</TableCell>
                  <TableCell className="text-right font-medium">
                    ₹{sale.total.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="icon" onClick={() => handleSetSelectedSale(sale)}>
                      <Eye className="h-4 w-4" />
                      <span className="sr-only">View Details</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <SaleDetailDialog
        isOpen={!!selectedSale}
        setIsOpen={() => handleSetSelectedSale(null)}
        sale={selectedSale ? findLatestSaleData(selectedSale.id) : null}
      />
    </>
  );
}
