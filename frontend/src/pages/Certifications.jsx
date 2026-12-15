import { useEffect, useMemo, useState } from "react";
import {
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiExternalLink,
  FiFileText,
  FiFilter,
  FiSearch,
  FiShield,
  FiStar,
  FiX,
} from "react-icons/fi";
import "./Certifications.css";

// Set VITE_API_URL in frontend/.env if your backend uses another URL/port.
// Example: VITE_API_URL=http://localhost:5000
const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  const contentType = response.headers.get("content-type") || "";

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Request failed (${response.status}) for ${url}. ${
        body.trim().startsWith("<")
          ? "The server returned HTML instead of JSON. Check the API URL, backend port, and route."
          : body.slice(0, 180)
      }`
    );
  }

  if (!contentType.toLowerCase().includes("application/json")) {
    const body = await response.text();
    throw new Error(
      `Expected JSON from ${url}, but received ${contentType || "an unknown content type"}. ${
        body.trim().startsWith("<")
          ? "The response is HTML. Make sure the request reaches your Express backend, not the Vite frontend server."
          : body.slice(0, 180)
      }`
    );
  }

  return response.json();
}

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(`${value}`.slice(0, 10) + "T00:00:00");
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getResumeLink = (resume) => {
  const url = resume?.file_url || "";
  if (!url) return "";
  if (url.includes("drive.google.com/file/d/") && url.includes("/view")) {
    return url.replace("/view", "/preview");
  }
  return url;
};

function ResumeCard({ resume, index }) {
  const fileUrl = getResumeLink(resume);

  return (
    <article
      className="credential-card resume-card"
      style={{ "--card-index": index }}
    >
      <div className="credential-card-topline">
        <span className="credential-icon resume-icon"><FiFileText /></span>
        {resume.is_primary && (
          <span className="credential-badge credential-badge-gold">
            <FiStar /> Primary resume
          </span>
        )}
      </div>

      <div className="credential-card-copy">
        <p className="credential-eyebrow">PROFESSIONAL DOCUMENT</p>
        <h3>{resume.title || "Resume"}</h3>
        <p className="credential-description">
          {resume.description || "Professional resume and career overview."}
        </p>
      </div>

      <div className="resume-details">
        {resume.version && <span><FiShield /> Version {resume.version}</span>}
        {resume.file_type && <span><FiFileText /> PDF document</span>}
      </div>

      <div className="credential-card-footer">
        <span className="credential-status"><i /> Available</span>
        {fileUrl ? (
          <a
            className="credential-action credential-action-primary"
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${resume.title || "resume"}`}
          >
            View resume <FiExternalLink />
          </a>
        ) : (
          <span className="credential-action credential-action-disabled">File unavailable</span>
        )}
      </div>
    </article>
  );
}

function CertificationCard({ certificate, index }) {
  const credentialUrl = certificate.credential_url;
  const hasCredential = Boolean(credentialUrl);

  return (
    <article
      className="credential-card certification-card"
      style={{ "--card-index": index }}
    >
      <div className="credential-card-topline">
        <span className="credential-icon certificate-icon"><FiAward /></span>
        {certificate.is_featured && (
          <span className="credential-badge credential-badge-gold">
            <FiStar /> Featured
          </span>
        )}
      </div>

      <div className="credential-card-copy">
        <p className="credential-eyebrow">{certificate.issuer || "CERTIFICATION"}</p>
        <h3>{certificate.title}</h3>
        <p className="credential-description">
          {certificate.description || "Professional learning and skills development."}
        </p>
      </div>

      <div className="certificate-details">
        {certificate.issue_date && (
          <span><FiCalendar /> Issued {formatDate(certificate.issue_date)}</span>
        )}
        {certificate.credential_id && (
          <span className="credential-id" title={certificate.credential_id}>
            <FiShield /> ID: {certificate.credential_id}
          </span>
        )}
      </div>

      <div className="credential-card-footer">
        <span className="credential-status"><i /> Verified details</span>
        {hasCredential ? (
          <a
            className="credential-action credential-action-primary"
            href={credentialUrl}
            target="_blank"
            rel="noreferrer"
          >
            View credential <FiExternalLink />
          </a>
        ) : (
          <span className="credential-action credential-action-disabled">No credential link</span>
        )}
      </div>
    </article>
  );
}

