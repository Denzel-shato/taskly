"use client";

// app/dashboard/settings/components/SettingsClient.tsx
//
// Branches on profile.accountType ("agency" | "client"). Both share the
// same underlying getAgencyBranding/updateAgencyBranding calls (they're
// already generic — just read/write whichever users/{uid} doc is
// signed in) — only the UI (copy, which fields show, labels) differs.

import { useEffect, useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import { Card, CardContent, CardHeader } from "../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../clients/[clientsUid]/components/ui/Button";
import { Input } from "../../clients/[clientsUid]/components/ui/Input";
import { Label } from "../../clients/[clientsUid]/components/ui/Label";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "../../clients/[clientsUid]/components/ui/Avatar";
import { getAgencyBranding } from "../../clients/[clientsUid]/lib/get-agency-branding";
import { updateAgencyBranding } from "../lib/agency-mutations";
import { getInitials } from "../../clients/[clientsUid]/lib/format";
import type { AgencyBranding } from "../../clients/[clientsUid]/types/agency";

export function SettingsClient() {
  const profile = useAuthstore((state) => state.profile);
  const setProfile = useAuthstore((state) => state.setProfile);
  const isAgency = profile?.accountType === "agency";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [branding, setBranding] = useState<AgencyBranding | null>(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | undefined>(undefined);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile?.uid) return;
    let cancelled = false;
    setLoading(true);

    getAgencyBranding(profile.uid).then((result) => {
      if (cancelled) return;
      setBranding(result);
      setName(result.name);
      setAddress(result.address ?? "");
      setEmail(result.email ?? "");
      setPhone(result.phone ?? "");
      setWebsite(result.website ?? "");
      setLogoPreview(result.logoUrl);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [profile?.uid]);

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  async function handleSave() {
    if (!profile?.uid) return;
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    setError(null);
    setSaved(false);
    setIsSaving(true);
    try {
      const updated = await updateAgencyBranding(
        profile.uid,
        {
          name: name.trim(),
          phone: phone.trim(),
          ...(isAgency ? { address: address.trim(), website: website.trim() } : {}),
        },
        logoFile ?? undefined,
        branding?.logoUrl
      );
      setBranding({ ...updated, email });
      if (profile) {
        setProfile({ ...profile, logoUrl: updated.logoUrl ?? branding?.logoUrl });
      }
      setLogoFile(null);
      setSaved(true);
    } catch (err) {
      console.error("[SettingsClient] updateAgencyBranding failed:", err);
      setError("Something went wrong saving these changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (loading) {
    return (
      <div className={"mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 " + (isAgency ? "taskly-agency-route taskly-agency-settings" : "taskly-client-settings")}>
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardContent className="space-y-4 pt-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={"mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 " + (isAgency ? "taskly-agency-route taskly-agency-settings" : "taskly-client-settings")}>
      {isAgency ? (
        <header className="taskly-agency-list-header">
          <div>
            <p className="taskly-eyebrow">Workspace administration</p>
            <h1>Settings</h1>
            <p>Manage the agency details and branding shown to clients.</p>
          </div>
        </header>
      ) : (
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">This information is visible to your agency.</p>
        </div>
      )}

      <Card className={isAgency ? "taskly-agency-settings-card" : undefined}>
        <CardHeader>
          <h2 className="text-base font-semibold leading-none tracking-tight">{isAgency ? "Agency Profile" : "Profile"}</h2>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={logoPreview} alt={name} />
              <AvatarFallback className="text-lg">{getInitials(name || "A")}</AvatarFallback>
            </Avatar>
            <div>
              <Button type="button" variant="outline" size="sm" className="taskly-client-settings__upload" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {logoPreview ? `Change ${isAgency ? "logo" : "photo"}` : `Upload ${isAgency ? "logo" : "photo"}`}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoChange}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {isAgency ? "PNG or JPG. Square works best." : "PNG or JPG."}
              </p>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="settings-name">Name</Label>
            <Input id="settings-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          {isAgency && (
            <div className="grid gap-1.5">
              <Label htmlFor="settings-address">Address</Label>
              <Input id="settings-address" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="settings-email">Email</Label>
              <Input id="settings-email" type="email" value={email} disabled />
              <p className="text-xs text-muted-foreground">Email can&apos;t be changed here yet.</p>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="settings-phone">Phone</Label>
              <Input id="settings-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          {isAgency && (
            <div className="grid gap-1.5">
              <Label htmlFor="settings-website">Website</Label>
              <Input
                id="settings-website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="example.com"
              />
            </div>
          )}

          {error && <p className="text-sm text-danger">{error}</p>}
          {saved && !error && <p className="text-sm text-success">Saved.</p>}

          <div className="flex justify-end">
            <Button className="taskly-client-settings__save" onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}