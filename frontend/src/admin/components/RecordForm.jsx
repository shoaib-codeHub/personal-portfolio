
import { useEffect, useState } from "react";
import { X } from "lucide-react";

function getInitialValues(fields, record) {
    return Object.fromEntries(
        fields.map((field) => {
            const value = record?.[field.name];

            return [
                field.name,
                field.type === "boolean"
                    ? Boolean(value)
                    : value ?? "",
            ];
        })
    );
}

export default function RecordForm({
    config,
    record,
    onClose,
    onSubmit,
    saving,
}) {
    const [formData, setFormData] = useState(() =>
        getInitialValues(config.fields, record)
    );

    const [error, setError] = useState("");

    useEffect(() => {
        setFormData(getInitialValues(config.fields, record));
        setError("");
    }, [config, record]);

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        for (const field of config.fields) {
            const value = formData[field.name];

            if (
                field.required &&
                (value === "" || value === null || value === undefined)
            ) {
                setError(`${field.label} is required.`);
                return;
            }
        }

        const payload = {};

        for (const field of config.fields) {
            const value = formData[field.name];

            if (field.type === "boolean") {
                payload[field.name] = Boolean(value);
            } else if (value === "") {
                payload[field.name] = null;
            } else if (field.type === "number") {
                const numberValue = Number(value);

                if (!Number.isFinite(numberValue)) {
                    setError(`${field.label} must be a valid number.`);
                    return;
                }

                payload[field.name] = numberValue;
            } else {
                payload[field.name] = value;
            }
        }

        try {
            await onSubmit(payload);
        } catch (err) {
            setError(err.message || "Unable to save record.");
        }
    }

    return (
        <div
            className="record-modal-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) {
                    onClose();
                }
            }}
        >
            <section
                className="record-modal admin-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="record-form-title"
            >
                <div className="record-modal-header">
                    <div>
                        <h2 id="record-form-title">
                            {record ? "Edit" : "Add"} {config.title}
                        </h2>
                        <p>
                            Enter the information below.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="icon-button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close form"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="record-form-grid">
                        {config.fields.map((field) => (
                            <div
                                className={`record-form-field ${
                                    field.type === "textarea"
                                        ? "full-width"
                                        : ""
                                }`}
                                key={field.name}
                            >
                                {field.type === "boolean" ? (
                                    <label className="record-checkbox-label">
                                        <input
                                            type="checkbox"
                                            name={field.name}
                                            checked={Boolean(formData[field.name])}
                                            onChange={handleChange}
                                        />
                                        {field.label}
                                    </label>
                                ) : (
                                    <>
                                        <label htmlFor={field.name}>
                                            {field.label}
                                            {field.required && (
                                                <span className="required-mark">
                                                    {" "}*
                                                </span>
                                            )}
                                        </label>

                                        {field.type === "textarea" ? (
                                            <textarea
                                                id={field.name}
                                                name={field.name}
                                                className="admin-input record-textarea"
                                                value={formData[field.name]}
                                                onChange={handleChange}
                                                required={field.required}
                                                rows={4}
                                            />
                                        ) : (
                                            <input
                                                id={field.name}
                                                name={field.name}
                                                type={field.type}
                                                className="admin-input"
                                                value={formData[field.name]}
                                                onChange={handleChange}
                                                required={field.required}
                                                step={
                                                    field.type === "number"
                                                        ? "any"
                                                        : undefined
                                                }
                                            />
                                        )}
                                    </>
                                )}
                            </div>
                        ))}
                    </div>

                    {error && (
                        <div className="dashboard-error">
                            {error}
                        </div>
                    )}

                    <div className="record-form-actions">
                        <button
                            type="button"
                            className="cancel-button"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="admin-button"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : record
                                    ? "Update Record"
                                    : "Create Record"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
