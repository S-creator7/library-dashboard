import React, { useEffect, useState } from "react";
import { changePassword, getProfile, resolveAssetUrl } from "../services/authService";
import EditProfileModal from "../components/EditProfileModal";
import { FaEdit, FaCamera, FaFileAlt, FaExternalLinkAlt } from "react-icons/fa";

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [coverError, setCoverError] = useState(false);
    const [profileError, setProfileError] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    useEffect(() => {
        setCoverError(false);
        setProfileError(false);
    }, [profile]);

    const getFileName = (url) => {
        if (!url) return "Document";
        try {
            const parts = url.split("/");
            const lastPart = parts[parts.length - 1];
            const cleaned = lastPart.replace(/^\d+_\d+_/, "");
            return decodeURIComponent(cleaned || lastPart);
        } catch {
            return "Document";
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);

        return (
            date.toLocaleDateString("en-IN", {
                year: "numeric",
                month: "long",
                day: "numeric",
            }) +
            " • " +
            date.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
            })
        );
    };

    const fetchProfile = async () => {
        try {
            const data = await getProfile();
            setProfile(data);
            if (data) {
                try {
                    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
                    localStorage.setItem("user", JSON.stringify({ ...currentUser, ...data }));
                } catch {
                    // Ignore localStorage sync error
                }
            }
        } catch (err) {
            console.log("Profile fetch failed:", err);
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPasswordMessage("");
        setPasswordError("");

        if (newPassword !== confirmNewPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        setPasswordLoading(true);
        try {
            const res = await changePassword(currentPassword, newPassword);
            if (res.status) {
                setPasswordMessage(res.message || "Password changed successfully.");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmNewPassword("");
            } else {
                setPasswordError(res.message || "Unable to change password.");
            }
        } catch (err) {
            setPasswordError(err.message || "Failed to change password.");
        } finally {
            setPasswordLoading(false);
        }
    };

    if (loading) return <p className="text-center mt-10 text-[#64748B]">Loading...</p>;
    if (!profile) return <p className="text-center mt-10 text-[#64748B]">No profile data found.</p>;

    const coverImage = resolveAssetUrl(profile?.user_assets?.cover?.[0]);
    const profileImage = resolveAssetUrl(profile?.user_assets?.profile?.[0]);

    return (
        <div className="max-w-5xl mx-auto p-4 bg-[#F8FAFC] min-h-screen">

            {/* ------ COVER + PROFILE IMAGE ------ */}
            <div className="relative w-full">

                {/* Cover */}
                <div className="relative group">
                    {coverImage && !coverError ? (
                        <img
                            src={coverImage}
                            alt="cover"
                            className="w-full h-48 object-cover rounded-xl shadow"
                            onError={(e) => {
                                if (e.currentTarget.src.includes("/storage/file/")) {
                                    e.currentTarget.src = e.currentTarget.src.replace("/storage/file/", "/storage/profile/");
                                } else {
                                    setCoverError(true);
                                }
                            }}
                        />
                    ) : (
                        <div className="w-full h-48 bg-[#F8FAFC] rounded-xl flex items-center justify-center text-[#94A3B8] border border-[#E2E8F0]">
                            No Cover Image
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => setShowEditModal(true)}
                        className="absolute top-3 right-3 bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                        <FaCamera className="text-[10px]" />
                        <span>Change Cover</span>
                    </button>
                </div>

                {/* Profile */}
                <div className="relative">
                    {profileImage && !profileError ? (
                        <img
                            src={profileImage}
                            alt="profile"
                            className="w-32 h-32 rounded-full border-4 border-white shadow-lg absolute -bottom-12 left-6 object-cover bg-white"
                            onError={(e) => {
                                if (e.currentTarget.src.includes("/storage/file/")) {
                                    e.currentTarget.src = e.currentTarget.src.replace("/storage/file/", "/storage/profile/");
                                } else {
                                    setProfileError(true);
                                }
                            }}
                        />
                    ) : (
                        <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg absolute -bottom-12 left-6 bg-[#F8FAFC] flex items-center justify-center text-[#94A3B8] border border-[#E2E8F0]">
                            No Image
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => setShowEditModal(true)}
                        title="Change Profile Photo"
                        className="absolute -bottom-10 left-28 bg-[#f86730] hover:bg-[#e35d1f] text-white p-2 rounded-full shadow-md transition-colors cursor-pointer"
                    >
                        <FaCamera className="text-xs" />
                    </button>
                </div>
            </div>

            {/* ------ BASIC INFO ------ */}
            <div className="mt-16 px-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-[#0F172A]">
                        {[profile.first_name, profile.middle_name, profile.last_name].filter(Boolean).join(" ")}
                    </h2>
                    <p className="text-[#f86730] font-medium">{profile.role_name || profile.role || "Librarian"}</p>
                </div>
                <button
                    type="button"
                    onClick={() => setShowEditModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#f86730] text-white text-sm font-medium rounded-xl hover:bg-[#e35d1f] active:scale-95 transition-all duration-150 shadow-sm self-start sm:self-auto cursor-pointer"
                >
                    <FaEdit className="text-xs" />
                    Edit Profile
                </button>
            </div>

            {/* ------ USER INFO GRID ------ */}
            <div className="mt-6 grid md:grid-cols-2 gap-4 bg-white p-5 rounded-xl border border-[#E2E8F0]">
                <p className="text-[#0F172A]"><strong>Employee ID:</strong> #{profile.employee_id || "N/A"}</p>
                <p className="text-[#0F172A]"><strong>Email:</strong> {profile.email || "N/A"}</p>
                <p className="text-[#0F172A]"><strong>Phone:</strong> {profile.phone_number || "N/A"}</p>
                <p className="text-[#0F172A]"><strong>Gender:</strong> {profile.gender || "N/A"}</p>
                <p className="text-[#0F172A]"><strong>DOB:</strong> {profile.dob || "N/A"}</p>
                <p className="text-[#0F172A]"><strong>Department:</strong> {profile.department || "N/A"}</p>
                <p className="text-[#0F172A]"><strong>Designation:</strong> {profile.designation || "N/A"}</p>
                <p className="text-[#0F172A]"><strong>Role:</strong> {profile.role_name || profile.role || "Librarian"}</p>

                <p className="md:col-span-2 text-[#0F172A]"><strong>Address:</strong> {profile.address || profile.user_address || "N/A"}</p>

                <p className="md:col-span-2 text-[#0F172A]">
                    <strong>Account Created At:</strong> {formatDateTime(profile.created_at)}
                </p>
            </div>

            {/* ------ USER ASSETS ------ */}
            <div className="mt-6 bg-white shadow-sm rounded-xl p-6 border border-[#E2E8F0]">
                <h3 className="text-xl font-semibold mb-4 text-[#0F172A]">Documents & Files</h3>

                {profile?.user_assets?.documents?.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {profile.user_assets.documents.map((url, i) => {
                            const fileName = getFileName(url);
                            return (
                                <a
                                    key={i}
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl hover:border-[#f86730]/60 hover:bg-orange-50/20 transition-all duration-150 group"
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <FaFileAlt className="text-[#f86730] text-base flex-shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium text-[#0F172A] truncate group-hover:text-[#f86730] transition-colors" title={fileName}>
                                                {fileName}
                                            </p>
                                            <span className="text-[10px] text-[#64748B]">Document {i + 1}</span>
                                        </div>
                                    </div>
                                    <FaExternalLinkAlt className="text-xs text-[#94A3B8] group-hover:text-[#f86730] flex-shrink-0 ml-2" />
                                </a>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-[#64748B] text-sm">No documents available</p>
                )}
            </div>

            {/* ------ QUALIFICATIONS ------ */}
            <div className="mt-6 bg-white shadow-sm rounded-xl p-6 border border-[#E2E8F0]">
                <h3 className="text-xl font-semibold mb-4 text-[#0F172A]">Qualifications</h3>

                {profile?.qualificationsDetail?.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {profile.qualificationsDetail.map((q, i) => (
                            <div
                                key={i}
                                className="border border-[#E2E8F0] rounded-xl p-4 bg-[#F8FAFC]"
                            >
                                <p className="text-sm font-semibold text-[#0F172A]">{q.qualification}</p>
                                <p className="text-xs text-[#64748B] mt-1"><strong>Institute:</strong> {q.institute}</p>
                                <p className="text-xs text-[#64748B] mt-0.5"><strong>Passing Year:</strong> {q.year_of_passing}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-[#64748B] text-sm">No qualifications available.</p>
                )}
            </div>

            {/* ------ SCHOOL DETAILS (NO IDs) ------ */}
            {profile?.schoolDetail && (
                <div className="mt-6 bg-white shadow-sm rounded-xl p-6 border border-[#E2E8F0]">
                    <h3 className="text-xl font-semibold mb-4 text-[#0F172A]">School Details</h3>

                    <div className="grid md:grid-cols-2 gap-3 text-sm">
                        {Object.entries(profile.schoolDetail)
                            .filter(([key]) => !key.toLowerCase().includes("id"))
                            .map(([key, value]) => (
                                <p
                                    key={key}
                                    className={key === "address" || key === "website" ? "md:col-span-2 text-[#0F172A]" : "text-[#0F172A]"}
                                >
                                    <strong className="capitalize">{key.replace(/_/g, " ")}:</strong>{" "}
                                    {value || "N/A"}
                                </p>
                            ))}
                    </div>
                </div>
            )}

            {/* ------ ATTENDANCE ------ */}
            {profile?.today_attendance && (
                <div className="mt-6 bg-white shadow-sm rounded-xl p-6 border border-[#E2E8F0]">
                    <h3 className="text-xl font-semibold mb-4 text-[#0F172A]">Today's Attendance</h3>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                        <div className="bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
                            <p className="text-xs text-[#64748B] font-medium">Marked</p>
                            <p className="font-semibold text-[#0F172A] mt-0.5">
                                {profile.today_attendance.is_attendance_marked ? "Yes" : "No"}
                            </p>
                        </div>
                        <div className="bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
                            <p className="text-xs text-[#64748B] font-medium">Status</p>
                            <p className="font-semibold text-[#f86730] mt-0.5">
                                {profile.today_attendance.status || "N/A"}
                            </p>
                        </div>
                        <div className="bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
                            <p className="text-xs text-[#64748B] font-medium">In Time</p>
                            <p className="font-semibold text-[#0F172A] mt-0.5">
                                {profile.today_attendance.in_time || "—"}
                            </p>
                        </div>
                        <div className="bg-[#F8FAFC] p-3 rounded-lg border border-[#E2E8F0]">
                            <p className="text-xs text-[#64748B] font-medium">Out Time</p>
                            <p className="font-semibold text-[#0F172A] mt-0.5">
                                {profile.today_attendance.out_time || "—"}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-8 bg-white shadow-md rounded-xl p-6 mb-10 border border-[#E2E8F0]">
                <h3 className="text-xl font-semibold mb-4 text-[#0F172A]">Change Password</h3>
                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-xl">
                    <input
                        type="password"
                        placeholder="Current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        className="w-full px-4 py-3 border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f86730] focus:border-[#f86730]"
                    />
                    <input
                        type="password"
                        placeholder="New password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={8}
                        className="w-full px-4 py-3 border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f86730] focus:border-[#f86730]"
                    />
                    <input
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        required
                        minLength={8}
                        className="w-full px-4 py-3 border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f86730] focus:border-[#f86730]"
                    />
                    <button
                        type="submit"
                        disabled={passwordLoading}
                        className="bg-[#f86730] text-white px-6 py-3 rounded-lg hover:bg-[#e35d1f] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {passwordLoading ? "Updating..." : "Update Password"}
                    </button>
                    {passwordMessage && (
                        <p className="text-[#22C55E] text-sm">{passwordMessage}</p>
                    )}
                    {passwordError && (
                        <p className="text-[#EF4444] text-sm">{passwordError}</p>
                    )}
                </form>
            </div>

            {/* ------ EDIT PROFILE MODAL ------ */}
            {showEditModal && (
                <EditProfileModal
                    isOpen={showEditModal}
                    onClose={() => setShowEditModal(false)}
                    profile={profile}
                    onUpdated={fetchProfile}
                />
            )}

        </div>
    );
};

export default Profile;