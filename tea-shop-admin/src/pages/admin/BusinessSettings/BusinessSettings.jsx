
import { useEffect, useRef, useState } from "react";
import {
    Building2,
    User,
    Phone,
    Mail,
    MapPin,
    FileText,
    ImagePlus,
    Trash2,
    Save,
    RefreshCw,
    Upload,
} from "lucide-react";

import styles from "./BusinessSettings.module.css";
import businessSettingsService from "../../../services/admin/businessSettingsService";

const initialForm = {
    businessName: "",
    ownerName: "",
    phone: "",
    alternatePhone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    gstNumber: "",
    currency: "INR",
    invoicePrefix: "TEA",
    billFooter: "",
};

const BusinessSettings = () => {
    const [form, setForm] = useState(initialForm);
    const [logoUrl, setLogoUrl] = useState("");
    const [logoFile, setLogoFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [deletingLogo, setDeletingLogo] = useState(false);
    const [isExisting, setIsExisting] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fileInputRef = useRef(null);

    useEffect(() => {
        loadBusinessSettings();
    }, []);

    const loadBusinessSettings = async () => {
        try {
            setLoading(true);
            setError("");

            const data =
                await businessSettingsService.getBusinessSettings();

            setForm({
                ...initialForm,
                ...data,
            });

            setLogoUrl(data.logoUrl || "");
            setIsExisting(Boolean(data.id));
        } catch (err) {
            if (err.response?.status === 404) {
                setForm(initialForm);
                setIsExisting(false);
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to load business settings."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSave = async (event) => {
        event.preventDefault();

        setError("");
        setMessage("");

        if (!form.businessName.trim()) {
            setError("Business name is required.");
            return;
        }

        if (!form.phone.trim()) {
            setError("Phone number is required.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ...form,
                businessName: form.businessName.trim(),
                ownerName: form.ownerName.trim(),
                phone: form.phone.trim(),
                alternatePhone: form.alternatePhone.trim(),
                email: form.email.trim(),
                address: form.address.trim(),
                city: form.city.trim(),
                state: form.state.trim(),
                pincode: form.pincode.trim(),
                gstNumber: form.gstNumber.trim(),
                invoicePrefix: form.invoicePrefix.trim(),
                billFooter: form.billFooter.trim(),
            };

            if (isExisting) {
                await businessSettingsService.updateBusinessSettings(
                    payload
                );
                setMessage("Business settings updated successfully.");
            } else {
                await businessSettingsService.createBusinessSettings(
                    payload
                );
                setIsExisting(true);
                setMessage("Business settings created successfully.");
            }

            await loadBusinessSettings();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save business settings."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleLogoSelect = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG or WEBP image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Logo image must be smaller than 5 MB.");
            event.target.value = "";
            return;
        }

        setError("");
        setMessage("");
        setLogoFile(file);
    };

    const handleLogoUpload = async () => {
        if (!logoFile) {
            setError("Please select a logo image first.");
            return;
        }

        try {
            setUploadingLogo(true);
            setError("");
            setMessage("");

            await businessSettingsService.uploadBusinessLogo(logoFile);

            setLogoFile(null);
            setMessage("Business logo uploaded successfully.");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            await loadBusinessSettings();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to upload business logo."
            );
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleLogoDelete = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to remove the business logo?"
        );

        if (!confirmed) return;

        try {
            setDeletingLogo(true);
            setError("");
            setMessage("");

            await businessSettingsService.deleteBusinessLogo();

            setLogoUrl("");
            setLogoFile(null);
            setMessage("Business logo removed successfully.");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to remove business logo."
            );
        } finally {
            setDeletingLogo(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.loading}>
                <RefreshCw className={styles.spin} size={24} />
                <p>Loading business settings...</p>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1>Business Settings</h1>
                    <p>
                        Manage your shop information, contact details
                        and invoice preferences.
                    </p>
                </div>

                <span className={styles.status}>
                    {isExisting ? "Business Configured" : "Setup Required"}
                </span>
            </div>

            {error && (
                <div className={styles.errorMessage}>
                    {error}
                </div>
            )}

            {message && (
                <div className={styles.successMessage}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSave}>
                {/* Business Information */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div className={styles.sectionIcon}>
                            <Building2 size={20} />
                        </div>
                        <div>
                            <h2>Business Information</h2>
                            <p>Basic information about your tea shop.</p>
                        </div>
                    </div>

                    <div className={styles.logoArea}>
                        <div className={styles.logoPreview}>
                            {logoFile ? (
                                <img
                                    src={URL.createObjectURL(logoFile)}
                                    alt="Selected business logo"
                                />
                            ) : logoUrl ? (
                                <img src={logoUrl} alt="Business logo" />
                            ) : (
                                <ImagePlus size={32} />
                            )}
                        </div>

                        <div className={styles.logoDetails}>
                            <h3>Business Logo</h3>
                            <p>JPG, PNG or WEBP. Maximum 5 MB.</p>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleLogoSelect}
                                className={styles.fileInput}
                            />

                            <div className={styles.logoActions}>
                                <button
                                    type="button"
                                    className={styles.secondaryButton}
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                >
                                    <Upload size={16} />
                                    Choose Image
                                </button>

                                {logoFile && (
                                    <button
                                        type="button"
                                        className={styles.primaryButton}
                                        onClick={handleLogoUpload}
                                        disabled={uploadingLogo}
                                    >
                                        {uploadingLogo
                                            ? "Uploading..."
                                            : "Upload Logo"}
                                    </button>
                                )}

                                {logoUrl && (
                                    <button
                                        type="button"
                                        className={styles.deleteButton}
                                        onClick={handleLogoDelete}
                                        disabled={deletingLogo}
                                    >
                                        <Trash2 size={16} />
                                        {deletingLogo ? "Removing..." : "Remove"}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className={styles.formGrid}>
                        <div className={styles.field}>
                            <label>Business Name *</label>
                            <input
                                name="businessName"
                                value={form.businessName}
                                onChange={handleChange}
                                placeholder="Enter business name"
                                required
                                maxLength={150}
                            />
                        </div>

                        <div className={styles.field}>
                            <label>Owner Name</label>
                            <input
                                name="ownerName"
                                value={form.ownerName}
                                onChange={handleChange}
                                placeholder="Enter owner name"
                            />
                        </div>
                    </div>
                </section>

                {/* Contact Information */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div className={styles.sectionIcon}>
                            <Phone size={20} />
                        </div>
                        <div>
                            <h2>Contact Information</h2>
                            <p>Phone and email details for your business.</p>
                        </div>
                    </div>

                    <div className={styles.formGrid}>
                        <div className={styles.field}>
                            <label>Primary Phone *</label>
                            <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                                required
                            />
                        </div>

                        <div className={styles.field}>
                            <label>Alternate Phone</label>
                            <input
                                type="tel"
                                name="alternatePhone"
                                value={form.alternatePhone}
                                onChange={handleChange}
                                placeholder="Enter alternate phone"
                            />
                        </div>

                        <div className={styles.field}>
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                            />
                        </div>
                    </div>
                </section>

                {/* Address */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div className={styles.sectionIcon}>
                            <MapPin size={20} />
                        </div>
                        <div>
                            <h2>Business Address</h2>
                            <p>Address details displayed on your bills.</p>
                        </div>
                    </div>

                    <div className={styles.formGrid}>
                        <div className={`${styles.field} ${styles.fullWidth}`}>
                            <label>Full Address</label>
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                placeholder="Enter full business address"
                                rows={3}
                            />
                        </div>

                        <div className={styles.field}>
                            <label>City</label>
                            <input
                                name="city"
                                value={form.city}
                                onChange={handleChange}
                                placeholder="Enter city"
                            />
                        </div>

                        <div className={styles.field}>
                            <label>State</label>
                            <input
                                name="state"
                                value={form.state}
                                onChange={handleChange}
                                placeholder="Enter state"
                            />
                        </div>

                        <div className={styles.field}>
                            <label>Pincode</label>
                            <input
                                name="pincode"
                                value={form.pincode}
                                onChange={handleChange}
                                placeholder="Enter pincode"
                                maxLength={6}
                            />
                        </div>
                    </div>
                </section>

                {/* Tax Information */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div className={styles.sectionIcon}>
                            <FileText size={20} />
                        </div>
                        <div>
                            <h2>Tax Information</h2>
                            <p>Business tax registration details.</p>
                        </div>
                    </div>

                    <div className={styles.formGrid}>
                        <div className={styles.field}>
                            <label>GST Number</label>
                            <input
                                name="gstNumber"
                                value={form.gstNumber}
                                onChange={handleChange}
                                placeholder="Enter GST number"
                                maxLength={15}
                            />
                        </div>
                    </div>
                </section>

                {/* Invoice Settings */}
                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div className={styles.sectionIcon}>
                            <FileText size={20} />
                        </div>
                        <div>
                            <h2>Invoice Settings</h2>
                            <p>Configure how your bills are generated.</p>
                        </div>
                    </div>

                    <div className={styles.formGrid}>
                        <div className={styles.field}>
                            <label>Currency</label>
                            <select
                                name="currency"
                                value={form.currency}
                                onChange={handleChange}
                            >
                                <option value="INR">
                                    INR - Indian Rupee
                                </option>
                            </select>
                        </div>

                        <div className={styles.field}>
                            <label>Invoice Prefix</label>
                            <input
                                name="invoicePrefix"
                                value={form.invoicePrefix}
                                onChange={handleChange}
                                placeholder="TEA"
                                maxLength={20}
                            />
                            <small>
                                Example: TEA-0001
                            </small>
                        </div>

                        <div className={`${styles.field} ${styles.fullWidth}`}>
                            <label>Bill Footer Message</label>
                            <textarea
                                name="billFooter"
                                value={form.billFooter}
                                onChange={handleChange}
                                placeholder="Example: Thank you! Visit again."
                                rows={3}
                            />
                        </div>
                    </div>
                </section>

                <div className={styles.formActions}>
                    <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={loadBusinessSettings}
                        disabled={saving}
                    >
                        <RefreshCw size={16} />
                        Reload
                    </button>

                    <button
                        type="submit"
                        className={styles.saveButton}
                        disabled={saving}
                    >
                        <Save size={17} />
                        {saving
                            ? "Saving..."
                            : isExisting
                                ? "Update Settings"
                                : "Save Settings"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default BusinessSettings;
