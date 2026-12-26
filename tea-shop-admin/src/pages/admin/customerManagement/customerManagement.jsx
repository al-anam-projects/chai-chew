
import { useEffect, useMemo, useState } from "react";
import {
    Users,
    UserPlus,
    Search,
    Eye,
    Pencil,
    KeyRound,
    UserCheck,
    UserX,
    Download,
    Phone,
    X,
    ChevronDown,
    RefreshCw,
    UsersRound,
    UserRound,
    CheckCircle2,
    Clock3,
    MoreHorizontal,
    Filter,
} from "lucide-react";
import * as XLSX from "xlsx";

import {
    createCustomer,
    getAllCustomers,
    updateCustomer,
    updateCustomerStatus,
    resetCustomerPin,
} from "../../../services/admin/customerService";

import styles from "./CustomerManagement.module.css";

const getCustomerList = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.customers)) return response.customers;
    if (Array.isArray(response?.data?.customers)) return response.data.customers;
    return [];
};

const getErrorMessage = (error) =>
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong.";

const CustomerManagement = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [modal, setModal] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const [form, setForm] = useState({
        customerName: "",
        phoneNumber: "",
        pinNumber: "",
    });

    const [newPin, setNewPin] = useState("");
    const [notification, setNotification] = useState({
        type: "",
        message: "",
    });

    const loadCustomers = async () => {
        try {
            setLoading(true);
            const response = await getAllCustomers();
            setCustomers(getCustomerList(response));
        } catch (error) {
            setNotification({
                type: "error",
                message: getErrorMessage(error),
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCustomers();
    }, []);

    const activeCount = customers.filter(
        (customer) => customer.active !== false
    ).length;

    const inactiveCount = customers.length - activeCount;

    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            const name = customer.customerName || "";
            const phone = customer.phoneNumber || "";

            const matchesSearch =
                name.toLowerCase().includes(search.toLowerCase()) ||
                phone.includes(search);

            const isActive = customer.active !== false;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && isActive) ||
                (statusFilter === "INACTIVE" && !isActive);

            return matchesSearch && matchesStatus;
        });
    }, [customers, search, statusFilter]);

    const showNotification = (type, message) => {
        setNotification({ type, message });
        window.setTimeout(() => {
            setNotification({ type: "", message: "" });
        }, 3500);
    };

    const openAddModal = () => {
        setSelectedCustomer(null);
        setForm({
            customerName: "",
            phoneNumber: "",
            pinNumber: "",
        });
        setModal("add");
    };

    const openEditModal = (customer) => {
        setSelectedCustomer(customer);
        setForm({
            customerName: customer.customerName || "",
            phoneNumber: customer.phoneNumber || "",
            pinNumber: "",
        });
        setModal("edit");
    };

    const openViewModal = (customer) => {
        setSelectedCustomer(customer);
        setModal("view");
    };

    const closeModal = () => {
        setModal("");
        setSelectedCustomer(null);
        setNewPin("");
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        if (name === "phoneNumber") {
            setForm((previous) => ({
                ...previous,
                phoneNumber: value.replace(/\D/g, "").slice(0, 10),
            }));
            return;
        }

        if (name === "pinNumber") {
            setForm((previous) => ({
                ...previous,
                pinNumber: value.replace(/\D/g, "").slice(0, 8),
            }));
            return;
        }

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSaveCustomer = async (event) => {
        event.preventDefault();

        if (!form.customerName.trim()) {
            showNotification("error", "Enter customer name.");
            return;
        }

        if (!/^\d{10}$/.test(form.phoneNumber)) {
            showNotification("error", "Enter a valid 10-digit phone number.");
            return;
        }

        if (modal === "add" && !/^\d{8}$/.test(form.pinNumber)) {
            showNotification("error", "PIN must contain exactly 8 digits.");
            return;
        }

        try {
            setSaving(true);

            if (modal === "add") {
                await createCustomer({
                    customerName: form.customerName.trim(),
                    phoneNumber: form.phoneNumber,
                    pinNumber: form.pinNumber,
                });

                showNotification("success", "Customer created successfully.");
            } else {
                await updateCustomer(selectedCustomer.id, {
                    customerName: form.customerName.trim(),
                    phoneNumber: form.phoneNumber,
                });

                showNotification("success", "Customer updated successfully.");
            }

            closeModal();
            await loadCustomers();
        } catch (error) {
            showNotification("error", getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (customer) => {
        const nextStatus = customer.active === false;

        const confirmed = window.confirm(
            `Are you sure you want to ${nextStatus ? "activate" : "deactivate"} ${customer.customerName}?`
        );

        if (!confirmed) return;

        try {
            await updateCustomerStatus(customer.id, nextStatus);
            showNotification(
                "success",
                `Customer ${nextStatus ? "activated" : "deactivated"} successfully.`
            );
            await loadCustomers();
        } catch (error) {
            showNotification("error", getErrorMessage(error));
        }
    };

    const handleResetPin = async (event) => {
        event.preventDefault();

        if (!/^\d{8}$/.test(newPin)) {
            showNotification("error", "New PIN must contain exactly 8 digits.");
            return;
        }

        try {
            setSaving(true);
            await resetCustomerPin(selectedCustomer.id, newPin);
            showNotification("success", "Customer PIN reset successfully.");
            closeModal();
        } catch (error) {
            showNotification("error", getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const exportExcel = () => {
        const rows = filteredCustomers.map((customer, index) => ({
            "S.No": index + 1,
            "Customer Name": customer.customerName || "",
            "Phone Number": customer.phoneNumber || "",
            Status: customer.active === false ? "Inactive" : "Active",
            "Created Date": customer.createdAt
                ? new Date(customer.createdAt).toLocaleDateString("en-IN")
                : "",
        }));

        const worksheet = XLSX.utils.json_to_sheet(rows);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Customers");

        XLSX.writeFile(
            workbook,
            `Chai-Chew-Customers-${new Date().toISOString().slice(0, 10)}.xlsx`
        );
    };

    const formatDate = (date) => {
        if (!date) return "—";

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return "—";

        return parsed.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <div className={styles.breadcrumb}>
                        Dashboard <span>/</span> Customers
                    </div>

                    <h1>Customer Management</h1>

                    <p>Manage your Chai Chew customers and their accounts.</p>
                </div>

                <div className={styles.headerActions}>
                    <button
                        type="button"
                        className={styles.exportButton}
                        onClick={exportExcel}
                    >
                        <Download size={17} />
                        Export Excel
                    </button>

                    <button
                        type="button"
                        className={styles.addButton}
                        onClick={openAddModal}
                    >
                        <UserPlus size={18} />
                        New Customer
                    </button>
                </div>
            </div>

            {notification.message && (
                <div
                    className={`${styles.notification} ${
                        notification.type === "error"
                            ? styles.notificationError
                            : styles.notificationSuccess
                    }`}
                >
                    {notification.type === "error" ? (
                        <X size={17} />
                    ) : (
                        <CheckCircle2 size={17} />
                    )}
                    {notification.message}
                    <button
                        type="button"
                        onClick={() =>
                            setNotification({ type: "", message: "" })
                        }
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={`${styles.statIcon} ${styles.totalIcon}`}>
                        <UsersRound size={21} />
                    </div>
                    <div>
                        <span>Total Customers</span>
                        <strong>{customers.length}</strong>
                        <small>All registered customers</small>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <div className={`${styles.statIcon} ${styles.activeIcon}`}>
                        <UserCheck size={21} />
                    </div>
                    <div>
                        <span>Active Customers</span>
                        <strong>{activeCount}</strong>
                        <small>Can access their account</small>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <div className={`${styles.statIcon} ${styles.inactiveIcon}`}>
                        <UserX size={21} />
                    </div>
                    <div>
                        <span>Inactive Customers</span>
                        <strong>{inactiveCount}</strong>
                        <small>Currently deactivated</small>
                    </div>
                </div>
            </div>

            <section className={styles.customerSection}>
                <div className={styles.sectionHeader}>
                    <div className={styles.sectionTitle}>
                        <div className={styles.sectionIcon}>
                            <Users size={19} />
                        </div>

                        <div>
                            <h2>All Customers</h2>
                            <p>Customer details and account status</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.viewAllButton}
                        onClick={() => {
                            setSearch("");
                            setStatusFilter("ALL");
                        }}
                    >
                        <Eye size={17} />
                        View All
                    </button>
                </div>

                <div className={styles.toolbar}>
                    <div className={styles.searchBox}>
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search name or phone number..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div className={styles.filterBox}>
                        <Filter size={16} />
                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>
                        <ChevronDown size={15} />
                    </div>

                    <button
                        type="button"
                        className={styles.refreshButton}
                        onClick={loadCustomers}
                        title="Refresh customers"
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>

                <div className={styles.tableInfo}>
                    <span>
                        Showing <strong>{filteredCustomers.length}</strong> of{" "}
                        <strong>{customers.length}</strong> customers
                    </span>
                    <span className={styles.scrollHint}>
                        Scroll to view more customers
                    </span>
                </div>

                <div className={styles.tableScroll}>
                    <table className={styles.customerTable}>
                        <thead>
                            <tr>
                                <th className={styles.numberColumn}>#</th>
                                <th>Customer</th>
                                <th>Phone Number</th>
                                <th>Joined Date</th>
                                <th>Status</th>
                                <th className={styles.actionColumn}>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className={styles.emptyCell}>
                                        <RefreshCw
                                            size={22}
                                            className={styles.spin}
                                        />
                                        <span>Loading customers...</span>
                                    </td>
                                </tr>
                            ) : filteredCustomers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className={styles.emptyCell}>
                                        <Users size={30} />
                                        <strong>No customers found</strong>
                                        <span>
                                            Try changing your search or filter.
                                        </span>
                                    </td>
                                </tr>
                            ) : (
                                filteredCustomers.map((customer, index) => (
                                    <tr key={customer.id}>
                                        <td className={styles.numberColumn}>
                                            {index + 1}
                                        </td>

                                        <td>
                                            <div className={styles.customerCell}>
                                                <div className={styles.avatar}>
                                                    {(customer.customerName || "C")
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>

                                                <div className={styles.customerIdentity}>
                                                    <strong>
                                                        {customer.customerName || "Unnamed"}
                                                    </strong>
                                                    <span>
                                                        Customer ID: #{customer.id}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className={styles.phoneCell}>
                                                <Phone size={14} />
                                                {customer.phoneNumber || "—"}
                                            </div>
                                        </td>

                                        <td className={styles.dateCell}>
                                            {formatDate(customer.createdAt)}
                                        </td>

                                        <td>
                                            <span
                                                className={`${styles.statusBadge} ${
                                                    customer.active === false
                                                        ? styles.inactiveBadge
                                                        : styles.activeBadge
                                                }`}
                                            >
                                                <span />
                                                {customer.active === false
                                                    ? "Inactive"
                                                    : "Active"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className={styles.rowActions}>
                                                <button
                                                    type="button"
                                                    title="View customer"
                                                    onClick={() =>
                                                        openViewModal(customer)
                                                    }
                                                >
                                                    <Eye size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    title="Edit customer"
                                                    onClick={() =>
                                                        openEditModal(customer)
                                                    }
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    title="Reset PIN"
                                                    onClick={() => {
                                                        setSelectedCustomer(customer);
                                                        setNewPin("");
                                                        setModal("pin");
                                                    }}
                                                >
                                                    <KeyRound size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    title={
                                                        customer.active === false
                                                            ? "Activate customer"
                                                            : "Deactivate customer"
                                                    }
                                                    className={
                                                        customer.active === false
                                                            ? styles.activateAction
                                                            : styles.deactivateAction
                                                    }
                                                    onClick={() =>
                                                        handleStatusChange(customer)
                                                    }
                                                >
                                                    {customer.active === false ? (
                                                        <UserCheck size={16} />
                                                    ) : (
                                                        <UserX size={16} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className={styles.tableFooter}>
                    <span>
                        <Users size={15} />
                        {filteredCustomers.length} customer records
                    </span>
                    <span>Chai Chew Customer Management</span>
                </div>
            </section>

            {modal && (
                <div
                    className={styles.modalOverlay}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <div>
                                <div className={styles.modalIcon}>
                                    {modal === "pin" ? (
                                        <KeyRound size={20} />
                                    ) : modal === "view" ? (
                                        <Eye size={20} />
                                    ) : modal === "edit" ? (
                                        <Pencil size={20} />
                                    ) : (
                                        <UserPlus size={20} />
                                    )}
                                </div>

                                <div>
                                    <h2>
                                        {modal === "add"
                                            ? "Add New Customer"
                                            : modal === "edit"
                                            ? "Edit Customer"
                                            : modal === "view"
                                            ? "Customer Details"
                                            : "Reset Customer PIN"}
                                    </h2>
                                    <p>
                                        {modal === "add"
                                            ? "Create a new customer account."
                                            : modal === "edit"
                                            ? "Update customer information."
                                            : modal === "view"
                                            ? "View registered customer information."
                                            : "Set a new 8-digit customer PIN."}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className={styles.closeButton}
                                onClick={closeModal}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {modal === "view" && selectedCustomer && (
                            <div className={styles.viewContent}>
                                <div className={styles.profileAvatar}>
                                    {(selectedCustomer.customerName || "C")
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <h3>{selectedCustomer.customerName}</h3>

                                <span
                                    className={`${styles.statusBadge} ${
                                        selectedCustomer.active === false
                                            ? styles.inactiveBadge
                                            : styles.activeBadge
                                    }`}
                                >
                                    <span />
                                    {selectedCustomer.active === false
                                        ? "Inactive"
                                        : "Active"}
                                </span>

                                <div className={styles.detailList}>
                                    <div>
                                        <span>Customer ID</span>
                                        <strong>#{selectedCustomer.id}</strong>
                                    </div>
                                    <div>
                                        <span>Phone Number</span>
                                        <strong>{selectedCustomer.phoneNumber}</strong>
                                    </div>
                                    <div>
                                        <span>Joined Date</span>
                                        <strong>
                                            {formatDate(selectedCustomer.createdAt)}
                                        </strong>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className={styles.modalPrimaryButton}
                                    onClick={closeModal}
                                >
                                    Close
                                </button>
                            </div>
                        )}

                        {(modal === "add" || modal === "edit") && (
                            <form
                                className={styles.modalForm}
                                onSubmit={handleSaveCustomer}
                            >
                                <label>
                                    Customer Name
                                    <input
                                        name="customerName"
                                        value={form.customerName}
                                        onChange={handleFormChange}
                                        placeholder="Enter customer name"
                                        maxLength={100}
                                        required
                                    />
                                </label>

                                <label>
                                    Phone Number
                                    <input
                                        name="phoneNumber"
                                        value={form.phoneNumber}
                                        onChange={handleFormChange}
                                        placeholder="10-digit mobile number"
                                        inputMode="numeric"
                                        maxLength={10}
                                        required
                                    />
                                </label>

                                {modal === "add" && (
                                    <label>
                                        Customer PIN
                                        <input
                                            name="pinNumber"
                                            type="password"
                                            value={form.pinNumber}
                                            onChange={handleFormChange}
                                            placeholder="Enter 8-digit PIN"
                                            inputMode="numeric"
                                            maxLength={8}
                                            required
                                        />
                                        <small>
                                            The PIN is securely stored as a hash.
                                        </small>
                                    </label>
                                )}

                                <div className={styles.modalActions}>
                                    <button
                                        type="button"
                                        className={styles.cancelButton}
                                        onClick={closeModal}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className={styles.modalPrimaryButton}
                                        disabled={saving}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : modal === "add"
                                            ? "Create Customer"
                                            : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        )}

                        {modal === "pin" && selectedCustomer && (
                            <form
                                className={styles.modalForm}
                                onSubmit={handleResetPin}
                            >
                                <div className={styles.pinCustomer}>
                                    <UserRound size={18} />
                                    <div>
                                        <strong>
                                            {selectedCustomer.customerName}
                                        </strong>
                                        <span>{selectedCustomer.phoneNumber}</span>
                                    </div>
                                </div>

                                <label>
                                    New 8-digit PIN
                                    <input
                                        type="password"
                                        value={newPin}
                                        onChange={(event) =>
                                            setNewPin(
                                                event.target.value
                                                    .replace(/\D/g, "")
                                                    .slice(0, 8)
                                            )
                                        }
                                        placeholder="Enter new PIN"
                                        inputMode="numeric"
                                        maxLength={8}
                                        required
                                    />
                                </label>

                                <div className={styles.modalActions}>
                                    <button
                                        type="button"
                                        className={styles.cancelButton}
                                        onClick={closeModal}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className={styles.modalPrimaryButton}
                                        disabled={saving}
                                    >
                                        {saving ? "Updating..." : "Reset PIN"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerManagement;
