import React, { useState, useEffect } from "react";
import { updateProfile, resolveAssetUrl } from "../services/authService";
import { toast } from "react-toastify";
import {
  FaTimes,
  FaUser,
  FaPhone,
  FaCalendarAlt,
  FaBuilding,
  FaMapMarkerAlt,
  FaCamera,
  FaFileUpload,
  FaSpinner,
  FaSave,
  FaFileAlt,
  FaTrash,
} from "react-icons/fa";

const EditProfileModal = ({ isOpen, onClose, profile, onUpdated }) => {
  const [form, setForm] = useState({
    phone_number: "",
    gender: "",
    dob: "",
    department: "",
    address: "",
  });

  const [profileFile, setProfileFile] = useState(null);
  const [profilePreview, setProfilePreview] = useState("");
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [documents, setDocuments] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (profile) {
      setForm({
        phone_number: profile.phone_number || "",
        gender: profile.gender || "",
        dob: profile.dob ? profile.dob.slice(0, 10) : "",
        department: profile.department || "",
        address: profile.address || profile.user_address || "",
      });
      setProfilePreview(resolveAssetUrl(profile?.user_assets?.profile?.[0] || ""));
      setCoverPreview(resolveAssetUrl(profile?.user_assets?.cover?.[0] || ""));
      setProfileFile(null);
      setCoverFile(null);
      setDocuments([]);
      setError("");
    }
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (![".jpg", ".jpeg", ".png"].includes(ext)) {
        toast.error("Invalid image extension. Only .jpg, .jpeg, and .png are allowed.");
        e.target.value = "";
        return;
      }
      setProfileFile(file);
      setProfilePreview(URL.createObjectURL(file));
    }
  };

  const handleCoverImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (![".jpg", ".jpeg", ".png"].includes(ext)) {
        toast.error("Invalid cover image extension. Only .jpg, .jpeg, and .png are allowed.");
        e.target.value = "";
        return;
      }
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleDocumentsChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const allowedDocExts = [
      ".pdf",
      ".xlsx",
      ".xls",
      ".csv",
      ".doc",
      ".docx",
      ".jpg",
      ".jpeg",
      ".png",
    ];
    const validFiles = [];
    const invalidFiles = [];

    files.forEach((file) => {
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (allowedDocExts.includes(ext)) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name);
      }
    });

    if (invalidFiles.length > 0) {
      toast.error(
        `Invalid document format for: ${invalidFiles.join(", ")}. Allowed: PDF, Excel (.xlsx, .xls), CSV, Word (.doc, .docx), Images.`
      );
    }

    if (validFiles.length > 0) {
      setDocuments((prev) => [...prev, ...validFiles]);
    }

    e.target.value = "";
  };

  const removeSelectedDocument = (index) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        phone_number: form.phone_number,
        gender: form.gender,
        dob: form.dob,
        department: form.department,
        address: form.address,
        user_address: form.address,
      };

      if (profileFile) {
        payload.profile = profileFile;
      }
      if (coverFile) {
        payload.cover = coverFile;
      }
      if (documents.length > 0) {
        payload.documents = documents;
      }

      const res = await updateProfile(payload);
      if (res?.status === false) {
        throw new Error(res.message || "Failed to update profile.");
      }

      toast.success(res?.message || "Profile updated successfully!");
      if (onUpdated) onUpdated();
      onClose();
    } catch (err) {
      console.error("Profile update error:", err);
      let msg = err?.message || "Failed to update profile. Please try again.";
      if (typeof msg === "string" && msg.toLowerCase().includes("invalid document extension")) {
        msg = "Invalid Document Extension: The server requires documents to be in PDF (.pdf) or valid document format. Please upload PDF files for documents.";
      }
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0F172A]/60 backdrop-blur-sm">
      <div
        className="absolute inset-0"
        onClick={() => !saving && onClose()}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col border border-[#E2E8F0] overflow-hidden animate-slideUp">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#f86730]/10 flex items-center justify-center text-[#f86730]">
              <FaUser className="text-sm" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Edit Profile</h2>
              <p className="text-xs text-[#64748B]">Update your personal and contact information</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={saving}
            className="text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 p-2 rounded-lg transition-colors disabled:opacity-50"
          >
            <FaTimes />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="p-3 text-sm text-[#EF4444] bg-red-50 border border-red-200 rounded-xl">
              {error}
            </div>
          )}

          {/* Cover & Profile Images */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#64748B] uppercase tracking-wider">
              Profile & Cover Photos
            </label>
            <div className="relative rounded-xl border border-[#E2E8F0] overflow-hidden bg-[#F8FAFC]">
              {/* Cover Preview */}
              <div className="relative h-32 w-full bg-slate-100 flex items-center justify-center overflow-hidden">
                {coverPreview ? (
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      if (e.currentTarget.src.includes("/storage/file/")) {
                        e.currentTarget.src = e.currentTarget.src.replace("/storage/file/", "/storage/profile/");
                      }
                    }}
                  />
                ) : (
                  <span className="text-xs text-[#94A3B8]">No cover photo selected</span>
                )}
                <label className="absolute bottom-2 right-2 bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1.5 transition-colors">
                  <FaCamera className="text-[10px]" />
                  <span>Change Cover</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    onChange={handleCoverImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Avatar Preview */}
              <div className="p-4 pt-0 -mt-10 flex items-end gap-3">
                <div className="relative w-20 h-20 rounded-full border-4 border-white shadow-md bg-white overflow-hidden flex items-center justify-center">
                  {profilePreview ? (
                    <img
                      src={profilePreview}
                      alt="Avatar preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        if (e.currentTarget.src.includes("/storage/file/")) {
                          e.currentTarget.src = e.currentTarget.src.replace("/storage/file/", "/storage/profile/");
                        }
                      }}
                    />
                  ) : (
                    <FaUser className="text-2xl text-[#94A3B8]" />
                  )}
                  <label className="absolute inset-0 bg-black/40 hover:bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer">
                    <FaCamera className="text-xs" />
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      onChange={handleProfileImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="text-xs text-[#64748B] pb-1">
                  Click avatar or cover button to replace photos.
                </div>
              </div>
            </div>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone Number */}
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
                <FaPhone className="text-[#64748B] text-[10px]" />
                Phone Number
              </label>
              <input
                type="tel"
                name="phone_number"
                value={form.phone_number}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#f86730]/40 focus:border-[#f86730] transition-all duration-150"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
                <FaUser className="text-[#64748B] text-[10px]" />
                Gender
              </label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#f86730]/40 focus:border-[#f86730] transition-all duration-150"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
                <FaCalendarAlt className="text-[#64748B] text-[10px]" />
                Date of Birth
              </label>
              <input
                type="date"
                name="dob"
                value={form.dob}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#f86730]/40 focus:border-[#f86730] transition-all duration-150"
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
                <FaBuilding className="text-[#64748B] text-[10px]" />
                Department
              </label>
              <input
                type="text"
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="Enter department"
                className="w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#f86730]/40 focus:border-[#f86730] transition-all duration-150"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
              <FaMapMarkerAlt className="text-[#64748B] text-[10px]" />
              Address
            </label>
            <textarea
              name="address"
              rows={3}
              value={form.address}
              onChange={handleChange}
              placeholder="Enter full address"
              className="w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#f86730]/40 focus:border-[#f86730] transition-all duration-150 resize-none"
            />
          </div>

          {/* Documents Upload */}
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
              <FaFileUpload className="text-[#64748B] text-[10px]" />
              Upload Documents
            </label>
            <div className="border border-dashed border-[#CBD5E1] rounded-xl p-4 bg-[#F8FAFC] text-center">
              <input
                type="file"
                multiple
                id="doc-upload"
                accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,image/*"
                onChange={handleDocumentsChange}
                className="hidden"
              />
              <label
                htmlFor="doc-upload"
                className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs font-medium text-[#0F172A] hover:bg-slate-50 transition-colors shadow-sm"
              >
                <FaFileUpload className="text-[#f86730]" />
                Choose Files
              </label>
              <p className="text-[11px] text-[#94A3B8] mt-1.5">
                Supported formats: PDF, Excel (.xlsx, .xls), CSV, Word (.doc, .docx), Images (.jpg, .png)
              </p>

              {documents.length > 0 && (
                <div className="mt-3 space-y-1.5 text-left">
                  {documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 bg-white rounded-lg border border-[#E2E8F0] text-xs text-[#0F172A]"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FaFileAlt className="text-[#f86730] text-xs flex-shrink-0" />
                        <span className="truncate">{doc.name}</span>
                        <span className="text-[10px] text-[#94A3B8]">
                          ({(doc.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSelectedDocument(idx)}
                        className="text-[#EF4444] hover:text-red-700 p-1 rounded"
                      >
                        <FaTrash className="text-[10px]" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC]">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 border border-[#E2E8F0] rounded-xl text-sm font-medium text-[#64748B] bg-white hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 bg-[#f86730] text-white text-sm font-medium rounded-xl hover:bg-[#e35d1f] active:scale-95 transition-all duration-150 disabled:opacity-60 shadow-sm"
          >
            {saving ? (
              <>
                <FaSpinner className="animate-spin text-xs" />
                Saving...
              </>
            ) : (
              <>
                <FaSave className="text-xs" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;
