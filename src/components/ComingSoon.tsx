export function ComingSoon({ icon, title }: { icon: string; title: string }) {
  return (
    <div className="px-4 pt-24 text-center text-muted">
      <div className="text-7xl mb-4" aria-hidden="true">{icon}</div>
      <div className="font-semibold text-ink text-lg">{title}</div>
      <div className="text-sm mt-1">Sắp có ở bản cập nhật tới</div>
    </div>
  )
}
