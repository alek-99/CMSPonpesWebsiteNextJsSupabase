
"use client";

import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";

import { deleteProfil } from "@/app/actions/profile-ponpes";
import { Button } from "@/components/ui/button";

interface Props {
  id: number;
  onSuccess: () => void;
}

export default function ProfilDeleteButton({
  id,
  onSuccess,
}: Props) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus profil ini? Data yang dihapus tidak dapat dikembalikan."
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteProfil(id);

      if (!result.success) {
        window.alert(result.message);
        return;
      }

      onSuccess();
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={handleDelete}
      className="border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}

      <span className="ml-2">Hapus</span>
    </Button>
  );
}
