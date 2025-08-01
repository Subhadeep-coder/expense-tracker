"use client";

import { Fragment, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Download,
  FileText,
  FileSpreadsheet,
  File,
  ChevronLeft,
  ChevronRight,
  Filter,
  Settings,
  Eye,
  Calendar,
  DollarSign,
  Tag,
  FileImage,
} from "lucide-react";
import {
  format,
  subDays,
  subMonths,
  subYears,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
} from "date-fns";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";

interface ExportDialogProps {
  expenses: any[];
}

interface ExportConfig {
  // Step 1: Data filters
  dateRange: {
    type:
      | "all"
      | "last30"
      | "last90"
      | "thisMonth"
      | "lastMonth"
      | "thisYear"
      | "lastYear"
      | "custom";
    startDate?: string;
    endDate?: string;
  };
  expenseTypes: ("INCOME" | "EXPENSE")[];
  categories: string[];
  amountRange: {
    min?: number;
    max?: number;
  };

  // Step 2: Format & layout
  format: "excel" | "pdf" | "word" | "csv";
  paperSize?: "A4" | "A3" | "Letter" | "Legal";
  orientation?: "portrait" | "landscape";

  // Step 3: Content customization
  includeFields: {
    title: boolean;
    amount: boolean;
    category: boolean;
    type: boolean;
    description: boolean;
    date: boolean;
    createdAt: boolean;
  };
  groupBy?: "none" | "category" | "type" | "month";
  includeSummary: boolean;
  includeCharts: boolean;
}

const defaultConfig: ExportConfig = {
  dateRange: { type: "all" },
  expenseTypes: ["INCOME", "EXPENSE"],
  categories: [],
  amountRange: {},
  format: "excel",
  paperSize: "A4",
  orientation: "portrait",
  includeFields: {
    title: true,
    amount: true,
    category: true,
    type: true,
    description: true,
    date: true,
    createdAt: false,
  },
  groupBy: "none",
  includeSummary: true,
  includeCharts: false,
};

