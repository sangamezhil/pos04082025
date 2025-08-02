
"use client";

import { useMemo } from "react";
import { usePOS } from "@/contexts/pos-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList
} from "recharts";
import { DollarSign, ShoppingBag, Package, CreditCard } from "lucide-react";
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";

export default function ReportsView() {
  const { state } = usePOS();

  const reportData = useMemo(() => {
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    startOfWeek.setHours(0,0,0,0)

    const salesToday = state.sales.filter(
      (sale) => sale.date >= startOfToday
    );
    const salesThisWeek = state.sales.filter(
      (sale) => sale.date >= startOfWeek
    );

    const totalRevenue = state.sales.reduce((acc, sale) => acc + sale.total, 0);
    const revenueToday = salesToday.reduce((acc, sale) => acc + sale.total, 0);

    const revenueTodayCash = salesToday
      .flatMap(s => s.payments)
      .filter(p => p.method === 'cash')
      .reduce((acc, p) => acc + p.amount, 0);

    const revenueTodayUpi = salesToday
      .flatMap(s => s.payments)
      .filter(p => p.method === 'upi')
      .reduce((acc, p) => acc + p.amount, 0);

    const productSales: { [key: string]: { name: string; quantity: number } } = {};
    state.sales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (productSales[item.productId]) {
          productSales[item.productId].quantity += item.quantity;
        } else {
          productSales[item.productId] = {
            name: item.name,
            quantity: item.quantity,
          };
        }
      });
    });

    const topSellingProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    return {
      totalRevenue,
      revenueToday,
      revenueTodayCash,
      revenueTodayUpi,
      salesTodayCount: salesToday.length,
      salesThisWeekCount: salesThisWeek.length,
      topSellingProducts,
    };
  }, [state.sales]);

  const chartConfig = {
    quantity: {
      label: "Quantity",
      color: "hsl(var(--primary))",
    },
  };

  return (
    <div>
       <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight">Sales Reports</h2>
        <p className="text-muted-foreground">
          An overview of your sales performance.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{reportData.totalRevenue.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">All-time sales</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cash Sales (Today)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{reportData.revenueTodayCash.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total cash for today
            </p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">UPI Sales (Today)</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{reportData.revenueTodayUpi.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total UPI for today
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales Today</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              +{reportData.salesTodayCount}
            </div>
             <p className="text-xs text-muted-foreground">
              Transactions today
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales This Week</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              +{reportData.salesThisWeekCount}
            </div>
            <p className="text-xs text-muted-foreground">
             Transactions this week
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Selling Products</CardTitle>
        </CardHeader>
        <CardContent>
          {reportData.topSellingProducts.length > 0 ? (
            <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={reportData.topSellingProducts} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}`}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    content={<ChartTooltipContent />}
                  />
                  <Bar dataKey="quantity" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="quantity" position="top" offset={5} fontSize={12} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          ) : (
             <div className="flex h-[350px] w-full items-center justify-center">
              <p className="text-muted-foreground">No sales data available yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
