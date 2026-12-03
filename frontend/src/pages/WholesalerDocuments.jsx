// import { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../services/api";
//
// const DOCUMENT_TYPES = [
//     {
//         value: "GST_CERTIFICATE",
//         label: "GST Certificate"
//     },
//     {
//         value: "BUSINESS_REGISTRATION",
//         label: "Business Registration"
//     },
//     {
//         value: "PAN",
//         label: "PAN Card"
//     },
//     {
//         value: "TRADE_LICENSE",
//         label: "Trade License"
//     },
//     {
//         value: "OTHER",
//         label: "Other"
//     }
// ];
//
// function formatFileSize(bytes) {
//
//     if (!bytes) {
//         return "0 KB";
//     }
//
//     const mb = bytes / (1024 * 1024);
//
//     if (mb >= 1) {
//         return `${mb.toFixed(1)} MB`;
//     }
//
//     return `${Math.ceil(bytes / 1024)} KB`;
// }
//
// function WholesalerDocuments() {
//
//     const navigate = useNavigate();
//
//     const [documents, setDocuments] = useState([]);
//     const [loading, setLoading] = useState(true);
//
//     const [showModal, setShowModal] =
//         useState(false);
//
//     const [documentType, setDocumentType] =
//         useState("GST_CERTIFICATE");
//
//     const [file, setFile] =
//         useState(null);
//
//     const [uploading, setUploading] =
//         useState(false);
//
//     const [error, setError] =
//         useState("");
//
//     const user = useMemo(() => {
//
//         const storedUser =
//             localStorage.getItem("bizconnectUser");
//
//         if (!storedUser) {
//             return null;
//         }
//
//         try {
//             return JSON.parse(storedUser);
//         } catch {
//             return null;
//         }
//
//     }, []);
//
//     useEffect(() => {
//
//         if (!user) {
//             navigate("/login");
//             return;
//         }
//
//         if (user.role !== "WHOLESALER") {
//             navigate("/dashboard");
//             return;
//         }
//
//         fetchDocuments();
//
//     }, []);
//
//     const fetchDocuments = async () => {
//
//         try {
//
//             setLoading(true);
//             setError("");
//
//             const response = await api.get(
//                 "/wholesaler/documents",
//                 {
//                     params: {
//                         wholesalerId: user.id
//                     }
//                 }
//             );
//
//             setDocuments(response.data);
//
//         } catch (err) {
//
//             console.error(err);
//
//             setError(
//                 err.response?.data?.detail ||
//                 err.response?.data?.message ||
//                 "Failed to load documents"
//             );
//
//         } finally {
//
//             setLoading(false);
//
//         }
//     };
//
//     const handleFileChange = (event) => {
//
//         const selectedFile =
//             event.target.files?.[0];
//
//         if (!selectedFile) {
//             return;
//         }
//
//         if (selectedFile.size > 10 * 1024 * 1024) {
//
//             setError(
//                 "File size must not exceed 10MB."
//             );
//
//             setFile(null);
//
//             return;
//         }
//
//         const allowedTypes = [
//             "application/pdf",
//             "image/jpeg",
//             "image/png"
//         ];
//
//         if (!allowedTypes.includes(
//             selectedFile.type
//         )) {
//
//             setError(
//                 "Only PDF, JPG and PNG files are allowed."
//             );
//
//             setFile(null);
//
//             return;
//         }
//
//         setError("");
//         setFile(selectedFile);
//     };
//
//     const handleUpload = async () => {
//
//         if (!file) {
//
//             setError(
//                 "Please choose a document first."
//             );
//
//             return;
//         }
//
//         try {
//
//             setUploading(true);
//             setError("");
//
//             const formData = new FormData();
//
//             formData.append(
//                 "file",
//                 file
//             );
//
//             await api.post(
//                 "/wholesaler/documents",
//                 formData,
//                 {
//                     params: {
//                         wholesalerId: user.id,
//                         documentType
//                     }
//                 }
//             );
//
//             setFile(null);
//             setDocumentType(
//                 "GST_CERTIFICATE"
//             );
//
//             setShowModal(false);
//
//             await fetchDocuments();
//
//         } catch (err) {
//
//             console.error(err);
//
//             setError(
//                 err.response?.data?.detail ||
//                 err.response?.data?.message ||
//                 "Failed to upload document"
//             );
//
//         } finally {
//
//             setUploading(false);
//
//         }
//     };
//
//     const handleDelete = async (documentId) => {
//
//         try {
//
//             await api.delete(
//                 `/wholesaler/documents/${documentId}`,
//                 {
//                     params: {
//                         wholesalerId: user.id
//                     }
//                 }
//             );
//
//             await fetchDocuments();
//
//         } catch (err) {
//
//             console.error(err);
//
//             setError(
//                 err.response?.data?.detail ||
//                 err.response?.data?.message ||
//                 "Failed to delete document"
//             );
//         }
//     };
//
//     const pendingCount =
//         documents.filter(
//             doc => doc.status === "PENDING"
//         ).length;
//
//     const approvedCount =
//         documents.filter(
//             doc => doc.status === "APPROVED"
//         ).length;
//
//     return (
//         <div className="documents-page">
//
//             <nav className="documents-navbar">
//
//                 <div
//                     className="documents-logo"
//                     onClick={() =>
//                         navigate("/wholesaler/orders")
//                     }
//                 >
//                     BizConnect
//                 </div>
//
//                 <div className="documents-nav-right">
//
//                     <button
//                         onClick={() =>
//                             navigate(
//                                 "/wholesaler/orders"
//                             )
//                         }
//                     >
//                         Incoming Orders
//                     </button>
//
//                     <span>
//                         👤 {user?.name}
//                     </span>
//
//                     <button
//                         className="documents-logout"
//                         onClick={() => {
//
//                             localStorage.removeItem(
//                                 "bizconnectUser"
//                             );
//
//                             navigate("/login");
//
//                         }}
//                     >
//                         Logout
//                     </button>
//
//                 </div>
//
//             </nav>
//
//             <main className="documents-content">
//
//                 <div className="documents-heading">
//
//                     <div>
//
//                         <span className="eyebrow">
//                             WHOLESALER VERIFICATION
//                         </span>
//
//                         <h1>
//                             Business Documents
//                         </h1>
//
//                         <p>
//                             Upload your business documents
//                             so our admin team can verify
//                             your wholesale business.
//                         </p>
//
//                     </div>
//
//                     <button
//                         className="document-upload-primary"
//                         onClick={() => {
//
//                             setError("");
//                             setShowModal(true);
//
//                         }}
//                     >
//                         + Upload Document
//                     </button>
//
//                 </div>
//
//                 <section className="verification-banner">
//
//                     <div className="verification-icon">
//                         ✓
//                     </div>
//
//                     <div>
//                         <h3>
//                             Complete your verification
//                         </h3>
//
//                         <p>
//                             Submit your business documents
//                             for review. Your documents will
//                             initially appear as pending.
//                         </p>
//                     </div>
//
//                 </section>
//
//                 <section className="document-stats">
//
//                     <div className="document-stat-card">
//                         <span>Total Documents</span>
//                         <strong>
//                             {documents.length}
//                         </strong>
//                     </div>
//
//                     <div className="document-stat-card">
//                         <span>Pending Review</span>
//                         <strong>
//                             {pendingCount}
//                         </strong>
//                     </div>
//
//                     <div className="document-stat-card">
//                         <span>Approved</span>
//                         <strong>
//                             {approvedCount}
//                         </strong>
//                     </div>
//
//                 </section>
//
//                 {error && (
//                     <div className="document-error">
//                         {error}
//                     </div>
//                 )}
//
//                 <section className="documents-panel">
//
//                     <div className="documents-panel-header">
//
//                         <div>
//                             <h2>
//                                 Submitted Documents
//                             </h2>
//
//                             <p>
//                                 Track the verification status
//                                 of your documents.
//                             </p>
//                         </div>
//
//                     </div>
//
//                     {loading ? (
//
//                         <div className="document-loading">
//                             Loading documents...
//                         </div>
//
//                     ) : documents.length === 0 ? (
//
//                         <div className="documents-empty">
//
//                             <div className="empty-document-icon">
//                                 📁
//                             </div>
//
//                             <h3>
//                                 No documents yet
//                             </h3>
//
//                             <p>
//                                 Upload your first business
//                                 document to start verification.
//                             </p>
//
//                             <button
//                                 onClick={() =>
//                                     setShowModal(true)
//                                 }
//                             >
//                                 Upload First Document
//                             </button>
//
//                         </div>
//
//                     ) : (
//
//                         <div className="documents-list">
//
//                             {documents.map(document => (
//
//                                 <div
//                                     className="document-row"
//                                     key={document.id}
//                                 >
//
//                                     <div className="document-file-icon">
//                                         {document.documentType ===
//                                         "PAN"
//                                             ? "▣"
//                                             : "📄"}
//                                     </div>
//
//                                     <div className="document-main">
//
//                                         <h3>
//                                             {
//                                                 DOCUMENT_TYPES.find(
//                                                     type =>
//                                                         type.value ===
//                                                         document.documentType
//                                                 )?.label ||
//                                                 document.documentType
//                                             }
//                                         </h3>
//
//                                         <p>
//                                             {document.fileName}
//                                         </p>
//
//                                         <small>
//                                             {formatFileSize(
//                                                 document.fileSize
//                                             )}
//                                             {" • "}
//                                             Uploaded{" "}
//                                             {new Date(
//                                                 document.uploadedAt
//                                             ).toLocaleDateString()}
//                                         </small>
//
//                                     </div>
//
//                                     <div className="document-row-right">
//
//                                         <span
//                                             className={`document-status ${document.status.toLowerCase()}`}
//                                         >
//                                             {document.status}
//                                         </span>
//
//                                         {document.status ===
//                                             "PENDING" && (
//
//                                                 <button
//                                                     className="document-delete"
//                                                     onClick={() => {
//
//                                                         const confirmed =
//                                                             window.confirm(
//                                                                 "Delete this pending document?"
//                                                             );
//
//                                                         if (confirmed) {
//                                                             handleDelete(
//                                                                 document.id
//                                                             );
//                                                         }
//
//                                                     }}
//                                                 >
//                                                     Delete
//                                                 </button>
//
//                                             )}
//
//                                     </div>
//
//                                 </div>
//
//                             ))}
//
//                         </div>
//
//                     )}
//
//                 </section>
//
//             </main>
//
//             {showModal && (
//
//                 <div className="document-modal-overlay">
//
//                     <div className="document-modal">
//
//                         <div className="document-modal-header">
//
//                             <div>
//
//                                 <span className="eyebrow">
//                                     VERIFICATION
//                                 </span>
//
//                                 <h2>
//                                     Upload Document
//                                 </h2>
//
//                                 <p>
//                                     Submit a clear copy of your
//                                     business document.
//                                 </p>
//
//                             </div>
//
//                             <button
//                                 className="modal-close"
//                                 onClick={() => {
//
//                                     if (!uploading) {
//                                         setShowModal(false);
//                                         setFile(null);
//                                         setError("");
//                                     }
//
//                                 }}
//                             >
//                                 ×
//                             </button>
//
//                         </div>
//
//                         <label>
//                             Document Type
//                         </label>
//
//                         <select
//                             value={documentType}
//                             onChange={(e) =>
//                                 setDocumentType(
//                                     e.target.value
//                                 )
//                             }
//                         >
//                             {DOCUMENT_TYPES.map(type => (
//
//                                 <option
//                                     value={type.value}
//                                     key={type.value}
//                                 >
//                                     {type.label}
//                                 </option>
//
//                             ))}
//                         </select>
//
//                         <label
//                             className={`document-dropzone ${
//                                 file ? "has-file" : ""
//                             }`}
//                         >
//
//                             <input
//                                 type="file"
//                                 accept=".pdf,.jpg,.jpeg,.png"
//                                 onChange={handleFileChange}
//                             />
//
//                             <div className="dropzone-icon">
//                                 ↑
//                             </div>
//
//                             <strong>
//                                 {file
//                                     ? "File selected"
//                                     : "Click to upload"}
//                             </strong>
//
//                             <span>
//                                 PDF, JPG or PNG
//                             </span>
//
//                             <small>
//                                 Maximum file size: 10MB
//                             </small>
//
//                         </label>
//
//                         {file && (
//
//                             <div className="selected-document">
//
//                                 <div>
//                                     <strong>
//                                         📄 {file.name}
//                                     </strong>
//
//                                     <span>
//                                         {formatFileSize(
//                                             file.size
//                                         )}
//                                     </span>
//                                 </div>
//
//                                 <button
//                                     onClick={() =>
//                                         setFile(null)
//                                     }
//                                 >
//                                     ×
//                                 </button>
//
//                             </div>
//
//                         )}
//
//                         <div className="document-modal-footer">
//
//                             <button
//                                 className="modal-cancel"
//                                 disabled={uploading}
//                                 onClick={() => {
//
//                                     setShowModal(false);
//                                     setFile(null);
//                                     setError("");
//
//                                 }}
//                             >
//                                 Cancel
//                             </button>
//
//                             <button
//                                 className="modal-upload"
//                                 disabled={
//                                     uploading ||
//                                     !file
//                                 }
//                                 onClick={handleUpload}
//                             >
//                                 {uploading
//                                     ? "Uploading..."
//                                     : "Upload Document"}
//                             </button>
//
//                         </div>
//
//                     </div>
//
//                 </div>
//
//             )}
//
//         </div>
//     );
// }
//
// export default WholesalerDocuments;

