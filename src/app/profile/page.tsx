"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { sendPasswordResetEmail, verifyBeforeUpdateEmail } from "firebase/auth";
import { ref, update, onValue } from "firebase/database";
import { getInitial, getAvatarColor } from '@/lib/utils';
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { PageShell } from "@/components/layout/PageShell";
import BackButton from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { auth, getFirebaseDatabase, isFirebaseConfigured } from "@/lib/firebase";
import { CITIES } from "@/lib/users";
import { UserProfile } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, profile, loading, isGuest, isAuthenticated, refreshProfile } = useAuth();
  
  const [liveProfile, setLiveProfile] = useState<UserProfile | null>(profile);
  const [editName, setEditName] = useState("");
  const [hasNameChanged, setHasNameChanged] = useState(false);
  const [nameSaving, setNameSaving] = useState(false);
  
  const [city, setCity] = useState("");
  const [gender, setGender] = useState("");
  const [cityGenderSaving, setCityGenderSaving] = useState(false);
  
  // Mobile OTP Flow State
  const [mobileFlow, setMobileFlow] = useState<"idle" | "send" | "verify" | "new_num">("idle");
  const [otp, setOtp] = useState("");
  const [newMobile, setNewMobile] = useState("");
  const [mobileLoading, setMobileLoading] = useState(false);

  // Email Flow State
  const [emailFlow, setEmailFlow] = useState<"idle" | "edit">("idle");
  const [newEmail, setNewEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  const [resetLoading, setResetLoading] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const redirectedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Remove profile photo
  const handleRemoveAvatar = async () => {
    if (!user || !isFirebaseConfigured()) return;
    const confirm = window.confirm('Remove profile photo?\n\nYour profile will revert to the default avatar showing your initials.');
    if (!confirm) return;
    setRemovingAvatar(true);
    try {
      const db = getFirebaseDatabase();
      // Setting avatarUrl to null removes the image reference
      await update(ref(db, `users/${user.uid}`), { avatarUrl: null });
      showToast('Profile photo removed.', 'success');
      await refreshProfile();
    } catch (err) {
      console.error(err);
      showToast('Failed to remove profile photo.', 'error');
    } finally {
      setRemovingAvatar(false);
    }
  };

  // Auth Protection
  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated && !redirectedRef.current) {
      redirectedRef.current = true;
      showToast("Please sign in to access your profile.", "info");
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router, showToast]);

  // Sync state with profile hook
  useEffect(() => {
    if (profile) {
      setLiveProfile(profile);
      setEditName(profile.name || "");
      setCity(profile.city || "");
      setGender(profile.gender || "");
    }
  }, [profile]);

  // Live database updates
  useEffect(() => {
    if (!user || !isFirebaseConfigured()) return;
    const userRef = ref(getFirebaseDatabase(), `users/${user.uid}`);
    return onValue(userRef, (snap) => {
      if (snap.exists()) {
        const val = snap.val() as UserProfile;
        setLiveProfile(val);
        setEditName(val.name || "");
        setCity(val.city || "");
        setGender(val.gender || "");
      }
    });
  }, [user]);

  // Synchronize and recalculate stats client-side securely
  useEffect(() => {
    if (!user?.uid) return;
    const syncStats = async () => {
      try {
        const { recalculateUserStats } = await import("@/lib/rooms");
        await recalculateUserStats(user.uid);
      } catch (err) {
        console.error("STATS_SYNC_ERROR: Failed to sync user stats", err);
      }
    };
    syncStats();
  }, [user?.uid]);

  // Name inline save
  const handleSaveName = async () => {
    if (!user || !isFirebaseConfigured() || editName.trim().length < 2) {
      showToast("Please enter a valid full name (min 2 characters).", "error");
      return;
    }
    setNameSaving(true);
    try {
      const db = getFirebaseDatabase();
      await update(ref(db, `users/${user.uid}`), { name: editName.trim() });
      setHasNameChanged(false);
      showToast("Name updated successfully!", "success");
      await refreshProfile();
      const { updateLeaderboardEntry } = await import("@/lib/leaderboard");
      await updateLeaderboardEntry(user.uid);
    } catch (err) {
      showToast("Could not update name.", "error");
    } finally {
      setNameSaving(false);
    }
  };

  // Dropdown City and Gender Saves
  const handleCityGenderChange = async (updatedFields: Partial<UserProfile>) => {
    if (!user || !isFirebaseConfigured()) return;
    setCityGenderSaving(true);
    try {
      const db = getFirebaseDatabase();
      await update(ref(db, `users/${user.uid}`), updatedFields);
      showToast("Profile settings updated!", "success");
      await refreshProfile();
      const { updateLeaderboardEntry } = await import("@/lib/leaderboard");
      await updateLeaderboardEntry(user.uid);
    } catch (err) {
      showToast("Could not update settings.", "error");
    } finally {
      setCityGenderSaving(false);
    }
  };

  // Profile Avatar Upload (placeholder for new implementation)
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  // New Cloudinary upload helper
  const uploadToCloudinary = async (file: File, uid: string): Promise<string> => {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) {
      throw new Error('Cloudinary configuration missing');
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    // Ensure images are stored under profile-photos/{uid}
    formData.append('folder', 'profile-photos');
    formData.append('public_id', uid);
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );
    if (!response.ok) {
      throw new Error('Cloudinary upload failed');
    }
    const data = await response.json();
    return data.secure_url as string;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !isFirebaseConfigured()) return;

    // Validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Unsupported file format. Allowed: JPG, JPEG, PNG, WEBP, HEIC.', 'error');
      return;
    }
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      showToast('File too large. Max size is 5MB.', 'error');
      return;
    }

    setAvatarUploading(true);
    try {
      const secureUrl = await uploadToCloudinary(file, user.uid);
      const db = getFirebaseDatabase();
      await update(ref(db, `users/${user.uid}`), { avatarUrl: secureUrl });
      showToast('Profile photo updated!', 'success');
      await refreshProfile();
    } catch (err) {
      console.error(err);
      showToast('Failed to upload image.', 'error');
    } finally {
      setAvatarUploading(false);
    }
  };

  // Password reset email
  const handleResetPassword = async () => {
    const email = liveProfile?.email ?? user?.email;
    if (!email) {
      showToast("No email found for this profile.", "error");
      return;
    }
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      showToast("Password reset email sent. Check your inbox(Spam too)!", "success");
    } catch {
      showToast("Could not send reset email. Please try again.", "error");
    } finally {
      setResetLoading(false);
    }
  };

  // Email update verification
  const handleSendEmailVerification = async () => {
    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    if (!auth.currentUser) return;

    setEmailLoading(true);
    try {
      await verifyBeforeUpdateEmail(auth.currentUser, newEmail.trim());
      
      // Update database email in parallel or wait for auth refresh
      const db = getFirebaseDatabase();
      await update(ref(db, `users/${auth.currentUser.uid}`), { email: newEmail.trim() });
      
      showToast("Verification link sent to new email! Confirm link to complete change.", "success");
      setEmailFlow("idle");
      setNewEmail("");
      await refreshProfile();
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Failed to send email verification.", "error");
    } finally {
      setEmailLoading(false);
    }
  };

  // Mobile number MVP OTP flow
  const handleSendOtp = () => {
    if (!liveProfile?.mobile) {
      setMobileFlow("new_num");
      return;
    }
    setMobileLoading(true);
    setTimeout(() => {
      setMobileLoading(false);
      setMobileFlow("verify");
      setOtp("123456"); // Pre-filled OTP for MVP
      showToast("OTP sent successfully to current number (Prefilled: 123456)!", "success");
    }, 1000);
  };

  const handleVerifyOtp = () => {
    if (otp !== "123456") {
      showToast("Invalid verification code. Enter 123456.", "error");
      return;
    }
    setMobileFlow("new_num");
  };

  const handleConfirmNewMobile = async () => {
    if (!/^[6-9]\d{9}$/.test(newMobile)) {
      showToast("Please enter a valid 10-digit Indian mobile number.", "error");
      return;
    }
    if (!user || !isFirebaseConfigured()) return;
    setMobileLoading(true);
    try {
      const db = getFirebaseDatabase();
      await update(ref(db, `users/${user.uid}`), { mobile: newMobile });
      showToast("Mobile number updated successfully!", "success");
      setMobileFlow("idle");
      setNewMobile("");
      await refreshProfile();
    } catch (err) {
      showToast("Failed to update mobile number.", "error");
    } finally {
      setMobileLoading(false);
    }
  };

  const plan = liveProfile?.plan ?? "Free";
  const joinedDate = liveProfile?.createdAt
    ? new Date(liveProfile.createdAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
      })
    : "-";

  const avatarChar = getInitial(liveProfile?.name || user?.email || "");
