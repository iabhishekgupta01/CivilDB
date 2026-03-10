import React, { useState, useRef, useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import "../../styles/ReportIssue.css";
import { issueService } from "../../services/issueService";

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import iconRetina from "leaflet/dist/images/marker-icon-2x.png";
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: iconRetina, iconUrl: icon, shadowUrl: iconShadow });

const Icons = {
  Send: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
  AlertTriangle: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
  UploadCloud: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path><polyline points="16 16 12 12 8 16"></polyline></svg>,
  Camera: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>,
  Mic: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>,
  ArrowRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>,
  ArrowLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
};

const priorityMap = {
  Low: "low",
  Medium: "medium",
  High: "high",
  Critical: "critical"
};

const extractApiErrorMessage = (apiError, fallback = "Something went wrong.") => {
  if (!apiError) return fallback;

  const fieldErrors = apiError.details?.fieldErrors;
  if (fieldErrors && typeof fieldErrors === "object") {
    const firstField = Object.keys(fieldErrors).find(
      (key) => Array.isArray(fieldErrors[key]) && fieldErrors[key].length > 0
    );

    if (firstField) {
      const firstMessage = fieldErrors[firstField][0];
      return `${firstField}: ${firstMessage}`;
    }
  }

  return apiError.message || fallback;
};

const extractApiFieldErrors = (apiError) => {
  const fieldErrors = apiError?.details?.fieldErrors;
  if (!fieldErrors || typeof fieldErrors !== "object") return {};

  const normalized = {};
  Object.entries(fieldErrors).forEach(([key, messages]) => {
    if (Array.isArray(messages) && messages.length > 0) {
      normalized[key] = messages[0];
    }
  });

  return normalized;
};

const ProgressBar = ({ step }) => (
  <div className="progress-bar-container">
    <div className="progress-bar-track">
      <div className="progress-bar-fill" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
    </div>
    <div className="progress-steps">
      <span className={step >= 1 ? "active" : ""}>Details</span>
      <span className={step >= 2 ? "active" : ""}>Location</span>
      <span className={step >= 3 ? "active" : ""}>Evidence</span>
      <span className={step >= 4 ? "active" : ""}>Review</span>
    </div>
  </div>
);

const InteractiveMap = ({ location, setLocation }) => {
  const MapEvents = () => {
    useMapEvents({
      click(e) {
        setLocation((prev) => ({
          ...prev,
          lat: e.latlng.lat,
          lon: e.latlng.lng,
          source: "map"
        }));
      }
    });
    return null;
  };

  const position = useMemo(() => [location.lat, location.lon], [location.lat, location.lon]);

  return (
    <MapContainer center={position} zoom={15} scrollWheelZoom={false} className="interactive-map">
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <Marker position={position}></Marker>
      <MapEvents />
    </MapContainer>
  );
};

const DuplicateFoundModal = ({ issue, onUpvote, onCreateAnyway, actionLoading }) => (
  <div className="modal-backdrop">
    <div className="modal-content animate-in">
      <Icons.AlertTriangle />
      <h2>Similar Issue Found</h2>
      <p>An issue near this location already exists. You can upvote it or create a new issue anyway.</p>
      <div className="duplicate-card">
        <div className="duplicate-details">
          <h4>{issue?.title}</h4>
          <span>Category: {issue?.category || "Unknown"}</span>
          <span>Status: {issue?.status || "Unknown"}</span>
        </div>
      </div>
      <div className="modal-actions">
        <button onClick={onUpvote} className="btn-primary" disabled={actionLoading}>
          {actionLoading ? "Submitting..." : "Upvote Existing Issue"}
        </button>
        <button onClick={onCreateAnyway} className="btn-secondary" disabled={actionLoading}>
          Create New Issue Anyway
        </button>
      </div>
    </div>
  </div>
);

