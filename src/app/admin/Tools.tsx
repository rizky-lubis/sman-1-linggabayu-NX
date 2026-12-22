import Notice from "./Notice";
const messages: Record<string, string> = {
  saved: "Berhasil disimpan.",
  deleted: "Berhasil dihapus.",
  restored:
    "Konten dipulihkan. Salinan versi sebelumnya tersedia di daftar cadangan.",
  invalid: "Periksa kembali isian dan konfirmasi.",
  duplicate: "Nama pengguna sudah dipakai.",
  conflict: "Data telah berubah. Muat ulang sebelum melanjutkan.",
  disk: "Proses gagal. Periksa berkas dan ruang penyimpanan.",
  failed: "Cadangan tidak valid atau tidak dapat dibaca.",
};
export function Feedback({ status }: { status?: string }) {
  return status && Object.hasOwn(messages, status) ? (
    <Notice key={status} status={status}>
      {messages[status]}
    </Notice>
  ) : null;
}
export function Identity({ item }: { item?: { id: string; version: string } }) {
  return (
    <>
      <input type="hidden" name="id" value={item?.id || ""} />
      <input type="hidden" name="version" value={item?.version || ""} />
    </>
  );
}
export function Remove({
  item,
  action,
  label,
}: {
  item: { id: string; version: string };
  action: (data: FormData) => Promise<void>;
  label: string;
}) {
  return (
    <details>
      <summary>Hapus</summary>
      <form action={action}>
        <Identity item={item} />
        <label>
          <input name="confirm" type="checkbox" required /> Hapus {label}?
        </label>
        <button name="action" value="delete">
          Ya, hapus
        </button>
      </form>
    </details>
  );
}
