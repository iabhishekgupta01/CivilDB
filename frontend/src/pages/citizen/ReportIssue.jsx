import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Import the final, advanced CSS file
import '../../styles/ReportIssue.css';

// --- BROWSER-SAFE LEAFLET ICON FIX ---
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: iconRetina, iconUrl: icon, shadowUrl: iconShadow });

// --- INLINE SVG ICONS ---
const Icons = {
  Send: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
  AlertTriangle: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
  UploadCloud: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path><polyline points="16 16 12 12 8 16"></polyline></svg>,
  Camera: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>,
  Mic: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>,
  ArrowRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>,
  ArrowLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>,
};

// --- DUMMY DATA FOR DUPLICATE CHECK ---
const DUMMY_EXISTING_ISSUES = [
  { id: 101, title: 'Deep pothole on main road', category: 'Roads & Infra', lat: 22.7196, lon: 75.8577, imageUrl: 'https://images.unsplash.com/photo-1593954358049-5c141154f428?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080' }
];

// --- HELPER COMPONENTS ---
const ProgressBar = ({ step }) => (
    <div className="progress-bar-container">
        <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
        </div>
        <div className="progress-steps">
            <span className={step >= 1 ? 'active' : ''}>Details</span>
            <span className={step >= 2 ? 'active' : ''}>Location</span>
            <span className={step >= 3 ? 'active' : ''}>Evidence</span>
            <span className={step >= 4 ? 'active' : ''}>Review</span>
        </div>
    </div>
);

const InteractiveMap = ({ location, setLocation }) => {
  const MapEvents = () => { useMapEvents({ click(e) { setLocation({ ...location, lat: e.latlng.lat, lon: e.latlng.lng }); } }); return null; };
  const position = useMemo(() => [location.lat, location.lon], [location.lat, location.lon]);
  return (
    <MapContainer center={position} zoom={15} scrollWheelZoom={false} className="interactive-map">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
      <Marker position={position}></Marker>
      <MapEvents />
    </MapContainer>
  );
};

const DuplicateFoundModal = ({ issue, onUpvote, onCreateAnyway }) => (
    <div className="modal-backdrop">
        <div className="modal-content animate-in"><Icons.AlertTriangle/><h2>Similar Issue Found!</h2><p>An issue at this location has already been reported. Please check if this is the same problem.</p><div className="duplicate-card"><img src={issue.imageUrl} alt={issue.title} /><div className="duplicate-details"><h4>{issue.title}</h4><span>Category: {issue.category}</span></div></div><div className="modal-actions"><button onClick={onUpvote} className="btn-primary">Upvote This Issue</button><button onClick={onCreateAnyway} className="btn-secondary">Create New Issue Anyway</button></div></div>
    </div>
);