export default function ReportIssue({ onAddPost, onDone }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Roads & Infra",
    department: "Public Works",
    priority: "Medium"
  });
  const [location, setLocation] = useState({ lat: 22.7196, lon: 75.8577, accuracyM: null, source: "default" });
  const [images, setImages] = useState([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateIssue, setDuplicateIssue] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation((prev) => ({
          ...prev,
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          accuracyM: position.coords.accuracy,
          source: "gps"
        }));
      },
      () => {
        // Keep default/map location if permission is denied.
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  useEffect(() => {
    if (isCameraOpen) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: "environment" } })
        .then((stream) => {
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch(() => {
          setError("Camera access denied. You can still upload from gallery.");
          setIsCameraOpen(false);
        });
    } else if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    }
  }, [isCameraOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateStep = (currentStep) => {
    const nextErrors = {};

    if (currentStep === 1) {
      const title = form.title.trim();
      const description = form.description.trim();

      if (title.length < 5) nextErrors.title = "Title must be at least 5 characters.";
      if (description.length < 10) nextErrors.description = "Description must be at least 10 characters.";
      if (!form.category || form.category.trim().length < 2) nextErrors.category = "Please select a valid category.";
      if (!form.department || form.department.trim().length < 2) nextErrors.department = "Please select a valid department.";
    }

    if (currentStep === 2) {
      if (!Number.isFinite(location.lat) || !Number.isFinite(location.lon)) {
        nextErrors.location = "Please set a valid issue location.";
      }
    }

    if (currentStep === 3) {
      if (images.length === 0) nextErrors.images = "Please add at least one issue image.";
    }

    return nextErrors;
  };

  const handleNext = () => {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...stepErrors }));
      setError(Object.values(stepErrors)[0]);
      return;
    }

    setFieldErrors((prev) => ({
      ...prev,
      title: "",
      description: "",
      category: "",
      department: "",
      location: "",
      images: ""
    }));
    setError("");
    setStep((s) => s + 1);
  };

  const handleImageChange = (files) => {
    const nowIso = new Date().toISOString();
    const filesArray = Array.from(files).map((file) => ({
      blob: file,
      preview: URL.createObjectURL(file),
      captureMode: "file_upload",
      deviceCapturedAt: nowIso
    }));

    setImages((prev) => [...prev, ...filesArray].slice(0, 3));
    setFieldErrors((prev) => ({ ...prev, images: "" }));
  };

  const removeImage = (index) => {
    setImages((prev) => {
      const removed = prev[index];
      if (removed?.preview) URL.revokeObjectURL(removed.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current || !location.lat) {
      setError("Location data unavailable. Set a location on map first.");
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const coords = `Lat: ${location.lat.toFixed(5)}, Lon: ${location.lon.toFixed(5)}`;
    const timestamp = new Date().toISOString();
    context.font = "bold 24px Inter, sans-serif";
    context.fillStyle = "rgba(255, 255, 255, 0.95)";
    context.shadowColor = "black";
    context.shadowBlur = 7;
    context.fillText(coords, 20, canvas.height - 50);
    context.fillText(timestamp, 20, canvas.height - 20);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const newImage = {
          blob,
          preview: URL.createObjectURL(blob),
          captureMode: "live_camera",
          deviceCapturedAt: timestamp
        };
        setImages((prev) => [...prev, newImage].slice(0, 3));
        setFieldErrors((prev) => ({ ...prev, images: "" }));
      },
      "image/jpeg",
      0.9
    );

    setIsCameraOpen(false);
  };

  const buildCreatePayload = (mediaIds, captureContext) => ({
    title: form.title.trim(),
    description: form.description.trim(),
    category: form.category,
    department: form.department,
    priority: priorityMap[form.priority] || "medium",
    location: {
      lat: location.lat,
      lon: location.lon,
      accuracyM: location.accuracyM || undefined
    },
    mediaIds,
    captureContext
  });

  const finalizeSubmission = async () => {
    const submissionErrors = {
      ...validateStep(1),
      ...validateStep(2),
      ...validateStep(3)
    };

    if (Object.keys(submissionErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...submissionErrors }));
      setError(Object.values(submissionErrors)[0]);
      return;
    }

    setFieldErrors({});
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const capture = await issueService.createCaptureSession();
      const captureSessionId = capture.captureSessionId;
      const nonce = capture.nonce;

      const uploadedMedia = [];

      for (const image of images) {
        const uploadResult = await issueService.uploadIssuePhoto({
          file: image.blob,
          captureSessionId,
          nonce,
          captureMode: image.captureMode,
          latitude: location.lat,
          longitude: location.lon,
          accuracyM: location.accuracyM,
          deviceCapturedAt: image.deviceCapturedAt
        });

        uploadedMedia.push(uploadResult.media.id);
      }

      const issuePayload = buildCreatePayload(uploadedMedia, { captureSessionId, nonce });
      const issueResult = await issueService.createIssue(issuePayload);

      const createdIssue = issueResult.issue;

      if (onAddPost) {
        onAddPost({
          id: createdIssue._id,
          title: createdIssue.title,
          description: createdIssue.description,
          category: createdIssue.category,
          status: createdIssue.status,
          timestamp: "Just now",
          location: `${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}`
        });
      }

      setSuccess("Issue submitted successfully.");
      setStep(1);
      setForm({
        title: "",
        description: "",
        category: "Roads & Infra",
        department: "Public Works",
        priority: "Medium"
      });
      setImages((prev) => {
        prev.forEach((img) => img.preview && URL.revokeObjectURL(img.preview));
        return [];
      });
      setDuplicateIssue(null);

      if (onDone) onDone();
    } catch (apiError) {
      const apiFieldErrors = extractApiFieldErrors(apiError);
      if (Object.keys(apiFieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...apiFieldErrors }));
      }
      setError(extractApiErrorMessage(apiError, "Failed to submit issue."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const checkForDuplicates = async () => {
    setIsChecking(true);
    setError("");
    setSuccess("");

    try {
      const data = await issueService.findDuplicates({
        lat: location.lat,
        lon: location.lon,
        category: form.category,
        radiusM: 100
      });

      const duplicates = data.duplicates || [];

      if (duplicates.length > 0) {
        setDuplicateIssue(duplicates[0]);
      } else {
        await finalizeSubmission();
      }
    } catch (apiError) {
      setError(extractApiErrorMessage(apiError, "Unable to check duplicate issues."));
    } finally {
      setIsChecking(false);
    }
  };

  const handleUpvote = async () => {
    if (!duplicateIssue) return;

    setIsSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await issueService.upvoteIssue(duplicateIssue._id || duplicateIssue.id);
      setSuccess("Existing issue upvoted successfully.");
      setDuplicateIssue(null);
      if (onDone) onDone();
    } catch (apiError) {
      setError(extractApiErrorMessage(apiError, "Unable to upvote existing issue."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="report-issue-container">
        <form className="report-issue-form" onSubmit={(e) => e.preventDefault()}>
          <ProgressBar step={step} />

          {error ? <div className="report-feedback report-feedback-error">{error}</div> : null}
          {success ? <div className="report-feedback report-feedback-success">{success}</div> : null}

          <div className="form-steps-container">
            {step === 1 && (
              <div className="animate-in">
                <div className="form-group animate-in delay-1">
                  <label>Title</label>
                  <input
                    name="title"
                    type="text"
                    className={`form-input ${fieldErrors.title ? "error" : ""}`}
                    placeholder="e.g., Large pothole on MG Road"
                    value={form.title}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.title ? <p className="field-error">{fieldErrors.title}</p> : null}
                </div>
                <div className="form-group animate-in delay-2">
                  <label>Description</label>
                  <textarea
                    name="description"
                    rows="4"
                    className={`form-input ${fieldErrors.description ? "error" : ""}`}
                    placeholder="Provide details like landmark, potential risk..."
                    value={form.description}
                    onChange={handleChange}
                    required
                  ></textarea>
                  {fieldErrors.description ? <p className="field-error">{fieldErrors.description}</p> : null}
                </div>
                <div className="form-group-row animate-in delay-3">
                  <div className="form-group">
                    <label>Issue Type</label>
                    <select
                      name="category"
                      className={`form-input ${fieldErrors.category ? "error" : ""}`}
                      value={form.category}
                      onChange={handleChange}
                    >
                      <option>Roads & Infra</option>
                      <option>Water Supply</option>
                      <option>Electricity</option>
                    </select>
                    {fieldErrors.category ? <p className="field-error">{fieldErrors.category}</p> : null}
                  </div>
                  <div className="form-group">
                    <label>Assign Department</label>
                    <select
                      name="department"
                      className={`form-input ${fieldErrors.department ? "error" : ""}`}
                      value={form.department}
                      onChange={handleChange}
                    >
                      <option>Public Works</option>
                      <option>Water Dept.</option>
                      <option>Electric Dept.</option>
                    </select>
                    {fieldErrors.department ? <p className="field-error">{fieldErrors.department}</p> : null}
                  </div>
                </div>
                <div className="form-group animate-in delay-4">
                  <label>Set Priority</label>
                  <div className="priority-control">
                    {["Low", "Medium", "High", "Critical"].map((level) => (
                      <label key={level} className={`priority-option ${form.priority === level ? "selected" : ""}`}>
                        <input type="radio" name="priority" value={level} checked={form.priority === level} onChange={handleChange} />
                        {level}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in">
                <p className="form-step-subtitle animate-in delay-1">
                  Click map to set exact location. Current source: {location.source.toUpperCase()}
                </p>
                <div className="animate-in delay-2">
                  <div className={fieldErrors.location ? "map-wrapper error" : "map-wrapper"}>
                    <InteractiveMap location={location} setLocation={setLocation} />
                  </div>
                </div>
                {fieldErrors.location ? <p className="field-error">{fieldErrors.location}</p> : null}
              </div>
            )}

            {step === 3 && (
              <div className="animate-in">
                <div className="evidence-buttons animate-in delay-1">
                  <button type="button" className="media-btn" onClick={() => setIsCameraOpen(true)}>
                    <Icons.Camera /> Capture Photo
                  </button>
                  <label className="media-btn">
                    <Icons.UploadCloud /> Upload Media
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleImageChange(e.target.files)}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>

                <div className={`image-preview-grid animate-in delay-2 ${fieldErrors.images ? "error" : ""}`}>
                  {images.map((image, index) => (
                    <div key={index} className="image-preview-item">
                      <img src={image.preview} alt={`preview ${index}`} />
                      <button type="button" onClick={() => removeImage(index)}>
                        <Icons.X />
                      </button>
                    </div>
                  ))}
                </div>
                {fieldErrors.images ? <p className="field-error">{fieldErrors.images}</p> : null}

                <div className="form-group animate-in delay-3">
                  <button type="button" className="voice-btn record" disabled>
                    <Icons.Mic /> Add Voice Note (Coming Soon)
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-in review-step">
                <h3 className="animate-in delay-1">Review Your Report</h3>
                <div className="review-item animate-in delay-2">
                  <strong>Title:</strong>
                  <p>{form.title}</p>
                </div>
                <div className="review-item animate-in delay-3">
                  <strong>Location:</strong>
                  <p>{`Lat: ${location.lat.toFixed(5)}, Lon: ${location.lon.toFixed(5)}${location.accuracyM ? ` (±${Math.round(location.accuracyM)}m)` : ""}`}</p>
                </div>
                <div className="review-item animate-in delay-4">
                  <strong>Images:</strong>
                  <div className="review-image-grid">
                    {images.map((img, i) => (
                      <img key={i} src={img.preview} alt={`review ${i}`} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="form-navigation">
            {step > 1 && (
              <button type="button" className="btn-secondary" onClick={() => setStep((s) => s - 1)} disabled={isSubmitting || isChecking}>
                <Icons.ArrowLeft /> Back
              </button>
            )}
            {step < 4 && (
              <button type="button" className="btn-primary" onClick={handleNext} disabled={isSubmitting || isChecking}>
                Next <Icons.ArrowRight />
              </button>
            )}
            {step === 4 && (
              <button type="button" className="btn-primary" onClick={checkForDuplicates} disabled={isChecking || isSubmitting}>
                {isChecking ? "Checking duplicates..." : isSubmitting ? "Submitting..." : <><Icons.Send /> Submit Issue</>}
              </button>
            )}
          </div>
        </form>
      </div>

      {isCameraOpen && (
        <div className="camera-modal">
          <video ref={videoRef} autoPlay playsInline className="camera-feed"></video>
          <div className="camera-overlay">
            <button type="button" className="capture-btn" onClick={handleCapture}>
              <Icons.Camera />
            </button>
            <button type="button" className="close-camera-btn" onClick={() => setIsCameraOpen(false)}>
              <Icons.X />
            </button>
          </div>
        </div>
      )}

      {duplicateIssue && (
        <DuplicateFoundModal
          issue={duplicateIssue}
          onUpvote={handleUpvote}
          onCreateAnyway={() => {
            setDuplicateIssue(null);
            finalizeSubmission();
          }}
          actionLoading={isSubmitting}
        />
      )}

      <canvas ref={canvasRef} style={{ display: "none" }}></canvas>
    </>
  );
}
