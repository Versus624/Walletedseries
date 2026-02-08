import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Building2, Loader2, Upload, Download } from "lucide-react";
import { useUpload } from "@/hooks/use-upload";
import type { Registration } from "@shared/schema";

interface ProfileImageUploadProps {
  registration: Registration;
  getToken: () => Promise<string | null>;
  onUpdated: () => void;
}

function ImageUploadSlot({
  label,
  icon: Icon,
  currentUrl,
  onUploadComplete,
  accept,
  testIdPrefix,
  getToken,
}: {
  label: string;
  icon: typeof Camera;
  currentUrl: string | null;
  onUploadComplete: (objectPath: string) => void;
  accept: string;
  testIdPrefix: string;
  getToken: () => Promise<string | null>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, isUploading } = useUpload({
    getToken,
    onSuccess: (response) => {
      onUploadComplete(response.objectPath);
    },
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("File must be under 5MB");
      return;
    }
    await uploadFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDownload = () => {
    if (!currentUrl) return;
    const a = document.createElement("a");
    a.href = currentUrl;
    a.download = label.toLowerCase().replace(/\s+/g, "-");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</p>
      <div
        className="relative w-28 h-28 rounded-md border border-white/10 overflow-hidden bg-muted/30 flex items-center justify-center"
        data-testid={`${testIdPrefix}-preview`}
      >
        {currentUrl ? (
          <img
            src={currentUrl}
            alt={label}
            className="w-full h-full object-cover"
          />
        ) : (
          <Icon className="w-8 h-8 text-muted-foreground/50" />
        )}
        {isUploading && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        )}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileSelect}
        className="hidden"
        data-testid={`${testIdPrefix}-input`}
      />
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          data-testid={`${testIdPrefix}-upload-button`}
        >
          <Upload className="w-3.5 h-3.5 mr-1.5" />
          {isUploading ? "Uploading..." : currentUrl ? "Replace" : "Upload"}
        </Button>
        {currentUrl && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            data-testid={`${testIdPrefix}-download-button`}
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Download
          </Button>
        )}
      </div>
    </div>
  );
}

export default function ProfileImageUpload({ registration, getToken, onUpdated }: ProfileImageUploadProps) {
  const [saving, setSaving] = useState(false);
  const [headshotPath, setHeadshotPath] = useState<string | null>(registration.headshotUrl);
  const [logoPath, setLogoPath] = useState<string | null>(registration.businessLogoUrl);

  const saveImageUrl = async (field: "headshotUrl" | "businessLogoUrl", objectPath: string) => {
    setSaving(true);
    try {
      const token = await getToken();
      const res = await fetch(`/api/user/registrations/${registration.id}/images`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ [field]: objectPath }),
      });
      if (res.ok) {
        if (field === "headshotUrl") setHeadshotPath(objectPath);
        else setLogoPath(objectPath);
        onUpdated();
      }
    } catch (err) {
      console.error("Failed to save image:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap items-start justify-center gap-8 py-2" data-testid={`profile-images-${registration.id}`}>
      <ImageUploadSlot
        label="Headshot"
        icon={Camera}
        currentUrl={headshotPath ? `/objects${headshotPath.replace('/objects', '')}` : null}
        onUploadComplete={(path) => saveImageUrl("headshotUrl", path)}
        accept="image/jpeg,image/png,image/webp"
        testIdPrefix={`headshot-${registration.id}`}
        getToken={getToken}
      />
      <ImageUploadSlot
        label="Business Logo"
        icon={Building2}
        currentUrl={logoPath ? `/objects${logoPath.replace('/objects', '')}` : null}
        onUploadComplete={(path) => saveImageUrl("businessLogoUrl", path)}
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        testIdPrefix={`logo-${registration.id}`}
        getToken={getToken}
      />
    </div>
  );
}
