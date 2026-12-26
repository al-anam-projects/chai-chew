
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    UserPlus, Users, Search, Eye, Trash2, X,
    ShieldCheck, Lock, Mail, Phone, CalendarDays,
    RefreshCw, KeyRound, UserCircle, AlertCircle,
    CheckCircle, EyeOff
} from "lucide-react";

import userManagementService from "../../../services/admin/userMangemnetService";
import styles from "./UserManagement.module.css";

function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const [activeModal, setActiveModal] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showPassword, setShowPassword] = useState(false);

    const [message, setMessage] = useState({ type: "", text: "" });
    const [fieldErrors, setFieldErrors] = useState({});

    const [newUser, setNewUser] = useState({
        fullName: "",
        email: "",
        password: "",
        phoneNumber: "",
        pinNumber: "",
        role: "SUBADMIN"
    });

    const [adminPassword, setAdminPassword] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [subAdminPassword, setSubAdminPassword] = useState({
        newPassword: "",
        confirmPassword: ""
    });

    const showMessage = (type, text) => {
        setMessage({ type, text });
    };

    const clearMessage = () => {
        setMessage({ type: "", text: "" });
    };

    const clearErrors = () => {
        setFieldErrors({});
    };

    const getErrorMessage = (error) => {
        const data = error.response?.data;

        if (typeof data === "string") return data;
        if (data?.message) return data.message;
        if (data?.error) return data.error;

        return "Something went wrong. Please try again.";
    };

    // LOAD USERS
    const loadUsers = useCallback(async () => {
        try {
            setLoading(true);

            const response = await userManagementService.getAllUsers();

            setUsers(Array.isArray(response) ? response : []);
        } catch (error) {
            console.error("Load users error:", error);
            showMessage("error", getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    // SEARCH AND FILTER
    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                user.fullName?.toLowerCase().includes(search) ||
                user.email?.toLowerCase().includes(search) ||
                user.phoneNumber?.includes(search);

            const matchesRole =
                roleFilter === "ALL" || user.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, searchTerm, roleFilter]);

    // RESET FORMS
    const resetAddUserForm = () => {
        setNewUser({
            fullName: "",
            email: "",
            password: "",
            phoneNumber: "",
            pinNumber: "",
            role: "SUBADMIN"
        });
    };

    const resetAdminPasswordForm = () => {
        setAdminPassword({
            oldPassword: "",
            newPassword: "",
            confirmPassword: ""
        });
    };

    const resetSubAdminPasswordForm = () => {
        setSubAdminPassword({
            newPassword: "",
            confirmPassword: ""
        });
    };

    const closeModal = () => {
        setActiveModal(null);
        setSelectedUser(null);
        setShowPassword(false);
        clearErrors();
        resetAddUserForm();
        resetAdminPasswordForm();
        resetSubAdminPasswordForm();
    };

    // ADD SUBADMIN
    const handleAddUser = async (event) => {
        event.preventDefault();
        clearErrors();
        clearMessage();

        const errors = {};

        if (newUser.fullName.trim().length < 2) {
            errors.fullName = "Enter a valid full name.";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUser.email)) {
            errors.email = "Enter a valid email address.";
        }

        if (newUser.password.length < 8) {
            errors.password = "Password must contain at least 8 characters.";
        }

        if (!/^\d{10}$/.test(newUser.phoneNumber)) {
            errors.phoneNumber = "Phone number must contain exactly 10 digits.";
        }

        if (!/^\d{4,8}$/.test(newUser.pinNumber)) {
            errors.pinNumber = "PIN must contain 4 to 8 digits.";
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        try {
            setSubmitting(true);

            await userManagementService.registerSubAdmin({
                ...newUser,
                fullName: newUser.fullName.trim(),
                email: newUser.email.trim(),
                role: "SUBADMIN"
            });

            closeModal();
            showMessage("success", "SUBADMIN account created successfully.");
            await loadUsers();
        } catch (error) {
            console.error("Add user error:", error);

            const errorText = getErrorMessage(error).toLowerCase();

            if (errorText.includes("email")) {
                setFieldErrors({ email: getErrorMessage(error) });
            } else if (errorText.includes("phone")) {
                setFieldErrors({ phoneNumber: getErrorMessage(error) });
            } else {
                showMessage("error", getErrorMessage(error));
            }
        } finally {
            setSubmitting(false);
        }
    };

    // VIEW USER DETAILS
    const handleViewUser = async (userId) => {
        try {
            clearMessage();
            clearErrors();

            const response = await userManagementService.getUserById(userId);

            setSelectedUser(response);
            setActiveModal("details");
        } catch (error) {
            showMessage("error", getErrorMessage(error));
        }
    };

    // DELETE SUBADMIN
    const handleDeleteUser = async (user) => {
        if (user.role === "ADMIN") {
            showMessage("error", "ADMIN accounts cannot be deleted.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete ${user.fullName}?`
        );

        if (!confirmed) return;

        try {
            clearMessage();

            await userManagementService.deleteSubAdmin(user.id);

            setSelectedUser(null);
            setActiveModal(null);

            showMessage("success", "User deleted successfully.");
            await loadUsers();
        } catch (error) {
            showMessage("error", getErrorMessage(error));
        }
    };

    // ADMIN CHANGES OWN PASSWORD
    const handleChangeAdminPassword = async (event) => {
        event.preventDefault();
        clearErrors();
        clearMessage();

        const errors = {};

        if (!adminPassword.oldPassword) {
            errors.oldPassword = "Enter your current password.";
        }

        if (!adminPassword.newPassword) {
            errors.newPassword = "Enter your new password.";
        } else if (adminPassword.newPassword.length < 8) {
            errors.newPassword = "Password must contain at least 8 characters.";
        } else if (
            adminPassword.newPassword === adminPassword.oldPassword
        ) {
            errors.newPassword = "New password cannot be the same as current password.";
        }

        if (!adminPassword.confirmPassword) {
            errors.confirmPassword = "Confirm your new password.";
        } else if (
            adminPassword.newPassword !== adminPassword.confirmPassword
        ) {
            errors.confirmPassword = "New password and confirmation do not match.";
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        try {
            setSubmitting(true);

            await userManagementService.changeMyPassword(
                adminPassword.oldPassword,
                adminPassword.newPassword
            );

            closeModal();
            showMessage("success", "Your password has been changed successfully.");
        } catch (error) {
            console.error("Admin password change error:", error);

            const errorText = getErrorMessage(error).toLowerCase();

            if (
                errorText.includes("current password") ||
                errorText.includes("old password") ||
                errorText.includes("incorrect") ||
                errorText.includes("invalid")
            ) {
                setFieldErrors({
                    oldPassword: "Current password is incorrect."
                });
            } else {
                showMessage("error", getErrorMessage(error));
            }
        } finally {
            setSubmitting(false);
        }
    };

    // CHANGE SUBADMIN PASSWORD
    const handleChangeSubAdminPassword = async (event) => {
        event.preventDefault();
        clearErrors();
        clearMessage();

        const errors = {};

        if (subAdminPassword.newPassword.length < 8) {
            errors.newPassword = "Password must contain at least 8 characters.";
        }

        if (!subAdminPassword.confirmPassword) {
            errors.confirmPassword = "Confirm the new password.";
        } else if (
            subAdminPassword.newPassword !== subAdminPassword.confirmPassword
        ) {
            errors.confirmPassword = "Passwords do not match.";
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        try {
            setSubmitting(true);

            await userManagementService.changeSubAdminPassword(
                selectedUser.id,
                subAdminPassword.newPassword
            );

            resetSubAdminPasswordForm();
            setActiveModal("details");

            showMessage("success", "SUBADMIN password changed successfully.");
        } catch (error) {
            showMessage("error", getErrorMessage(error));
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // REUSABLE FIELD ERROR
    const FieldError = ({ name }) => {
        if (!fieldErrors[name]) return null;

        return (
            <span className={styles.fieldError}>
                <AlertCircle size={13} />
                {fieldErrors[name]}
            </span>
        );
    };

    return (
        <div className={styles.page}>

            {/* HEADER */}
            <div className={styles.pageHeader}>
                <div>
                    <span className={styles.eyebrow}>ADMINISTRATION</span>
                    <h1>User Management</h1>
                    <p>Manage administrator and staff accounts.</p>
                </div>

                <div className={styles.headerActions}>
                    <button
                        className={styles.secondaryButton}
                        onClick={loadUsers}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        className={styles.primaryButton}
                        onClick={() => {
                            clearMessage();
                            clearErrors();
                            setActiveModal("add");
                        }}
                    >
                        <UserPlus size={18} />
                        Add Subadmin
                    </button>
                </div>
            </div>

            {/* ALERT */}
            {message.text && (
                <div className={`${styles.alert} ${
                    message.type === "success"
                        ? styles.successAlert
                        : styles.errorAlert
                }`}>
                    {message.type === "success"
                        ? <CheckCircle size={18} />
                        : <AlertCircle size={18} />}

                    <span>{message.text}</span>

                    <button onClick={clearMessage}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* SUMMARY */}
            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon}><Users size={21} /></div>
                    <div>
                        <span>Total Users</span>
                        <h2>{users.length}</h2>
                    </div>
                </div>

                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon}><ShieldCheck size={21} /></div>
                    <div>
                        <span>Administrators</span>
                        <h2>{users.filter(u => u.role === "ADMIN").length}</h2>
                    </div>
                </div>

                <div className={styles.summaryCard}>
                    <div className={styles.summaryIcon}><UserCircle size={21} /></div>
                    <div>
                        <span>Subadmins</span>
                        <h2>{users.filter(u => u.role === "SUBADMIN").length}</h2>
                    </div>
                </div>
            </div>

            {/* USERS TABLE */}
            <div className={styles.contentCard}>
                <div className={styles.tableHeader}>
                    <div>
                        <h2>All Users</h2>
                        <p>View and manage registered staff accounts.</p>
                    </div>

                    <div className={styles.filters}>
                        <div className={styles.searchBox}>
                            <Search size={17} />
                            <input
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <select
                            value={roleFilter}
                            onChange={e => setRoleFilter(e.target.value)}
                        >
                            <option value="ALL">All Roles</option>
                            <option value="ADMIN">Admin</option>
                            <option value="SUBADMIN">Subadmin</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className={styles.loadingState}>
                        <div className={styles.spinner}></div>
                        <p>Loading users...</p>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className={styles.emptyState}>
                        <Users size={38} />
                        <h3>No users found</h3>
                        <p>Try another search or add a new subadmin.</p>
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.userTable}>
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Contact</th>
                                    <th>Role</th>
                                    <th>Created Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map(user => (
                                    <tr key={user.id}>
                                        <td>
                                            <div className={styles.userInfo}>
                                                <div className={styles.avatar}>
                                                    {user.fullName?.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <strong>{user.fullName}</strong>
                                                    <span>ID: #{user.id}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className={styles.contactInfo}>
                                                <span><Mail size={14} />{user.email}</span>
                                                <span><Phone size={14} />{user.phoneNumber || "N/A"}</span>
                                            </div>
                                        </td>

                                        <td>
                                            <span className={
                                                user.role === "ADMIN"
                                                    ? styles.adminBadge
                                                    : styles.subadminBadge
                                            }>
                                                {user.role}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={styles.dateText}>
                                                <CalendarDays size={15} />
                                                {formatDate(user.createdAt)}
                                            </span>
                                        </td>

                                        <td>
                                            <div className={styles.actionButtons}>
                                                <button
                                                    className={styles.viewButton}
                                                    title="View details"
                                                    onClick={() => handleViewUser(user.id)}
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {user.role === "SUBADMIN" && (
                                                    <button
                                                        className={styles.deleteButton}
                                                        title="Delete user"
                                                        onClick={() => handleDeleteUser(user)}
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && (
                    <div className={styles.tableFooter}>
                        Showing {filteredUsers.length} of {users.length} users
                    </div>
                )}
            </div>

            {/* ADD SUBADMIN */}
            {activeModal === "add" && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <div>
                                <h2>Add Subadmin</h2>
                                <p>Create a new staff account.</p>
                            </div>
                            <button className={styles.closeButton} onClick={closeModal}>
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleAddUser}>
                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label>Full Name *</label>
                                    <input
                                        className={fieldErrors.fullName ? styles.inputError : ""}
                                        value={newUser.fullName}
                                        onChange={e => {
                                            setNewUser({ ...newUser, fullName: e.target.value });
                                            setFieldErrors(prev => ({ ...prev, fullName: "" }));
                                        }}
                                        placeholder="Enter full name"
                                    />
                                    <FieldError name="fullName" />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Email Address *</label>
                                    <input
                                        type="email"
                                        className={fieldErrors.email ? styles.inputError : ""}
                                        value={newUser.email}
                                        onChange={e => {
                                            setNewUser({ ...newUser, email: e.target.value });
                                            setFieldErrors(prev => ({ ...prev, email: "" }));
                                        }}
                                        placeholder="Enter email address"
                                    />
                                    <FieldError name="email" />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Phone Number *</label>
                                    <input
                                        className={fieldErrors.phoneNumber ? styles.inputError : ""}
                                        maxLength={10}
                                        value={newUser.phoneNumber}
                                        onChange={e => {
                                            setNewUser({
                                                ...newUser,
                                                phoneNumber: e.target.value.replace(/\D/g, "")
                                            });
                                            setFieldErrors(prev => ({ ...prev, phoneNumber: "" }));
                                        }}
                                        placeholder="10-digit phone number"
                                    />
                                    <FieldError name="phoneNumber" />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Login PIN *</label>
                                    <input
                                        type="password"
                                        className={fieldErrors.pinNumber ? styles.inputError : ""}
                                        maxLength={8}
                                        value={newUser.pinNumber}
                                        onChange={e => {
                                            setNewUser({
                                                ...newUser,
                                                pinNumber: e.target.value.replace(/\D/g, "")
                                            });
                                            setFieldErrors(prev => ({ ...prev, pinNumber: "" }));
                                        }}
                                        placeholder="4 to 8 digit PIN"
                                    />
                                    <FieldError name="pinNumber" />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Password *</label>
                                    <div className={styles.passwordInput}>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            className={fieldErrors.password ? styles.inputError : ""}
                                            value={newUser.password}
                                            onChange={e => {
                                                setNewUser({ ...newUser, password: e.target.value });
                                                setFieldErrors(prev => ({ ...prev, password: "" }));
                                            }}
                                            placeholder="Minimum 8 characters"
                                        />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)}>
                                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                        </button>
                                    </div>
                                    <FieldError name="password" />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Account Role</label>
                                    <input value="SUBADMIN" disabled />
                                </div>
                            </div>

                            <div className={styles.modalActions}>
                                <button type="button" className={styles.cancelButton} onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="submit" className={styles.primaryButton} disabled={submitting}>
                                    {submitting ? "Creating..." : "Create Account"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* USER DETAILS */}
            {activeModal === "details" && selectedUser && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <div>
                                <h2>User Details</h2>
                                <p>Account information and security.</p>
                            </div>
                            <button className={styles.closeButton} onClick={closeModal}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className={styles.profileHeader}>
                            <div className={styles.largeAvatar}>
                                {selectedUser.fullName?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h3>{selectedUser.fullName}</h3>
                                <span className={
                                    selectedUser.role === "ADMIN"
                                        ? styles.adminBadge
                                        : styles.subadminBadge
                                }>
                                    {selectedUser.role}
                                </span>
                            </div>
                        </div>

                        <div className={styles.detailsList}>
                            <div><Mail size={17} /><span>Email</span><strong>{selectedUser.email}</strong></div>
                            <div><Phone size={17} /><span>Phone</span><strong>{selectedUser.phoneNumber || "Not available"}</strong></div>
                            <div><CalendarDays size={17} /><span>Created</span><strong>{formatDate(selectedUser.createdAt)}</strong></div>
                            <div><UserCircle size={17} /><span>User ID</span><strong>#{selectedUser.id}</strong></div>
                        </div>

                        {selectedUser.role === "SUBADMIN" && (
                            <div className={styles.securitySection}>
                                <h3><Lock size={17} />Account Security</h3>

                                <button
                                    className={styles.secondaryButton}
                                    onClick={() => {
                                        clearErrors();
                                        resetSubAdminPasswordForm();
                                        setActiveModal("subadmin-password");
                                    }}
                                >
                                    <KeyRound size={17} />
                                    Change Subadmin Password
                                </button>

                                <button
                                    className={styles.dangerOutlineButton}
                                    onClick={() => handleDeleteUser(selectedUser)}
                                >
                                    <Trash2 size={17} />
                                    Delete This Account
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ADMIN CHANGE PASSWORD */}
            {activeModal === "admin-password" && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <div>
                                <h2>Change Admin Password</h2>
                                <p>Update your account password.</p>
                            </div>
                            <button className={styles.closeButton} onClick={closeModal}>
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleChangeAdminPassword}>
                            <div className={styles.formGroup}>
                                <label>Current Password *</label>
                                <input
                                    type="password"
                                    className={fieldErrors.oldPassword ? styles.inputError : ""}
                                    value={adminPassword.oldPassword}
                                    onChange={e => {
                                        setAdminPassword({ ...adminPassword, oldPassword: e.target.value });
                                        setFieldErrors(prev => ({ ...prev, oldPassword: "" }));
                                    }}
                                    placeholder="Enter current password"
                                />
                                <FieldError name="oldPassword" />
                            </div>

                            <div className={styles.formGroup}>
                                <label>New Password *</label>
                                <input
                                    type="password"
                                    className={fieldErrors.newPassword ? styles.inputError : ""}
                                    value={adminPassword.newPassword}
                                    onChange={e => {
                                        setAdminPassword({ ...adminPassword, newPassword: e.target.value });
                                        setFieldErrors(prev => ({ ...prev, newPassword: "" }));
                                    }}
                                    placeholder="Enter new password"
                                />
                                <FieldError name="newPassword" />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Confirm New Password *</label>
                                <input
                                    type="password"
                                    className={fieldErrors.confirmPassword ? styles.inputError : ""}
                                    value={adminPassword.confirmPassword}
                                    onChange={e => {
                                        setAdminPassword({ ...adminPassword, confirmPassword: e.target.value });
                                        setFieldErrors(prev => ({ ...prev, confirmPassword: "" }));
                                    }}
                                    placeholder="Confirm new password"
                                />
                                <FieldError name="confirmPassword" />
                            </div>

                            <div className={styles.modalActions}>
                                <button type="button" className={styles.cancelButton} onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="submit" className={styles.primaryButton} disabled={submitting}>
                                    {submitting ? "Updating..." : "Update Password"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* SUBADMIN CHANGE PASSWORD */}
            {activeModal === "subadmin-password" && selectedUser && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <div>
                                <h2>Change User Password</h2>
                                <p>Set a new password for {selectedUser.fullName}.</p>
                            </div>
                            <button className={styles.closeButton} onClick={closeModal}>
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleChangeSubAdminPassword}>
                            <div className={styles.formGroup}>
                                <label>New Password *</label>
                                <input
                                    type="password"
                                    className={fieldErrors.newPassword ? styles.inputError : ""}
                                    value={subAdminPassword.newPassword}
                                    onChange={e => {
                                        setSubAdminPassword({ ...subAdminPassword, newPassword: e.target.value });
                                        setFieldErrors(prev => ({ ...prev, newPassword: "" }));
                                    }}
                                    placeholder="Enter new password"
                                />
                                <FieldError name="newPassword" />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Confirm New Password *</label>
                                <input
                                    type="password"
                                    className={fieldErrors.confirmPassword ? styles.inputError : ""}
                                    value={subAdminPassword.confirmPassword}
                                    onChange={e => {
                                        setSubAdminPassword({ ...subAdminPassword, confirmPassword: e.target.value });
                                        setFieldErrors(prev => ({ ...prev, confirmPassword: "" }));
                                    }}
                                    placeholder="Confirm new password"
                                />
                                <FieldError name="confirmPassword" />
                            </div>

                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={() => {
                                        clearErrors();
                                        setActiveModal("details");
                                    }}
                                >
                                    Back
                                </button>

                                <button type="submit" className={styles.primaryButton} disabled={submitting}>
                                    {submitting ? "Updating..." : "Update Password"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ADMIN SECURITY */}
            <div className={styles.adminSecurityCard}>
                <div className={styles.securityIcon}>
                    <ShieldCheck size={22} />
                </div>

                <div>
                    <h3>Administrator Security</h3>
                    <p>Keep your administrator account secure by updating your password regularly.</p>
                </div>

                <button
                    className={styles.secondaryButton}
                    onClick={() => {
                        clearErrors();
                        clearMessage();
                        resetAdminPasswordForm();
                        setActiveModal("admin-password");
                    }}
                >
                    <KeyRound size={17} />
                    Change My Password
                </button>
            </div>
        </div>
    );
}

export default UserManagement;
