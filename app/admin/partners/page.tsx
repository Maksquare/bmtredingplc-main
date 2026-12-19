"use client";

import React, { useState } from "react";
import {
  Plus,
  PencilSimple,
  Trash,
  X,
  ArrowSquareOut,
  UploadSimple,
  CircleNotch,
  WarningCircle,
} from "@phosphor-icons/react";
import { useAdminData } from "@/lib/admin-store";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Partner } from "@/types";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PartnerLogoBadge } from "@/components/ui/PartnerLogoBadge";
import { uploadAssetToCpanel } from "@/lib/client-upload";

export default function AdminPartnersPage() {
  const { partners, addPartner, updatePartner, deletePartner, addMediaAsset } = useAdminData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "Commercial & Home Furniture",
    initials: "",
    logo_url: "",
    website_url: "",
    order_index: 0,
  });

  const handleOpenCreate = () => {
    setEditingPartner(null);
    setUploadError(null);
    setFormData({
      name: "",
      category: "Commercial & Home Furniture",
      initials: "",
      logo_url: "",
      website_url: "",
      order_index: partners.length + 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Partner) => {
    setEditingPartner(p);
    setUploadError(null);
    setFormData({
      name: p.name,
      category: p.category || "Commercial & Home Furniture",
      initials: p.initials || "",
      logo_url: p.logo_url || "",
      website_url: p.website_url || "",
      order_index: p.order_index,
    });
    setIsModalOpen(true);
  };

  const handleLogoUpload = async (file: File) => {
    setIsUploadingLogo(true);
    setUploadError(null);
    try {
      const asset = await uploadAssetToCpanel(file, "company", { imagesOnly: true });
      addMediaAsset(asset);
      setFormData((prev) => ({ ...prev, logo_url: asset.file_url }));
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload partner logo to cPanel."
      );
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const initials =
      formData.initials.trim() ||
      formData.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 3)
        .join("")
        .toUpperCase();

    const payload = {
      name: formData.name,
      category: formData.category,
      initials,
      logo_url: formData.logo_url.trim() || undefined,
      website_url: formData.website_url.trim() || "#",
      order_index: Number(formData.order_index),
    };

    if (editingPartner) {
      updatePartner(editingPartner.id, payload);
    } else {
      addPartner({
        ...payload,
        is_active: true,
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AdminHeader
        title="Client Partners & Logo Showcase"
        subtitle={`Managing ${partners.length} client partners with official branding logos`}
        action={
          <Button
            variant="amber"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" weight="bold" />}
            onClick={handleOpenCreate}
            className="font-bold text-xs"
          >
            Add Partner
          </Button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="group bg-white rounded-2xl border border-cream-border/90 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <PartnerLogoBadge
                  logoUrl={partner.logo_url}
                  name={partner.name}
                  initials={partner.initials}
                  size="lg"
                />

                <div className="flex items-center gap-1 shrink-0">
                  {partner.website_url && partner.website_url !== "#" && (
                    <a
                      href={partner.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-charcoal-subtle hover:text-forest hover:bg-cream transition-colors"
                      title="Visit website"
                    >
                      <ArrowSquareOut className="w-3.5 h-3.5" weight="bold" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(partner)}
                    className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-100 transition-colors"
                    title="Edit"
                  >
                    <PencilSimple className="w-3.5 h-3.5" weight="duotone" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Remove partner "${partner.name}"?`)) {
                        deletePartner(partner.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-100 transition-colors"
                    title="Delete"
                  >
                    <Trash className="w-3.5 h-3.5" weight="duotone" />
                  </button>
                </div>
              </div>

              <div className="min-w-0">
                <h3 className="font-display font-bold text-sm text-charcoal truncate">
                  {partner.name}
                </h3>
                <span className="text-[11px] text-charcoal-muted truncate block">
                  {partner.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Form */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-cream-border">
            <h3 className="font-display text-base font-bold text-charcoal">
              {editingPartner ? "Edit Partner" : "Add Client Partner"}
            </h3>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="text-charcoal-subtle hover:text-charcoal p-1"
            >
              <X className="w-5 h-5" weight="bold" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-charcoal block">Company Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="e.g. MIDROC Investment Group"
                className="w-full h-10 px-3 bg-cream-surface/60 rounded-xl border border-cream-border text-charcoal font-medium focus:bg-white focus:border-amber-oak focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-charcoal block">Business Sector</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g. Commercial & Home Furniture"
                className="w-full h-10 px-3 bg-cream-surface/60 rounded-xl border border-cream-border text-charcoal font-medium focus:bg-white focus:border-amber-oak focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-bold text-charcoal block">Official Logo Image (cPanel)</label>
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[11px] transition-colors">
                  {isUploadingLogo ? (
                    <CircleNotch className="w-3.5 h-3.5 animate-spin" weight="bold" />
                  ) : (
                    <UploadSimple className="w-3.5 h-3.5" weight="bold" />
                  )}
                  <span>{isUploadingLogo ? "Uploading..." : "Upload Logo to cPanel"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={isUploadingLogo}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleLogoUpload(e.target.files[0]);
                      }
                    }}
                  />
                </label>
              </div>
              {uploadError && (
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] flex items-center gap-1.5">
                  <WarningCircle className="w-3.5 h-3.5 shrink-0" weight="fill" />
                  <span>{uploadError}</span>
                </div>
              )}
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={formData.logo_url}
                  onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                  placeholder="/assets/uploads/company/midroc.jpg"
                  className="flex-1 h-10 px-3 bg-cream-surface/60 rounded-xl border border-cream-border text-charcoal font-medium focus:bg-white focus:border-amber-oak focus:outline-none"
                />
                <PartnerLogoBadge
                  logoUrl={formData.logo_url}
                  name={formData.name || "Logo"}
                  initials={formData.initials}
                  size="sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-charcoal block">Monogram Initials</label>
                <input
                  type="text"
                  value={formData.initials}
                  onChange={(e) => setFormData({ ...formData, initials: e.target.value })}
                  placeholder="e.g. MIG"
                  className="w-full h-10 px-3 bg-cream-surface/60 rounded-xl border border-cream-border text-charcoal font-medium focus:bg-white focus:border-amber-oak focus:outline-none uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-charcoal block">Sort Order</label>
                <input
                  type="number"
                  value={formData.order_index}
                  onChange={(e) => setFormData({ ...formData, order_index: Number(e.target.value) })}
                  className="w-full h-10 px-3 bg-white rounded-xl border border-cream-border text-center font-bold"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-cream-border flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="amber" size="sm" className="font-bold">
              Save Partner
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}