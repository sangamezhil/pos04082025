
"use client";

import { useMemo, useState, useEffect } from "react";
import { usePOS } from "@/contexts/pos-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { DollarSign, ShoppingBag, Package, CreditCard, Download, Calendar as CalendarIcon } from "lucide-react";
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DateRange } from "react-day-picker";
import { format, addDays } from "date-fns";
import * as XLSX from 'xlsx';
import type { Sale } from "@/lib/types";

interface DownloadHistoryEntry {
  date: string;
  range: string;
  fileName: string;
}

export default function ReportsView() {
  const { state } = usePOS();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(new Date().setDate(new Date().getDate() - 7)),
    to: new Date(),
  });
  const [downloadHistory, setDownloadHistory] = useState<DownloadHistoryEntry[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('downloadHistory');
    if (savedHistory) {
      setDownloadHistory(JSON.parse(savedHistory));
    }
  }, []);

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

  const handleDownload = () => {
    if (!dateRange || !dateRange.from || !dateRange.to) return;
    
    const startDate = dateRange.from;
    const endDate = addDays(dateRange.to, 1); // Include the whole end day

    const filteredSales = state.sales.filter(
      (sale) => sale.date >= startDate && sale.date < endDate
    );

    const dataToExport = filteredSales.flatMap((sale: Sale) => 
        sale.items.map(item => ({
            'Sale ID': sale.id.slice(-8),
            'Date': format(sale.date, 'yyyy-MM-dd'),
            'Time': format(sale.date, 'HH:mm:ss'),
            'Product Name': item.name,
            'Quantity': item.quantity,
            'Price per Item': item.price,
            'Total Item Price': item.price * item.quantity,
            'Payment Methods': sale.payments.map(p => `${p.method.toUpperCase()}: ₹${p.amount.toFixed(2)}`).join(', '),
            'Sale Total': sale.total,
        }))
    );

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Report');

    const from_str = format(dateRange.from, "yyyy-MM-dd");
    const to_str = format(dateRange.to, "yyyy-MM-dd");
    const fileName = `sales_report_${from_str}_to_${to_str}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    const newHistoryEntry: DownloadHistoryEntry = {
      date: format(new Date(), "dd MMM yyyy, hh:mm a"),
      range: `${from_str} to ${to_str}`,
      fileName: fileName,
    };
    const updatedHistory = [newHistoryEntry, ...downloadHistory].slice(0, 5);
    setDownloadHistory(updatedHistory);
    localStorage.setItem('downloadHistory', JSON.stringify(updatedHistory));
  };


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
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2">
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

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Download Report</CardTitle>
              <CardDescription>Export sales data to an Excel file.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "LLL dd, y")} -{" "}
                          {format(dateRange.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(dateRange.from, "LLL dd, y")
                      )
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={1}
                  />
                </PopoverContent>
              </Popover>
              <Button onClick={handleDownload} className="w-full">
                <Download className="mr-2 h-4 w-4" /> Download Report
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Download History</CardTitle>
            </CardHeader>
            <CardContent>
                {downloadHistory.length > 0 ? (
                    <ul className="space-y-3">
                        {downloadHistory.map((entry, index) => (
                            <li key={index} className="text-sm">
                                <p className="font-medium">{entry.fileName}</p>
                                <p className="text-xs text-muted-foreground">Downloaded on {entry.date}</p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">No recent downloads.</p>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

    