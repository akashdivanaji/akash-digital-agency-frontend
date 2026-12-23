
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminOrders.css";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusClass = (status) => {
  const value = String(status || "").toLowerCase();

  if (["paid", "completed", "success", "successful"].includes(value)) {
    return "success";
  }

  if (["pending", "created", "processing"].includes(value)) {
    return "pending";
  }

  if (["failed", "cancelled", "canceled", "rejected"].includes(value)) {
    return "failed";
  }

  if (["refunded"].includes(value)) {
    return "refunded";
  }

  return "default";
};

export default function AdminOrders() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [deletingId, setDeletingId] = useState(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/api/payments/orders");

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid orders response from server.");
      }

      setItems(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login");
      return;
    }

    loadItems();
  }, [navigate, loadItems]);

  const stats = useMemo(() => {
    const total = items.length;

    const successful = items.filter((item) =>
      ["paid", "completed", "success", "successful"].includes(
        String(item.status || "").toLowerCase()
      )
    ).length;

    const pending = items.filter((item) =>
      ["pending", "created", "processing"].includes(
        String(item.status || "").toLowerCase()
      )
    ).length;

    const failed = items.filter((item) =>
      ["failed", "cancelled", "canceled", "rejected"].includes(
        String(item.status || "").toLowerCase()
      )
    ).length;

    const totalValue = items.reduce(
      (sum, item) => sum + Number(item.fullAmount || 0),
      0
    );

    const successfulValue = items.reduce((sum, item) => {
      const status = String(item.status || "").toLowerCase();

      if (
        ["paid", "completed", "success", "successful"].includes(status)
      ) {
        return sum + Number(item.advanceAmount || 0);
      }

      return sum;
    }, 0);

    return {
      total,
      successful,
      pending,
      failed,
      totalValue,
      successfulValue,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((order) => {
      const status = String(order.status || "").toLowerCase();

      const matchesFilter =
        filter === "all" ||
        (filter === "successful" &&
          ["paid", "completed", "success", "successful"].includes(status)) ||
        (filter === "pending" &&
          ["pending", "created", "processing"].includes(status)) ||
        (filter === "failed" &&
          ["failed", "cancelled", "canceled", "rejected"].includes(status));

      const searchableText = [
        order.planName,
        order.billingCycle,
        order.customerName,
        order.customerEmail,
        order.customerPhone,
        order.razorpayOrderId,
        order.razorpayPaymentId,
        order.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesFilter && searchableText.includes(query);
    });
  }, [items, search, filter]);

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await API.delete(`/api/payments/orders/${id}`);

      setItems((previous) =>
        previous.filter((order) => order._id !== id)
      );

      setSuccess("Order deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this order. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="admin-orders-page">
      <Seo
        title="Orders & Payments | Admin"
        description="Manage customer orders and payment records."
        robots="noindex, nofollow"
      />

      <div className="admin-orders-container">
        <div className="admin-orders-header">
          <div>
            <span className="admin-orders-eyebrow">
              PAYMENT MANAGEMENT
            </span>
            <h1>Orders & Payments</h1>
            <p>
              Monitor customer orders, payment statuses and transaction
              details.
            </p>
          </div>

          <div className="admin-orders-header-actions">
            <button
              type="button"
              className="admin-orders-refresh"
              onClick={loadItems}
              disabled={loading}
            >
              <span className={loading ? "admin-orders-spin" : ""}>↻</span>
              Refresh
            </button>

            <Link to="/admin" className="admin-orders-back">
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="admin-orders-alert admin-orders-alert-error">
            <span>!</span>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="admin-orders-alert admin-orders-alert-success">
            <span>✓</span>
            <p>{success}</p>
            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              ×
            </button>
          </div>
        )}

        <div className="admin-orders-stats">
          <div className="admin-orders-stat-card">
            <div className="admin-orders-stat-icon total">▤</div>
            <div>
              <span>Total Orders</span>
              <strong>{stats.total}</strong>
              <small>All recorded orders</small>
            </div>
          </div>

          <div className="admin-orders-stat-card">
            <div className="admin-orders-stat-icon successful">✓</div>
            <div>
              <span>Successful</span>
              <strong>{stats.successful}</strong>
              <small>Successful payment statuses</small>
            </div>
          </div>

          <div className="admin-orders-stat-card">
            <div className="admin-orders-stat-icon pending">◷</div>
            <div>
              <span>Pending</span>
              <strong>{stats.pending}</strong>
              <small>Awaiting payment completion</small>
            </div>
          </div>

          <div className="admin-orders-stat-card">
            <div className="admin-orders-stat-icon failed">×</div>
            <div>
              <span>Failed</span>
              <strong>{stats.failed}</strong>
              <small>Failed or cancelled orders</small>
            </div>
          </div>
        </div>

        <div className="admin-orders-revenue">
          <div>
            <span>Total Order Value</span>
            <strong>{formatCurrency(stats.totalValue)}</strong>
            <small>Full amount across all orders</small>
          </div>

          <div>
            <span>Successful Advance Amount</span>
            <strong>{formatCurrency(stats.successfulValue)}</strong>
            <small>Advance amounts on successful orders only</small>
          </div>
        </div>

        <div className="admin-orders-toolbar">
          <div className="admin-orders-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search customer, plan, email or payment ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="admin-orders-filters">
            {[
              { value: "all", label: "All Orders" },
              { value: "successful", label: "Successful" },
              { value: "pending", label: "Pending" },
              { value: "failed", label: "Failed" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                className={filter === option.value ? "active" : ""}
                onClick={() => setFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-orders-results">
          <div>
            <h2>Order Records</h2>
            <p>
              Showing {filteredItems.length} of {items.length} orders
            </p>
          </div>
        </div>

        {loading ? (
          <div className="admin-orders-state">
            <div className="admin-orders-loader" />
            <h3>Loading orders...</h3>
            <p>Please wait while we retrieve payment records.</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="admin-orders-state">
            <div className="admin-orders-empty-icon">▤</div>
            <h3>
              {items.length === 0 ? "No orders yet" : "No matching orders"}
            </h3>
            <p>
              {items.length === 0
                ? "Customer orders will appear here after they are created."
                : "Try changing your search term or selected status filter."}
            </p>

            {(search || filter !== "all") && (
              <button
                type="button"
                className="admin-orders-clear"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
              >
                Clear Filters
              </button>
            )}

            {items.length === 0 && error && (
              <button
                type="button"
                className="admin-orders-clear"
                onClick={loadItems}
              >
                Try Again
              </button>
            )}
          </div>
        ) : (
          <div className="admin-orders-grid">
            {filteredItems.map((order) => (
              <article className="admin-order-card" key={order._id}>
                <div className="admin-order-card-top">
                  <div className="admin-order-plan">
                    <span className="admin-order-plan-icon">▤</span>
                    <div>
                      <h3>{order.planName || "Unnamed Plan"}</h3>
                      <span>
                        {order.billingCycle || "Billing cycle unavailable"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`admin-order-status ${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status || "Unknown"}
                  </span>
                </div>

                <div className="admin-order-customer">
                  <h4>Customer Details</h4>

                  <div className="admin-order-detail">
                    <span>Customer</span>
                    <strong>{order.customerName || "Not provided"}</strong>
                  </div>

                  <div className="admin-order-detail">
                    <span>Email</span>
                    <strong>
                      {order.customerEmail ? (
                        <a href={`mailto:${order.customerEmail}`}>
                          {order.customerEmail}
                        </a>
                      ) : (
                        "Not provided"
                      )}
                    </strong>
                  </div>

                  <div className="admin-order-detail">
                    <span>Phone</span>
                    <strong>
                      {order.customerPhone ? (
                        <a href={`tel:${order.customerPhone}`}>
                          {order.customerPhone}
                        </a>
                      ) : (
                        "Not provided"
                      )}
                    </strong>
                  </div>
                </div>

                <div className="admin-order-payment">
                  <h4>Payment Breakdown</h4>

                  <div className="admin-order-detail">
                    <span>Full Amount</span>
                    <strong>{formatCurrency(order.fullAmount)}</strong>
                  </div>

                  <div className="admin-order-detail">
                    <span>
                      Advance ({Number(order.advancePercent || 0)}%)
                    </span>
                    <strong className="admin-order-advance">
                      {formatCurrency(order.advanceAmount)}
                    </strong>
                  </div>
                </div>

                <div className="admin-order-transaction">
                  <h4>Transaction Details</h4>

                  <div className="admin-order-transaction-row">
                    <span>Razorpay Order ID</span>
                    <strong>{order.razorpayOrderId || "Unavailable"}</strong>
                  </div>

                  {order.razorpayPaymentId && (
                    <div className="admin-order-transaction-row">
                      <span>Payment ID</span>
                      <strong>{order.razorpayPaymentId}</strong>
                    </div>
                  )}

                  <div className="admin-order-transaction-row">
                    <span>Created</span>
                    <strong>{formatDate(order.createdAt)}</strong>
                  </div>
                </div>

                <div className="admin-order-card-footer">
                  <span>Order #{String(order._id || "").slice(-8)}</span>

                  <button
                    type="button"
                    className="admin-order-delete"
                    onClick={() => remove(order._id)}
                    disabled={deletingId === order._id}
                  >
                    {deletingId === order._id ? "Deleting..." : "Delete Order"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
