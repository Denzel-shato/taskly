"use client";

// app/dashboard/settings/components/SettingsClient.tsx

import { useEffect, useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { useAuthstore } from "@/app/lib/store/authStore";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../clients/[clientsUid]/components/ui/Card";
import { Button } from "../../clients/[clientsUid]/components/ui/Button";
import { Input } from "../../clients/[clientsUid]/components/ui/Input";
import { Label } from "../../clients/[clientsUid]/components/ui/Label";
import { Skeleton } from "../../clients/[clientsUid]/components/ui/Skeleton";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../clients/[clientsUid]/components/ui/Avatar";
import { getAgencyBranding } from "../../clients/[clientsUid]/lib/get-agency-branding";
import { updateAgencyBranding } from "../lib/agency-mutations";
import { getInitials } from "../../clients/[clientsUid]/lib/format";
import type { AgencyBranding } from "../../clients/[clientsUid]/types/agency";

export function SettingsClient() {
  const profile = useAuthstore((state) => state.profile);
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
      setAddress(result.address ?? "fgh");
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
      setError("Agency name is required.");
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
          address: address.trim(),
          email: email.trim(),
          phone: phone.trim(),
          website: website.trim(),
        },
        logoFile ?? undefined,
        branding?.logoUrl
      );
      setBranding(updated);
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
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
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
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          This information appears on invoices and other client-facing
          documents.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Agency Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={logoPreview} alt={name} />
              <AvatarFallback className="text-lg">
                {getInitials(name || "A")}
              </AvatarFallback>
            </Avatar>
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {logoPreview ? "Change logo" : "Upload logo"}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoChange}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                PNG or JPG. Square works best.
              </p>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="agency-name">Agency name</Label>
            <Input
              id="agency-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="agency-address">Address</Label>
            <Input
              id="agency-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="agency-email">Email</Label>
              <Input
                id="agency-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="agency-phone">Phone</Label>
              <Input
                id="agency-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="agency-website">Website</Label>
            <Input
              id="agency-website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="example.com"
            />
          </div>

          {error && <p className="text-sm text-danger">{error}</p>}
          {saved && !error && <p className="text-sm text-success">Saved.</p>}

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