import {useEffect,useMemo,useState} from "react";
import {CheckCircle2,FileCheck2,FileText,Plus,Trash2,UploadCloud} from "lucide-react";
import {useNavigate} from "react-router-dom";
import api from "../services/api";
import AppShell from "../components/AppShell";

const TYPES=[["GST_CERTIFICATE","GST Certificate"],["BUSINESS_REGISTRATION","Business Registration"],["PAN","PAN Card"],["TRADE_LICENSE","Trade License"],["OTHER","Other"]];
const size=b=>!b?"0 KB":b>=1048576?`${(b/1048576).toFixed(1)} MB`:`${Math.ceil(b/1024)} KB`;

export default function WholesalerDocuments(){
    const navigate=useNavigate(),[docs,setDocs]=useState([]),[loading,setLoading]=useState(true),[show,setShow]=useState(false),[type,setType]=useState("GST_CERTIFICATE"),[file,setFile]=useState(null),[uploading,setUploading]=useState(false),[error,setError]=useState("");
    const user=useMemo(()=>{try{return JSON.parse(localStorage.getItem("bizconnectUser"))}catch{return null}},[]);
    const fetchDocs=async()=>{try{setLoading(true);const r=await api.get("/wholesaler/documents",{params:{wholesalerId:user.id}});setDocs(r.data)}catch(e){setError(e.response?.data?.message||"Failed to load documents")}finally{setLoading(false)}};
    useEffect(()=>{if(!user)navigate("/login");else if(user.role!=="WHOLESALER")navigate("/dashboard");else fetchDocs()},[]);
    const choose=f=>{if(!f)return;if(f.size>10485760)return setError("File size must not exceed 10MB.");if(!["application/pdf","image/jpeg","image/png"].includes(f.type))return setError("Only PDF, JPG and PNG files are allowed.");setError("");setFile(f)};
    const upload=async()=>{if(!file)return setError("Please choose a document.");try{setUploading(true);const fd=new FormData();fd.append("file",file);await api.post("/wholesaler/documents",fd,{params:{wholesalerId:user.id,documentType:type}});setFile(null);setShow(false);fetchDocs()}catch(e){setError(e.response?.data?.message||e.response?.data?.detail||"Upload failed")}finally{setUploading(false)}};
    const remove=async id=>{try{await api.delete(`/wholesaler/documents/${id}`,{params:{wholesalerId:user.id}});fetchDocs()}catch(e){setError(e.response?.data?.message||"Failed to delete document")}};
    const pending=docs.filter(d=>d.status==="PENDING").length,approved=docs.filter(d=>d.status==="APPROVED").length;
    return <AppShell title="Business verification" subtitle="Submit your business documents for admin review." actions={<button className="btn btn-primary" onClick={()=>{setError("");setShow(true)}}><Plus size={16}/>Upload document</button>}><section className="verification-hero"><div className="verification-hero-icon"><FileCheck2 size={25}/></div><div><span className="eyebrow light">TRUST & VERIFICATION</span><h2>Build buyer confidence in your business.</h2><p>Submit clear business documents. Each document starts as pending and can later be reviewed by an administrator.</p></div></section><section className="stats-grid"><Metric icon={<FileText size={19}/>} tone="navy" label="Submitted" value={docs.length}/><Metric icon={<UploadCloud size={19}/>} tone="orange" label="Pending review" value={pending}/><Metric icon={<CheckCircle2 size={19}/>} tone="green" label="Approved" value={approved}/></section>{error&&<div className="form-error page-error">{error}</div>}<section className="documents-panel"><div className="section-title-row panel-title"><div><h2>Submitted documents</h2><p>Keep track of the documents you've submitted.</p></div></div>{loading?<div className="document-loading">Loading documents...</div>:docs.length===0?<div className="empty-panel document-empty"><FileText size={32}/><h3>No documents submitted</h3><p>Upload your first business document to start verification.</p><button className="btn btn-primary" onClick={()=>setShow(true)}>Upload document</button></div>:<div className="document-list">{docs.map(d=><div className="document-row" key={d.id}><div className="document-icon"><FileText size={21}/></div><div className="document-copy"><strong>{TYPES.find(t=>t[0]===d.documentType)?.[1]||d.documentType}</strong><span>{d.fileName} · {size(d.fileSize)}</span><small>Uploaded {new Date(d.uploadedAt).toLocaleDateString()}</small></div><span className={`status-pill ${d.status.toLowerCase()}`}>{d.status}</span>{d.status==="PENDING"&&<button className="icon-button subtle-danger" onClick={()=>remove(d.id)}><Trash2 size={17}/></button>}</div>)}</div>}</section>{show&&<div className="modal-backdrop"><div className="upload-modal"><div className="modal-header"><div><span className="eyebrow">DOCUMENT VERIFICATION</span><h2>Upload document</h2><p>PDF, JPG or PNG. Maximum 10MB.</p></div><button className="modal-close" onClick={()=>!uploading&&setShow(false)}>×</button></div><label>Document type</label><select value={type} onChange={e=>setType(e.target.value)}>{TYPES.map(t=><option key={t[0]} value={t[0]}>{t[1]}</option>)}</select><label className={"dropzone "+(file?"selected":"")}><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>choose(e.target.files?.[0])}/><UploadCloud size={27}/><strong>{file?file.name:"Choose a document"}</strong><span>{file?size(file.size):"Click to browse your computer"}</span></label><div className="modal-footer"><button className="btn btn-outline" disabled={uploading} onClick={()=>setShow(false)}>Cancel</button><button className="btn btn-primary" disabled={!file||uploading} onClick={upload}>{uploading?"Uploading...":"Upload document"}</button></div></div></div>}</AppShell>
}
function Metric({icon,tone,label,value}){return <div className="metric-card"><div className={"metric-icon "+tone}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>}