
"use client";

import { useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePOS } from "@/contexts/pos-context";
import { useToast } from "@/hooks/use-toast";
import type { Product } from '@/lib/types';
import { Label } from '../ui/label';

interface BulkImportDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function BulkImportDialog({ isOpen, setIsOpen }: BulkImportDialogProps) {
  const { dispatch, state } = usePOS();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFile(event.target.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please select an Excel file to import.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json<any>(worksheet);

        const existingBarcodes = new Set(state.products.map(p => p.barcode));
        
        const newProducts: Product[] = json.map((row, index) => {
            const rowNum = index + 2;
            if (!row.name || !row.price || !row.stock || !row.category || !row.barcode) {
                throw new Error(`Row ${rowNum} is missing required fields (name, price, stock, category, barcode).`);
            }
            if (existingBarcodes.has(String(row.barcode))) {
                throw new Error(`Row ${rowNum} has a duplicate barcode: ${row.barcode}.`);
            }
            return {
                id: new Date().toISOString() + `-${index}`,
                name: String(row.name),
                price: Number(row.price),
                stock: Number(row.stock),
                category: String(row.category),
                barcode: String(row.barcode),
                imageUrl: `https://placehold.co/300x300.png?text=${encodeURIComponent(row.name)}`,
            };
        });

        dispatch({ type: 'BULK_ADD_PRODUCTS', payload: newProducts });
        toast({
          title: "Import Successful",
          description: `${newProducts.length} products have been added to your inventory.`,
        });
        setIsOpen(false);
        setFile(null);
      } catch (error: any) {
        toast({
          title: "Import Failed",
          description: error.message || "An unexpected error occurred during import.",
          variant: "destructive",
        });
      } finally {
        setIsProcessing(false);
      }
    };
    
    reader.onerror = () => {
        toast({
          title: "File Read Error",
          description: "Could not read the selected file.",
          variant: "destructive",
        });
        setIsProcessing(false);
    }

    reader.readAsArrayBuffer(file);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Bulk Import Products</DialogTitle>
          <DialogDescription>
            Upload an Excel (.xlsx) file to add multiple products at once.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
            <div className="space-y-2">
                <p className="text-sm font-medium">File Format Instructions:</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                    <li>The first row of your Excel sheet must be the header.</li>
                    <li>Required columns: <strong>name</strong>, <strong>price</strong>, <strong>stock</strong>, <strong>category</strong>, <strong>barcode</strong>.</li>
                    <li>The <strong>barcode</strong> for each product must be unique.</li>
                    <li>Ensure data types are correct (e.g., price and stock are numbers).</li>
                </ul>
            </div>
            <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="excel-file">Select Excel File</Label>
                <Input id="excel-file" type="file" accept=".xlsx, .xls" onChange={handleFileChange} />
            </div>
            {file && <p className="text-sm text-muted-foreground">Selected file: {file.name}</p>}
        </div>
        <DialogFooter>
          <Button onClick={handleImport} disabled={!file || isProcessing}>
            {isProcessing ? 'Processing...' : 'Import Products'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
