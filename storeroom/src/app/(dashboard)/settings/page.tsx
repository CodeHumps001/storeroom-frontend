"use client";

import { useState, useEffect, Suspense, type ChangeEvent } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Building2,
  Sun,
  Moon,
  Monitor,
  Save,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Crown,
  Zap,
  Calendar,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { useTheme } from "next-themes";

import apiRequest from "@/lib/api";
import { useMe } from "@/hooks/Useme";
import PlanBadge from "@/components/shared/PlanBadge";
import { usePayment } from "@/hooks/usePayment";
import BranchManagement from "@/components/settings/BranchManagement";

type Toast = { type: "success" | "error"; message: string } | null;

function SettingsPageContent() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { me, loading, error, refetch } = useMe();
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    organizationName: "",
    location: "",
    contact: "",
  });
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [shopImagesUploading, setShopImagesUploading] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const searchParams = useSearchParams();
  const { initializePayment, loading: paymentLoading } = usePayment();

  // Avoid hydration mismatch for theme
  useEffect(() => setMounted(true), []);

  // Handle payment success redirect
  useEffect(() => {
    if (searchParams.get("payment") === "success") {
      showToast(
        "success",
        "Payment successful! Your plan has been upgraded to PRO.",
      );
      // Refetch user data to update the plan
      refetch();
      // Clean up the URL
      window.history.replaceState({}, "", "/settings");
    }
  }, [searchParams]);

  // Pre-fill form when me loads
  useEffect(() => {
    if (me) {
      setFormData({
        organizationName: me.organization?.organizationName || "",
        location: me.organization?.location || "",
        contact: me.organization?.contact || "",
      });
    }
  }, [me]);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/organization", {
        method: "PATCH",
        body: JSON.stringify(formData),
      });
      showToast("success", "Organization settings updated successfully!");
    } catch (err: any) {
      showToast("error", err.message || "Failed to update organization");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showToast("error", "Choose a JPEG, PNG, or WebP logo");
      input.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "Logo must be 5 MB or smaller");
      input.value = "";
      return;
    }
    setLogoUploading(true);
    try {
      const body = new FormData();
      body.append("logo", file);
      await apiRequest("/organization/branding/logo", { method: "PUT", body });
      await refetch();
      showToast("success", "Organization logo updated");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not upload logo");
    } finally {
      setLogoUploading(false);
      input.value = "";
    }
  };

  const handleShopImagesUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    if (!files.length) return;
    if (files.length > 5) {
      showToast("error", "Choose up to 5 shop images");
      input.value = "";
      return;
    }
    if (files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      showToast("error", "Shop images must be JPEG, PNG, or WebP");
      input.value = "";
      return;
    }
    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      showToast("error", "Each shop image must be 5 MB or smaller");
      input.value = "";
      return;
    }
    if (me?.organization.shopImageUrls.length && !window.confirm("Replace the current shop photos with these images?")) {
      input.value = "";
      return;
    }
    setShopImagesUploading(true);
    try {
      const body = new FormData();
      files.forEach((file) => body.append("images", file));
      await apiRequest("/organization/branding/shop-images", { method: "PUT", body });
      await refetch();
      showToast("success", "Shop photos updated");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not upload shop photos");
    } finally {
      setShopImagesUploading(false);
      input.value = "";
    }
  };

  const removeShopImages = async () => {
    if (!window.confirm("Remove all uploaded shop photos?")) return;
    setShopImagesUploading(true);
    try {
      await apiRequest("/organization/branding/shop-images", { method: "DELETE" });
      await refetch();
      showToast("success", "Shop photos removed");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not remove shop photos");
    } finally {
      setShopImagesUploading(false);
    }
  };

  const removeLogo = async () => {
    if (!window.confirm("Remove the custom logo and use Storeroom branding instead?")) return;
    setLogoUploading(true);
    try {
      await apiRequest("/organization/branding/logo", { method: "DELETE" });
      await refetch();
      showToast("success", "Custom logo removed");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not remove logo");
    } finally {
      setLogoUploading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-flex h-12 w-12 animate-spin items-center justify-center rounded-full border-4 border-orange-500 border-t-transparent" />
          <p className="text-sm text-zinc-500">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Card className="max-w-md border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20">
          <CardContent className="p-8 text-center">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
            <h3 className="mb-1 text-lg font-semibold text-red-700 dark:text-red-400">
              Error loading settings
            </h3>
            <p className="mb-5 text-sm text-red-600 dark:text-red-300">
              {error}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const themeOptions = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div className="w-full space-y-6 pb-10">
      {/* Toast: full-width strip on phones, corner card from sm up */}
      {toast && (
        <div
          className={`fixed inset-x-4 top-4 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg sm:inset-x-auto sm:right-6 sm:top-6 sm:max-w-sm ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-red-600" />
          )}
          <p className="text-sm font-medium">{toast.message}</p>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
          Manage your organization and preferences
        </p>
      </div>

      {/*
        Layout
        - phone:   one column, cards stacked
        - lg:      two columns (subscription spans both)
        - 2xl:     three columns (subscription spans all three)
      */}
      <div className="grid items-start gap-6 lg:grid-cols-2 2xl:grid-cols-3">
        {/* Subscription: full width banner */}
        {me &&
          (() => {
            const trial = me.trial;
            const isOnTrial = trial?.isActive === true;
            const trialDaysLeft = trial?.daysLeft || 0;
            const isFreePlan = me.organization?.plan === "FREE";
            const isActive = me.organization?.subscriptionStatus === "ACTIVE";

            return (
              <Card className="border-orange-200 dark:border-orange-800 lg:col-span-2 2xl:col-span-3">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-orange-50 p-2 dark:bg-orange-950/20">
                      {isOnTrial ? (
                        <Zap className="h-5 w-5 text-orange-500" />
                      ) : isFreePlan ? (
                        <Zap className="h-5 w-5 text-orange-500" />
                      ) : (
                        <Crown className="h-5 w-5 text-emerald-500" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold">
                        Subscription
                      </CardTitle>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Your current plan and billing details
                      </p>
                    </div>
                  </div>
                  <BranchManagement />
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col items-start justify-between gap-4 rounded-lg bg-zinc-50 p-4 dark:bg-zinc-900 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                          Current Plan:
                        </span>
                        {isOnTrial ? (
                          <span className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/50 dark:text-orange-300">
                            TRIAL · {trialDaysLeft} days left
                          </span>
                        ) : (
                          <PlanBadge
                            plan={me.organization.plan}
                            subscriptionStatus={
                              me.organization.subscriptionStatus
                            }
                            subscriptionExpiry={
                              me.organization.subscriptionExpiry
                            }
                          />
                        )}
                      </div>
                      {!isOnTrial && me.organization.subscriptionExpiry && (
                        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>
                            {isActive ? "Renews on:" : "Expired on:"}{" "}
                            {formatDate(me.organization.subscriptionExpiry)}
                          </span>
                        </div>
                      )}
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {isOnTrial
                          ? `Your free trial ends in ${trialDaysLeft} days. Upgrade to PRO to keep using all features.`
                          : isFreePlan
                            ? "Upgrade to PRO to unlock unlimited products, advanced analytics, priority support, and more."
                            : "You're on the PRO plan. Enjoy all premium features!"}
                      </p>
                    </div>
                    {!isOnTrial && isFreePlan && (
                      <Button
                        onClick={initializePayment}
                        disabled={paymentLoading}
                        className="w-full shrink-0 bg-orange-500 text-white hover:bg-orange-600 sm:w-auto"
                      >
                        {paymentLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          "Upgrade to PRO"
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })()}

        {/* Organization Profile */}
        <Card className="border-zinc-200 dark:border-zinc-800">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-orange-50 p-2 dark:bg-orange-950/20">
                <Building2 className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold">
                  Organization Profile
                </CardTitle>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Update your business information
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="organizationName"
                  className="text-sm font-medium"
                >
                  Organization Name
                </Label>
                <Input
                  id="organizationName"
                  type="text"
                  placeholder="Your business name"
                  value={formData.organizationName}
                  onChange={handleInputChange}
                  className="h-10"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-sm font-medium">
                    Location
                  </Label>
                  <Input
                    id="location"
                    type="text"
                    placeholder="City, Country"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact" className="text-sm font-medium">
                    Contact Number
                  </Label>
                  <Input
                    id="contact"
                    type="tel"
                    placeholder="+233 XX XXX XXXX"
                    value={formData.contact}
                    onChange={handleInputChange}
                    className="h-10"
                  />
                </div>
              </div>

              {/* Read-only org type */}
              {me?.organization && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Organization Type
                  </Label>
                  <Input
                    value={me.organization.organizationType
                      .split("_")
                      .map(
                        (w) =>
                          w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
                      )
                      .join(" ")}
                    disabled
                    className="h-10 bg-zinc-50 text-zinc-500 dark:bg-zinc-900"
                  />
                  <p className="text-xs text-zinc-400">
                    Organization type cannot be changed
                  </p>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-black text-white hover:bg-orange-500 dark:bg-white dark:text-black dark:hover:bg-orange-500 sm:w-auto"
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {me?.role === "OWNER" && (
          <Card className="border-zinc-200 dark:border-zinc-800 lg:col-span-2 2xl:col-span-3">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-orange-50 p-2 dark:bg-orange-950/20">
                  <ImagePlus className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">Shop photos &amp; logo</CardTitle>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Personalize your dashboard and POS with your organization&apos;s brand.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-8 lg:grid-cols-2">
              <section className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold">Custom organization logo</h3>
                  <p className="mt-1 text-xs text-zinc-500">Shown in the dashboard sidebar and POS header. JPEG, PNG, or WebP up to 5 MB.</p>
                </div>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-900">
                    <Image
                      src={me.organization.logoUrl || "/logo.jpeg"}
                      alt={`${me.organization.organizationName} logo preview`}
                      fill
                      sizes="96px"
                      className="object-contain p-2"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="organizationLogo" className="text-xs font-medium">Upload a logo image</Label>
                      <Input
                        id="organizationLogo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleLogoUpload}
                        disabled={logoUploading}
                        className="h-auto rounded-xl py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-1.5 file:font-semibold file:text-orange-700"
                      />
                    </div>
                    {me.organization.logoUrl && (
                      <Button type="button" variant="outline" size="sm" disabled={logoUploading} onClick={removeLogo}>
                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                        Remove custom logo
                      </Button>
                    )}
                    {logoUploading && <p className="text-xs font-medium text-orange-700">Updating logo…</p>}
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold">Photos of your shop</h3>
                    <p className="mt-1 text-xs text-zinc-500">Upload up to 5 JPEG, PNG, or WebP images. Each image can be up to 5 MB.</p>
                  </div>
                  {!!me.organization.shopImageUrls.length && (
                    <Button type="button" variant="outline" size="sm" disabled={shopImagesUploading} onClick={removeShopImages}>
                      <Trash2 className="mr-2 h-3.5 w-3.5" />
                      Clear
                    </Button>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="shopImages" className="text-xs font-medium">Choose shop photos</Label>
                  <Input
                    id="shopImages"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleShopImagesUpload}
                    disabled={shopImagesUploading}
                    className="h-auto rounded-xl py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-1.5 file:font-semibold file:text-orange-700"
                  />
                </div>
                {shopImagesUploading && <p className="text-xs font-medium text-orange-700">Updating shop photos…</p>}
                {me.organization.shopImageUrls.length ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {me.organization.shopImageUrls.map((imageUrl, index) => (
                      <div key={imageUrl} className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900">
                        <Image
                          src={imageUrl}
                          alt={`Shop photo ${index + 1}`}
                          fill
                          sizes="(max-width: 640px) 50vw, 200px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-zinc-300 px-4 py-6 text-center text-xs text-zinc-500 dark:border-zinc-700">
                    Your shop photos will appear here after upload.
                  </div>
                )}
              </section>
            </CardContent>
          </Card>
        )}

        {/* lg: Appearance + Account stacked in the right column.
            2xl: "contents" makes them separate grid cells, so all three sit in one row. */}
        <div className="flex flex-col gap-6 2xl:contents">
          {/* Appearance */}
          <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-purple-50 p-2 dark:bg-purple-950/20">
                  <Sun className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">
                    Appearance
                  </CardTitle>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Choose your preferred theme
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Theme selector */}
              {mounted && (
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {themeOptions.map(({ value, label, icon: Icon }) => {
                    const isActive = theme === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setTheme(value)}
                        className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all sm:p-4 ${
                          isActive
                            ? "border-orange-500 bg-orange-50 dark:bg-orange-950/20"
                            : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <Icon
                          className={`h-6 w-6 ${
                            isActive
                              ? "text-orange-500"
                              : "text-zinc-400 dark:text-zinc-500"
                          }`}
                        />
                        <span
                          className={`text-sm font-medium ${
                            isActive
                              ? "text-orange-600 dark:text-orange-400"
                              : "text-zinc-600 dark:text-zinc-400"
                          }`}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Current theme indicator */}
              {mounted && (
                <div className="flex items-center gap-2 rounded-lg bg-zinc-50 px-4 py-3 dark:bg-zinc-900">
                  {resolvedTheme === "dark" ? (
                    <Moon className="h-4 w-4 shrink-0 text-zinc-400" />
                  ) : (
                    <Sun className="h-4 w-4 shrink-0 text-zinc-400" />
                  )}
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Currently using{" "}
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      {resolvedTheme === "dark" ? "dark" : "light"} mode
                    </span>
                    {theme === "system" && " (following system preference)"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Account Information */}
          {me && (
            <Card className="border-zinc-200 dark:border-zinc-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">
                  Account Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-1">
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                      Your Name
                    </p>
                    <p className="font-medium text-zinc-800 dark:text-zinc-200">
                      {me.name}
                    </p>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                      Email
                    </p>
                    <p className="break-all font-medium text-zinc-800 dark:text-zinc-200">
                      {me.email}
                    </p>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                      Role
                    </p>
                    <span className="inline-flex rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-700 dark:bg-purple-950/30 dark:text-purple-400">
                      {me.role.charAt(0) + me.role.slice(1).toLowerCase()}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                      User ID
                    </p>
                    <p className="break-all font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {me.id}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// Wrapper with Suspense for useSearchParams
export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsPageContent />
    </Suspense>
  );
}