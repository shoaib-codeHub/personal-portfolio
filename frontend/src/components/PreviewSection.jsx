
import { Link } from "react-router-dom";
import "./PreviewSection.css";

function PreviewSection({
    eyebrow,
    title,
    description,
    to,
    linkText = "Explore More",
    children,
}) {
    return (
        <section className="preview-section">
            <div className="preview-heading">
                <div>
                    {eyebrow && (
                        <p className="preview-eyebrow">{eyebrow}</p>
                    )}
                    <h2>{title}</h2>
                    <p className="preview-description">{description}</p>
                </div>

                <Link to={to} className="preview-link">
                    {linkText} <span aria-hidden="true">↗</span>
                </Link>
            </div>

            <div className="preview-content">
                {children}
            </div>
        </section>
    );
}

export default PreviewSection;
