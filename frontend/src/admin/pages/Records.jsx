
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
} from "lucide-react";

import adminApi from "../services/adminApi";
import { tableConfig } from "../config/tableConfig";
import RecordForm from "../components/RecordForm";

export default function Records() {
    const { table } = useParams();
    const config = tableConfig[table];

    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);

    async function fetchRecords() {
        if (!config) {
            setRecords([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await adminApi.get(
                `/api/admin/data/${config.endpoint}`
            );

            const data = Array.isArray(response)
                ? response
                : response.data;

            if (!Array.isArray(data)) {
                throw new Error("Invalid records response.");
            }

            setRecords(data);
        } catch (err) {
            setError(err.message || "Unable to load records.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        setSearch("");
        setShowForm(false);
        setEditingRecord(null);
        fetchRecords();
    }, [table]);

    if (!config) {
        return (
            <div className="admin-card" style={{ padding: 24 }}>
                <h2>Table configuration not found</h2>
                <p className="admin-muted">
                    No configuration exists for: {table}
                </p>
            </div>
        );
    }

    function openAddForm() {
        setEditingRecord(null);
        setShowForm(true);
    }

    function openEditForm(record) {
        setEditingRecord(record);
        setShowForm(true);
    }


    async function handleSave(payload) {
        setSaving(true);

        try {
            if (editingRecord) {
                // Update existing record using PATCH
                await adminApi.patch(
                    `/api/admin/data/${config.endpoint}/${editingRecord[config.primaryKey]}`,
                    payload
                );
            } else {
                // Create new record using POST
                await adminApi.post(
                    `/api/admin/data/${config.endpoint}`,
                    payload
                );
            }

            setShowForm(false);
            setEditingRecord(null);

            await fetchRecords();
        } catch (error) {
            throw error;
        } finally {
            setSaving(false);
        }
    }


    async function handleDelete(record) {
        const id = record[config.primaryKey];

        if (id === undefined || id === null) {
            setError("Cannot delete this record: primary key is missing.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete this ${config.title} record (ID: ${id})? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setError("");

            await adminApi.delete(
                `/api/admin/data/${config.endpoint}/${id}`
            );

            await fetchRecords();
        } catch (err) {
            setError(err.message || "Unable to delete record.");
        }
    }

    const filteredRecords = records.filter((record) =>
        Object.values(record).some((value) =>
            String(value ?? "")
                .toLowerCase()
                .includes(search.toLowerCase())
        )
    );

    return (
        <div className="records-page">
            <div className="records-heading">
                <div>
                    <h2>{config.title}</h2>
                    <p>
                        Manage your {config.title.toLowerCase()} records.
                        {" "}{records.length} total records.
                    </p>
                </div>

                <button
                    className="admin-button"
                    onClick={openAddForm}
                >
                    <Plus size={18} />
                    Add New
                </button>
            </div>

            <div className="records-toolbar admin-card">
                <div className="records-search">
                    <Search size={18} />

                    <input
                        className="admin-input"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search records..."
                    />
                </div>

                <button
                    className="icon-button"
                    onClick={fetchRecords}
                    disabled={loading}
                    aria-label="Refresh records"
                >
                    <RefreshCw size={18} />
                </button>
            </div>

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            <div className="admin-card records-table-wrapper">
                {loading ? (
                    <p>Loading records...</p>
                ) : filteredRecords.length === 0 ? (
                    <p>No records found.</p>
                ) : (
                    <table className="records-table">
                        <thead>
                            <tr>
                                {Object.keys(filteredRecords[0]).map((key) => (
                                    <th key={key}>{key}</th>
                                ))}
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredRecords.map((record) => (
                                <tr key={record[config.primaryKey]}>
                                    {Object.keys(filteredRecords[0]).map((key) => (
                                        <td key={key}>
                                            {typeof record[key] === "boolean"
                                                ? record[key] ? "Yes" : "No"
                                                : String(record[key] ?? "-")}
                                        </td>
                                    ))}

                                    <td>
                                        <div className="record-actions">
                                            <button
                                                className="record-action edit"
                                                onClick={() => openEditForm(record)}
                                                title="Edit record"
                                                aria-label="Edit record"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                className="record-action delete"
                                                onClick={() => handleDelete(record)}
                                                title="Delete record"
                                                aria-label="Delete record"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {showForm && (
                <RecordForm
                    config={config}
                    record={editingRecord}
                    onClose={() => {
                        setShowForm(false);
                        setEditingRecord(null);
                    }}
                    onSubmit={handleSave}
                    saving={saving}
                />
            )}
        </div>
    );
}
