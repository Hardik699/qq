import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Edit2,
  Trash2,
  FileText,
  MoreVertical,
  ArrowLeft,
  Check,
  AlertCircle,
} from "lucide-react";
import { Layout } from "@/components/Layout";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface RecipeItem {
  _id?: string;
  rawMaterialId: string;
  rawMaterialName: string;
  rawMaterialCode: string;
  quantity: number;
  unitId?: string;
  unitName?: string;
  price: number;
  vendorId?: string;
  vendorName?: string;
  totalPrice: number;
}

interface Quotation {
  _id: string;
  recipeId: string;
  recipeName?: string;
  companyName: string;
  reason: string;
  quantity: number;
  unitId: string;
  unitName?: string;
  date: string;
  createdBy: string;
  phoneNumber: string;
  email: string;
  items: RecipeItem[];
  createdAt: string;
  updatedAt: string;
}

interface QuotationLog {
  _id: string;
  quotationId: string;
  action: string;
  details: string;
  createdAt: string;
  changedBy: string;
}

export default function QuotationDetail() {
  const { quotationId } = useParams();
  const navigate = useNavigate();

  // Data
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [logs, setLogs] = useState<QuotationLog[]>([]);

  // UI State
  const [loading, setLoading] = useState(true);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Edit Form
  const [editForm, setEditForm] = useState({
    companyName: "",
    reason: "",
    quantity: "",
    date: "",
    phoneNumber: "",
    email: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchAllData();
  }, [quotationId, navigate]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      if (quotationId) {
        await Promise.all([fetchQuotation(), fetchLogs()]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load quotation");
    } finally {
      setLoading(false);
    }
  };

  const fetchQuotation = async () => {
    try {
      if (quotationId) {
        const response = await fetch(`/api/quotations/${quotationId}`);
        const data = await response.json();
        if (data.success) {
          setQuotation(data.data);
          setEditForm({
            companyName: data.data.companyName,
            reason: data.data.reason,
            quantity: data.data.quantity,
            date: data.data.date,
            phoneNumber: data.data.phoneNumber,
            email: data.data.email,
          });
        }
      }
    } catch (error) {
      console.error("Error fetching quotation:", error);
    }
  };

  const fetchLogs = async () => {
    try {
      if (quotationId) {
        const response = await fetch(`/api/quotations/${quotationId}/logs`);
        const data = await response.json();
        if (data.success) setLogs(data.data);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
    }
  };

  const handleUpdateQuotation = async () => {
    if (!quotation) return;

    try {
      const response = await fetch(`/api/quotations/${quotationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editForm,
          quantity: Number(editForm.quantity),
          unitId: quotation.unitId,
          items: quotation.items,
          createdBy: localStorage.getItem("username") || "System",
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Quotation updated successfully");
        setIsEditing(false);
        fetchQuotation();
      } else {
        toast.error(data.message || "Failed to update quotation");
      }
    } catch (error) {
      toast.error("Failed to update quotation");
    }
  };

  const handleDeleteQuotation = async () => {
    if (!deletePassword) {
      setDeleteError("Password is required");
      return;
    }

    try {
      const response = await fetch(`/api/quotations/${quotationId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: deletePassword,
          deletedBy: localStorage.getItem("username") || "System",
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Quotation deleted successfully");
        navigate(`/recipe/${quotation?.recipeId}`);
      } else {
        setDeleteError(data.message || "Failed to delete");
      }
    } catch (error) {
      setDeleteError("Failed to delete quotation");
    }
  };

  const handlePrintQuotationPDF = () => {
    if (!quotation) return;
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      const totalCost = quotation.items?.reduce((sum, item) => sum + item.totalPrice, 0) || 0;
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Quotation - ${quotation.companyName}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background-color: #f0f0f0; font-weight: bold; }
            .summary { margin-top: 20px; display: flex; justify-content: flex-end; gap: 40px; }
            .info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 20px 0; }
            .info-item { }
            .info-label { color: #666; font-size: 12px; }
            .info-value { font-weight: bold; font-size: 14px; }
          </style>
        </head>
        <body>
          <h1>Quotation</h1>
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">Company Name</div>
              <div class="info-value">${quotation.companyName}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Reason</div>
              <div class="info-value">${quotation.reason}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Quantity</div>
              <div class="info-value">${quotation.quantity}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Date</div>
              <div class="info-value">${new Date(quotation.date).toLocaleDateString()}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Created By</div>
              <div class="info-value">${quotation.createdBy}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Phone</div>
              <div class="info-value">${quotation.phoneNumber}</div>
            </div>
          </div>

          <h2>Quotation Items</h2>
          <table>
            <thead>
              <tr>
                <th>Raw Material</th>
                <th>Qty</th>
                <th>Unit</th>
                <th style="text-align: right;">Unit Price</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${quotation.items?.map((item) => `
                <tr>
                  <td>${item.rawMaterialName}<br><small>${item.rawMaterialCode}</small></td>
                  <td>${item.quantity}</td>
                  <td>${item.unitName || "-"}</td>
                  <td style="text-align: right;">₹${item.price.toFixed(2)}</td>
                  <td style="text-align: right;">₹${item.totalPrice.toFixed(2)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>

          <div class="summary">
            <div>
              <div class="info-label">Total Cost</div>
              <div class="info-value" style="color: green;">₹${totalCost.toFixed(2)}</div>
            </div>
          </div>
        </body>
        </html>
      `;
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <p>Loading...</p>
        </div>
      </Layout>
    );
  }

  if (!quotation) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <p>Quotation not found</p>
        </div>
      </Layout>
    );
  }

  const totalCost = quotation.items?.reduce((sum, item) => sum + item.totalPrice, 0) || 0;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/recipe/${quotation.recipeId}`)}
              className="p-2 hover:bg-secondary rounded-lg transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <p className="text-sm text-muted-foreground">Quotation</p>
              <h1 className="text-3xl font-bold">{quotation.companyName}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="p-2 hover:bg-secondary rounded-lg transition"
            >
              <Edit2 size={20} />
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition"
            >
              <Trash2 size={20} />
            </button>
            <button
              onClick={handlePrintQuotationPDF}
              className="p-2 hover:bg-secondary rounded-lg transition"
              title="Print PDF"
            >
              <FileText size={20} />
            </button>
            <button
              onClick={() => setShowLogsModal(true)}
              className="p-2 hover:bg-secondary rounded-lg transition"
            >
              <MoreVertical size={20} />
            </button>
          </div>
        </div>

        {/* Edit Mode */}
        {isEditing ? (
          <div className="bg-card rounded-lg p-6 border space-y-4">
            <h2 className="text-xl font-semibold">Edit Quotation</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Company Name *</label>
                <input
                  type="text"
                  value={editForm.companyName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, companyName: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 border rounded-md bg-input"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Reason *</label>
                <input
                  type="text"
                  value={editForm.reason}
                  onChange={(e) =>
                    setEditForm({ ...editForm, reason: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 border rounded-md bg-input"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Quantity *</label>
                <input
                  type="number"
                  value={editForm.quantity}
                  onChange={(e) =>
                    setEditForm({ ...editForm, quantity: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 border rounded-md bg-input"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Date *</label>
                <input
                  type="date"
                  value={editForm.date}
                  onChange={(e) =>
                    setEditForm({ ...editForm, date: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 border rounded-md bg-input"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Phone Number *</label>
                <input
                  type="tel"
                  value={editForm.phoneNumber}
                  onChange={(e) =>
                    setEditForm({ ...editForm, phoneNumber: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 border rounded-md bg-input"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email *</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  className="w-full mt-1 px-3 py-2 border rounded-md bg-input"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleUpdateQuotation} variant="default" size="sm">
                Save Changes
              </Button>
              <Button
                onClick={() => setIsEditing(false)}
                variant="outline"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          /* View Mode */
          <div className="bg-card rounded-lg p-6 border">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Company Name</p>
                <p className="font-semibold">{quotation.companyName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reason</p>
                <p className="font-semibold">{quotation.reason}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Quantity</p>
                <p className="font-semibold">{quotation.quantity}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="font-semibold">
                  {new Date(quotation.date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Created By</p>
                <p className="font-semibold">{quotation.createdBy}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-semibold">{quotation.phoneNumber}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-semibold">{quotation.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Items Table */}
        <div className="bg-card rounded-lg p-6 border">
          <h2 className="text-xl font-semibold mb-4">Quotation Items</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-2 px-4 font-semibold">Raw Material</th>
                  <th className="text-left py-2 px-4 font-semibold">Qty</th>
                  <th className="text-left py-2 px-4 font-semibold">Unit</th>
                  <th className="text-right py-2 px-4 font-semibold">Unit Price</th>
                  <th className="text-right py-2 px-4 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {quotation.items?.map((item, idx) => (
                  <tr key={idx} className="border-b hover:bg-secondary/50">
                    <td className="py-3 px-4">
                      <p className="font-medium">{item.rawMaterialName}</p>
                      <p className="text-xs text-muted-foreground">{item.rawMaterialCode}</p>
                    </td>
                    <td className="py-3 px-4">{item.quantity}</td>
                    <td className="py-3 px-4">{item.unitName || "-"}</td>
                    <td className="py-3 px-4 text-right">₹{item.price.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-semibold">
                      ₹{item.totalPrice.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="flex justify-end mt-6 pt-4 border-t">
            <div>
              <p className="text-sm text-muted-foreground">Total Cost</p>
              <p className="text-lg font-bold text-green-600">₹{totalCost.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Logs Modal */}
      {showLogsModal && (
        <Modal onClose={() => setShowLogsModal(false)}>
          <div className="bg-card rounded-lg p-6 max-w-2xl max-h-96 overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">Quotation Logs</h2>
            {logs.length === 0 ? (
              <p className="text-muted-foreground">No logs found</p>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div key={log._id} className="border rounded-lg p-3 text-sm">
                    <p className="font-semibold">{log.action.toUpperCase()}</p>
                    <p className="text-muted-foreground">{log.details}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString()} by {log.changedBy}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <Modal onClose={() => setShowDeleteModal(false)}>
          <div className="bg-card rounded-lg p-6 max-w-sm">
            <h2 className="text-xl font-semibold mb-4">Delete Quotation</h2>
            <p className="text-muted-foreground mb-4">
              This action cannot be undone. Please enter your password to confirm.
            </p>
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => {
                setDeletePassword(e.target.value);
                setDeleteError("");
              }}
              placeholder="Enter password"
              className="w-full px-3 py-2 border rounded-md bg-input mb-2"
            />
            {deleteError && (
              <p className="text-destructive text-sm mb-4">{deleteError}</p>
            )}
            <div className="flex gap-2">
              <Button
                onClick={handleDeleteQuotation}
                variant="destructive"
                className="flex-1"
              >
                Delete
              </Button>
              <Button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletePassword("");
                  setDeleteError("");
                }}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