export function ExportDialog({ expenses }: ExportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [config, setConfig] = useState<ExportConfig>(defaultConfig);
  const [isExporting, setIsExporting] = useState(false);

  // Get unique categories
  const uniqueCategories = [...new Set(expenses.map((e) => e.category))];

  // Filter expenses based on config
  const getFilteredExpenses = () => {
    let filtered = expenses;

    // Filter by date range
    if (config.dateRange.type !== "all") {
      const now = new Date();
      let startDate: Date, endDate: Date;

      switch (config.dateRange.type) {
        case "last30":
          startDate = subDays(now, 30);
          endDate = now;
          break;
        case "last90":
          startDate = subDays(now, 90);
          endDate = now;
          break;
        case "thisMonth":
          startDate = startOfMonth(now);
          endDate = endOfMonth(now);
          break;
        case "lastMonth":
          const lastMonth = subMonths(now, 1);
          startDate = startOfMonth(lastMonth);
          endDate = endOfMonth(lastMonth);
          break;
        case "thisYear":
          startDate = startOfYear(now);
          endDate = endOfYear(now);
          break;
        case "lastYear":
          const lastYear = subYears(now, 1);
          startDate = startOfYear(lastYear);
          endDate = endOfYear(lastYear);
          break;
        case "custom":
          startDate = config.dateRange.startDate
            ? new Date(config.dateRange.startDate)
            : new Date(0);
          endDate = config.dateRange.endDate
            ? new Date(config.dateRange.endDate)
            : now;
          break;
        default:
          startDate = new Date(0);
          endDate = now;
      }

      filtered = filtered.filter((expense) => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= startDate && expenseDate <= endDate;
      });
    }

    // Filter by expense types
    filtered = filtered.filter((expense) =>
      config.expenseTypes.includes(expense.type),
    );

    // Filter by categories
    if (config.categories.length > 0) {
      filtered = filtered.filter((expense) =>
        config.categories.includes(expense.category),
      );
    }

    // Filter by amount range
    if (config.amountRange.min !== undefined) {
      filtered = filtered.filter(
        (expense) => expense.amount >= config.amountRange.min!,
      );
    }
    if (config.amountRange.max !== undefined) {
      filtered = filtered.filter(
        (expense) => expense.amount <= config.amountRange.max!,
      );
    }

    return filtered;
  };

  const exportToExcel = (data: any[]) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");

    const fileName = `expenses_${format(new Date(), "yyyy-MM-dd")}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const exportToPDF = (data: any[]) => {
    const doc = new jsPDF({
      orientation: config.orientation,
      unit: "mm",
      format: config.paperSize?.toLowerCase(),
    });

    doc.setFontSize(20);
    doc.text("Expense Report", 20, 20);

    doc.setFontSize(12);
    doc.text(`Generated on: ${format(new Date(), "MMM dd, yyyy")}`, 20, 35);
    doc.text(`Total Records: ${data.length}`, 20, 45);

    // Prepare table data
    const headers = Object.keys(config.includeFields)
      .filter(
        (key) => config.includeFields[key as keyof typeof config.includeFields],
      )
      .map((key) => key.charAt(0).toUpperCase() + key.slice(1));

    const rows = data.map((expense) =>
      Object.keys(config.includeFields)
        .filter(
          (key) =>
            config.includeFields[key as keyof typeof config.includeFields],
        )
        .map((key) => {
          if (key === "date" || key === "createdAt") {
            return format(new Date(expense[key]), "MMM dd, yyyy");
          }
          if (key === "amount") {
            return `$${expense[key].toFixed(2)}`;
          }
          return expense[key] || "";
        }),
    );

    (doc as any).autoTable({
      head: [headers],
      body: rows,
      startY: 60,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [15, 23, 42] }, // slate-900
    });

    doc.save(`expenses_${format(new Date(), "yyyy-MM-dd")}.pdf`);
  };

  const exportToCSV = (data: any[]) => {
    const headers = Object.keys(config.includeFields).filter(
      (key) => config.includeFields[key as keyof typeof config.includeFields],
    );

    const csvContent = [
      headers.join(","),
      ...data.map((expense) =>
        headers
          .map((key) => {
            const value = expense[key];
            if (key === "date" || key === "createdAt") {
              return format(new Date(value), "yyyy-MM-dd");
            }
            return typeof value === "string" && value.includes(",")
              ? `"${value}"`
              : value;
          })
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `expenses_${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      const filteredExpenses = getFilteredExpenses();

      // Prepare data based on selected fields
      const exportData = filteredExpenses.map((expense) => {
        const data: any = {};
        Object.keys(config.includeFields).forEach((key) => {
          if (config.includeFields[key as keyof typeof config.includeFields]) {
            data[key] = expense[key];
          }
        });
        return data;
      });

      switch (config.format) {
        case "excel":
          exportToExcel(exportData);
          break;
        case "pdf":
          exportToPDF(exportData);
          break;
        case "csv":
          exportToCSV(exportData);
          break;
        case "word":
          alert("Word export feature coming soon!");
          break;
      }

      setIsOpen(false);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const stepConfig = [
    {
      number: 1,
      title: "Data Filters",
      description: "Choose what data to export",
      icon: Filter,
    },
    {
      number: 2,
      title: "Format & Layout",
      description: "Select export format and layout",
      icon: Settings,
    },
    {
      number: 3,
      title: "Content",
      description: "Customize content and preview",
      icon: Eye,
    },
  ];

  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Date Range Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-600" />
          <Label className="text-sm font-medium text-slate-900">
            Date Range
          </Label>
        </div>
        <Select
          value={config.dateRange.type}
          onValueChange={(value: any) =>
            setConfig((prev) => ({
              ...prev,
              dateRange: { ...prev.dateRange, type: value },
            }))
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="last30">Last 30 Days</SelectItem>
            <SelectItem value="last90">Last 90 Days</SelectItem>
            <SelectItem value="thisMonth">This Month</SelectItem>
            <SelectItem value="lastMonth">Last Month</SelectItem>
            <SelectItem value="thisYear">This Year</SelectItem>
            <SelectItem value="lastYear">Last Year</SelectItem>
            <SelectItem value="custom">Custom Range</SelectItem>
          </SelectContent>
        </Select>

        {config.dateRange.type === "custom" && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-slate-600">
                Start Date
              </Label>
              <Input
                type="date"
                value={config.dateRange.startDate || ""}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    dateRange: {
                      ...prev.dateRange,
                      startDate: e.target.value,
                    },
                  }))
                }
                className="text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-slate-600">
                End Date
              </Label>
              <Input
                type="date"
                value={config.dateRange.endDate || ""}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    dateRange: { ...prev.dateRange, endDate: e.target.value },
                  }))
                }
                className="text-sm"
              />
            </div>
          </div>
        )}
      </div>

      <Separator />

      {/* Expense Types Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-slate-600" />
          <Label className="text-sm font-medium text-slate-900">
            Transaction Types
          </Label>
        </div>
        <div className="flex gap-4">
          {["INCOME", "EXPENSE"].map((type) => (
            <div key={type} className="flex items-center space-x-2">
              <Checkbox
                id={type}
                checked={config.expenseTypes.includes(type as any)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setConfig((prev) => ({
                      ...prev,
                      expenseTypes: [...prev.expenseTypes, type as any],
                    }));
                  } else {
                    setConfig((prev) => ({
                      ...prev,
                      expenseTypes: prev.expenseTypes.filter((t) => t !== type),
                    }));
                  }
                }}
              />
              <Label htmlFor={type} className="text-sm font-medium">
                <Badge variant={type === "INCOME" ? "secondary" : "outline"}>
                  {type}
                </Badge>
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* Categories Section */}
      <div className="space-y-4">
        <Label className="text-sm font-medium text-slate-900">
          Categories (
          {config.categories.length > 0 ? config.categories.length : "All"}{" "}
          selected)
        </Label>
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto">
              {uniqueCategories.map((category) => (
                <div key={category} className="flex items-center space-x-2">
                  <Checkbox
                    id={category}
                    checked={config.categories.includes(category)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setConfig((prev) => ({
                          ...prev,
                          categories: [...prev.categories, category],
                        }));
                      } else {
                        setConfig((prev) => ({
                          ...prev,
                          categories: prev.categories.filter(
                            (c) => c !== category,
                          ),
                        }));
                      }
                    }}
                  />
                  <Label htmlFor={category} className="text-sm text-slate-700">
                    <Badge variant="secondary" className="text-xs">
                      {category}
                    </Badge>
                  </Label>
                </div>
              ))}
            </div>
            {uniqueCategories.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">
                No categories available
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Amount Range Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-slate-600" />
          <Label className="text-sm font-medium text-slate-900">
            Amount Range
          </Label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-slate-600">
              Minimum
            </Label>
            <Input
              type="number"
              placeholder="$0"
              value={config.amountRange.min || ""}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  amountRange: {
                    ...prev.amountRange,
                    min: parseFloat(e.target.value) || undefined,
                  },
                }))
              }
              className="text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-medium text-slate-600">
              Maximum
            </Label>
            <Input
              type="number"
              placeholder="No limit"
              value={config.amountRange.max || ""}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  amountRange: {
                    ...prev.amountRange,
                    max: parseFloat(e.target.value) || undefined,
                  },
                }))
              }
              className="text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      {/* Format Selection */}
      <div className="space-y-4 py-2">
        <Label className="text-sm font-medium text-slate-900">
          Export Format
        </Label>
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              value: "excel",
              label: "Excel Spreadsheet",
              icon: FileSpreadsheet,
              description: "Best for data analysis",
              color: "text-green-600",
            },
            {
              value: "pdf",
              label: "PDF Document",
              icon: FileText,
              description: "Professional reports",
              color: "text-red-600",
            },
            {
              value: "csv",
              label: "CSV File",
              icon: File,
              description: "Universal data format",
              color: "text-blue-600",
            },
            {
              value: "word",
              label: "Word Document",
              icon: FileImage,
              description: "Coming soon",
              color: "text-slate-400",
            },
          ].map(({ value, label, icon: Icon, description, color }) => (
            <Card
              key={value}
              className={`cursor-pointer transition-all hover:shadow-md ${
                config.format === value
                  ? "ring-2 ring-slate-900 bg-slate-50 shadow-md"
                  : "hover:bg-slate-50 border-slate-200"
              } ${value === "word" ? "opacity-60 cursor-not-allowed" : ""}`}
              onClick={() =>
                value !== "word" &&
                setConfig((prev) => ({ ...prev, format: value as any }))
              }
            >
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <Icon className={`h-5 w-5 mt-0.5 ${color}`} />
                  <div>
                    <div className="font-medium text-sm text-slate-900">
                      {label}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {description}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* PDF-specific options */}
      {config.format === "pdf" && (
        <>
          <Separator />
          <div className="space-y-4">
            <Label className="text-sm font-medium text-slate-900">
              PDF Options
            </Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-600">
                  Paper Size
                </Label>
                <Select
                  value={config.paperSize}
                  onValueChange={(value: any) =>
                    setConfig((prev) => ({ ...prev, paperSize: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A4">A4 (210 × 297 mm)</SelectItem>
                    <SelectItem value="A3">A3 (297 × 420 mm)</SelectItem>
                    <SelectItem value="Letter">Letter (8.5 × 11 in)</SelectItem>
                    <SelectItem value="Legal">Legal (8.5 × 14 in)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-600">
                  Orientation
                </Label>
                <Select
                  value={config.orientation}
                  onValueChange={(value: any) =>
                    setConfig((prev) => ({ ...prev, orientation: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="landscape">Landscape</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      {/* Include Fields */}
      <div className="space-y-4">
        <Label className="text-sm font-medium text-slate-900">
          Include Fields
        </Label>
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-3">
              {Object.keys(config.includeFields).map((field) => (
                <div key={field} className="flex items-center space-x-2">
                  <Checkbox
                    id={field}
                    checked={
                      config.includeFields[
                        field as keyof typeof config.includeFields
                      ]
                    }
                    onCheckedChange={(checked) =>
                      setConfig((prev) => ({
                        ...prev,
                        includeFields: {
                          ...prev.includeFields,
                          [field]: checked,
                        },
                      }))
                    }
                  />
                  <Label
                    htmlFor={field}
                    className="text-sm text-slate-700 capitalize"
                  >
                    {field === "createdAt" ? "Created Date" : field}
                  </Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Organization Options */}
      <div className="space-y-4">
        <Label className="text-sm font-medium text-slate-900">
          Organization
        </Label>
        <div className="space-y-3">
          <div>
            <Label className="text-xs font-medium text-slate-600">
              Group By
            </Label>
            <Select
              value={config.groupBy}
              onValueChange={(value: any) =>
                setConfig((prev) => ({ ...prev, groupBy: value }))
              }
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Grouping</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="type">Transaction Type</SelectItem>
                <SelectItem value="month">Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Separator />

      {/* Additional Options */}
      <div className="space-y-4">
        <Label className="text-sm font-medium text-slate-900">
          Additional Options
        </Label>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="includeSummary"
              checked={config.includeSummary}
              onCheckedChange={(checked) =>
                setConfig((prev) => ({
                  ...prev,
                  includeSummary: checked as boolean,
                }))
              }
            />
            <Label htmlFor="includeSummary" className="text-sm text-slate-700">
              Include Summary Statistics
            </Label>
          </div>

          {config.format === "pdf" && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includeCharts"
                checked={config.includeCharts}
                onCheckedChange={(checked) =>
                  setConfig((prev) => ({
                    ...prev,
                    includeCharts: checked as boolean,
                  }))
                }
              />
              <Label htmlFor="includeCharts" className="text-sm text-slate-700">
                Include Charts (PDF only)
              </Label>
            </div>
          )}
        </div>
      </div>

      <Separator />

      {/* Preview */}
      <div className="space-y-4">
        <Label className="text-sm font-medium text-slate-900">
          Export Preview
        </Label>
        <Card className="bg-slate-50 border-slate-200">
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-slate-900">
                  {getFilteredExpenses().length}
                </div>
                <div className="text-xs text-slate-600">Records</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 uppercase">
                  {config.format}
                </div>
                <div className="text-xs text-slate-600">Format</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">
                  {
                    Object.keys(config.includeFields).filter(
                      (key) =>
                        config.includeFields[
                          key as keyof typeof config.includeFields
                        ],
                    ).length
                  }
                </div>
                <div className="text-xs text-slate-600">Fields</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-xl font-bold text-slate-900">
            Export Expenses
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            {stepConfig.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.number === currentStep;
              const isCompleted = step.number < currentStep;

              return (
                <Fragment key={step.number}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-slate-900 text-white"
                          : isCompleted
                            ? "bg-green-500 text-white"
                            : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="mt-2 text-center">
                      <div
                        className={`text-sm font-medium ${
                          isActive ? "text-slate-900" : "text-slate-600"
                        }`}
                      >
                        {step.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {step.description}
                      </div>
                    </div>
                  </div>
                  {index < stepConfig.length - 1 && (
                    <div
                      className={`flex-1 h-px mx-4 ${
                        step.number < currentStep
                          ? "bg-green-500"
                          : "bg-slate-200"
                      }`}
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="overflow-y-auto max-h-[50vh] px-1">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-6 border-t border-slate-200">
          <Button
            variant="outline"
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          {currentStep < 3 ? (
            <Button
              onClick={() => setCurrentStep((prev) => Math.min(3, prev + 1))}
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              className="bg-gray-900 hover:bg-gray-800"
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? "Exporting..." : "Export"}
              <Download className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