export default function Certifications() {
  const [certifications, setCertifications] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCredentials() {
      setLoading(true);
      setError("");
      try {
        const [certPayload, resumePayload] = await Promise.all([
          fetchJson(`${API_BASE}/api/certificates`, { signal: controller.signal }),
          fetchJson(`${API_BASE}/api/resume`, { signal: controller.signal }),
        ]);

        const extract = (payload) => {
          if (Array.isArray(payload)) return payload;
          if (Array.isArray(payload?.data)) return payload.data;
          if (Array.isArray(payload?.data?.data)) return payload.data.data;
          return [];
        };

        setCertifications(extract(certPayload).filter((item) => item.is_active !== false));
        setResumes(extract(resumePayload).filter((item) => item.is_active !== false));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load credentials.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadCredentials();
    return () => controller.abort();
  }, []);

  const filteredCertifications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return certifications.filter((item) => {
      const matchesQuery = !query || [
        item.title,
        item.issuer,
        item.description,
        item.credential_id,
      ].some((value) => String(value || "").toLowerCase().includes(query));
      return matchesQuery;
    });
  }, [certifications, search]);

  const filteredResumes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return resumes.filter((item) => !query || [
      item.title,
      item.file_name,
      item.version,
      item.description,
    ].some((value) => String(value || "").toLowerCase().includes(query)));
  }, [resumes, search]);

  const visibleCertificates = activeTab === "resumes" ? [] : filteredCertifications;
  const visibleResumes = activeTab === "certifications" ? [] : filteredResumes;

  return (
    <main className="credentials-page">
      <section className="credentials-hero">
        <div className="credentials-hero-grain" aria-hidden="true" />
        <div className="credentials-shell credentials-hero-layout">
          <div className="credentials-hero-copy">
            <p className="credentials-kicker"><span /> THE PEREGRINE ARCHIVE</p>
            <h1>Proof of work.<br /><span>Built to grow.</span></h1>
            <p className="credentials-intro">
              A collection of professional credentials, learning milestones, and
              the resume that brings my development journey together.
            </p>
            <a className="credentials-hero-link" href="#credential-library">
              Explore credentials <span aria-hidden="true">↘</span>
            </a>
          </div>

          <aside className="credentials-hero-panel">
            <div className="hero-panel-heading">
              <span className="hero-panel-emblem"><FiAward /></span>
              <span>CAREER ARCHIVE</span>
            </div>
            <div className="hero-stat-grid">
              <div><strong>{certifications.length}</strong><span>Certificates</span></div>
              <div><strong>{resumes.length}</strong><span>Resume files</span></div>
            </div>
            <div className="hero-panel-rule" />
            <p><FiCheckCircle /> Learning, practice, and progress — documented.</p>
            <div className="hero-panel-corner" aria-hidden="true" />
          </aside>
        </div>
        <div className="credentials-hero-bottom" aria-hidden="true"><span /></div>
      </section>

      <section className="credentials-library credentials-shell" id="credential-library">
        <div className="credentials-section-heading">
          <div>
            <p className="credentials-kicker"><span /> THE COLLECTION</p>
            <h2>Credentials & <span>resume</span></h2>
            <p className="credentials-section-description">
              Browse certifications and open the latest resume when you need it.
            </p>
          </div>
          <div className="credentials-total">
            <strong>{certifications.length + resumes.length}</strong>
            <span>total documents</span>
          </div>
        </div>

        <div className="credentials-toolbar">
          <div className="credentials-tabs" role="tablist" aria-label="Credential type">
            {[
              { id: "all", label: "All documents" },
              { id: "certifications", label: "Certifications" },
              { id: "resumes", label: "Resumes" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={activeTab === tab.id ? "is-active" : ""}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <label className="credentials-search">
            <FiSearch aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search documents..."
              aria-label="Search credentials and resumes"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                <FiX />
              </button>
            )}
          </label>
        </div>

        {loading ? (
          <div className="credentials-state"><span className="credentials-spinner" />Loading credentials...</div>
        ) : error ? (
          <div className="credentials-state credentials-error">
            <FiFilter />
            <p>{error}</p>
            <small>Expected endpoints: GET /api/certificates and GET /api/resume.</small>
          </div>
        ) : (
          <>
            {visibleResumes.length > 0 && (
              <section className="credentials-group" aria-label="Resumes">
                {activeTab === "all" && <h3 className="credentials-group-title"><FiFileText /> Resumes <span>{visibleResumes.length}</span></h3>}
                <div className="credentials-grid">
                  {visibleResumes.map((resume, index) => (
                    <ResumeCard key={resume.id ?? resume.file_url ?? index} resume={resume} index={index} />
                  ))}
                </div>
              </section>
            )}

            {visibleCertificates.length > 0 && (
              <section className="credentials-group" aria-label="Certifications">
                {activeTab === "all" && <h3 className="credentials-group-title"><FiAward /> Certifications <span>{visibleCertificates.length}</span></h3>}
                <div className="credentials-grid">
                  {visibleCertificates.map((certificate, index) => (
                    <CertificationCard key={certificate.id ?? `${certificate.title}-${index}`} certificate={certificate} index={index} />
                  ))}
                </div>
              </section>
            )}

            {!visibleResumes.length && !visibleCertificates.length && (
              <div className="credentials-empty">
                <FiBookOpen />
                <h3>No documents found</h3>
                <p>Try another search term or choose a different category.</p>
              </div>
            )}
          </>
        )}
      </section>

      <section className="credentials-cta">
        <div className="credentials-cta-inner">
          <p className="credentials-kicker"><span /> ALWAYS IN PROGRESS</p>
          <h2>Learn it. Build it.<br /><span>Prove it.</span></h2>
          <p>Each certificate represents a step forward. Each project turns that learning into practice.</p>
        </div>
      </section>
    </main>
  );
}