// --- MAIN COMPONENT ---
export default function ReportIssue() {
  // --- STATE ---
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ title: '', description: '', category: 'Roads & Infra', department: 'Public Works', priority: 'Medium' });
  const [location, setLocation] = useState({ lat: 22.7196, lon: 75.8577 });
  const [images, setImages] = useState([]);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [duplicateIssue, setDuplicateIssue] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const mediaRecorderRef = useRef(null);

  // --- LOGIC & HANDLERS ---
  const handleChange = e => setForm(prev => ({...prev, [e.target.name]: e.target.value}));
  
  const handleImageChange = (files) => {
    const filesArray = Array.from(files).map(file => ({ blob: file, preview: URL.createObjectURL(file) }));
    setImages(prev => [...prev, ...filesArray].slice(0, 3));
  };
  
  const removeImage = index => setImages(prev => prev.filter((_, i) => i !== index));

  useEffect(() => {
    if (isCameraOpen) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => { if (videoRef.current) videoRef.current.srcObject = stream; })
        .catch(() => { alert("Camera access denied."); setIsCameraOpen(false); });
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    }
  }, [isCameraOpen]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current || !location.lat) return alert("Location data unavailable.");
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const coords = `Lat: ${location.lat.toFixed(5)}, Lon: ${location.lon.toFixed(5)}`;
    const timestamp = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    context.font = 'bold 24px Inter, sans-serif';
    context.fillStyle = 'rgba(255, 255, 255, 0.9)';
    context.shadowColor = 'black'; context.shadowBlur = 7;
    context.fillText(coords, 20, canvas.height - 50);
    context.fillText(timestamp, 20, canvas.height - 20);
    canvas.toBlob((blob) => {
      const newImage = { blob, preview: URL.createObjectURL(blob) };
      setImages(prev => [...prev, newImage].slice(0, 3));
    }, 'image/jpeg', 0.9);
    setIsCameraOpen(false);
  };

  const checkForDuplicates = async () => {
    setIsChecking(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const R = 6371;
    const found = DUMMY_EXISTING_ISSUES.find(issue => {
        const dLat = (issue.lat - location.lat) * (Math.PI/180), dLon = (issue.lon - location.lon) * (Math.PI/180);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(location.lat * (Math.PI/180)) * Math.cos(issue.lat * (Math.PI/180)) * Math.sin(dLon/2) * Math.sin(dLon/2);
        return (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * R) < 0.1;
    });
    setIsChecking(false);
    if (found) setDuplicateIssue(found);
    else finalizeSubmission();
  };

  const finalizeSubmission = () => {
    console.log("Submitting new issue:", { ...form, location, images, audioBlob });
    alert("Success! Your new issue has been submitted. (Demo)");
  };
  const handleUpvote = () => {
    console.log("Upvoting existing issue:", duplicateIssue.id);
    alert(`Success! You have upvoted the existing issue: "${duplicateIssue.title}". (Demo)`);
    setDuplicateIssue(null);
  };

  return (
    <>
      <div className="report-issue-container">
        <form className="report-issue-form" onSubmit={e => e.preventDefault()}>
          <ProgressBar step={step}/>
          <div className="form-steps-container">

            {step === 1 && <div className="animate-in">
              <div className="form-group animate-in delay-1"><label>Title</label><input name="title" type="text" className="form-input" placeholder="e.g., Large pothole on MG Road" value={form.title} onChange={handleChange} required /></div>
              <div className="form-group animate-in delay-2"><label>Description</label><textarea name="description" rows="4" className="form-input" placeholder="Provide details like landmark, potential risk..." value={form.description} onChange={handleChange} required></textarea></div>
              <div className="form-group-row animate-in delay-3">
                <div className="form-group"><label>Issue Type</label><select name="category" className="form-input" value={form.category} onChange={handleChange}><option>Roads & Infra</option><option>Water Supply</option><option>Electricity</option></select></div>
                <div className="form-group"><label>Assign Department</label><select name="department" className="form-input" value={form.department} onChange={handleChange}><option>Public Works</option><option>Water Dept.</option><option>Electric Dept.</option></select></div>
              </div>
              <div className="form-group animate-in delay-4"><label>Set Priority</label><div className="priority-control">{['Low', 'Medium', 'High', 'Critical'].map(level => (<label key={level} className={`priority-option ${form.priority === level ? 'selected' : ''}`}><input type="radio" name="priority" value={level} checked={form.priority === level} onChange={handleChange} />{level}</label>))}</div></div>
            </div>}

            {step === 2 && <div className="animate-in">
              <p className="form-step-subtitle animate-in delay-1">Drag the pin to the exact location.</p>
              <div className="animate-in delay-2"><InteractiveMap location={location} setLocation={setLocation} /></div>
            </div>}

            {step === 3 && <div className="animate-in">
              <div className="evidence-buttons animate-in delay-1">
                <button type="button" className="media-btn" onClick={() => setIsCameraOpen(true)}><Icons.Camera/> Capture Photo</button>
                <label className="media-btn"><Icons.UploadCloud/> Upload Media<input type="file" accept="image/*" multiple onChange={e => handleImageChange(e.target.files)} style={{display: 'none'}}/></label>
              </div>
              <div className="image-preview-grid animate-in delay-2">{images.map((image, index) => (<div key={index} className="image-preview-item"><img src={image.preview} alt={`preview ${index}`} /><button type="button" onClick={() => removeImage(index)}><Icons.X/></button></div>))}</div>
              <div className="form-group animate-in delay-3">
                 <button type="button" className={`voice-btn record`}><Icons.Mic/> Add Voice Note</button>
              </div>
            </div>}

            {step === 4 && <div className="animate-in review-step">
              <h3 className="animate-in delay-1">Review Your Report</h3>
              <div className="review-item animate-in delay-2"><strong>Title:</strong><p>{form.title}</p></div>
              <div className="review-item animate-in delay-3"><strong>Location:</strong><p>{`Lat: ${location.lat.toFixed(4)}, Lon: ${location.lon.toFixed(4)}`}</p></div>
              <div className="review-item animate-in delay-4"><strong>Images:</strong><div className="review-image-grid">{images.map((img, i) => <img key={i} src={img.preview} alt={`review ${i}`}/>)}</div></div>
            </div>}
          </div>

          <div className="form-navigation">
            {step > 1 && <button type="button" className="btn-secondary" onClick={() => setStep(s => s - 1)}><Icons.ArrowLeft/> Back</button>}
            {step < 4 && <button type="button" className="btn-primary" onClick={() => setStep(s => s + 1)}>Next <Icons.ArrowRight/></button>}
            {step === 4 && <button type="button" className="btn-primary" onClick={checkForDuplicates} disabled={isChecking}>{isChecking ? 'Checking...' : <><Icons.Send/> Submit Issue</>}</button>}
          </div>
        </form>
      </div>

      {isCameraOpen && <div className="camera-modal"><video ref={videoRef} autoPlay playsInline className="camera-feed"></video><div className="camera-overlay"><button type="button" className="capture-btn" onClick={handleCapture}><Icons.Camera/></button><button type="button" className="close-camera-btn" onClick={() => setIsCameraOpen(false)}><Icons.X/></button></div></div>}
      {duplicateIssue && <DuplicateFoundModal issue={duplicateIssue} onUpvote={handleUpvote} onCreateAnyway={() => { setDuplicateIssue(null); finalizeSubmission(); }}/>}
      <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
    </>
  );
}