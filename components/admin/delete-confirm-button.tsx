"use client";

import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/admin/format";

interface DeleteConfirmButtonProps {
  confirmMessage?: string;
  onDelete: () => Promise<ActionResult<unknown>>;
  onSuccess: () => void;
  label?: string;
  size?: "sm" | "xs" | "icon-sm" | "default";
}

export default function DeleteConfirmButton({
  confirmMessage = "Apakah Anda yakin ingin menghapus data ini? Data yang dihapus tidak dapat dikembalikan.",
  onDelete,
  onSuccess,
  label = "Hapus",
  size = "sm",
}: DeleteConfirmButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm(confirmMessage)) return;

    startTransition(async () => {
      try {
        const result = await onDelete();

        if (!result.success) {
          window.alert(result.message);
          return;
        }

        onSuccess();
      } catch {
        window.alert("Terjadi kesalahan saat menghapus data.");
      }
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      disabled={isPending}
      onClick={handleDelete}
      className="h-9 rounded-lg border-red-100 bg-white text-red-600 shadow-none transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}

      {label && <span className="ml-1.5">{label}</span>}
    </Button>
  );
}