const avatarColor = getAvatarColor(liveProfile?.name || user?.email || "");

  if (loading || !isAuthenticated) {
    return (
      <PageShell maxWidth="max-w-3xl">
        <div className="w-full space-y-6 py-8">
          <div className="flex flex-col items-center space-y-4">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-6 w-48" />
          </div>
          <div className="space-y-4 rounded-3xl bg-card p-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell maxWidth="max-w-3xl" centered={false} className="page-enter pb-6 space-y-6">
      <BackButton href="/dashboard" label="Dashboard" />
      {/* Title */}
      <div className="text-center space-y-1">
        <h1 className="font-heading text-[32px] font-bold text-white">My Profile</h1>
        <p className="text-sm text-muted">Manage your personal settings and verification status</p>
      </div>

      {/* Profile Photo Avatar */}
      <div className="flex flex-col items-center space-y-2">
        <div 
          onClick={handleAvatarClick}
          className="group relative h-28 w-28 cursor-pointer overflow-hidden rounded-full border-2 border-accent shadow-xl transition-all duration-300 hover:brightness-110 active:scale-95"
          style={{ backgroundColor: avatarColor }}
        >
          {avatarUploading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-navy/80">
              <span className="animate-spin text-accent text-xl">⏳</span>
            </div>
          ) : liveProfile?.avatarUrl ? (
            <img 
              src={liveProfile.avatarUrl} 
              alt="Avatar" 
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-card font-heading text-3xl font-bold text-accent uppercase">
              {avatarChar}
            </div>
          )}
          
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
            <span className="text-[10px] font-semibold text-white uppercase tracking-wider">Tap to upload</span>
          </div>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*"
          className="hidden" 
        />
          <p className="text-xs text-muted">Click the circle to change your photo</p>
          {liveProfile?.avatarUrl && (
            <Button
              onClick={handleRemoveAvatar}
              disabled={removingAvatar}
              variant={"destructive" as any}
              className="mt-2"
            >
              {removingAvatar ? "Removing..." : "Remove Photo"}
            </Button>
          )}
      </div>

      {/* Form Fields Card */}
      <div className="rounded-3xl bg-card border border-white/5 p-6 space-y-6">
        
        {/* Full Name Editable Field */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Full Name
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={editName}
              onChange={(e) => {
                setEditName(e.target.value);
                setHasNameChanged(e.target.value.trim() !== (liveProfile?.name || ""));
              }}
              placeholder="Your full name"
              className="flex-1 rounded-xl border border-border bg-navy px-4 py-3 text-white outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"
            />
            {hasNameChanged && (
              <Button onClick={handleSaveName} disabled={nameSaving} variant="primary">
                {nameSaving ? "Saving..." : "Save"}
              </Button>
            )}
          </div>
        </div>

        {/* City & Gender Row */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* City */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
              City
            </label>
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                handleCityGenderChange({ city: e.target.value });
              }}
              disabled={cityGenderSaving}
              className="w-full rounded-xl border border-border bg-navy px-4 py-3 text-white outline-none transition-all focus:border-accent focus:ring-1 focus:ring-accent"
            >
              <option value="">Select City</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
              Gender
            </label>
            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value);
                handleCityGenderChange({ gender: e.target.value as any });
              }}
              disabled={cityGenderSaving}
              className="w-full rounded-xl border border-border bg-navy px-4 py-3 text-white outline-none transition-all focus:border-accent focus:ring-1 focus:ring-accent"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        {/* Mobile Number OTP Flow */}
        <div className="border-t border-border/50 pt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Mobile Number
          </label>
          {mobileFlow === "idle" ? (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-semibold text-white">{liveProfile?.mobile ? `+91 ${liveProfile.mobile}` : "Not provided"}</span>
              <button
                type="button"
                onClick={handleSendOtp}
                className="text-xs font-bold text-accent underline hover:text-white transition-colors"
              >
                Change
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-border/80 bg-navy p-4 space-y-4">
              {mobileFlow === "verify" && (
                <div className="space-y-2">
                  <p className="text-xs text-muted">
                    We sent a mock OTP to <b>+91 {liveProfile?.mobile}</b>. Enter code below:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      className="flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-center text-sm font-bold text-white outline-none transition-all focus:border-accent"
                    />
                    <Button onClick={handleVerifyOtp} disabled={mobileLoading} variant="primary" className="py-2.5 px-4 text-xs">
                      Verify OTP
                    </Button>
                  </div>
                </div>
              )}

              {mobileFlow === "new_num" && (
                <div className="space-y-2">
                  <p className="text-xs text-muted">Enter your new mobile number:</p>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">+91</span>
                      <input
                        type="tel"
                        maxLength={10}
                        value={newMobile}
                        onChange={(e) => setNewMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder=""
                        className="w-full rounded-xl border border-border bg-card py-2.5 pl-12 pr-4 text-sm text-white outline-none focus:border-accent"
                      />
                    </div>
                    <Button onClick={handleConfirmNewMobile} disabled={mobileLoading} variant="primary" className="py-2.5 px-4 text-xs">
                      Confirm
                    </Button>
                  </div>
                </div>
              )}

              <button
                onClick={() => setMobileFlow("idle")}
                className="text-[10px] uppercase font-bold text-red-400 hover:underline block text-center w-full"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Email Verification Change Flow */}
        <div className="border-t border-border/50 pt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Email Address
          </label>
          {emailFlow === "idle" ? (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-semibold text-white">{liveProfile?.email ?? user?.email ?? "-"}</span>
              <button
                type="button"
                onClick={() => setEmailFlow("edit")}
                className="text-xs font-bold text-accent underline hover:text-white transition-colors"
              >
                Change
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-border/80 bg-navy p-4 space-y-3">
              <p className="text-xs text-muted">Enter your new email address. A verification link will be sent.</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="new@example.com"
                  className="flex-1 rounded-xl border border-border bg-card px-4 py-2 text-sm text-white outline-none focus:border-accent"
                />
                <Button onClick={handleSendEmailVerification} disabled={emailLoading} variant="primary" className="py-2 px-4 text-xs">
                  {emailLoading ? "Sending..." : "Verify"}
                </Button>
              </div>
              <button
                onClick={() => setEmailFlow("idle")}
                className="text-[10px] uppercase font-bold text-red-400 hover:underline block text-center w-full"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Password Reset */}
        <div className="border-t border-border/50 pt-6 flex items-center justify-between">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
              Security
            </label>
            <p className="text-xs text-muted">Update your authentication details</p>
          </div>
          <button
            type="button"
            onClick={handleResetPassword}
            disabled={resetLoading}
            className="text-xs font-bold text-accent underline hover:text-white transition-colors disabled:opacity-50"
          >
            {resetLoading ? "Sending Link..." : "Reset Password"}
          </button>
        </div>

      </div>

      {/* Account Info Details Footer */}
      <div className="rounded-3xl bg-card border border-white/5 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">Member Since</span>
          <span className="text-sm font-semibold text-white">{joinedDate}</span>
        </div>
        
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1 sm:text-right">Current Plan</span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
            plan === "Pro" 
              ? "bg-accent/15 text-accent border border-accent/20" 
              : "bg-white/10 text-white border border-white/5"
          }`}>
            🎯 {plan} Badge
          </span>
        </div>
      </div>
    </PageShell>
  );
}
